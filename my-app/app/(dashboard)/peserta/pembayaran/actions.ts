"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { deleteUploadedFile, saveUploadedFile } from "@/lib/storage";
import {
  uploadBuktiSchema,
  type PaymentActionState,
} from "@/lib/validation/pembayaran";

export async function uploadBuktiTransferAction(
  _prevState: PaymentActionState,
  formData: FormData,
): Promise<PaymentActionState> {
  const session = await requireRole("PESERTA");

  const parsed = uploadBuktiSchema.safeParse({
    idPendaftaran: formData.get("idPendaftaran"),
    tanggalBayar: formData.get("tanggalBayar"),
    jumlahBayar: formData.get("jumlahBayar"),
  });

  if (!parsed.success) {
    return {
      error: "Periksa kembali data pembayaran yang dimasukkan.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const fileEntry = formData.get("buktiTransfer");
  if (!(fileEntry instanceof File) || fileEntry.size === 0) {
    return {
      error: "Berkas bukti transfer wajib diunggah.",
      fieldErrors: {
        buktiTransfer: ["Pilih berkas bukti transfer (PDF, JPG, atau PNG)."],
      },
    };
  }

  const pendaftaran = await prisma.pendaftaran.findFirst({
    where: {
      id: parsed.data.idPendaftaran,
      peserta: { idAkun: session.akunId },
    },
    select: {
      id: true,
      totalTagihan: true,
      statusPembayaran: true,
      kelas: { select: { namaKelas: true } },
      pembayaran: {
        where: { statusVerifikasi: "MENUNGGU" },
        select: { id: true },
      },
    },
  });

  if (!pendaftaran) {
    return { error: "Data pendaftaran tidak ditemukan." };
  }

  if (pendaftaran.statusPembayaran === "LUNAS") {
    return { error: "Pendaftaran kelas ini sudah berstatus Lunas." };
  }

  if (pendaftaran.pembayaran.length > 0) {
    return {
      error:
        "Masih ada bukti transfer yang menunggu verifikasi Admin untuk kelas ini.",
    };
  }

  const totalTagihan = Number(pendaftaran.totalTagihan);
  if (parsed.data.jumlahBayar < totalTagihan) {
    return {
      error: `Jumlah transfer tidak boleh kurang dari total tagihan (Rp ${totalTagihan.toLocaleString("id-ID")}).`,
      fieldErrors: {
        jumlahBayar: ["Jumlah bayar minimal sesuai total tagihan."],
      },
    };
  }

  const saved = await saveUploadedFile({
    file: fileEntry,
    category: "pembayaran",
    ownerId: pendaftaran.id,
  });

  if (!saved.ok) {
    return {
      error: saved.error,
      fieldErrors: { buktiTransfer: [saved.error] },
    };
  }

  try {
    // Sesuai D-18: setiap unggahan/unggah ulang membuat record Pembayaran baru; riwayat lama tetap tersimpan.
    await prisma.pembayaran.create({
      data: {
        idPendaftaran: pendaftaran.id,
        tanggalBayar: new Date(`${parsed.data.tanggalBayar}T00:00:00`),
        jumlahBayar: parsed.data.jumlahBayar,
        metodePembayaran: "TRANSFER",
        buktiTransfer: saved.relativePath,
        statusVerifikasi: "MENUNGGU",
      },
    });
  } catch {
    await deleteUploadedFile(saved.relativePath);
    return { error: "Terjadi kesalahan saat menyimpan data pembayaran." };
  }

  revalidatePath("/peserta");
  revalidatePath("/peserta/pendaftaran");
  revalidatePath("/peserta/pembayaran");
  revalidatePath("/admin");
  revalidatePath("/admin/pendaftaran");
  revalidatePath("/admin/pembayaran/transfer");
  revalidatePath("/admin/pembayaran/tunai");

  return {
    success: `Bukti transfer untuk "${pendaftaran.kelas.namaKelas}" berhasil dikirim dan menunggu verifikasi Admin.`,
    resetKey: Date.now(),
  };
}
