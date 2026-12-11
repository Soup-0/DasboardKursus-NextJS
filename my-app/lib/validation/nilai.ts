import type { StatusKelulusan } from "@prisma/client";
import { z } from "zod";

export const gradeEntrySchema = z.object({
  pendaftaranId: z.string().min(1, "ID pendaftaran tidak valid."),
  nilaiRaw: z.string().trim(),
});

export const saveClassGradesSchema = z.object({
  kelasId: z.string().min(1, "ID kelas tidak valid."),
  entries: z.array(gradeEntrySchema).min(1, "Tidak ada data peserta untuk disimpan."),
});

export function parseNilaiAkhir(
  raw: string,
): { ok: true; value: number | null } | { ok: false; error: string } {
  const trimmed = raw.trim().replace(",", ".");
  if (trimmed === "") {
    return { ok: true, value: null };
  }

  if (!/^\d{1,3}(\.\d{1,2})?$/.test(trimmed)) {
    return {
      ok: false,
      error: "Nilai harus berupa angka 0 sampai 100 (maksimal 2 desimal).",
    };
  }

  const numeric = Number(trimmed);
  if (!Number.isFinite(numeric) || numeric < 0 || numeric > 100) {
    return {
      ok: false,
      error: "Nilai akhir harus berada di rentang 0 sampai 100.",
    };
  }

  return { ok: true, value: Number(numeric.toFixed(2)) };
}

/**
 * DFD 5.3 / UC-05 / D-08:
 * Kelulusan dihitung otomatis: LULUS jika nilaiAkhir >= nilaiMinimal program.
 */
export function hitungStatusKelulusan(
  nilaiAkhir: number,
  nilaiMinimal: number,
): StatusKelulusan {
  return nilaiAkhir >= nilaiMinimal ? "LULUS" : "TIDAK_LULUS";
}

export function formatNilaiAngka(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "—";
  }
  return Number.isInteger(value)
    ? String(value)
    : value.toFixed(2).replace(/\.?0+$/, "");
}
