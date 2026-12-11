import type { JenisMateri } from "@prisma/client";
import { prisma } from "@/lib/db";

export type MateriItem = {
  id: string;
  idPertemuan: string;
  judulMateri: string;
  jenisMateri: JenisMateri;
  lokasiMateri: string;
  tanggalUnggah: Date;
};

export type PertemuanWithMateri = {
  id: string;
  nomorPertemuan: number;
  judulPertemuan: string;
  materi: MateriItem[];
};

export type InstrukturClassMaterialsDetail = {
  id: string;
  namaKelas: string;
  namaProgram: string;
  jadwal: string;
  pertemuan: PertemuanWithMateri[];
};

/**
 * Mengambil seluruh pertemuan & materi kelas untuk Instruktur pengampu (anti-IDOR).
 */
export async function getInstrukturClassMaterials(
  kelasId: string,
  instrukturAkunId: string,
): Promise<InstrukturClassMaterialsDetail | null> {
  const kelas = await prisma.kelas.findFirst({
    where: {
      id: kelasId,
      instruktur: { idAkun: instrukturAkunId },
    },
    select: {
      id: true,
      namaKelas: true,
      hari: true,
      jamMulai: true,
      jamSelesai: true,
      program: { select: { namaProgram: true } },
      pertemuan: {
        orderBy: { nomorPertemuan: "asc" },
        select: {
          id: true,
          nomorPertemuan: true,
          judulPertemuan: true,
          materi: {
            orderBy: [{ tanggalUnggah: "asc" }, { id: "asc" }],
            select: {
              id: true,
              idPertemuan: true,
              judulMateri: true,
              jenisMateri: true,
              lokasiMateri: true,
              tanggalUnggah: true,
            },
          },
        },
      },
    },
  });

  if (!kelas) return null;

  return {
    id: kelas.id,
    namaKelas: kelas.namaKelas,
    namaProgram: kelas.program.namaProgram,
    jadwal: `${kelas.hari}, ${kelas.jamMulai}–${kelas.jamSelesai}`,
    pertemuan: kelas.pertemuan,
  };
}

export type PesertaClassMaterialsAccess =
  | {
      allowed: true;
      pendaftaranId: string;
      pertemuan: PertemuanWithMateri[];
    }
  | {
      allowed: false;
      terdaftar: boolean;
      reason: string;
      pertemuan: [];
    };

/**
 * DFD 9.2 / UC-19 (Periksa Akses Materi):
 * Materi kelas hanya dimuat dan dikirim ke Peserta jika status pendaftaran AKTIF dan pembayaran LUNAS.
 */
export async function getPesertaClassMaterialsAccess(
  pesertaAkunId: string,
  kelasId: string,
): Promise<PesertaClassMaterialsAccess> {
  const pendaftaran = await prisma.pendaftaran.findFirst({
    where: {
      idKelas: kelasId,
      peserta: { idAkun: pesertaAkunId },
    },
    select: {
      id: true,
      statusPendaftaran: true,
      statusPembayaran: true,
    },
  });

  if (!pendaftaran) {
    return {
      allowed: false,
      terdaftar: false,
      reason:
        "Daftar kelas ini dan selesaikan pembayaran untuk mengakses seluruh pertemuan dan materi belajar.",
      pertemuan: [],
    };
  }

  if (
    pendaftaran.statusPendaftaran !== "AKTIF" ||
    pendaftaran.statusPembayaran !== "LUNAS"
  ) {
    return {
      allowed: false,
      terdaftar: true,
      reason:
        "Materi kelas terkunci sampai pembayaran Anda terverifikasi oleh Admin dan pendaftaran berstatus Aktif.",
      pertemuan: [],
    };
  }

  const pertemuan = await prisma.pertemuan.findMany({
    where: { idKelas: kelasId },
    orderBy: { nomorPertemuan: "asc" },
    select: {
      id: true,
      nomorPertemuan: true,
      judulPertemuan: true,
      materi: {
        orderBy: [{ tanggalUnggah: "asc" }, { id: "asc" }],
        select: {
          id: true,
          idPertemuan: true,
          judulMateri: true,
          jenisMateri: true,
          lokasiMateri: true,
          tanggalUnggah: true,
        },
      },
    },
  });

  return {
    allowed: true,
    pendaftaranId: pendaftaran.id,
    pertemuan,
  };
}
