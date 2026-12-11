import { z } from "zod";

export type PaymentActionState = {
  error?: string;
  success?: string;
  fieldErrors?: Record<string, string[]>;
  resetKey?: number;
};

export const uploadBuktiSchema = z.object({
  idPendaftaran: z.string().trim().min(1, "Pilih pendaftaran kelas terlebih dahulu."),
  tanggalBayar: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal bayar wajib diisi."),
  jumlahBayar: z.coerce
    .number({ message: "Jumlah bayar harus berupa angka." })
    .positive("Jumlah bayar harus lebih dari 0.")
    .max(999_999_999, "Jumlah bayar terlalu besar."),
});

export const approveTransferSchema = z.object({
  idPembayaran: z.string().trim().min(1, "ID pembayaran tidak valid."),
});

export const rejectTransferSchema = z.object({
  idPembayaran: z.string().trim().min(1, "ID pembayaran tidak valid."),
  alasanPenolakan: z
    .string()
    .trim()
    .min(5, "Alasan penolakan wajib diisi minimal 5 karakter.")
    .max(300, "Alasan penolakan maksimal 300 karakter."),
});

export const cashPaymentSchema = z.object({
  idPendaftaran: z.string().trim().min(1, "Pendaftaran wajib dipilih."),
  tanggalBayar: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal bayar wajib diisi."),
  jumlahBayar: z.coerce
    .number({ message: "Jumlah bayar harus berupa angka." })
    .positive("Jumlah bayar harus lebih dari 0.")
    .max(999_999_999, "Jumlah bayar terlalu besar."),
});
