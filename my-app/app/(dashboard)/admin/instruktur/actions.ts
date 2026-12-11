"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { hashPassword } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { sendPasswordResetEmail } from "@/lib/password-reset";
import { requireRole } from "@/lib/session";
import {
  adminResetPasswordSchema,
  deleteInstrukturSchema,
  instrukturSchema,
  type InstrukturActionState,
} from "@/lib/validation/instruktur";

export async function saveInstrukturAction(
  _prevState: InstrukturActionState,
  formData: FormData,
): Promise<InstrukturActionState> {
  await requireRole("ADMIN");

  const rawValues = {
    nama: String(formData.get("nama") ?? ""),
    keahlian: String(formData.get("keahlian") ?? ""),
    noHp: String(formData.get("noHp") ?? ""),
    email: String(formData.get("email") ?? ""),
  };

  const parsed = instrukturSchema.safeParse({
    id: formData.get("id") || undefined,
    ...rawValues,
    kataSandiAwal: formData.get("kataSandiAwal") ?? "",
  });

  if (!parsed.success) {
    return {
      error: "Periksa kembali data instruktur yang dimasukkan.",
      fieldErrors: parsed.error.flatten().fieldErrors,
      values: rawValues,
      resetKey: Date.now(),
    };
  }

  const { id, nama, keahlian, noHp, email, kataSandiAwal } = parsed.data;

  try {
    if (id) {
      const existing = await prisma.instruktur.findUnique({
        where: { id },
        select: {
          id: true,
          idAkun: true,
          akun: { select: { email: true } },
        },
      });

      if (!existing) {
        return { error: "Data instruktur tidak ditemukan." };
      }

      if (existing.akun.email !== email) {
        const emailTaken = await prisma.akun.findUnique({
          where: { email },
          select: { id: true },
        });
        if (emailTaken) {
          return {
            error: "Email tersebut sudah digunakan oleh akun lain.",
            fieldErrors: { email: ["Email sudah terdaftar."] },
            values: rawValues,
            resetKey: Date.now(),
          };
        }
      }

      await prisma.$transaction([
        prisma.akun.update({
          where: { id: existing.idAkun },
          data: { nama, email },
        }),
        prisma.instruktur.update({
          where: { id: existing.id },
          data: { keahlian, noHp },
        }),
      ]);

      revalidatePath("/admin/instruktur");
      revalidatePath("/admin/kelas");

      return {
        success: `Data instruktur "${nama}" berhasil diperbarui.`,
        resetKey: Date.now(),
      };
    }

    const emailTaken = await prisma.akun.findUnique({
      where: { email },
      select: { id: true },
    });

    if (emailTaken) {
      return {
        error: "Email tersebut sudah digunakan oleh akun lain.",
        fieldErrors: { email: ["Email sudah terdaftar."] },
        values: rawValues,
        resetKey: Date.now(),
      };
    }

    // Jika kata sandi awal dikosongkan, buat hash acak yang tidak bisa ditebak
    // lalu kirim tautan pengaturan sandi ke email instruktur (D-19, D-21).
    const initialSecret =
      kataSandiAwal ?? `${crypto.randomBytes(24).toString("hex")}A1`;
    const kataSandiHash = await hashPassword(initialSecret);

    const created = await prisma.$transaction(async (tx) => {
      const akun = await tx.akun.create({
        data: {
          nama,
          email,
          kataSandi: kataSandiHash,
          peran: "INSTRUKTUR",
        },
        select: { id: true },
      });

      await tx.instruktur.create({
        data: {
          idAkun: akun.id,
          keahlian,
          noHp,
        },
      });

      return akun;
    });

    revalidatePath("/admin/instruktur");
    revalidatePath("/admin/kelas");

    if (!kataSandiAwal) {
      const delivery = await sendPasswordResetEmail({
        akunId: created.id,
        nama,
        email,
        triggeredBy: "ADMIN",
      });

      return {
        success: `Instruktur "${nama}" berhasil ditambahkan dan tautan pengaturan kata sandi telah dikirim ke ${email}.`,
        devResetUrl: delivery.devResetUrl,
        devOutboxFile: delivery.outboxFile,
        resetKey: Date.now(),
      };
    }

    return {
      success: `Instruktur "${nama}" berhasil ditambahkan.`,
      resetKey: Date.now(),
    };
  } catch {
    return { error: "Terjadi kesalahan saat menyimpan data instruktur." };
  }
}

export async function deleteInstrukturAction(
  _prevState: InstrukturActionState,
  formData: FormData,
): Promise<InstrukturActionState> {
  await requireRole("ADMIN");

  const parsed = deleteInstrukturSchema.safeParse({
    id: formData.get("id"),
  });

  if (!parsed.success) {
    return { error: "ID instruktur tidak valid." };
  }

  try {
    const instruktur = await prisma.instruktur.findUnique({
      where: { id: parsed.data.id },
      select: {
        id: true,
        idAkun: true,
        akun: { select: { nama: true } },
        _count: { select: { kelas: true } },
      },
    });

    if (!instruktur) {
      return { error: "Data instruktur tidak ditemukan." };
    }

    if (instruktur._count.kelas > 0) {
      return {
        error: `Instruktur "${instruktur.akun.nama}" tidak dapat dihapus karena masih mengampu ${instruktur._count.kelas} kelas.`,
      };
    }

    // Hapus Akun (cascade menghapus Instruktur dan PasswordResetToken terkait)
    await prisma.akun.delete({
      where: { id: instruktur.idAkun },
    });

    revalidatePath("/admin/instruktur");
    revalidatePath("/admin/kelas");

    return {
      success: `Instruktur "${instruktur.akun.nama}" berhasil dihapus.`,
      resetKey: Date.now(),
    };
  } catch {
    return { error: "Terjadi kesalahan saat menghapus instruktur." };
  }
}

export async function adminSendResetLinkAction(
  _prevState: InstrukturActionState,
  formData: FormData,
): Promise<InstrukturActionState> {
  await requireRole("ADMIN");

  const parsed = adminResetPasswordSchema.safeParse({
    idAkun: formData.get("idAkun"),
  });

  if (!parsed.success) {
    return { error: "Pilih akun yang akan dikirimkan tautan reset kata sandi." };
  }

  try {
    const akun = await prisma.akun.findUnique({
      where: { id: parsed.data.idAkun },
      select: { id: true, nama: true, email: true },
    });

    if (!akun) {
      return { error: "Akun tidak ditemukan." };
    }

    const delivery = await sendPasswordResetEmail({
      akunId: akun.id,
      nama: akun.nama,
      email: akun.email,
      triggeredBy: "ADMIN",
    });

    return {
      success: `Tautan reset kata sandi (berlaku 30 menit) telah dikirim ke ${akun.email}.`,
      devResetUrl: delivery.devResetUrl,
      devOutboxFile: delivery.outboxFile,
      resetKey: Date.now(),
    };
  } catch {
    return { error: "Gagal mengirim tautan reset kata sandi." };
  }
}
