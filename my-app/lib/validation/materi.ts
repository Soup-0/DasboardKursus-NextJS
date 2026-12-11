import type { JenisMateri } from "@prisma/client";
import { z } from "zod";

export const createPertemuanSchema = z.object({
  kelasId: z.string().min(1, "ID kelas tidak valid."),
  nomorPertemuan: z.coerce
    .number()
    .int("Nomor pertemuan harus berupa bilangan bulat.")
    .min(1, "Nomor pertemuan minimal 1.")
    .max(99, "Nomor pertemuan maksimal 99."),
  judulPertemuan: z
    .string()
    .trim()
    .min(2, "Judul pertemuan wajib diisi minimal 2 karakter.")
    .max(150, "Judul pertemuan maksimal 150 karakter."),
});

export const updatePertemuanSchema = z.object({
  kelasId: z.string().min(1, "ID kelas tidak valid."),
  pertemuanId: z.string().min(1, "ID pertemuan tidak valid."),
  judulPertemuan: z
    .string()
    .trim()
    .min(2, "Judul pertemuan wajib diisi minimal 2 karakter.")
    .max(150, "Judul pertemuan maksimal 150 karakter."),
});

export const deletePertemuanSchema = z.object({
  kelasId: z.string().min(1, "ID kelas tidak valid."),
  pertemuanId: z.string().min(1, "ID pertemuan tidak valid."),
});

export const saveMateriSchema = z.object({
  kelasId: z.string().min(1, "ID kelas tidak valid."),
  materiId: z.string().trim().optional(),
  idPertemuan: z.string().min(1, "Pilih pertemuan terlebih dahulu."),
  judulMateri: z
    .string()
    .trim()
    .min(2, "Judul materi wajib diisi minimal 2 karakter.")
    .max(150, "Judul materi maksimal 150 karakter."),
  jenisMateri: z.enum(["FILE", "TAUTAN"], {
    message: "Pilih jenis materi (Unggah file atau Tautan).",
  }),
  tautanUrl: z.string().trim().optional(),
});

export const deleteMateriSchema = z.object({
  kelasId: z.string().min(1, "ID kelas tidak valid."),
  materiId: z.string().min(1, "ID materi tidak valid."),
});

/**
 * Hanya mengizinkan URL http:// atau https:// untuk mencegah XSS (javascript:/data:).
 */
export function validateSafeHttpUrl(
  raw: string | undefined,
): { ok: true; url: string } | { ok: false; error: string } {
  const value = (raw ?? "").trim();
  if (!value) {
    return { ok: false, error: "URL tautan materi wajib diisi." };
  }
  if (value.length > 500) {
    return { ok: false, error: "URL tautan maksimal 500 karakter." };
  }

  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    return {
      ok: false,
      error: "Format URL tidak valid. Gunakan awalan https:// atau http://.",
    };
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return {
      ok: false,
      error: "Tautan hanya boleh menggunakan protokol https:// atau http://.",
    };
  }

  return { ok: true, url: parsed.toString() };
}

export function getMateriBadgeLabel(
  jenisMateri: JenisMateri,
  lokasiMateri: string,
): string {
  if (jenisMateri === "TAUTAN") return "Tautan";
  const lower = lokasiMateri.toLowerCase();
  if (lower.endsWith(".pdf")) return "PDF";
  if (lower.endsWith(".pptx") || lower.endsWith(".ppt")) return "PPT";
  if (lower.endsWith(".docx") || lower.endsWith(".doc")) return "DOC";
  if (
    lower.endsWith(".png") ||
    lower.endsWith(".jpg") ||
    lower.endsWith(".jpeg")
  ) {
    return "Gambar";
  }
  return "File";
}
