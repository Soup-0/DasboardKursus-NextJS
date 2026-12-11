import { prisma } from "@/lib/db";
import type { Peran } from "@/lib/permissions";

export type InstrukturListItem = {
  id: string;
  idAkun: string;
  nama: string;
  email: string;
  keahlian: string | null;
  noHp: string | null;
  jumlahKelas: number;
};

export type AccountResetOption = {
  id: string;
  nama: string;
  email: string;
  peran: Peran;
};

export async function listInstructors(): Promise<InstrukturListItem[]> {
  const rows = await prisma.instruktur.findMany({
    orderBy: { akun: { nama: "asc" } },
    select: {
      id: true,
      idAkun: true,
      keahlian: true,
      noHp: true,
      akun: {
        select: {
          nama: true,
          email: true,
        },
      },
      _count: {
        select: { kelas: true },
      },
    },
  });

  return rows.map((row) => ({
    id: row.id,
    idAkun: row.idAkun,
    nama: row.akun.nama,
    email: row.akun.email,
    keahlian: row.keahlian,
    noHp: row.noHp,
    jumlahKelas: row._count.kelas,
  }));
}

export async function listAccountsForReset(): Promise<AccountResetOption[]> {
  return prisma.akun.findMany({
    orderBy: [{ peran: "asc" }, { nama: "asc" }],
    select: {
      id: true,
      nama: true,
      email: true,
      peran: true,
    },
  });
}
