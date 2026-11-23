// Uji koneksi Prisma tanpa mengubah data.
// Jalankan: npm run db:test
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

try {
  const rows = await prisma.$queryRaw`
    SELECT current_database() AS database,
           current_user AS "user",
           version() AS version
  `;

  const info = rows[0];
  console.log("Koneksi Prisma berhasil.");
  console.log(`Database : ${info.database}`);
  console.log(`User     : ${info.user}`);
  console.log(`Versi    : ${String(info.version).split(" ").slice(0, 2).join(" ")}`);
} catch (error) {
  console.error("Koneksi Prisma gagal.");
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
