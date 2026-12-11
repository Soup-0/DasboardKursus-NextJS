"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { sendPasswordResetEmail } from "@/lib/password-reset";
import { requireRole } from "@/lib/session";
import {
  resetPesertaPasswordSchema,
  updatePesertaSchema,
  type PesertaAdminActionState,
} from "@/lib/validation/peserta";

export async function updatePesertaAction(
  _prevState: PesertaAdminActionState,
  formData: FormData,
): Promise<PesertaAdminActionState> {
  await requireRole("ADMIN");

  const rawValues = {
    nama: String(formData.get("nama") ?? ""),
    email: String(formData.get("email") ?? ""),
    noHp: String(formData.get("noHp") ?? ""),
    alamat: String(formData.get("alamat") ?? ""),
  };

  const parsed = updatePesertaSchema.safeParse({
    id: formData.get("id"),
    ...rawValues,
  });

  if (!parsed.success) {
    return {
      error: "Periksa kembali data peserta yang dimasukkan.",
      fieldErrors: parsed.error.flatten().fieldErrors,
      values: rawValues,
      resetKey: Date.now(),
    };
  }

  const { id, nama, email, noHp, alamat } = parsed.data;

  try {
    const existing = await prisma.peserta.findUnique({
      where: { id },
      select: {
        id: true,
        idAkun: true,
        akun: { select: { email: true } },
      },
    });

    if (!existing) {
      return { error: "Data peserta tidak ditemukan." };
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
      prisma.peserta.update({
        where: { id: existing.id },
        data: { noHp, alamat },
      }),
    ]);

    revalidatePath("/admin/peserta");
    revalidatePath("/admin/pendaftaran");
    revalidatePath("/admin/instruktur");

    return {
      success: `Data peserta "${nama}" berhasil diperbarui.`,
      resetKey: Date.now(),
    };
  } catch {
    return { error: "Terjadi kesalahan saat menyimpan data peserta." };
  }
}

export async function resetPesertaPasswordAction(
  _prevState: PesertaAdminActionState,
  formData: FormData,
): Promise<PesertaAdminActionState> {
  await requireRole("ADMIN");

  const parsed = resetPesertaPasswordSchema.safeParse({
    idAkun: formData.get("idAkun"),
  });

  if (!parsed.success) {
    return { error: "ID akun peserta tidak valid." };
  }

  try {
    const akun = await prisma.akun.findUnique({
      where: { id: parsed.data.idAkun },
      select: { id: true, nama: true, email: true, peran: true },
    });

    if (!akun || akun.peran !== "PESERTA") {
      return { error: "Akun peserta tidak ditemukan." };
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
    return { error: "Gagal mengirim tautan reset kata sandi peserta." };
  }
}
