"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/session";
import {
  approveTransferSchema,
  rejectTransferSchema,
  type PaymentActionState,
} from "@/lib/validation/pembayaran";

function revalidatePaymentPaths() {
  revalidatePath("/admin");
  revalidatePath("/admin/pendaftaran");
  revalidatePath("/admin/pembayaran/transfer");
  revalidatePath("/admin/pembayaran/tunai");
  revalidatePath("/peserta");
  revalidatePath("/peserta/pendaftaran");
  revalidatePath("/peserta/pembayaran");
  revalidatePath("/instruktur");
  revalidatePath("/instruktur/kelas");
  revalidatePath("/pimpinan");
}

export async function approveTransferAction(
  _prevState: PaymentActionState,
  formData: FormData,
): Promise<PaymentActionState> {
  const session = await requireRole("ADMIN");

  const parsed = approveTransferSchema.safeParse({
    idPembayaran: formData.get("idPembayaran"),
  });

  if (!parsed.success) {
    return { error: "ID pembayaran tidak valid." };
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const payment = await tx.pembayaran.findUnique({
        where: { id: parsed.data.idPembayaran },
        select: {
          id: true,
          idPendaftaran: true,
          statusVerifikasi: true,
          pendaftaran: {
            select: {
              peserta: { select: { akun: { select: { nama: true } } } },
              kelas: { select: { namaKelas: true } },
            },
          },
        },
      });

      if (!payment) {
        return { ok: false as const, error: "Data pembayaran tidak ditemukan." };
      }

      if (payment.statusVerifikasi !== "MENUNGGU") {
        return {
          ok: false as const,
          error: "Pembayaran ini sudah diproses sebelumnya.",
        };
      }

      const now = new Date();

      await tx.pembayaran.update({
        where: { id: payment.id },
        data: {
          statusVerifikasi: "DITERIMA",
          alasanPenolakan: null,
          idAkunVerifikator: session.akunId,
          tanggalVerifikasi: now,
        },
      });

      // UC-26 / DFD 3.4: perbarui status pembayaran & aktifkan pendaftaran
      await tx.pendaftaran.update({
        where: { id: payment.idPendaftaran },
        data: {
          statusPembayaran: "LUNAS",
          statusPendaftaran: "AKTIF",
        },
      });

      return {
        ok: true as const,
        label: `${payment.pendaftaran.peserta.akun.nama} (${payment.pendaftaran.kelas.namaKelas})`,
      };
    });

    if (!result.ok) {
      return { error: result.error };
    }

    revalidatePaymentPaths();

    return {
      success: `Transfer ${result.label} diterima. Status pembayaran kini Terverifikasi dan pendaftaran Aktif.`,
      resetKey: Date.now(),
    };
  } catch {
    return { error: "Terjadi kesalahan saat menerima pembayaran." };
  }
}

export async function rejectTransferAction(
  _prevState: PaymentActionState,
  formData: FormData,
): Promise<PaymentActionState> {
  const session = await requireRole("ADMIN");

  const parsed = rejectTransferSchema.safeParse({
    idPembayaran: formData.get("idPembayaran"),
    alasanPenolakan: formData.get("alasanPenolakan"),
  });

  if (!parsed.success) {
    return {
      error: "Alasan penolakan wajib diisi minimal 5 karakter.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const payment = await tx.pembayaran.findUnique({
        where: { id: parsed.data.idPembayaran },
        select: {
          id: true,
          statusVerifikasi: true,
          pendaftaran: {
            select: {
              peserta: { select: { akun: { select: { nama: true } } } },
              kelas: { select: { namaKelas: true } },
            },
          },
        },
      });

      if (!payment) {
        return { ok: false as const, error: "Data pembayaran tidak ditemukan." };
      }

      if (payment.statusVerifikasi !== "MENUNGGU") {
        return {
          ok: false as const,
          error: "Pembayaran ini sudah diproses sebelumnya.",
        };
      }

      await tx.pembayaran.update({
        where: { id: payment.id },
        data: {
          statusVerifikasi: "DITOLAK",
          alasanPenolakan: parsed.data.alasanPenolakan,
          idAkunVerifikator: session.akunId,
          tanggalVerifikasi: new Date(),
        },
      });

      return {
        ok: true as const,
        label: `${payment.pendaftaran.peserta.akun.nama} (${payment.pendaftaran.kelas.namaKelas})`,
      };
    });

    if (!result.ok) {
      return { error: result.error };
    }

    revalidatePaymentPaths();

    return {
      success: `Transfer ${result.label} ditolak. Peserta dapat melihat alasan dan mengunggah ulang bukti baru.`,
      resetKey: Date.now(),
    };
  } catch {
    return { error: "Terjadi kesalahan saat menolak pembayaran." };
  }
}
