import { z } from "zod";

export const HARI_OPTIONS = [
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
  "Minggu",
] as const;

export type Hari = (typeof HARI_OPTIONS)[number];

export type KelasActionState = {
  error?: string;
  success?: string;
  fieldErrors?: Record<string, string[]>;
  values?: {
    namaKelas?: string;
    idProgram?: string;
    idInstruktur?: string;
    hari?: string;
    jamMulai?: string;
    jamSelesai?: string;
    kuota?: string;
  };
  resetKey?: number;
};

const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

export const kelasSchema = z
  .object({
    id: z.string().trim().optional(),
    namaKelas: z
      .string()
      .trim()
      .min(2, "Nama kelas minimal 2 karakter.")
      .max(120, "Nama kelas maksimal 120 karakter."),
    idProgram: z.string().trim().min(1, "Program wajib dipilih."),
    idInstruktur: z.string().trim().min(1, "Instruktur wajib dipilih."),
    hari: z.enum(HARI_OPTIONS, { message: "Hari jadwal wajib dipilih." }),
    jamMulai: z
      .string()
      .trim()
      .regex(TIME_REGEX, "Format jam mulai harus HH:MM."),
    jamSelesai: z
      .string()
      .trim()
      .regex(TIME_REGEX, "Format jam selesai harus HH:MM."),
    kuota: z.coerce
      .number({ message: "Kuota harus berupa angka." })
      .int("Kuota harus bilangan bulat.")
      .min(1, "Kuota minimal 1 peserta.")
      .max(1000, "Kuota maksimal 1000 peserta."),
  })
  .refine((data) => data.jamSelesai > data.jamMulai, {
    message: "Jam selesai harus lebih akhir daripada jam mulai.",
    path: ["jamSelesai"],
  });

export const deleteKelasSchema = z.object({
  id: z.string().trim().min(1, "ID kelas tidak valid."),
});
