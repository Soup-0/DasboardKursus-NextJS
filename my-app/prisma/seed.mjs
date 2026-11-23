// Seed data pengembangan — hanya akun uji, bukan data nyata.
// Jalankan: npx prisma db seed
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const AKUN_UJI = [
  {
    nama: "Administrator",
    email: "admin@kursus.test",
    kataSandi: "Admin123!",
    peran: "ADMIN",
  },
  {
    nama: "Pimpinan Kursus",
    email: "pimpinan@kursus.test",
    kataSandi: "Pimpinan123!",
    peran: "PIMPINAN",
  },
  {
    nama: "Instruktur Contoh",
    email: "instruktur@kursus.test",
    kataSandi: "Instruktur123!",
    peran: "INSTRUKTUR",
  },
  {
    nama: "Peserta Contoh",
    email: "peserta@kursus.test",
    kataSandi: "Peserta123!",
    peran: "PESERTA",
  },
];

async function main() {
  for (const akun of AKUN_UJI) {
    const kataSandi = await bcrypt.hash(akun.kataSandi, 12);

    await prisma.akun.upsert({
      where: { email: akun.email },
      update: { nama: akun.nama, peran: akun.peran },
      create: {
        nama: akun.nama,
        email: akun.email,
        kataSandi,
        peran: akun.peran,
        ...(akun.peran === "PESERTA"
          ? { peserta: { create: { noHp: "081200000001" } } }
          : {}),
        ...(akun.peran === "INSTRUKTUR"
          ? { instruktur: { create: { noHp: "081200000002" } } }
          : {}),
      },
    });

    console.log(`Akun ${akun.peran}: ${akun.email}`);
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
