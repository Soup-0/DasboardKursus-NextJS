import { z } from "zod";

export const requestCertificateSchema = z.object({
  pendaftaranId: z.string().min(1, "ID pendaftaran tidak valid."),
});

export const approveCertificateSchema = z.object({
  sertifikatId: z.string().min(1, "ID pengajuan sertifikat tidak valid."),
});

export const rejectCertificateSchema = z.object({
  sertifikatId: z.string().min(1, "ID pengajuan sertifikat tidak valid."),
  alasanPenolakan: z
    .string()
    .trim()
    .min(5, "Alasan penolakan wajib diisi minimal 5 karakter.")
    .max(300, "Alasan penolakan maksimal 300 karakter."),
});
