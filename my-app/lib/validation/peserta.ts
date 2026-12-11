import { z } from "zod";
import { emailSchema } from "@/lib/validation/auth";

export type PesertaAdminActionState = {
  error?: string;
  success?: string;
  devResetUrl?: string;
  devOutboxFile?: string;
  fieldErrors?: Record<string, string[]>;
  values?: {
    nama?: string;
    email?: string;
    noHp?: string;
    alamat?: string;
  };
  resetKey?: number;
};

export const updatePesertaSchema = z.object({
  id: z.string().trim().min(1, "ID peserta tidak valid."),
  nama: z
    .string()
    .trim()
    .min(2, "Nama peserta minimal 2 karakter.")
    .max(100, "Nama peserta maksimal 100 karakter."),
  email: emailSchema,
  noHp: z
    .string()
    .trim()
    .max(20, "Nomor HP maksimal 20 karakter.")
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  alamat: z
    .string()
    .trim()
    .max(255, "Alamat maksimal 255 karakter.")
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
});

export const resetPesertaPasswordSchema = z.object({
  idAkun: z.string().trim().min(1, "ID akun tidak valid."),
});
