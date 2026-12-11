import { z } from "zod";

export type PendaftaranActionState = {
  error?: string;
  success?: string;
  fieldErrors?: Record<string, string[]>;
  resetKey?: number;
};

export const adminManualRegistrationSchema = z.object({
  idPeserta: z.string().trim().min(1, "Peserta wajib dipilih."),
  idKelas: z.string().trim().min(1, "Kelas wajib dipilih."),
});

export const pesertaEnrollSchema = z.object({
  idKelas: z.string().trim().min(1, "Kelas tidak valid."),
});

export const cancelPendaftaranSchema = z.object({
  id: z.string().trim().min(1, "ID pendaftaran tidak valid."),
});
