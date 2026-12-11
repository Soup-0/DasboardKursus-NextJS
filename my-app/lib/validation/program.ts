import { z } from "zod";

export type ProgramActionState = {
  error?: string;
  success?: string;
  fieldErrors?: Record<string, string[]>;
  values?: {
    namaProgram?: string;
    deskripsi?: string;
    biaya?: string;
    nilaiMinimal?: string;
  };
  resetKey?: number;
};

export const programSchema = z.object({
  id: z.string().trim().optional(),
  namaProgram: z
    .string()
    .trim()
    .min(2, "Nama program minimal 2 karakter.")
    .max(120, "Nama program maksimal 120 karakter."),
  deskripsi: z
    .string()
    .trim()
    .max(500, "Deskripsi maksimal 500 karakter.")
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  biaya: z.coerce
    .number({ message: "Biaya harus berupa angka." })
    .min(0, "Biaya tidak boleh negatif.")
    .max(999_999_999, "Biaya terlalu besar."),
  nilaiMinimal: z.coerce
    .number({ message: "Nilai minimal harus berupa angka." })
    .min(0, "Nilai minimal antara 0 hingga 100.")
    .max(100, "Nilai minimal antara 0 hingga 100."),
});

export const deleteProgramSchema = z.object({
  id: z.string().trim().min(1, "ID program tidak valid."),
});
