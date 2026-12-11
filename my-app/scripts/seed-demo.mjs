// Skrip data demo opsional multi-tahun (ADITIF & AMAN) untuk pengujian manual semua peran.
// Tidak menghapus/mengubah data nyata atau akun starter.
// Jalankan : npm run db:demo                    (default 3 tahun / 36 bulan)
//            npm run db:demo -- --years=4       (rentang 1..5 tahun)
// Bersihkan: npm run db:demo:clean
import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();
const DEMO_PREFIX = "[Demo] ";
const DEMO_EMAIL_DOMAIN = "@demo.kursus.test";
const UPLOADS_ROOT = path.resolve(process.cwd(), "uploads");

// Gambar PNG valid 10x10 untuk pratinjau bukti transfer demo (~90 bytes)
const DEMO_PNG_BUFFER = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mNk+M9Qz0AEYBxVSF+FAAhKDveksOjmAAAAAElFTkSuQmCC",
  "base64",
);

// PDF valid minimal untuk materi kelas demo
const DEMO_PDF_BUFFER = Buffer.from(
  "%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Count 1/Kids[3 0 R]>>endobj\n3 0 obj<</Type/Page/MediaBox[0 0 300 144]/Parent 2 0 R>>endobj\nxref\n0 4\n0000000000 65535 f \n0000000009 00000 n \n0000000054 00000 n \n0000000105 00000 n \ntrailer<</Size 4/Root 1 0 R>>\nstartxref\n170\n%%EOF\n",
  "utf8",
);

function parseYearsArg() {
  const arg = process.argv.find((a) => a.startsWith("--years="));
  if (!arg) return 3;
  const parsed = Number.parseInt(arg.split("=")[1] ?? "3", 10);
  if (!Number.isFinite(parsed)) return 3;
  return Math.max(1, Math.min(5, parsed));
}

// PRNG deterministik agar hasil demo selalu realistis & konsisten
function createRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function writeDemoFile(relativePath, buffer) {
  const fullPath = path.resolve(UPLOADS_ROOT, relativePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, buffer);
  return relativePath;
}

function addDays(base, days) {
  const dt = new Date(base.getTime());
  dt.setDate(dt.getDate() + days);
  return dt;
}

function dateAtMonthsAgo(now, monthsBack, dayOfMonth) {
  const target = new Date(now.getFullYear(), now.getMonth() - monthsBack, 1, 10, 0, 0);
  const lastDayOfMonth = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  const safeDay = Math.min(dayOfMonth, lastDayOfMonth);
  target.setDate(safeDay);
  if (target.getTime() > now.getTime()) {
    return new Date(now.getTime() - 3600 * 1000);
  }
  return target;
}

const FIRST_NAMES = [
  "Rina", "Dimas", "Siti", "Fajar", "Nadia", "Andi", "Ayu", "Bagas", "Citra", "Deni",
  "Eka", "Farhan", "Gita", "Hadi", "Intan", "Joko", "Kartika", "Lukman", "Maya", "Naufal",
  "Olivia", "Putra", "Qori", "Reza", "Salsa", "Taufik", "Ulfa", "Vino", "Wulan", "Yusuf",
  "Zahra", "Arif", "Bella", "Candra", "Dinda", "Ilham", "Kiki", "Laras", "Miko", "Nisa",
  "Pandu", "Ratna", "Satria", "Tiara", "Umar", "Vina", "Wahyu", "Yanti", "Zaki", "Amira",
];

const LAST_NAMES = [
  "Kusuma", "Pratama", "Rahmawati", "Nugroho", "Putri", "Wijaya", "Santoso", "Lestari",
  "Hidayat", "Permata", "Saputra", "Handayani", "Maulana", "Puspita", "Kurniawan",
  "Sari", "Wibowo", "Utami", "Fauzan", "Setiawan",
];

const STREETS = [
  "Jl. Sudirman", "Jl. Diponegoro", "Jl. Ahmad Yani", "Jl. Merdeka",
  "Jl. Gatot Subroto", "Jl. Pemuda", "Jl. Asia Afrika", "Jl. Veteran",
];

const REJECT_PAY_REASONS = [
  "Nominal transfer kurang dari total tagihan pendaftaran.",
  "Foto bukti transfer buram dan tanggal transaksi tidak terbaca.",
  "Rekening tujuan tidak sesuai dengan rekening resmi lembaga.",
];

const REJECT_CERT_REASONS = [
  "Nama lengkap pada berkas identitas peserta perlu dikonfirmasi ulang.",
  "Verifikasi ulang kehadiran minimal pertemuan sebelum penerbitan.",
  "Perlu sinkronisasi data program dan kelas dengan arsip akademik.",
];

async function main() {
  const years = parseYearsArg();
  const totalMonths = years * 12;
  const rng = createRng(20261212 + years);
  const now = new Date();

  const existingDemo = await prisma.program.count({
    where: { namaProgram: { startsWith: DEMO_PREFIX } },
  });

  if (existingDemo > 0) {
    console.log(
      'Data [Demo] sudah tersedia. Jalankan "npm run db:demo:clean" terlebih dahulu jika ingin membuat ulang.',
    );
    return;
  }

  const [adminAkun, pimpinanAkun, starterInstruktur] = await Promise.all([
    prisma.akun.findFirst({ where: { peran: "ADMIN" }, select: { id: true } }),
    prisma.akun.findFirst({ where: { peran: "PIMPINAN" }, select: { id: true } }),
    prisma.instruktur.findFirst({
      where: { akun: { email: "instruktur@kursus.test" } },
      select: { id: true },
    }),
  ]);

  // Hash password sekali di luar loop agar eksekusi cepat
  const demoPasswordHash = await bcrypt.hash("Demo1234!", 10);

  // 1. Tiga Instruktur Demo tambahan
  const demoInstSpecs = [
    { nama: "Budi Hartono", email: `instruktur.budi${DEMO_EMAIL_DOMAIN}`, keahlian: "UI/UX & Design System", noHp: "081311110001" },
    { nama: "Dewi Anggraini", email: `instruktur.dewi${DEMO_EMAIL_DOMAIN}`, keahlian: "Data Analytics & BI", noHp: "081311110002" },
    { nama: "Hendra Saputra", email: `instruktur.hendra${DEMO_EMAIL_DOMAIN}`, keahlian: "Mobile & Cloud Engineering", noHp: "081311110003" },
  ];

  const demoInstrukturs = [];
  for (const spec of demoInstSpecs) {
    const akun = await prisma.akun.create({
      data: {
        nama: `${DEMO_PREFIX}${spec.nama}`,
        email: spec.email,
        kataSandi: demoPasswordHash,
        peran: "INSTRUKTUR",
        instruktur: {
          create: { keahlian: spec.keahlian, noHp: spec.noHp },
        },
      },
      include: { instruktur: true },
    });
    demoInstrukturs.push(akun.instruktur);
  }

  const allInstrukturIds = [
    ...(starterInstruktur ? [starterInstruktur.id] : []),
    ...demoInstrukturs.map((i) => i.id),
  ];
  const starterInstId = starterInstruktur?.id ?? demoInstrukturs[0].id;

  // 2. 50 Peserta Demo
  const pesertaList = [];
  for (let i = 0; i < 50; i++) {
    const num = String(i + 1).padStart(2, "0");
    const fullName = `${FIRST_NAMES[i]} ${LAST_NAMES[i % LAST_NAMES.length]}`;
    const akun = await prisma.akun.create({
      data: {
        nama: `${DEMO_PREFIX}${fullName}`,
        email: `peserta${num}${DEMO_EMAIL_DOMAIN}`,
        kataSandi: demoPasswordHash,
        peran: "PESERTA",
        peserta: {
          create: {
            noHp: `08132222${String(1000 + i)}`,
            alamat: `${STREETS[i % STREETS.length]} No. ${10 + i}`,
          },
        },
      },
      include: { peserta: true },
    });
    pesertaList.push(akun.peserta);
  }

  // 3. Lima Program Kursus Demo
  const programSpecs = [
    {
      nama: "Web Fullstack Next.js",
      deskripsi: "Membangun aplikasi web fullstack modern dengan Next.js, TypeScript, dan PostgreSQL.",
      biaya: 1500000,
      nilaiMinimal: 75,
    },
    {
      nama: "Desain UI/UX Figma",
      deskripsi: "Perancangan antarmuka, prototyping interaktif, dan sistem desain profesional menggunakan Figma.",
      biaya: 1200000,
      nilaiMinimal: 70,
    },
    {
      nama: "Data Analytics Bisnis",
      deskripsi: "Analisis data operasional, visualisasi dashboard KPI, dan penyusunan laporan bisnis.",
      biaya: 1350000,
      nilaiMinimal: 80,
    },
    {
      nama: "Mobile App Flutter",
      deskripsi: "Pengembangan aplikasi lintas platform Android & iOS dengan Flutter dan REST API.",
      biaya: 1650000,
      nilaiMinimal: 75,
    },
    {
      nama: "Digital Marketing Praktis",
      deskripsi: "Strategi pemasaran digital, optimasi kampanye iklan, dan analisis konversi pelanggan.",
      biaya: 950000,
      nilaiMinimal: 70,
    },
  ];

  const programs = [];
  for (const spec of programSpecs) {
    const prog = await prisma.program.create({
      data: {
        namaProgram: `${DEMO_PREFIX}${spec.nama}`,
        deskripsi: spec.deskripsi,
        biaya: spec.biaya,
        nilaiMinimal: spec.nilaiMinimal,
      },
    });
    programs.push(prog);
  }

  // 4. Kelas lintas 3 tahun (6 kelas per tahun = 18 kelas untuk 3 tahun)
  const scheduleSlots = [
    { hari: "Senin", jamMulai: "19:00", jamSelesai: "21:00" },
    { hari: "Selasa", jamMulai: "19:00", jamSelesai: "21:00" },
    { hari: "Rabu", jamMulai: "18:30", jamSelesai: "20:30" },
    { hari: "Kamis", jamMulai: "19:00", jamSelesai: "21:00" },
    { hari: "Jumat", jamMulai: "18:30", jamSelesai: "20:30" },
    { hari: "Sabtu", jamMulai: "09:00", jamSelesai: "12:00" },
  ];

  const startYear = now.getFullYear() - (years - 1);
  const classes = [];
  let classIdx = 0;

  for (let y = 0; y < years; y++) {
    const yr = startYear + y;
    const isLatestYear = y === years - 1;
    for (let b = 0; b < 6; b++) {
      const prog = programs[(y * 6 + b) % programs.length];
      const slot = scheduleSlots[(y + b) % scheduleSlots.length];
      const isFullDemoClass = isLatestYear && b === 5;
      // Assign ~40% kelas (termasuk batch terbaru) ke instruktur@kursus.test
      const instId =
        b % 2 === 0
          ? starterInstId
          : allInstrukturIds[(y + b) % allInstrukturIds.length];

      const shortProg = prog.namaProgram.replace(DEMO_PREFIX, "").split(" ")[0];
      const namaKelas = isFullDemoClass
        ? `${DEMO_PREFIX}${shortProg} ${yr} (Kuota Penuh)`
        : `${DEMO_PREFIX}${shortProg} ${yr} Batch ${b + 1}`;

      const kelas = await prisma.kelas.create({
        data: {
          idProgram: prog.id,
          idInstruktur: instId,
          namaKelas,
          kuota: isFullDemoClass ? 6 : 25,
          jumlahPendaftar: 0,
          hari: slot.hari,
          jamMulai: slot.jamMulai,
          jamSelesai: slot.jamSelesai,
        },
      });
      classes.push({
        ...kelas,
        biaya: Number(prog.biaya),
        nilaiMinimal: Number(prog.nilaiMinimal),
        yearOffset: y, // 0 = paling lama, years-1 = tahun berjalan
        batchIdx: b,
        isFullDemoClass,
      });
      classIdx += 1;
    }
  }

  // 5. Pertemuan & Materi pada 4 kelas terbaru (termasuk kelas instruktur@kursus.test)
  const recentClasses = classes.slice(-4);
  let totalPertemuan = 0;
  let totalMateri = 0;

  for (const k of recentClasses) {
    const p1 = await prisma.pertemuan.create({
      data: {
        idKelas: k.id,
        nomorPertemuan: 1,
        judulPertemuan: "Orientasi & Fondasi Materi",
      },
    });
    const p2 = await prisma.pertemuan.create({
      data: {
        idKelas: k.id,
        nomorPertemuan: 2,
        judulPertemuan: "Studi Kasus & Latihan Terapan",
      },
    });
    totalPertemuan += 2;

    const pdfPath = writeDemoFile(`materi/${p1.id}/demo-modul-pertemuan-1.pdf`, DEMO_PDF_BUFFER);
    await prisma.materi.createMany({
      data: [
        {
          idPertemuan: p1.id,
          judulMateri: "Modul Pengantar Pertemuan 1.pdf",
          jenisMateri: "FILE",
          lokasiMateri: pdfPath,
          tanggalUnggah: dateAtMonthsAgo(now, 1, 5),
        },
        {
          idPertemuan: p1.id,
          judulMateri: "Referensi Dokumentasi Resmi",
          jenisMateri: "TAUTAN",
          lokasiMateri: "https://developer.mozilla.org/en-US/",
          tanggalUnggah: dateAtMonthsAgo(now, 1, 6),
        },
        {
          idPertemuan: p2.id,
          judulMateri: "Panduan Proyek Praktik",
          jenisMateri: "TAUTAN",
          lokasiMateri: "https://nextjs.org/docs",
          tanggalUnggah: dateAtMonthsAgo(now, 0, 2),
        },
      ],
    });
    totalMateri += 3;
  }

  // 6. Penomoran sertifikat per tahun yang tidak bentrok data eksisting
  const existingCerts = await prisma.sertifikat.findMany({
    where: { nomorSertifikat: { startsWith: "CERT/" } },
    select: { nomorSertifikat: true },
  });
  const certCounterByYear = new Map();
  for (const row of existingCerts) {
    if (!row.nomorSertifikat) continue;
    const parts = row.nomorSertifikat.split("/");
    if (parts.length === 3) {
      const yr = Number.parseInt(parts[1], 10);
      const seq = Number.parseInt(parts[2], 10);
      if (Number.isFinite(yr) && Number.isFinite(seq)) {
        certCounterByYear.set(yr, Math.max(certCounterByYear.get(yr) ?? 0, seq));
      }
    }
  }
  function nextCertNumber(yearNum) {
    const next = (certCounterByYear.get(yearNum) ?? 0) + 1;
    certCounterByYear.set(yearNum, next);
    return `CERT/${yearNum}/${String(next).padStart(4, "0")}`;
  }

  // 7. Generasi pendaftaran, pembayaran, nilai, & sertifikat selama totalMonths (36 bulan)
  const usedPairs = new Set();
  const classCounts = new Map();
  const counters = {
    pendaftaran: 0,
    pembayaran: 0,
    nilai: 0,
    sertifikatDisetujui: 0,
    sertifikatDiajukan: 0,
    sertifikatDitolak: 0,
    transferMenunggu: 0,
    belumBayar: 0,
  };

  function pickUniquePair(targetClass) {
    const startIdx = Math.floor(rng() * pesertaList.length);
    for (let step = 0; step < pesertaList.length; step++) {
      const p = pesertaList[(startIdx + step) % pesertaList.length];
      const key = `${p.id}::${targetClass.id}`;
      const curCount = classCounts.get(targetClass.id) ?? 0;
      if (!usedPairs.has(key) && curCount < targetClass.kuota) {
        usedPairs.add(key);
        classCounts.set(targetClass.id, curCount + 1);
        return p;
      }
    }
    return null;
  }

  // Bulan historis: dari monthsBack = totalMonths - 1 turun ke 1 (35 bulan lampau)
  for (let monthsBack = totalMonths - 1; monthsBack >= 1; monthsBack--) {
    const progress = (totalMonths - monthsBack) / totalMonths; // tren tumbuh 0 -> 1
    // 3..7 pendaftar per bulan (semakin banyak di tahun ke-2 dan ke-3)
    const countThisMonth = Math.round(3 + progress * 3.5 + rng() * 1.6);

    const targetYearOffset = Math.min(
      years - 1,
      Math.max(0, Math.floor((totalMonths - 1 - monthsBack) / 12)),
    );
    const yearClasses = classes.filter(
      (c) => c.yearOffset === targetYearOffset && !c.isFullDemoClass,
    );

    for (let i = 0; i < countThisMonth; i++) {
      const targetClass =
        yearClasses[Math.floor(rng() * yearClasses.length)] ?? classes[0];
      const peserta = pickUniquePair(targetClass);
      if (!peserta) continue;

      const regDate = dateAtMonthsAgo(
        now,
        monthsBack,
        1 + Math.floor(rng() * 27),
      );
      const isPaid = rng() < 0.93;

      const reg = await prisma.pendaftaran.create({
        data: {
          idPeserta: peserta.id,
          idKelas: targetClass.id,
          tanggalDaftar: regDate,
          totalTagihan: targetClass.biaya,
          statusPendaftaran: isPaid ? "AKTIF" : "MENUNGGU",
          statusPembayaran: isPaid ? "LUNAS" : "BELUM_LUNAS",
        },
      });
      counters.pendaftaran += 1;

      if (!isPaid) {
        counters.belumBayar += 1;
        continue;
      }

      const isTransfer = rng() < 0.62;
      const payDate = addDays(regDate, 1 + Math.floor(rng() * 2));
      const verifyDate = isTransfer ? addDays(payDate, 1) : payDate;

      // Sesekali tambahkan riwayat transfer ditolak sebelum diterima (D-18)
      if (isTransfer && rng() < 0.12) {
        const rejPath = writeDemoFile(
          `pembayaran/${reg.id}/demo-rej-${i}.png`,
          DEMO_PNG_BUFFER,
        );
        await prisma.pembayaran.create({
          data: {
            idPendaftaran: reg.id,
            idAkunVerifikator: adminAkun?.id ?? null,
            tanggalBayar: regDate,
            jumlahBayar: targetClass.biaya,
            metodePembayaran: "TRANSFER",
            buktiTransfer: rejPath,
            statusVerifikasi: "DITOLAK",
            alasanPenolakan:
              REJECT_PAY_REASONS[Math.floor(rng() * REJECT_PAY_REASONS.length)],
            tanggalVerifikasi: payDate,
          },
        });
        counters.pembayaran += 1;
      }

      const proofPath = isTransfer
        ? writeDemoFile(`pembayaran/${reg.id}/demo-ok.png`, DEMO_PNG_BUFFER)
        : null;

      await prisma.pembayaran.create({
        data: {
          idPendaftaran: reg.id,
          idAkunVerifikator: adminAkun?.id ?? null,
          tanggalBayar: payDate,
          jumlahBayar: targetClass.biaya,
          metodePembayaran: isTransfer ? "TRANSFER" : "TUNAI",
          buktiTransfer: proofPath,
          statusVerifikasi: "DITERIMA",
          tanggalVerifikasi: verifyDate,
        },
      });
      counters.pembayaran += 1;

      // Nilai akhir (~83% lulus, ~17% tidak lulus)
      const lulus = rng() < 0.83;
      const nilaiAkhir = lulus
        ? Math.min(100, Math.round(targetClass.nilaiMinimal + rng() * (100 - targetClass.nilaiMinimal)))
        : Math.max(45, Math.round(targetClass.nilaiMinimal - 5 - rng() * 22));

      await prisma.nilai.create({
        data: {
          idPendaftaran: reg.id,
          nilaiAkhir,
          statusKelulusan: lulus ? "LULUS" : "TIDAK_LULUS",
        },
      });
      counters.nilai += 1;

      // Sertifikat untuk peserta lulus pada bulan historis
      if (lulus) {
        const certRoll = rng();
        if (certRoll < 0.78) {
          const reqDate = addDays(verifyDate, 14 + Math.floor(rng() * 10));
          const safeReq = reqDate > now ? dateAtMonthsAgo(now, 0, 1) : reqDate;
          const issueDate = addDays(safeReq, 2);
          const safeIssue = issueDate > now ? now : issueDate;
          await prisma.sertifikat.create({
            data: {
              idPendaftaran: reg.id,
              idAkunPenyetuju: pimpinanAkun?.id ?? null,
              nomorSertifikat: nextCertNumber(safeIssue.getFullYear()),
              tanggalPengajuan: safeReq,
              tanggalTerbit: safeIssue,
              statusPengajuan: "DISETUJUI",
            },
          });
          counters.sertifikatDisetujui += 1;
        } else if (certRoll < 0.88) {
          const reqDate = addDays(verifyDate, 14);
          const safeReq = reqDate > now ? dateAtMonthsAgo(now, 0, 1) : reqDate;
          await prisma.sertifikat.create({
            data: {
              idPendaftaran: reg.id,
              idAkunPenyetuju: pimpinanAkun?.id ?? null,
              tanggalPengajuan: safeReq,
              statusPengajuan: "DITOLAK",
              alasanPenolakan:
                REJECT_CERT_REASONS[Math.floor(rng() * REJECT_CERT_REASONS.length)],
            },
          });
          counters.sertifikatDitolak += 1;
        }
        // ~12% sisanya lulus namun belum mengajukan sertifikat (siap uji manual Admin AD8)
      }
    }
  }

  // 8. Data Bulan Berjalan (monthsBack = 0): pastikan antrean aktif untuk SEMUA peran!
  const currentClasses = classes.filter((c) => c.yearOffset === years - 1);
  const fullClass = currentClasses.find((c) => c.isFullDemoClass) ?? currentClasses[0];
  const openCurrentClasses = currentClasses.filter((c) => !c.isFullDemoClass);
  const starterCurrentClass =
    openCurrentClasses.find((c) => c.idInstruktur === starterInstId) ??
    openCurrentClasses[0];

  // 8a. Isi kelas kuota penuh sampai 6/6 (semua aktif & sebagian dinilai)
  for (let i = 0; i < fullClass.kuota; i++) {
    const peserta = pickUniquePair(fullClass);
    if (!peserta) break;
    const regDate = dateAtMonthsAgo(now, 0, Math.max(1, now.getDate() - 8 + i));
    const reg = await prisma.pendaftaran.create({
      data: {
        idPeserta: peserta.id,
        idKelas: fullClass.id,
        tanggalDaftar: regDate,
        totalTagihan: fullClass.biaya,
        statusPendaftaran: "AKTIF",
        statusPembayaran: "LUNAS",
      },
    });
    counters.pendaftaran += 1;

    await prisma.pembayaran.create({
      data: {
        idPendaftaran: reg.id,
        idAkunVerifikator: adminAkun?.id ?? null,
        tanggalBayar: regDate,
        jumlahBayar: fullClass.biaya,
        metodePembayaran: i % 2 === 0 ? "TUNAI" : "TRANSFER",
        buktiTransfer:
          i % 2 === 0
            ? null
            : writeDemoFile(`pembayaran/${reg.id}/demo-full.png`, DEMO_PNG_BUFFER),
        statusVerifikasi: "DITERIMA",
        tanggalVerifikasi: regDate,
      },
    });
    counters.pembayaran += 1;

    if (i < 4) {
      const score = i === 3 ? 65 : 84 + i * 3;
      const lulus = score >= fullClass.nilaiMinimal;
      await prisma.nilai.create({
        data: {
          idPendaftaran: reg.id,
          nilaiAkhir: score,
          statusKelulusan: lulus ? "LULUS" : "TIDAK_LULUS",
        },
      });
      counters.nilai += 1;

      // 2 pengajuan sertifikat menunggu persetujuan Pimpinan (juga mengunci nilai di F6!)
      if (lulus && i < 2) {
        await prisma.sertifikat.create({
          data: {
            idPendaftaran: reg.id,
            tanggalPengajuan: regDate,
            statusPengajuan: "DIAJUKAN",
          },
        });
        counters.sertifikatDiajukan += 1;
      }
    }
  }

  // 8b. 4 peserta aktif BELUM DINILAI di kelas instruktur@kursus.test (siap uji Input Nilai!)
  for (let i = 0; i < 4; i++) {
    const peserta = pickUniquePair(starterCurrentClass);
    if (!peserta) break;
    const regDate = dateAtMonthsAgo(now, 0, Math.max(1, now.getDate() - 5 + i));
    const reg = await prisma.pendaftaran.create({
      data: {
        idPeserta: peserta.id,
        idKelas: starterCurrentClass.id,
        tanggalDaftar: regDate,
        totalTagihan: starterCurrentClass.biaya,
        statusPendaftaran: "AKTIF",
        statusPembayaran: "LUNAS",
      },
    });
    counters.pendaftaran += 1;
    await prisma.pembayaran.create({
      data: {
        idPendaftaran: reg.id,
        idAkunVerifikator: adminAkun?.id ?? null,
        tanggalBayar: regDate,
        jumlahBayar: starterCurrentClass.biaya,
        metodePembayaran: i % 2 === 0 ? "TRANSFER" : "TUNAI",
        buktiTransfer:
          i % 2 === 0
            ? writeDemoFile(`pembayaran/${reg.id}/demo-aktif.png`, DEMO_PNG_BUFFER)
            : null,
        statusVerifikasi: "DITERIMA",
        tanggalVerifikasi: regDate,
      },
    });
    counters.pembayaran += 1;

    // 2 lagi diberi nilai lulus & ajukan sertifikat agar antrean Pimpinan punya 4 item
    if (i >= 2) {
      await prisma.nilai.create({
        data: {
          idPendaftaran: reg.id,
          nilaiAkhir: 88 + i,
          statusKelulusan: "LULUS",
        },
      });
      counters.nilai += 1;
      await prisma.sertifikat.create({
        data: {
          idPendaftaran: reg.id,
          tanggalPengajuan: regDate,
          statusPengajuan: "DIAJUKAN",
        },
      });
      counters.sertifikatDiajukan += 1;
    }
  }

  // 8c. 5 antrean Verifikasi Transfer (Admin AD6) pada bulan berjalan
  for (let i = 0; i < 5; i++) {
    const targetClass = openCurrentClasses[i % openCurrentClasses.length];
    const peserta = pickUniquePair(targetClass);
    if (!peserta) continue;
    const regDate = dateAtMonthsAgo(now, 0, Math.max(1, now.getDate() - 4 + (i % 4)));
    const reg = await prisma.pendaftaran.create({
      data: {
        idPeserta: peserta.id,
        idKelas: targetClass.id,
        tanggalDaftar: regDate,
        totalTagihan: targetClass.biaya,
        statusPendaftaran: "MENUNGGU",
        statusPembayaran: "BELUM_LUNAS",
      },
    });
    counters.pendaftaran += 1;
    const proof = writeDemoFile(
      `pembayaran/${reg.id}/demo-pending-${i + 1}.png`,
      DEMO_PNG_BUFFER,
    );
    await prisma.pembayaran.create({
      data: {
        idPendaftaran: reg.id,
        tanggalBayar: regDate,
        jumlahBayar: targetClass.biaya,
        metodePembayaran: "TRANSFER",
        buktiTransfer: proof,
        statusVerifikasi: "MENUNGGU",
      },
    });
    counters.pembayaran += 1;
    counters.transferMenunggu += 1;
  }

  // 8d. 5 pendaftaran belum dibayar (siap untuk Admin Catat Pembayaran Tunai AD7)
  for (let i = 0; i < 5; i++) {
    const targetClass = openCurrentClasses[(i + 1) % openCurrentClasses.length];
    const peserta = pickUniquePair(targetClass);
    if (!peserta) continue;
    const regDate = dateAtMonthsAgo(now, 0, Math.max(1, now.getDate() - 2));
    await prisma.pendaftaran.create({
      data: {
        idPeserta: peserta.id,
        idKelas: targetClass.id,
        tanggalDaftar: regDate,
        totalTagihan: targetClass.biaya,
        statusPendaftaran: "MENUNGGU",
        statusPembayaran: "BELUM_LUNAS",
      },
    });
    counters.pendaftaran += 1;
    counters.belumBayar += 1;
  }

  // 9. Sinkronkan Kelas.jumlahPendaftar secara akurat
  for (const [kelasId, count] of classCounts.entries()) {
    await prisma.kelas.update({
      where: { id: kelasId },
      data: { jumlahPendaftar: count },
    });
  }

  console.log(
    `Data [Demo] ${years} tahun (${totalMonths} bulan: ${startYear}–${now.getFullYear()}) berhasil dibuat:`,
  );
  console.log({
    programDemo: programs.length,
    kelasDemo: classIdx,
    instrukturDemo: demoInstrukturs.length,
    pesertaDemo: pesertaList.length,
    pertemuanDemo: totalPertemuan,
    materiDemo: totalMateri,
    ...counters,
  });
  console.log('Jalankan "npm run db:demo:clean" kapan saja untuk menghapus seluruh data [Demo].');
}

main()
  .catch((err) => {
    console.error("Gagal membuat data demo:", err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
