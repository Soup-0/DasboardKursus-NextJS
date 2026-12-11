// Skrip pembersih khusus data [Demo] yang dibuat oleh `npm run db:demo`.
// Hanya menghapus record bertanda "[Demo] " / "@demo.kursus.test" dan file upload terkait.
// Tidak pernah menyentuh akun starter, akun pemilik, atau data nyata.
import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const DEMO_PREFIX = "[Demo] ";
const DEMO_EMAIL_DOMAIN = "@demo.kursus.test";
const UPLOADS_ROOT = path.resolve(process.cwd(), "uploads");

function removeFileIfExists(relativePath) {
  if (!relativePath) return false;
  const full = path.resolve(UPLOADS_ROOT, relativePath);
  if (!full.startsWith(UPLOADS_ROOT)) return false;
  if (fs.existsSync(full)) {
    fs.unlinkSync(full);
    const parent = path.dirname(full);
    if (fs.existsSync(parent) && fs.readdirSync(parent).length === 0) {
      fs.rmdirSync(parent);
    }
    return true;
  }
  return false;
}

async function main() {
  const demoPrograms = await prisma.program.findMany({
    where: { namaProgram: { startsWith: DEMO_PREFIX } },
    select: { id: true },
  });
  const demoProgramIds = demoPrograms.map((p) => p.id);

  const demoAccounts = await prisma.akun.findMany({
    where: { email: { endsWith: DEMO_EMAIL_DOMAIN } },
    select: {
      id: true,
      peserta: { select: { id: true } },
      instruktur: { select: { id: true } },
    },
  });
  const demoAkunIds = demoAccounts.map((a) => a.id);
  const demoPesertaIds = demoAccounts
    .map((a) => a.peserta?.id)
    .filter(Boolean);

  const demoKelas = await prisma.kelas.findMany({
    where: {
      OR: [
        { idProgram: { in: demoProgramIds } },
        { namaKelas: { startsWith: DEMO_PREFIX } },
      ],
    },
    select: {
      id: true,
      pertemuan: {
        select: {
          id: true,
          materi: {
            where: { jenisMateri: "FILE" },
            select: { lokasiMateri: true },
          },
        },
      },
    },
  });
  const demoKelasIds = demoKelas.map((k) => k.id);

  // Cari seluruh pendaftaran yang terkait kelas demo ATAU peserta demo
  const demoPendaftaran = await prisma.pendaftaran.findMany({
    where: {
      OR: [
        { idKelas: { in: demoKelasIds } },
        { idPeserta: { in: demoPesertaIds } },
      ],
    },
    select: {
      id: true,
      idKelas: true,
      pembayaran: { select: { buktiTransfer: true } },
    },
  });
  const demoPendaftaranIds = demoPendaftaran.map((r) => r.id);

  // Kumpulkan daftar file upload demo untuk dihapus dari disk
  const filesToDelete = [];
  for (const reg of demoPendaftaran) {
    for (const pay of reg.pembayaran) {
      if (pay.buktiTransfer) filesToDelete.push(pay.buktiTransfer);
    }
  }
  for (const kelas of demoKelas) {
    for (const pert of kelas.pertemuan) {
      for (const mat of pert.materi) {
        if (mat.lokasiMateri) filesToDelete.push(mat.lokasiMateri);
      }
    }
  }

  // Jika ada peserta demo yang terlanjur daftar ke kelas NON-demo, kurangi jumlahPendaftar kelas tersebut
  const nonDemoClassDecrements = new Map();
  const demoKelasIdSet = new Set(demoKelasIds);
  for (const reg of demoPendaftaran) {
    if (!demoKelasIdSet.has(reg.idKelas)) {
      nonDemoClassDecrements.set(
        reg.idKelas,
        (nonDemoClassDecrements.get(reg.idKelas) ?? 0) + 1,
      );
    }
  }

  const summary = await prisma.$transaction(async (tx) => {
    const delCert = await tx.sertifikat.deleteMany({
      where: { idPendaftaran: { in: demoPendaftaranIds } },
    });
    const delNilai = await tx.nilai.deleteMany({
      where: { idPendaftaran: { in: demoPendaftaranIds } },
    });
    const delPay = await tx.pembayaran.deleteMany({
      where: { idPendaftaran: { in: demoPendaftaranIds } },
    });
    const delPend = await tx.pendaftaran.deleteMany({
      where: { id: { in: demoPendaftaranIds } },
    });

    for (const [kelasId, dec] of nonDemoClassDecrements.entries()) {
      await tx.kelas.update({
        where: { id: kelasId },
        data: { jumlahPendaftar: { decrement: dec } },
      });
    }

    const delKelas = await tx.kelas.deleteMany({
      where: { id: { in: demoKelasIds } },
    });
    const delProg = await tx.program.deleteMany({
      where: { id: { in: demoProgramIds } },
    });
    const delAkun = await tx.akun.deleteMany({
      where: { id: { in: demoAkunIds } },
    });

    return {
      sertifikat: delCert.count,
      nilai: delNilai.count,
      pembayaran: delPay.count,
      pendaftaran: delPend.count,
      kelas: delKelas.count,
      program: delProg.count,
      akunDemo: delAkun.count,
    };
  }, { timeout: 20000 });

  let filesRemoved = 0;
  for (const rel of filesToDelete) {
    if (removeFileIfExists(rel)) filesRemoved += 1;
  }

  console.log("Pembersihan data [Demo] selesai (data nyata & akun starter tetap aman):", {
    ...summary,
    filesRemoved,
  });
}

main()
  .catch((err) => {
    console.error("Gagal membersihkan data demo:", err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
