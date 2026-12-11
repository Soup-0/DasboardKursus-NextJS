import { z } from "zod";
import { emailSchema, passwordSchema } from "@/lib/validation/auth";

export type InstrukturActionState = {
  error?: string;
  success?: string;
  devResetUrl?: string;
  devOutboxFile?: string;
  fieldErrors?: Record<string, string[]>;
  values?: {
    nama?: string;
    keahlian?: string;
    noHp?: string;
    email?: string;
  };
  resetKey?: number;
};

export const instrukturSchema = z
  .object({
    id: z.string().trim().optional(),
    nama: z
      .string()
      .trim()
      .min(2, "Nama instruktur minimal 2 karakter.")
      .max(100, "Nama instruktur maksimal 100 karakter."),
    keahlian: z
      .string()
      .trim()
      .max(120, "Keahlian maksimal 120 karakter.")
      .optional()
      .transform((v) => (v && v.length > 0 ? v : null)),
    noHp: z
      .string()
      .trim()
      .max(20, "Nomor HP maksimal 20 karakter.")
      .optional()
      .transform((v) => (v && v.length > 0 ? v : null)),
    email: emailSchema,
    kataSandiAwal: z
      .string()
      .optional()
      .transform((v) => (v && v.length > 0 ? v : undefined)),
  })
  .superRefine((data, ctx) => {
    if (data.kataSandiAwal !== undefined) {
      const check = passwordSchema.safeParse(data.kataSandiAwal);
      if (!check.success) {
        for (const issue of check.error.issues) {
          ctx.addIssue({
            code: "custom",
            path: ["kataSandiAwal"],
            message: issue.message,
          });
        }
      }
    }
  });

export const deleteInstrukturSchema = z.object({
  id: z.string().trim().min(1, "ID instruktur tidak valid."),
});

export const adminResetPasswordSchema = z.object({
  idAkun: z.string().trim().min(1, "Akun wajib dipilih."),
});
