import { Prisma } from "@prisma/client";
import type { BadgeTone } from "@/components/ui/status-badge";
import { prisma } from "@/lib/db";

export type RegistrationDisplayStatus = {
  pendaftaranLabel: string;
  pendaftaranTone: BadgeTone;
  pembayaranLabel: string;
  pembayaranTone: BadgeTone;
  aksiKind: "buka" | "bayar" | "lihat" | "unggah-ulang";
};

export function deriveRegistrationStatus(params: {
  statusPendaftaran: "MENUNGGU" | "AKTIF";
  statusPembayaran: "BELUM_LUNAS" | "LUNAS";
  latestVerifikasi: "MENUNGGU" | "DITERIMA" | "DITOLAK" | null;
}): RegistrationDisplayStatus {
  if (
    params.statusPendaftaran === "AKTIF" &&
    params.statusPembayaran === "LUNAS"
  ) {
    return {
      pendaftaranLabel: "Aktif",
      pendaftaranTone: "success",
      pembayaranLabel: "Terverifikasi",
      pembayaranTone: "success",
      aksiKind: "buka",
    };
  }

  if (params.latestVerifikasi === "MENUNGGU") {
    return {
      pendaftaranLabel: "Menunggu Verifikasi",
      pendaftaranTone: "warning",
      pembayaranLabel: "Menunggu Verifikasi",
      pembayaranTone: "warning",
      aksiKind: "lihat",
    };
  }

  if (params.latestVerifikasi === "DITOLAK") {
    return {
      pendaftaranLabel: "Menunggu Pembayaran",
      pendaftaranTone: "warning",
      pembayaranLabel: "Ditolak",
      pembayaranTone: "danger",
      aksiKind: "unggah-ulang",
    };
  }

  return {
    pendaftaranLabel: "Menunggu Pembayaran",
    pendaftaranTone: "warning",
    pembayaranLabel: "Belum Dibayar",
    pembayaranTone: "info",
    aksiKind: "bayar",
  };
}

export type AdminRegistrationItem = {
  id: string;
  pesertaNama: string;
  pesertaEmail: string;
  kelasNama: string;
  programNama: string;
  tanggalDaftar: Date;
  totalTagihan: number;
  status: RegistrationDisplayStatus;
  canCancel: boolean;
};

export type AdminRegistrationClassOption = {
  id: string;
  namaKelas: string;
  namaProgram: string;
  kuota: number;
  jumlahPendaftar: number;
  sisaKuota: number;
};

export async function listRegistrationsForAdmin(): Promise<
  AdminRegistrationItem[]
> {
  const rows = await prisma.pendaftaran.findMany({
    orderBy: { tanggalDaftar: "desc" },
    select: {
      id: true,
      tanggalDaftar: true,
      totalTagihan: true,
      statusPendaftaran: true,
      statusPembayaran: true,
      peserta: {
        select: {
          akun: { select: { nama: true, email: true } },
        },
      },
      kelas: {
        select: {
          namaKelas: true,
          program: { select: { namaProgram: true } },
        },
      },
      pembayaran: {
        orderBy: { id: "desc" },
        take: 1,
        select: { statusVerifikasi: true },
      },
      _count: {
        select: { pembayaran: true },
      },
      nilai: { select: { id: true } },
      sertifikat: { select: { id: true } },
    },
  });

  return rows.map((row) => ({
    id: row.id,
    pesertaNama: row.peserta.akun.nama,
    pesertaEmail: row.peserta.akun.email,
    kelasNama: row.kelas.namaKelas,
    programNama: row.kelas.program.namaProgram,
    tanggalDaftar: row.tanggalDaftar,
    totalTagihan: Number(row.totalTagihan),
    status: deriveRegistrationStatus({
      statusPendaftaran: row.statusPendaftaran,
      statusPembayaran: row.statusPembayaran,
      latestVerifikasi: row.pembayaran[0]?.statusVerifikasi ?? null,
    }),
    canCancel:
      row.statusPendaftaran === "MENUNGGU" &&
      row.statusPembayaran === "BELUM_LUNAS" &&
      row._count.pembayaran === 0 &&
      row.nilai === null &&
      row.sertifikat === null,
  }));
}

export async function listClassesForRegistrationOption(): Promise<
  AdminRegistrationClassOption[]
> {
  const rows = await prisma.kelas.findMany({
    orderBy: { namaKelas: "asc" },
    select: {
      id: true,
      namaKelas: true,
      kuota: true,
      jumlahPendaftar: true,
      program: { select: { namaProgram: true } },
    },
  });

  return rows.map((row) => ({
    id: row.id,
    namaKelas: row.namaKelas,
    namaProgram: row.program.namaProgram,
    kuota: row.kuota,
    jumlahPendaftar: row.jumlahPendaftar,
    sisaKuota: Math.max(0, row.kuota - row.jumlahPendaftar),
  }));
}

export type AvailableClassItem = {
  id: string;
  namaKelas: string;
  idProgram: string;
  namaProgram: string;
  deskripsiProgram: string | null;
  biaya: number;
  nilaiMinimal: number;
  namaInstruktur: string;
  hari: string;
  jamMulai: string;
  jamSelesai: string;
  kuota: number;
  jumlahPendaftar: number;
  sisaKuota: number;
  sudahTerdaftar: boolean;
};

export async function listAvailableClassesForPeserta(
  akunId: string,
): Promise<AvailableClassItem[]> {
  const peserta = await prisma.peserta.findUnique({
    where: { idAkun: akunId },
    select: {
      id: true,
      pendaftaran: { select: { idKelas: true } },
    },
  });

  const enrolledClassIds = new Set(
    peserta?.pendaftaran.map((item) => item.idKelas) ?? [],
  );

  const rows = await prisma.kelas.findMany({
    orderBy: { namaKelas: "asc" },
    select: {
      id: true,
      namaKelas: true,
      idProgram: true,
      hari: true,
      jamMulai: true,
      jamSelesai: true,
      kuota: true,
      jumlahPendaftar: true,
      program: {
        select: {
          namaProgram: true,
          deskripsi: true,
          biaya: true,
          nilaiMinimal: true,
        },
      },
      instruktur: {
        select: {
          akun: { select: { nama: true } },
        },
      },
    },
  });

  return rows.map((row) => ({
    id: row.id,
    namaKelas: row.namaKelas,
    idProgram: row.idProgram,
    namaProgram: row.program.namaProgram,
    deskripsiProgram: row.program.deskripsi,
    biaya: Number(row.program.biaya),
    nilaiMinimal: Number(row.program.nilaiMinimal),
    namaInstruktur: row.instruktur.akun.nama,
    hari: row.hari,
    jamMulai: row.jamMulai,
    jamSelesai: row.jamSelesai,
    kuota: row.kuota,
    jumlahPendaftar: row.jumlahPendaftar,
    sisaKuota: Math.max(0, row.kuota - row.jumlahPendaftar),
    sudahTerdaftar: enrolledClassIds.has(row.id),
  }));
}

export async function getAvailableClassDetailForPeserta(
  akunId: string,
  kelasId: string,
): Promise<AvailableClassItem | null> {
  const [peserta, row] = await Promise.all([
    prisma.peserta.findUnique({
      where: { idAkun: akunId },
      select: { id: true },
    }),
    prisma.kelas.findUnique({
      where: { id: kelasId },
      select: {
        id: true,
        namaKelas: true,
        idProgram: true,
        hari: true,
        jamMulai: true,
        jamSelesai: true,
        kuota: true,
        jumlahPendaftar: true,
        program: {
          select: {
            namaProgram: true,
            deskripsi: true,
            biaya: true,
            nilaiMinimal: true,
          },
        },
        instruktur: {
          select: {
            akun: { select: { nama: true } },
          },
        },
      },
    }),
  ]);

  if (!row) return null;

  const existing = peserta
    ? await prisma.pendaftaran.findUnique({
        where: {
          idPeserta_idKelas: {
            idPeserta: peserta.id,
            idKelas: row.id,
          },
        },
        select: { id: true },
      })
    : null;

  return {
    id: row.id,
    namaKelas: row.namaKelas,
    idProgram: row.idProgram,
    namaProgram: row.program.namaProgram,
    deskripsiProgram: row.program.deskripsi,
    biaya: Number(row.program.biaya),
    nilaiMinimal: Number(row.program.nilaiMinimal),
    namaInstruktur: row.instruktur.akun.nama,
    hari: row.hari,
    jamMulai: row.jamMulai,
    jamSelesai: row.jamSelesai,
    kuota: row.kuota,
    jumlahPendaftar: row.jumlahPendaftar,
    sisaKuota: Math.max(0, row.kuota - row.jumlahPendaftar),
    sudahTerdaftar: Boolean(existing),
  };
}

export type PesertaRegistrationItem = {
  id: string;
  idKelas: string;
  namaKelas: string;
  namaProgram: string;
  jadwal: string;
  tanggalDaftar: Date;
  totalTagihan: number;
  status: RegistrationDisplayStatus;
};

export async function listRegistrationsForPeserta(
  akunId: string,
): Promise<PesertaRegistrationItem[]> {
  const peserta = await prisma.peserta.findUnique({
    where: { idAkun: akunId },
    select: { id: true },
  });

  if (!peserta) return [];

  const rows = await prisma.pendaftaran.findMany({
    where: { idPeserta: peserta.id },
    orderBy: { tanggalDaftar: "desc" },
    select: {
      id: true,
      idKelas: true,
      tanggalDaftar: true,
      totalTagihan: true,
      statusPendaftaran: true,
      statusPembayaran: true,
      kelas: {
        select: {
          namaKelas: true,
          hari: true,
          jamMulai: true,
          jamSelesai: true,
          program: { select: { namaProgram: true } },
        },
      },
      pembayaran: {
        orderBy: { id: "desc" },
        take: 1,
        select: { statusVerifikasi: true },
      },
    },
  });

  return rows.map((row) => ({
    id: row.id,
    idKelas: row.idKelas,
    namaKelas: row.kelas.namaKelas,
    namaProgram: row.kelas.program.namaProgram,
    jadwal: `${row.kelas.hari}, ${row.kelas.jamMulai}–${row.kelas.jamSelesai}`,
    tanggalDaftar: row.tanggalDaftar,
    totalTagihan: Number(row.totalTagihan),
    status: deriveRegistrationStatus({
      statusPendaftaran: row.statusPendaftaran,
      statusPembayaran: row.statusPembayaran,
      latestVerifikasi: row.pembayaran[0]?.statusVerifikasi ?? null,
    }),
  }));
}

export type CreateRegistrationResult =
  | {
      ok: true;
      pendaftaranId: string;
      pesertaNama: string;
      kelasNama: string;
    }
  | {
      ok: false;
      error: string;
    };

/**
 * Transaksi pendaftaran atomik (D-10 & D-11):
 * - Memastikan peserta & kelas ada.
 * - Menolak duplikasi (idPeserta, idKelas).
 * - Menolak bila kuota kelas penuh (jumlahPendaftar >= kuota) secara atomik.
 * - Menyalin biaya program ke totalTagihan & menambah jumlahPendaftar.
 */
export async function createPendaftaranTransactional(params: {
  idPeserta: string;
  idKelas: string;
}): Promise<CreateRegistrationResult> {
  try {
    return await prisma.$transaction(async (tx) => {
      const [peserta, kelas] = await Promise.all([
        tx.peserta.findUnique({
          where: { id: params.idPeserta },
          select: { id: true, akun: { select: { nama: true } } },
        }),
        tx.kelas.findUnique({
          where: { id: params.idKelas },
          select: {
            id: true,
            namaKelas: true,
            kuota: true,
            jumlahPendaftar: true,
            program: { select: { biaya: true } },
          },
        }),
      ]);

      if (!peserta) {
        return { ok: false, error: "Data peserta tidak ditemukan." };
      }

      if (!kelas) {
        return { ok: false, error: "Data kelas tidak ditemukan." };
      }

      const duplicate = await tx.pendaftaran.findUnique({
        where: {
          idPeserta_idKelas: {
            idPeserta: peserta.id,
            idKelas: kelas.id,
          },
        },
        select: { id: true },
      });

      if (duplicate) {
        return {
          ok: false,
          error: `Peserta "${peserta.akun.nama}" sudah terdaftar pada kelas "${kelas.namaKelas}".`,
        };
      }

      // Pembaruan bersyarat atomik untuk mencegah race condition pada kuota
      const updated = await tx.kelas.updateMany({
        where: {
          id: kelas.id,
          jumlahPendaftar: { lt: kelas.kuota },
        },
        data: {
          jumlahPendaftar: { increment: 1 },
        },
      });

      if (updated.count === 0) {
        return {
          ok: false,
          error: `Kuota kelas "${kelas.namaKelas}" sudah penuh.`,
        };
      }

      const created = await tx.pendaftaran.create({
        data: {
          idPeserta: peserta.id,
          idKelas: kelas.id,
          totalTagihan: kelas.program.biaya,
          statusPendaftaran: "MENUNGGU",
          statusPembayaran: "BELUM_LUNAS",
        },
        select: { id: true },
      });

      return {
        ok: true,
        pendaftaranId: created.id,
        pesertaNama: peserta.akun.nama,
        kelasNama: kelas.namaKelas,
      };
    });
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      return {
        ok: false,
        error: "Peserta sudah terdaftar pada kelas ini.",
      };
    }
    return {
      ok: false,
      error: "Terjadi kesalahan saat memproses pendaftaran kelas.",
    };
  }
}

export async function cancelPendaftaranTransactional(
  pendaftaranId: string,
): Promise<{ ok: true; label: string } | { ok: false; error: string }> {
  try {
    return await prisma.$transaction(async (tx) => {
      const row = await tx.pendaftaran.findUnique({
        where: { id: pendaftaranId },
        select: {
          id: true,
          idKelas: true,
          statusPendaftaran: true,
          statusPembayaran: true,
          peserta: { select: { akun: { select: { nama: true } } } },
          kelas: { select: { namaKelas: true, jumlahPendaftar: true } },
          _count: { select: { pembayaran: true } },
          nilai: { select: { id: true } },
          sertifikat: { select: { id: true } },
        },
      });

      if (!row) {
        return { ok: false, error: "Data pendaftaran tidak ditemukan." };
      }

      if (
        row.statusPendaftaran !== "MENUNGGU" ||
        row.statusPembayaran !== "BELUM_LUNAS" ||
        row._count.pembayaran > 0 ||
        row.nilai !== null ||
        row.sertifikat !== null
      ) {
        return {
          ok: false,
          error:
            "Pendaftaran yang sudah aktif atau memiliki pembayaran/nilai/sertifikat tidak dapat dibatalkan.",
        };
      }

      await tx.pendaftaran.delete({ where: { id: row.id } });

      if (row.kelas.jumlahPendaftar > 0) {
        await tx.kelas.update({
          where: { id: row.idKelas },
          data: { jumlahPendaftar: { decrement: 1 } },
        });
      }

      return {
        ok: true,
        label: `${row.peserta.akun.nama} (${row.kelas.namaKelas})`,
      };
    });
  } catch {
    return {
      ok: false,
      error: "Terjadi kesalahan saat membatalkan pendaftaran.",
    };
  }
}
