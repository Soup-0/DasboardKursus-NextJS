import { prisma } from "@/lib/db";

export type KelasAdminItem = {
  id: string;
  namaKelas: string;
  idProgram: string;
  namaProgram: string;
  idInstruktur: string;
  namaInstruktur: string;
  hari: string;
  jamMulai: string;
  jamSelesai: string;
  kuota: number;
  jumlahPendaftar: number;
  jumlahPertemuan: number;
};

export type KelasInstrukturItem = {
  id: string;
  namaKelas: string;
  namaProgram: string;
  hari: string;
  jamMulai: string;
  jamSelesai: string;
  kuota: number;
  pesertaAktif: number;
};

export type OptionItem = {
  id: string;
  label: string;
};

export async function listClassesForAdmin(): Promise<KelasAdminItem[]> {
  const rows = await prisma.kelas.findMany({
    orderBy: { namaKelas: "asc" },
    select: {
      id: true,
      namaKelas: true,
      idProgram: true,
      idInstruktur: true,
      hari: true,
      jamMulai: true,
      jamSelesai: true,
      kuota: true,
      jumlahPendaftar: true,
      program: { select: { namaProgram: true } },
      instruktur: { select: { akun: { select: { nama: true } } } },
      _count: { select: { pertemuan: true } },
    },
  });

  return rows.map((row) => ({
    id: row.id,
    namaKelas: row.namaKelas,
    idProgram: row.idProgram,
    namaProgram: row.program.namaProgram,
    idInstruktur: row.idInstruktur,
    namaInstruktur: row.instruktur.akun.nama,
    hari: row.hari,
    jamMulai: row.jamMulai,
    jamSelesai: row.jamSelesai,
    kuota: row.kuota,
    jumlahPendaftar: row.jumlahPendaftar,
    jumlahPertemuan: row._count.pertemuan,
  }));
}

export async function listProgramOptions(): Promise<OptionItem[]> {
  const rows = await prisma.program.findMany({
    orderBy: { namaProgram: "asc" },
    select: { id: true, namaProgram: true },
  });
  return rows.map((row) => ({ id: row.id, label: row.namaProgram }));
}

export async function listInstrukturOptions(): Promise<OptionItem[]> {
  const rows = await prisma.instruktur.findMany({
    orderBy: { akun: { nama: "asc" } },
    select: {
      id: true,
      keahlian: true,
      akun: { select: { nama: true } },
    },
  });
  return rows.map((row) => ({
    id: row.id,
    label: row.keahlian
      ? `${row.akun.nama} (${row.keahlian})`
      : row.akun.nama,
  }));
}

export async function listClassesForInstruktur(
  akunId: string,
): Promise<KelasInstrukturItem[]> {
  const instruktur = await prisma.instruktur.findUnique({
    where: { idAkun: akunId },
    select: { id: true },
  });

  if (!instruktur) {
    return [];
  }

  const rows = await prisma.kelas.findMany({
    where: { idInstruktur: instruktur.id },
    orderBy: { namaKelas: "asc" },
    select: {
      id: true,
      namaKelas: true,
      hari: true,
      jamMulai: true,
      jamSelesai: true,
      kuota: true,
      program: { select: { namaProgram: true } },
      _count: {
        select: {
          pendaftaran: { where: { statusPendaftaran: "AKTIF" } },
        },
      },
    },
  });

  return rows.map((row) => ({
    id: row.id,
    namaKelas: row.namaKelas,
    namaProgram: row.program.namaProgram,
    hari: row.hari,
    jamMulai: row.jamMulai,
    jamSelesai: row.jamSelesai,
    kuota: row.kuota,
    pesertaAktif: row._count.pendaftaran,
  }));
}
