import { prisma } from "@/lib/db";

export type ProgramListItem = {
  id: string;
  namaProgram: string;
  deskripsi: string | null;
  biaya: number;
  nilaiMinimal: number;
  jumlahKelas: number;
};

export async function listPrograms(): Promise<ProgramListItem[]> {
  const rows = await prisma.program.findMany({
    orderBy: { namaProgram: "asc" },
    select: {
      id: true,
      namaProgram: true,
      deskripsi: true,
      biaya: true,
      nilaiMinimal: true,
      _count: {
        select: { kelas: true },
      },
    },
  });

  return rows.map((row) => ({
    id: row.id,
    namaProgram: row.namaProgram,
    deskripsi: row.deskripsi,
    biaya: Number(row.biaya),
    nilaiMinimal: Number(row.nilaiMinimal),
    jumlahKelas: row._count.kelas,
  }));
}
