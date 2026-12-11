"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/session";
import {
  deleteProgramSchema,
  programSchema,
  type ProgramActionState,
} from "@/lib/validation/program";

export async function saveProgramAction(
  _prevState: ProgramActionState,
  formData: FormData,
): Promise<ProgramActionState> {
  await requireRole("ADMIN");

  const rawValues = {
    namaProgram: String(formData.get("namaProgram") ?? ""),
    deskripsi: String(formData.get("deskripsi") ?? ""),
    biaya: String(formData.get("biaya") ?? ""),
    nilaiMinimal: String(formData.get("nilaiMinimal") ?? ""),
  };

  const parsed = programSchema.safeParse({
    id: formData.get("id") || undefined,
    ...rawValues,
  });

  if (!parsed.success) {
    return {
      error: "Periksa kembali data program yang dimasukkan.",
      fieldErrors: parsed.error.flatten().fieldErrors,
      values: rawValues,
      resetKey: Date.now(),
    };
  }

  const { id, namaProgram, deskripsi, biaya, nilaiMinimal } = parsed.data;

  try {
    if (id) {
      const existing = await prisma.program.findUnique({
        where: { id },
        select: { id: true },
      });

      if (!existing) {
        return { error: "Program kursus tidak ditemukan." };
      }

      await prisma.program.update({
        where: { id },
        data: {
          namaProgram,
          deskripsi,
          biaya,
          nilaiMinimal,
        },
      });

      revalidatePath("/admin/program");
      revalidatePath("/admin/kelas");
      revalidatePath("/instruktur/kelas");

      return {
        success: `Program "${namaProgram}" berhasil diperbarui.`,
        resetKey: Date.now(),
      };
    }

    await prisma.program.create({
      data: {
        namaProgram,
        deskripsi,
        biaya,
        nilaiMinimal,
      },
    });

    revalidatePath("/admin/program");
    revalidatePath("/admin/kelas");

    return {
      success: `Program "${namaProgram}" berhasil ditambahkan.`,
      resetKey: Date.now(),
    };
  } catch {
    return { error: "Terjadi kesalahan saat menyimpan data program." };
  }
}

export async function deleteProgramAction(
  _prevState: ProgramActionState,
  formData: FormData,
): Promise<ProgramActionState> {
  await requireRole("ADMIN");

  const parsed = deleteProgramSchema.safeParse({
    id: formData.get("id"),
  });

  if (!parsed.success) {
    return { error: "ID program tidak valid." };
  }

  try {
    const program = await prisma.program.findUnique({
      where: { id: parsed.data.id },
      select: {
        id: true,
        namaProgram: true,
        _count: { select: { kelas: true } },
      },
    });

    if (!program) {
      return { error: "Program kursus tidak ditemukan." };
    }

    if (program._count.kelas > 0) {
      return {
        error: `Program "${program.namaProgram}" tidak dapat dihapus karena masih memiliki ${program._count.kelas} kelas terkait.`,
      };
    }

    await prisma.program.delete({ where: { id: program.id } });

    revalidatePath("/admin/program");
    revalidatePath("/admin/kelas");

    return {
      success: `Program "${program.namaProgram}" berhasil dihapus.`,
      resetKey: Date.now(),
    };
  } catch {
    return { error: "Terjadi kesalahan saat menghapus program." };
  }
}
