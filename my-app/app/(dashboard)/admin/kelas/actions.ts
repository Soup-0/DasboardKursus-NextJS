"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/session";
import {
  deleteKelasSchema,
  kelasSchema,
  type KelasActionState,
} from "@/lib/validation/kelas";

export async function saveKelasAction(
  _prevState: KelasActionState,
  formData: FormData,
): Promise<KelasActionState> {
  await requireRole("ADMIN");

  const rawValues = {
    namaKelas: String(formData.get("namaKelas") ?? ""),
    idProgram: String(formData.get("idProgram") ?? ""),
    idInstruktur: String(formData.get("idInstruktur") ?? ""),
    hari: String(formData.get("hari") ?? ""),
    jamMulai: String(formData.get("jamMulai") ?? ""),
    jamSelesai: String(formData.get("jamSelesai") ?? ""),
    kuota: String(formData.get("kuota") ?? ""),
  };

  const parsed = kelasSchema.safeParse({
    id: formData.get("id") || undefined,
    ...rawValues,
  });

  if (!parsed.success) {
    return {
      error: "Periksa kembali data kelas dan jadwal yang dimasukkan.",
      fieldErrors: parsed.error.flatten().fieldErrors,
      values: rawValues,
      resetKey: Date.now(),
    };
  }

  const {
    id,
    namaKelas,
    idProgram,
    idInstruktur,
    hari,
    jamMulai,
    jamSelesai,
    kuota,
  } = parsed.data;

  try {
    const [program, instruktur] = await Promise.all([
      prisma.program.findUnique({
        where: { id: idProgram },
        select: { id: true },
      }),
      prisma.instruktur.findUnique({
        where: { id: idInstruktur },
        select: { id: true },
      }),
    ]);

    if (!program) {
      return {
        error: "Program yang dipilih tidak ditemukan.",
        fieldErrors: { idProgram: ["Program tidak ditemukan."] },
      };
    }

    if (!instruktur) {
      return {
        error: "Instruktur yang dipilih tidak ditemukan.",
        fieldErrors: { idInstruktur: ["Instruktur tidak ditemukan."] },
      };
    }

    if (id) {
      const existing = await prisma.kelas.findUnique({
        where: { id },
        select: { id: true, jumlahPendaftar: true },
      });

      if (!existing) {
        return { error: "Kelas tidak ditemukan." };
      }

      if (kuota < existing.jumlahPendaftar) {
        return {
          error: `Kuota tidak boleh lebih kecil dari jumlah pendaftar saat ini (${existing.jumlahPendaftar}).`,
          fieldErrors: {
            kuota: [`Minimal ${existing.jumlahPendaftar} sesuai pendaftar aktif.`],
          },
          values: rawValues,
          resetKey: Date.now(),
        };
      }

      await prisma.kelas.update({
        where: { id },
        data: {
          namaKelas,
          idProgram,
          idInstruktur,
          hari,
          jamMulai,
          jamSelesai,
          kuota,
        },
      });

      revalidatePath("/admin/kelas");
      revalidatePath("/admin/program");
      revalidatePath("/instruktur");
      revalidatePath("/instruktur/kelas");

      return {
        success: `Kelas "${namaKelas}" berhasil diperbarui.`,
        resetKey: Date.now(),
      };
    }

    await prisma.kelas.create({
      data: {
        namaKelas,
        idProgram,
        idInstruktur,
        hari,
        jamMulai,
        jamSelesai,
        kuota,
      },
    });

    revalidatePath("/admin/kelas");
    revalidatePath("/admin/program");
    revalidatePath("/instruktur");
    revalidatePath("/instruktur/kelas");

    return {
      success: `Kelas "${namaKelas}" berhasil ditambahkan.`,
      resetKey: Date.now(),
    };
  } catch {
    return { error: "Terjadi kesalahan saat menyimpan data kelas." };
  }
}

export async function deleteKelasAction(
  _prevState: KelasActionState,
  formData: FormData,
): Promise<KelasActionState> {
  await requireRole("ADMIN");

  const parsed = deleteKelasSchema.safeParse({
    id: formData.get("id"),
  });

  if (!parsed.success) {
    return { error: "ID kelas tidak valid." };
  }

  try {
    const kelas = await prisma.kelas.findUnique({
      where: { id: parsed.data.id },
      select: {
        id: true,
        namaKelas: true,
        jumlahPendaftar: true,
        _count: { select: { pendaftaran: true, pertemuan: true } },
      },
    });

    if (!kelas) {
      return { error: "Kelas tidak ditemukan." };
    }

    if (kelas._count.pendaftaran > 0 || kelas.jumlahPendaftar > 0) {
      return {
        error: `Kelas "${kelas.namaKelas}" tidak dapat dihapus karena sudah memiliki data pendaftaran.`,
      };
    }

    if (kelas._count.pertemuan > 0) {
      return {
        error: `Kelas "${kelas.namaKelas}" tidak dapat dihapus karena sudah memiliki pertemuan/materi.`,
      };
    }

    await prisma.kelas.delete({ where: { id: kelas.id } });

    revalidatePath("/admin/kelas");
    revalidatePath("/admin/program");
    revalidatePath("/instruktur");
    revalidatePath("/instruktur/kelas");

    return {
      success: `Kelas "${kelas.namaKelas}" berhasil dihapus.`,
      resetKey: Date.now(),
    };
  } catch {
    return { error: "Terjadi kesalahan saat menghapus kelas." };
  }
}
