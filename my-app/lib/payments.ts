import { prisma } from "@/lib/db";
import { isImagePath } from "@/lib/storage";

export type PesertaUnpaidRegistration = {
  id: string;
  namaKelas: string;
  namaProgram: string;
  totalTagihan: number;
  hasPendingTransfer: boolean;
  lastRejectionReason: string | null;
};

export type PesertaPaymentHistoryItem = {
  id: string;
  namaKelas: string;
  namaProgram: string;
  tanggalBayar: Date | null;
  jumlahBayar: number;
  metodePembayaran: string;
  buktiUrl: string | null;
  buktiIsImage: boolean;
  statusVerifikasi: "MENUNGGU" | "DITERIMA" | "DITOLAK";
  alasanPenolakan: string | null;
  tanggalVerifikasi: Date | null;
};

export async function getPesertaPaymentsData(akunId: string): Promise<{
  unpaidRegistrations: PesertaUnpaidRegistration[];
  history: PesertaPaymentHistoryItem[];
}> {
  const peserta = await prisma.peserta.findUnique({
    where: { idAkun: akunId },
    select: { id: true },
  });

  if (!peserta) {
    return { unpaidRegistrations: [], history: [] };
  }

  const [registrations, payments] = await Promise.all([
    prisma.pendaftaran.findMany({
      where: {
        idPeserta: peserta.id,
        statusPembayaran: "BELUM_LUNAS",
      },
      orderBy: { tanggalDaftar: "desc" },
      select: {
        id: true,
        totalTagihan: true,
        kelas: {
          select: {
            namaKelas: true,
            program: { select: { namaProgram: true } },
          },
        },
        pembayaran: {
          orderBy: { id: "desc" },
          select: {
            statusVerifikasi: true,
            alasanPenolakan: true,
          },
        },
      },
    }),
    prisma.pembayaran.findMany({
      where: {
        pendaftaran: { idPeserta: peserta.id },
      },
      orderBy: [{ tanggalBayar: "desc" }, { id: "desc" }],
      select: {
        id: true,
        tanggalBayar: true,
        jumlahBayar: true,
        metodePembayaran: true,
        buktiTransfer: true,
        statusVerifikasi: true,
        alasanPenolakan: true,
        tanggalVerifikasi: true,
        pendaftaran: {
          select: {
            kelas: {
              select: {
                namaKelas: true,
                program: { select: { namaProgram: true } },
              },
            },
          },
        },
      },
    }),
  ]);

  return {
    unpaidRegistrations: registrations.map((reg) => {
      const hasPendingTransfer = reg.pembayaran.some(
        (p) => p.statusVerifikasi === "MENUNGGU",
      );
      const latest = reg.pembayaran[0];
      const lastRejectionReason =
        latest?.statusVerifikasi === "DITOLAK"
          ? (latest.alasanPenolakan ?? "Bukti transfer ditolak oleh Admin.")
          : null;

      return {
        id: reg.id,
        namaKelas: reg.kelas.namaKelas,
        namaProgram: reg.kelas.program.namaProgram,
        totalTagihan: Number(reg.totalTagihan),
        hasPendingTransfer,
        lastRejectionReason,
      };
    }),
    history: payments.map((item) => ({
      id: item.id,
      namaKelas: item.pendaftaran.kelas.namaKelas,
      namaProgram: item.pendaftaran.kelas.program.namaProgram,
      tanggalBayar: item.tanggalBayar,
      jumlahBayar: Number(item.jumlahBayar),
      metodePembayaran: item.metodePembayaran,
      buktiUrl: item.buktiTransfer ? `/api/uploads/${item.buktiTransfer}` : null,
      buktiIsImage: isImagePath(item.buktiTransfer),
      statusVerifikasi: item.statusVerifikasi,
      alasanPenolakan: item.alasanPenolakan,
      tanggalVerifikasi: item.tanggalVerifikasi,
    })),
  };
}

export type PendingTransferItem = {
  id: string;
  idPendaftaran: string;
  pesertaNama: string;
  pesertaEmail: string;
  kelasNama: string;
  programNama: string;
  tanggalBayar: Date | null;
  jumlahBayar: number;
  totalTagihan: number;
  buktiUrl: string | null;
  buktiIsImage: boolean;
};

export type VerifiedTransferHistoryItem = {
  id: string;
  pesertaNama: string;
  kelasNama: string;
  tanggalBayar: Date | null;
  jumlahBayar: number;
  statusVerifikasi: "DITERIMA" | "DITOLAK";
  alasanPenolakan: string | null;
  verifikatorNama: string | null;
  tanggalVerifikasi: Date | null;
};

export async function getAdminTransferData(): Promise<{
  pending: PendingTransferItem[];
  recentHistory: VerifiedTransferHistoryItem[];
}> {
  const [pendingRows, historyRows] = await Promise.all([
    prisma.pembayaran.findMany({
      where: {
        metodePembayaran: "TRANSFER",
        statusVerifikasi: "MENUNGGU",
      },
      orderBy: [{ tanggalBayar: "asc" }, { id: "asc" }],
      select: {
        id: true,
        idPendaftaran: true,
        tanggalBayar: true,
        jumlahBayar: true,
        buktiTransfer: true,
        pendaftaran: {
          select: {
            totalTagihan: true,
            peserta: {
              select: { akun: { select: { nama: true, email: true } } },
            },
            kelas: {
              select: {
                namaKelas: true,
                program: { select: { namaProgram: true } },
              },
            },
          },
        },
      },
    }),
    prisma.pembayaran.findMany({
      where: {
        metodePembayaran: "TRANSFER",
        statusVerifikasi: { in: ["DITERIMA", "DITOLAK"] },
      },
      orderBy: [{ tanggalVerifikasi: "desc" }, { id: "desc" }],
      take: 15,
      select: {
        id: true,
        tanggalBayar: true,
        jumlahBayar: true,
        statusVerifikasi: true,
        alasanPenolakan: true,
        tanggalVerifikasi: true,
        verifikator: { select: { nama: true } },
        pendaftaran: {
          select: {
            peserta: { select: { akun: { select: { nama: true } } } },
            kelas: { select: { namaKelas: true } },
          },
        },
      },
    }),
  ]);

  return {
    pending: pendingRows.map((row) => ({
      id: row.id,
      idPendaftaran: row.idPendaftaran,
      pesertaNama: row.pendaftaran.peserta.akun.nama,
      pesertaEmail: row.pendaftaran.peserta.akun.email,
      kelasNama: row.pendaftaran.kelas.namaKelas,
      programNama: row.pendaftaran.kelas.program.namaProgram,
      tanggalBayar: row.tanggalBayar,
      jumlahBayar: Number(row.jumlahBayar),
      totalTagihan: Number(row.pendaftaran.totalTagihan),
      buktiUrl: row.buktiTransfer ? `/api/uploads/${row.buktiTransfer}` : null,
      buktiIsImage: isImagePath(row.buktiTransfer),
    })),
    recentHistory: historyRows.map((row) => ({
      id: row.id,
      pesertaNama: row.pendaftaran.peserta.akun.nama,
      kelasNama: row.pendaftaran.kelas.namaKelas,
      tanggalBayar: row.tanggalBayar,
      jumlahBayar: Number(row.jumlahBayar),
      statusVerifikasi:
        row.statusVerifikasi === "DITERIMA" ? "DITERIMA" : "DITOLAK",
      alasanPenolakan: row.alasanPenolakan,
      verifikatorNama: row.verifikator?.nama ?? null,
      tanggalVerifikasi: row.tanggalVerifikasi,
    })),
  };
}

export type CashPaymentItem = {
  id: string;
  tanggalBayar: Date | null;
  pesertaNama: string;
  kelasNama: string;
  jumlahBayar: number;
  dicatatOleh: string;
};

export type UnpaidRegistrationOption = {
  id: string;
  pesertaNama: string;
  kelasNama: string;
  totalTagihan: number;
};

export async function getAdminCashData(): Promise<{
  cashPayments: CashPaymentItem[];
  unpaidOptions: UnpaidRegistrationOption[];
}> {
  const [cashRows, unpaidRows] = await Promise.all([
    prisma.pembayaran.findMany({
      where: { metodePembayaran: "TUNAI" },
      orderBy: [{ tanggalBayar: "desc" }, { id: "desc" }],
      select: {
        id: true,
        tanggalBayar: true,
        jumlahBayar: true,
        verifikator: { select: { nama: true } },
        pendaftaran: {
          select: {
            peserta: { select: { akun: { select: { nama: true } } } },
            kelas: { select: { namaKelas: true } },
          },
        },
      },
    }),
    prisma.pendaftaran.findMany({
      where: { statusPembayaran: "BELUM_LUNAS" },
      orderBy: { tanggalDaftar: "desc" },
      select: {
        id: true,
        totalTagihan: true,
        peserta: { select: { akun: { select: { nama: true } } } },
        kelas: { select: { namaKelas: true } },
      },
    }),
  ]);

  return {
    cashPayments: cashRows.map((row) => ({
      id: row.id,
      tanggalBayar: row.tanggalBayar,
      pesertaNama: row.pendaftaran.peserta.akun.nama,
      kelasNama: row.pendaftaran.kelas.namaKelas,
      jumlahBayar: Number(row.jumlahBayar),
      dicatatOleh: row.verifikator?.nama ?? "Admin",
    })),
    unpaidOptions: unpaidRows.map((row) => ({
      id: row.id,
      pesertaNama: row.peserta.akun.nama,
      kelasNama: row.kelas.namaKelas,
      totalTagihan: Number(row.totalTagihan),
    })),
  };
}
