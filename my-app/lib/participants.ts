import { prisma } from "@/lib/db";

export type PesertaListItem = {
  id: string;
  idAkun: string;
  nama: string;
  email: string;
  noHp: string | null;
  alamat: string | null;
  jumlahPendaftaran: number;
};

export async function listParticipants(): Promise<PesertaListItem[]> {
  const rows = await prisma.peserta.findMany({
    orderBy: { akun: { nama: "asc" } },
    select: {
      id: true,
      idAkun: true,
      noHp: true,
      alamat: true,
      akun: {
        select: {
          nama: true,
          email: true,
        },
      },
      _count: {
        select: { pendaftaran: true },
      },
    },
  });

  return rows.map((row) => ({
    id: row.id,
    idAkun: row.idAkun,
    nama: row.akun.nama,
    email: row.akun.email,
    noHp: row.noHp,
    alamat: row.alamat,
    jumlahPendaftaran: row._count.pendaftaran,
  }));
}
