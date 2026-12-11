import { z } from "zod";

export const emailSchema = z
  .string()
  .trim()
  .min(1, "Email wajib diisi.")
  .email("Format email tidak valid.")
  .transform((value) => value.toLowerCase());

// Kebijakan sandi (D-21): minimal 8 karakter, wajib kombinasi huruf dan angka
export const passwordSchema = z
  .string()
  .min(8, "Kata sandi minimal 8 karakter.")
  .max(72, "Kata sandi maksimal 72 karakter.")
  .regex(/[A-Za-z]/, "Kata sandi harus mengandung minimal satu huruf.")
  .regex(/\d/, "Kata sandi harus mengandung minimal satu angka.");

export const loginSchema = z.object({
  email: emailSchema,
  kataSandi: z.string().min(1, "Kata sandi wajib diisi."),
});

export const registerSchema = z
  .object({
    nama: z
      .string()
      .trim()
      .min(2, "Nama minimal 2 karakter.")
      .max(100, "Nama maksimal 100 karakter."),
    email: emailSchema,
    noHp: z
      .string()
      .trim()
      .max(20, "Nomor HP maksimal 20 karakter.")
      .optional()
      .or(z.literal("")),
    alamat: z
      .string()
      .trim()
      .max(255, "Alamat maksimal 255 karakter.")
      .optional()
      .or(z.literal("")),
    kataSandi: passwordSchema,
    konfirmasiKataSandi: z.string().min(1, "Konfirmasi kata sandi wajib diisi."),
  })
  .refine((data) => data.kataSandi === data.konfirmasiKataSandi, {
    message: "Konfirmasi kata sandi tidak cocok.",
    path: ["konfirmasiKataSandi"],
  });

export const gantiKataSandiSchema = z
  .object({
    kataSandiLama: z.string().min(1, "Kata sandi lama wajib diisi."),
    kataSandiBaru: passwordSchema,
    konfirmasiKataSandi: z.string().min(1, "Konfirmasi kata sandi wajib diisi."),
  })
  .refine((data) => data.kataSandiBaru === data.konfirmasiKataSandi, {
    message: "Konfirmasi kata sandi tidak cocok.",
    path: ["konfirmasiKataSandi"],
  });

export const lupaKataSandiSchema = z.object({
  email: emailSchema,
});

export const resetKataSandiSchema = z
  .object({
    token: z.string().trim().min(32, "Tautan reset tidak valid."),
    kataSandiBaru: passwordSchema,
    konfirmasiKataSandi: z.string().min(1, "Konfirmasi kata sandi wajib diisi."),
  })
  .refine((data) => data.kataSandiBaru === data.konfirmasiKataSandi, {
    message: "Konfirmasi kata sandi tidak cocok.",
    path: ["konfirmasiKataSandi"],
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type GantiKataSandiInput = z.infer<typeof gantiKataSandiSchema>;
export type LupaKataSandiInput = z.infer<typeof lupaKataSandiSchema>;
export type ResetKataSandiInput = z.infer<typeof resetKataSandiSchema>;

export type AuthState = {
  error?: string;
  success?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  values?: Record<string, string>;
};
