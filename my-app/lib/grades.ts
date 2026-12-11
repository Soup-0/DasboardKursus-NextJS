import type { StatusKelulusan, StatusPengajuan } from "@prisma/client";
import { prisma } from "@/lib/db";

export function isGradeLockedByCertificate(
  statusPengajuan: StatusPengajuan | null | undefined,
): boolean {
  return statusPengajuan === "DIAJUKAN" || statusPengajuan === "DISETUJUI";
}

export type InstrukturClassParticipantItem = {
  pendaftaranId: string;
  namaPeserta: string;
  email: string;
  noHp: string | null;
  tanggalDaftar: Date;
  nilaiAkhir: number | null;
  statusKelulusan: StatusKelulusan | null;
  sertifikatStatus: StatusPengajuan | null;
  isLocked: boolean;
};

export type InstrukturClassDetail = {
  id: string;
  namaKelas: string;
  namaProgram: string;
  nilaiMinimal: number;
  jadwal: string;
  kuota: number;
  participants: InstrukturClassParticipantItem[];
};

/**
 * Mengambil detail kelas + daftar peserta AKTIF (pembayaran LUNAS) milik instruktur.
 * Anti-IDOR: mengembalikan null jika kelas bukan milik instruktur yang login.
 */
export async function getInstrukturClassDetail(
  kelasId: string,
  instrukturAkunId: string,
): Promise<InstrukturClassDetail | null> {
  const kelas = await prisma.kelas.findFirst({
    where: {
      id: kelasId,
      instruktur: { idAkun: instrukturAkunId },
    },
    select: {
      id: true,
      namaKelas: true,
      kuota: true,
      hari: true,
      jamMulai: true,
      jamSelesai: true,
      program: {
        select: {
          namaProgram: true,
          nilaiMinimal: true,
        },
      },
      pendaftaran: {
        where: {
          statusPendaftaran: "AKTIF",
          statusPembayaran: "LUNAS",
        },
        orderBy: [{ tanggalDaftar: "asc" }, { id: "asc" }],
        select: {
          id: true,
          tanggalDaftar: true,
          peserta: {
            select: {
              noHp: true,
              akun: {
                select: {
                  nama: true,
                  email: true,
                },
              },
            },
          },
          nilai: {
            select: {
              nilaiAkhir: true,
              statusKelulusan: true,
            },
          },
          sertifikat: {
            select: {
              statusPengajuan: true,
            },
          },
        },
      },
    },
  });

  if (!kelas) {
    return null;
  }

  return {
    id: kelas.id,
    namaKelas: kelas.namaKelas,
    namaProgram: kelas.program.namaProgram,
    nilaiMinimal: Number(kelas.program.nilaiMinimal),
    jadwal: `${kelas.hari}, ${kelas.jamMulai}–${kelas.jamSelesai}`,
    kuota: kelas.kuota,
    participants: kelas.pendaftaran.map((reg) => {
      const sertifikatStatus = reg.sertifikat?.statusPengajuan ?? null;
      return {
        pendaftaranId: reg.id,
        namaPeserta: reg.peserta.akun.nama,
        email: reg.peserta.akun.email,
        noHp: reg.peserta.noHp,
        tanggalDaftar: reg.tanggalDaftar,
        nilaiAkhir:
          reg.nilai?.nilaiAkhir !== null && reg.nilai?.nilaiAkhir !== undefined
            ? Number(reg.nilai.nilaiAkhir)
            : null,
        statusKelulusan: reg.nilai?.statusKelulusan ?? null,
        sertifikatStatus,
        isLocked: isGradeLockedByCertificate(sertifikatStatus),
      };
    }),
  };
}

export type PesertaGradeRow = {
  pendaftaranId: string;
  namaKelas: string;
  namaProgram: string;
  namaInstruktur: string;
  jadwal: string;
  nilaiAkhir: number | null;
  nilaiMinimal: number;
  statusKelulusan: StatusKelulusan | null;
  sertifikatStatus: StatusPengajuan | null;
};

export type PesertaGradesData = {
  kelasAktif: number;
  sudahDinilai: number;
  lulus: number;
  rows: PesertaGradeRow[];
};

export async function listPesertaGrades(
  pesertaAkunId: string,
): Promise<PesertaGradesData> {
  const registrations = await prisma.pendaftaran.findMany({
    where: {
      peserta: { idAkun: pesertaAkunId },
      statusPendaftaran: "AKTIF",
      statusPembayaran: "LUNAS",
    },
    orderBy: [{ tanggalDaftar: "desc" }],
    select: {
      id: true,
      kelas: {
        select: {
          namaKelas: true,
          hari: true,
          jamMulai: true,
          jamSelesai: true,
          program: {
            select: {
              namaProgram: true,
              nilaiMinimal: true,
            },
          },
          instruktur: {
            select: {
              akun: { select: { nama: true } },
            },
          },
        },
      },
      nilai: {
        select: {
          nilaiAkhir: true,
          statusKelulusan: true,
        },
      },
      sertifikat: {
        select: {
          statusPengajuan: true,
        },
      },
    },
  });

  const rows: PesertaGradeRow[] = registrations.map((reg) => ({
    pendaftaranId: reg.id,
    namaKelas: reg.kelas.namaKelas,
    namaProgram: reg.kelas.program.namaProgram,
    namaInstruktur: reg.kelas.instruktur.akun.nama,
    jadwal: `${reg.kelas.hari}, ${reg.kelas.jamMulai}–${reg.kelas.jamSelesai}`,
    nilaiAkhir:
      reg.nilai?.nilaiAkhir !== null && reg.nilai?.nilaiAkhir !== undefined
        ? Number(reg.nilai.nilaiAkhir)
        : null,
    nilaiMinimal: Number(reg.kelas.program.nilaiMinimal),
    statusKelulusan: reg.nilai?.statusKelulusan ?? null,
    sertifikatStatus: reg.sertifikat?.statusPengajuan ?? null,
  }));

  return {
    kelasAktif: rows.length,
    sudahDinilai: rows.filter((r) => r.nilaiAkhir !== null).length,
    lulus: rows.filter((r) => r.statusKelulusan === "LULUS").length,
    rows,
  };
}
