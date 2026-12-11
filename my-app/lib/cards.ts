import type { StatusPembayaran, StatusPendaftaran } from "@prisma/client";
import { prisma } from "@/lib/db";
import type { Peran } from "@/lib/permissions";

export type ParticipantCardItem = {
  pendaftaranId: string;
  kodeKartu: string;
  namaPeserta: string;
  emailPeserta: string;
  noHpPeserta: string | null;
  namaProgram: string;
  namaKelas: string;
  namaInstruktur: string;
  jadwal: string;
  tanggalDaftar: Date;
  tanggalTerbit: Date;
  statusPendaftaran: StatusPendaftaran;
  statusPembayaran: StatusPembayaran;
  eligible: boolean;
  ineligibleReason: string | null;
};

export function isCardEligible(
  statusPendaftaran: StatusPendaftaran,
  statusPembayaran: StatusPembayaran,
): boolean {
  return statusPendaftaran === "AKTIF" && statusPembayaran === "LUNAS";
}

export function formatCardCode(pendaftaranId: string): string {
  const clean = pendaftaranId.replace(/[^a-zA-Z0-9]/g, "");
  return `KP-${clean.slice(-8).toUpperCase()}`;
}

export function getInitials(nama: string): string {
  const parts = nama
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "PS";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

function buildIneligibleReason(
  statusPendaftaran: StatusPendaftaran,
  statusPembayaran: StatusPembayaran,
  latestPaymentStatus: "MENUNGGU" | "DITERIMA" | "DITOLAK" | null,
): string | null {
  if (isCardEligible(statusPendaftaran, statusPembayaran)) {
    return null;
  }
  if (latestPaymentStatus === "MENUNGGU") {
    return "Bukti transfer sedang diperiksa Admin. Kartu peserta aktif setelah pembayaran terverifikasi.";
  }
  if (latestPaymentStatus === "DITOLAK") {
    return "Bukti transfer terakhir ditolak Admin. Unggah ulang bukti transfer di menu Pembayaran.";
  }
  return "Pembayaran belum lunas. Selesaikan pembayaran terlebih dahulu agar pendaftaran menjadi Aktif.";
}

function mapRegistrationToCard(item: {
  id: string;
  tanggalDaftar: Date;
  statusPendaftaran: StatusPendaftaran;
  statusPembayaran: StatusPembayaran;
  peserta: {
    noHp: string | null;
    akun: { nama: string; email: string };
  };
  kelas: {
    namaKelas: string;
    hari: string;
    jamMulai: string;
    jamSelesai: string;
    program: { namaProgram: string };
    instruktur: { akun: { nama: string } };
  };
  pembayaran: Array<{
    statusVerifikasi: "MENUNGGU" | "DITERIMA" | "DITOLAK";
    tanggalVerifikasi: Date | null;
  }>;
}): ParticipantCardItem {
  const eligible = isCardEligible(item.statusPendaftaran, item.statusPembayaran);
  const verifiedPayment = item.pembayaran.find(
    (p) => p.statusVerifikasi === "DITERIMA",
  );
  const latestPayment = item.pembayaran[0] ?? null;

  return {
    pendaftaranId: item.id,
    kodeKartu: formatCardCode(item.id),
    namaPeserta: item.peserta.akun.nama,
    emailPeserta: item.peserta.akun.email,
    noHpPeserta: item.peserta.noHp,
    namaProgram: item.kelas.program.namaProgram,
    namaKelas: item.kelas.namaKelas,
    namaInstruktur: item.kelas.instruktur.akun.nama,
    jadwal: `${item.kelas.hari}, ${item.kelas.jamMulai}–${item.kelas.jamSelesai}`,
    tanggalDaftar: item.tanggalDaftar,
    tanggalTerbit: verifiedPayment?.tanggalVerifikasi ?? item.tanggalDaftar,
    statusPendaftaran: item.statusPendaftaran,
    statusPembayaran: item.statusPembayaran,
    eligible,
    ineligibleReason: buildIneligibleReason(
      item.statusPendaftaran,
      item.statusPembayaran,
      latestPayment?.statusVerifikasi ?? null,
    ),
  };
}

export async function listPesertaCards(
  akunId: string,
): Promise<ParticipantCardItem[]> {
  const rows = await prisma.pendaftaran.findMany({
    where: {
      peserta: { idAkun: akunId },
    },
    orderBy: [{ statusPendaftaran: "desc" }, { tanggalDaftar: "desc" }],
    select: {
      id: true,
      tanggalDaftar: true,
      statusPendaftaran: true,
      statusPembayaran: true,
      peserta: {
        select: {
          noHp: true,
          akun: { select: { nama: true, email: true } },
        },
      },
      kelas: {
        select: {
          namaKelas: true,
          hari: true,
          jamMulai: true,
          jamSelesai: true,
          program: { select: { namaProgram: true } },
          instruktur: { select: { akun: { select: { nama: true } } } },
        },
      },
      pembayaran: {
        orderBy: [{ tanggalBayar: "desc" }, { id: "desc" }],
        select: {
          statusVerifikasi: true,
          tanggalVerifikasi: true,
        },
      },
    },
  });

  return rows.map(mapRegistrationToCard);
}

export type CardDownloadCheckResult =
  | { ok: true; card: ParticipantCardItem }
  | { ok: false; status: 403 | 404; error: string };

export async function getParticipantCardForDownload(
  pendaftaranId: string,
  session: { akunId: string; peran: Peran },
): Promise<CardDownloadCheckResult> {
  const row = await prisma.pendaftaran.findUnique({
    where: { id: pendaftaranId },
    select: {
      id: true,
      tanggalDaftar: true,
      statusPendaftaran: true,
      statusPembayaran: true,
      peserta: {
        select: {
          idAkun: true,
          noHp: true,
          akun: { select: { nama: true, email: true } },
        },
      },
      kelas: {
        select: {
          namaKelas: true,
          hari: true,
          jamMulai: true,
          jamSelesai: true,
          program: { select: { namaProgram: true } },
          instruktur: { select: { akun: { select: { nama: true } } } },
        },
      },
      pembayaran: {
        orderBy: [{ tanggalBayar: "desc" }, { id: "desc" }],
        select: {
          statusVerifikasi: true,
          tanggalVerifikasi: true,
        },
      },
    },
  });

  if (!row) {
    return {
      ok: false,
      status: 404,
      error: "Data pendaftaran tidak ditemukan.",
    };
  }

  if (session.peran === "PESERTA") {
    if (row.peserta.idAkun !== session.akunId) {
      return {
        ok: false,
        status: 403,
        error: "Anda tidak memiliki izin mengakses kartu peserta ini.",
      };
    }
  } else if (session.peran !== "ADMIN" && session.peran !== "PIMPINAN") {
    return {
      ok: false,
      status: 403,
      error: "Akses kartu peserta ditolak untuk peran ini.",
    };
  }

  // DFD 4.1 / UC-15: Periksa Status Pendaftaran
  if (!isCardEligible(row.statusPendaftaran, row.statusPembayaran)) {
    return {
      ok: false,
      status: 403,
      error:
        "Kartu peserta hanya dapat dicetak untuk pendaftaran yang berstatus Aktif dan pembayarannya Terverifikasi.",
    };
  }

  return {
    ok: true,
    card: mapRegistrationToCard(row),
  };
}
