"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/session";
import {
  cashPaymentSchema,
  type PaymentActionState,
} from "@/lib/validation/pembayaran";

export async function recordCashPaymentAction(
  _prevState: PaymentActionState,
  formData: FormData,
): Promise<PaymentActionState> {
  const session = await requireRole("ADMIN");

  const parsed = cashPaymentSchema.safeParse({
    idPendaftaran: formData.get("idPendaftaran"),
    tanggalBayar: formData.get("tanggalBayar"),
    jumlahBayar: formData.get("jumlahBayar"),
  });

  if (!parsed.success) {
    return {
      error: "Periksa kembali data pembayaran tunai yang dimasukkan.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const pendaftaran = await tx.pendaftaran.findUnique({
        where: { id: parsed.data.idPendaftaran },
        select: {
          id: true,
          totalTagihan: true,
          statusPembayaran: true,
          peserta: { select: { akun: { select: { nama: true } } } },
          kelas: { select: { namaKelas: true } },
        },
      });

      if (!pendaftaran) {
        return { ok: false as const, error: "Pendaftaran tidak ditemukan." };
      }

      if (pendaftaran.statusPembayaran === "LUNAS") {
        return {
          ok: false as const,
          error: "Pendaftaran ini sudah berstatus Lunas.",
        };
      }

      const totalTagihan = Number(pendaftaran.totalTagihan);
      if (parsed.data.jumlahBayar < totalTagihan) {
        return {
          ok: false as const,
          error: `Jumlah bayar minimal sesuai total tagihan (Rp ${totalTagihan.toLocaleString("id-ID")}).`,
        };
      }

      const now = new Date();

      // Tutup transfer MENUNGGU yang belum diproses agar tidak menggantung di AD6
      await tx.pembayaran.updateMany({
        where: {
          idPendaftaran: pendaftaran.id,
          statusVerifikasi: "MENUNGGU",
        },
        data: {
          statusVerifikasi: "DITOLAK",
          alasanPenolakan: "Dialihkan ke pembayaran tunai oleh Admin.",
          idAkunVerifikator: session.akunId,
          tanggalVerifikasi: now,
        },
      });

      await tx.pembayaran.create({
        data: {
          idPendaftaran: pendaftaran.id,
          idAkunVerifikator: session.akunId,
          tanggalBayar: new Date(`${parsed.data.tanggalBayar}T00:00:00`),
          jumlahBayar: parsed.data.jumlahBayar,
          metodePembayaran: "TUNAI",
          statusVerifikasi: "DITERIMA",
          tanggalVerifikasi: now,
        },
      });

      // UC-26 / DFD 3.4: otomatis Terverifikasi dan pendaftaran Aktif
      await tx.pendaftaran.update({
        where: { id: pendaftaran.id },
        data: {
          statusPembayaran: "LUNAS",
          statusPendaftaran: "AKTIF",
        },
      });

      return {
        ok: true as const,
        label: `${pendaftaran.peserta.akun.nama} (${pendaftaran.kelas.namaKelas})`,
      };
    });

    if (!result.ok) {
      return { error: result.error };
    }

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

    return {
      success: `Pembayaran tunai ${result.label} berhasil dicatat. Status pembayaran Terverifikasi dan pendaftaran Aktif.`,
      resetKey: Date.now(),
    };
  } catch {
    return { error: "Terjadi kesalahan saat mencatat pembayaran tunai." };
  }
}
