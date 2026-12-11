"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { isGradeLockedByCertificate } from "@/lib/grades";
import { requireRole } from "@/lib/session";
import {
  hitungStatusKelulusan,
  parseNilaiAkhir,
} from "@/lib/validation/nilai";

export type SaveGradesActionState = {
  error?: string;
  success?: string;
  rowErrors?: Record<string, string>;
  values?: Record<string, string>;
};

export async function saveClassGradesAction(
  _prevState: SaveGradesActionState,
  formData: FormData,
): Promise<SaveGradesActionState> {
  const session = await requireRole("INSTRUKTUR");
  const kelasId = String(formData.get("kelasId") ?? "").trim();

  if (!kelasId) {
    return { error: "ID kelas tidak valid." };
  }

  // Anti-IDOR: pastikan kelas benar-benar diampu oleh instruktur yang login
  const kelas = await prisma.kelas.findFirst({
    where: {
      id: kelasId,
      instruktur: { idAkun: session.akunId },
    },
    select: {
      id: true,
      program: { select: { nilaiMinimal: true } },
      pendaftaran: {
        where: {
          statusPendaftaran: "AKTIF",
          statusPembayaran: "LUNAS",
        },
        select: {
          id: true,
          nilai: {
            select: {
              id: true,
              nilaiAkhir: true,
            },
          },
          sertifikat: {
            select: {
              statusPengajuan: true,
            },
          },
        },
      },
    },
  });

  if (!kelas) {
    return {
      error: "Kelas tidak ditemukan atau Anda tidak memiliki akses ke kelas ini.",
    };
  }

  if (kelas.pendaftaran.length === 0) {
    return { error: "Belum ada peserta aktif yang dapat dinilai pada kelas ini." };
  }

  const nilaiMinimal = Number(kelas.program.nilaiMinimal);
  const submittedValues: Record<string, string> = {};
  const rowErrors: Record<string, string> = {};
  const operations: Array<{
    pendaftaranId: string;
    nilaiAkhir: number | null;
    hadExisting: boolean;
  }> = [];

  for (const reg of kelas.pendaftaran) {
    const fieldName = `nilai_${reg.id}`;
    const raw = String(formData.get(fieldName) ?? "");
    submittedValues[reg.id] = raw;

    const locked = isGradeLockedByCertificate(reg.sertifikat?.statusPengajuan);
    if (locked) {
      // Nilai terkunci setelah pengajuan/persetujuan sertifikat (DFD 5.3 / IN4)
      continue;
    }

    const parsed = parseNilaiAkhir(raw);
    if (!parsed.ok) {
      rowErrors[reg.id] = parsed.error;
      continue;
    }

    operations.push({
      pendaftaranId: reg.id,
      nilaiAkhir: parsed.value,
      hadExisting: Boolean(reg.nilai),
    });
  }

  if (Object.keys(rowErrors).length > 0) {
    return {
      error: "Periksa kembali nilai akhir yang ditandai merah (rentang 0–100).",
      rowErrors,
      values: submittedValues,
    };
  }

  let savedCount = 0;

  await prisma.$transaction(async (tx) => {
    for (const op of operations) {
      if (op.nilaiAkhir === null) {
        if (op.hadExisting) {
          await tx.nilai.deleteMany({
            where: { idPendaftaran: op.pendaftaranId },
          });
          savedCount += 1;
        }
        continue;
      }

      const statusKelulusan = hitungStatusKelulusan(
        op.nilaiAkhir,
        nilaiMinimal,
      );

      await tx.nilai.upsert({
        where: { idPendaftaran: op.pendaftaranId },
        create: {
          idPendaftaran: op.pendaftaranId,
          nilaiAkhir: op.nilaiAkhir,
          statusKelulusan,
        },
        update: {
          nilaiAkhir: op.nilaiAkhir,
          statusKelulusan,
        },
      });
      savedCount += 1;
    }
  });

  revalidatePath("/instruktur");
  revalidatePath("/instruktur/kelas");
  revalidatePath(`/instruktur/kelas/${kelasId}`);
  revalidatePath(`/instruktur/kelas/${kelasId}/nilai`);
  revalidatePath("/peserta/nilai");

  return {
    success:
      savedCount > 0
        ? `Nilai akhir dan status kelulusan untuk ${savedCount} peserta berhasil disimpan.`
        : "Tidak ada perubahan nilai untuk disimpan.",
  };
}
