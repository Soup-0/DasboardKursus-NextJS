"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { deleteUploadedFile, saveUploadedFile } from "@/lib/storage";
import {
  createPertemuanSchema,
  deleteMateriSchema,
  deletePertemuanSchema,
  saveMateriSchema,
  updatePertemuanSchema,
  validateSafeHttpUrl,
} from "@/lib/validation/materi";

export type MateriActionState = {
  error?: string;
  success?: string;
  resetKey?: number;
};

async function verifyInstrukturOwnsClass(kelasId: string, akunId: string) {
  return prisma.kelas.findFirst({
    where: {
      id: kelasId,
      instruktur: { idAkun: akunId },
    },
    select: { id: true },
  });
}

function revalidateMateriPaths(kelasId: string) {
  revalidatePath(`/instruktur/kelas/${kelasId}`);
  revalidatePath(`/instruktur/kelas/${kelasId}/materi`);
  revalidatePath(`/peserta/kelas/${kelasId}`);
}

export async function createPertemuanAction(
  _prevState: MateriActionState,
  formData: FormData,
): Promise<MateriActionState> {
  const session = await requireRole("INSTRUKTUR");

  const parsed = createPertemuanSchema.safeParse({
    kelasId: formData.get("kelasId"),
    nomorPertemuan: formData.get("nomorPertemuan"),
    judulPertemuan: formData.get("judulPertemuan"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data pertemuan tidak valid." };
  }

  const owned = await verifyInstrukturOwnsClass(
    parsed.data.kelasId,
    session.akunId,
  );
  if (!owned) {
    return { error: "Anda tidak memiliki izin mengelola kelas ini." };
  }

  try {
    await prisma.pertemuan.create({
      data: {
        idKelas: parsed.data.kelasId,
        nomorPertemuan: parsed.data.nomorPertemuan,
        judulPertemuan: parsed.data.judulPertemuan,
      },
    });
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      return {
        error: `Pertemuan ${parsed.data.nomorPertemuan} sudah ada pada kelas ini.`,
      };
    }
    return { error: "Gagal menambahkan pertemuan. Silakan coba lagi." };
  }

  revalidateMateriPaths(parsed.data.kelasId);
  return {
    success: `Pertemuan ${parsed.data.nomorPertemuan} berhasil ditambahkan.`,
    resetKey: Date.now(),
  };
}

export async function updatePertemuanAction(
  _prevState: MateriActionState,
  formData: FormData,
): Promise<MateriActionState> {
  const session = await requireRole("INSTRUKTUR");

  const parsed = updatePertemuanSchema.safeParse({
    kelasId: formData.get("kelasId"),
    pertemuanId: formData.get("pertemuanId"),
    judulPertemuan: formData.get("judulPertemuan"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Judul pertemuan tidak valid." };
  }

  const pertemuan = await prisma.pertemuan.findFirst({
    where: {
      id: parsed.data.pertemuanId,
      idKelas: parsed.data.kelasId,
      kelas: { instruktur: { idAkun: session.akunId } },
    },
    select: { id: true, nomorPertemuan: true },
  });

  if (!pertemuan) {
    return { error: "Pertemuan tidak ditemukan atau akses ditolak." };
  }

  await prisma.pertemuan.update({
    where: { id: pertemuan.id },
    data: { judulPertemuan: parsed.data.judulPertemuan },
  });

  revalidateMateriPaths(parsed.data.kelasId);
  return {
    success: `Judul Pertemuan ${pertemuan.nomorPertemuan} berhasil diperbarui.`,
    resetKey: Date.now(),
  };
}

export async function deletePertemuanAction(
  _prevState: MateriActionState,
  formData: FormData,
): Promise<MateriActionState> {
  const session = await requireRole("INSTRUKTUR");

  const parsed = deletePertemuanSchema.safeParse({
    kelasId: formData.get("kelasId"),
    pertemuanId: formData.get("pertemuanId"),
  });

  if (!parsed.success) {
    return { error: "Referensi pertemuan tidak valid." };
  }

  const pertemuan = await prisma.pertemuan.findFirst({
    where: {
      id: parsed.data.pertemuanId,
      idKelas: parsed.data.kelasId,
      kelas: { instruktur: { idAkun: session.akunId } },
    },
    select: {
      id: true,
      nomorPertemuan: true,
      materi: {
        where: { jenisMateri: "FILE" },
        select: { lokasiMateri: true },
      },
    },
  });

  if (!pertemuan) {
    return { error: "Pertemuan tidak ditemukan atau akses ditolak." };
  }

  await prisma.pertemuan.delete({ where: { id: pertemuan.id } });

  // Bersihkan file materi lokal milik pertemuan yang dihapus
  for (const item of pertemuan.materi) {
    await deleteUploadedFile(item.lokasiMateri);
  }

  revalidateMateriPaths(parsed.data.kelasId);
  return {
    success: `Pertemuan ${pertemuan.nomorPertemuan} beserta materinya berhasil dihapus.`,
    resetKey: Date.now(),
  };
}

export async function saveMateriAction(
  _prevState: MateriActionState,
  formData: FormData,
): Promise<MateriActionState> {
  const session = await requireRole("INSTRUKTUR");

  const parsed = saveMateriSchema.safeParse({
    kelasId: formData.get("kelasId"),
    materiId: formData.get("materiId") || undefined,
    idPertemuan: formData.get("idPertemuan"),
    judulMateri: formData.get("judulMateri"),
    jenisMateri: formData.get("jenisMateri"),
    tautanUrl: formData.get("tautanUrl") || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data materi tidak valid." };
  }

  const { kelasId, materiId, idPertemuan, judulMateri, jenisMateri, tautanUrl } =
    parsed.data;

  // Anti-IDOR: pastikan pertemuan benar-benar milik kelas yang diampu instruktur
  const pertemuan = await prisma.pertemuan.findFirst({
    where: {
      id: idPertemuan,
      idKelas: kelasId,
      kelas: { instruktur: { idAkun: session.akunId } },
    },
    select: { id: true },
  });

  if (!pertemuan) {
    return { error: "Pertemuan tidak valid atau Anda tidak memiliki izin." };
  }

  let existing: {
    id: string;
    jenisMateri: "FILE" | "TAUTAN";
    lokasiMateri: string;
  } | null = null;

  if (materiId) {
    existing = await prisma.materi.findFirst({
      where: {
        id: materiId,
        pertemuan: {
          idKelas: kelasId,
          kelas: { instruktur: { idAkun: session.akunId } },
        },
      },
      select: { id: true, jenisMateri: true, lokasiMateri: true },
    });

    if (!existing) {
      return { error: "Materi yang akan diubah tidak ditemukan." };
    }
  }

  let nextLokasiMateri: string;
  let uploadedNewRelativePath: string | null = null;

  if (jenisMateri === "TAUTAN") {
    const urlCheck = validateSafeHttpUrl(tautanUrl);
    if (!urlCheck.ok) {
      return { error: urlCheck.error };
    }
    nextLokasiMateri = urlCheck.url;
  } else {
    const rawFile = formData.get("fileMateri");
    const hasNewFile =
      rawFile instanceof File && rawFile.size > 0;

    if (hasNewFile) {
      const saved = await saveUploadedFile({
        file: rawFile,
        category: "materi",
        ownerId: pertemuan.id,
      });
      if (!saved.ok) {
        return { error: saved.error };
      }
      nextLokasiMateri = saved.relativePath;
      uploadedNewRelativePath = saved.relativePath;
    } else if (existing && existing.jenisMateri === "FILE") {
      // Edit metadata/pertemuan tanpa mengganti file yang sudah ada
      nextLokasiMateri = existing.lokasiMateri;
    } else {
      return {
        error: "Unggah berkas materi (PDF, PPTX, DOCX, JPG, atau PNG, maks. 5 MB).",
      };
    }
  }

  try {
    if (existing) {
      await prisma.materi.update({
        where: { id: existing.id },
        data: {
          idPertemuan: pertemuan.id,
          judulMateri,
          jenisMateri,
          lokasiMateri: nextLokasiMateri,
        },
      });

      // Hapus file lama jika diganti atau beralih ke TAUTAN
      if (
        existing.jenisMateri === "FILE" &&
        existing.lokasiMateri !== nextLokasiMateri
      ) {
        await deleteUploadedFile(existing.lokasiMateri);
      }
    } else {
      await prisma.materi.create({
        data: {
          idPertemuan: pertemuan.id,
          judulMateri,
          jenisMateri,
          lokasiMateri: nextLokasiMateri,
        },
      });
    }
  } catch {
    if (uploadedNewRelativePath) {
      await deleteUploadedFile(uploadedNewRelativePath);
    }
    return { error: "Gagal menyimpan materi. Silakan coba lagi." };
  }

  revalidateMateriPaths(kelasId);
  return {
    success: existing
      ? `Materi "${judulMateri}" berhasil diperbarui.`
      : `Materi "${judulMateri}" berhasil disimpan.`,
    resetKey: Date.now(),
  };
}

export async function deleteMateriAction(
  _prevState: MateriActionState,
  formData: FormData,
): Promise<MateriActionState> {
  const session = await requireRole("INSTRUKTUR");

  const parsed = deleteMateriSchema.safeParse({
    kelasId: formData.get("kelasId"),
    materiId: formData.get("materiId"),
  });

  if (!parsed.success) {
    return { error: "Referensi materi tidak valid." };
  }

  const existing = await prisma.materi.findFirst({
    where: {
      id: parsed.data.materiId,
      pertemuan: {
        idKelas: parsed.data.kelasId,
        kelas: { instruktur: { idAkun: session.akunId } },
      },
    },
    select: {
      id: true,
      judulMateri: true,
      jenisMateri: true,
      lokasiMateri: true,
    },
  });

  if (!existing) {
    return { error: "Materi tidak ditemukan atau akses ditolak." };
  }

  await prisma.materi.delete({ where: { id: existing.id } });

  if (existing.jenisMateri === "FILE") {
    await deleteUploadedFile(existing.lokasiMateri);
  }

  revalidateMateriPaths(parsed.data.kelasId);
  return {
    success: `Materi "${existing.judulMateri}" berhasil dihapus.`,
    resetKey: Date.now(),
  };
}
