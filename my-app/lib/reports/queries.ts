import { prisma } from "@/lib/db";
import type { ReportPeriod } from "@/lib/reports/period";
import { formatRupiah, formatTanggalSingkat } from "@/lib/utils";
import { formatNilaiAngka } from "@/lib/validation/nilai";

export type ReportKind =
  | "peserta"
  | "kelas"
  | "pembayaran"
  | "nilai"
  | "sertifikat";

export function isReportKind(value: string): value is ReportKind {
  return (
    value === "peserta" ||
    value === "kelas" ||
    value === "pembayaran" ||
    value === "nilai" ||
    value === "sertifikat"
  );
}

export type ChartPoint = { label: string; value: number };
export type StackedBarPoint = {
  label: string;
  primary: number;
  secondary: number;
};
export type DonutSlice = {
  label: string;
  value: number;
  color: string;
};

export type ExportableReportTable = {
  kind: ReportKind;
  title: string;
  subtitle: string;
  periodLabel: string;
  periodSlug: string;
  summary: Array<{ label: string; value: string }>;
  headers: string[];
  rows: string[][];
};

function dateFilter(period: ReportPeriod) {
  if (period.mode === "semua" || !period.startDate || !period.endExclusiveDate) {
    return undefined;
  }
  return {
    gte: period.startDate,
    lt: period.endExclusiveDate,
  };
}

const MONTH_SHORT_ID = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

function groupByWeek(dates: Date[]): ChartPoint[] {
  if (dates.length === 0) return [];
  const buckets = new Map<string, { sortKey: number; count: number }>();

  for (const dt of dates) {
    const startOfWeek = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate());
    const day = startOfWeek.getDay();
    const diffToMon = (day + 6) % 7;
    startOfWeek.setDate(startOfWeek.getDate() - diffToMon);
    const key = `${startOfWeek.getDate()}/${startOfWeek.getMonth() + 1}`;
    const existing = buckets.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      buckets.set(key, { sortKey: startOfWeek.getTime(), count: 1 });
    }
  }

  return Array.from(buckets.entries())
    .sort((a, b) => a[1].sortKey - b[1].sortKey)
    .slice(-8)
    .map(([label, item]) => ({ label, value: item.count }));
}

function groupPaymentsByMonth(
  payments: Array<{ date: Date; amount: number }>,
): ChartPoint[] {
  if (payments.length === 0) return [];
  const buckets = new Map<string, { sortKey: number; total: number }>();

  for (const item of payments) {
    const y = item.date.getFullYear();
    const m = item.date.getMonth();
    const key = `${MONTH_SHORT_ID[m]} ${String(y).slice(-2)}`;
    const sortKey = y * 100 + m;
    const existing = buckets.get(key);
    if (existing) {
      existing.total += item.amount;
    } else {
      buckets.set(key, { sortKey, total: item.amount });
    }
  }

  return Array.from(buckets.entries())
    .sort((a, b) => a[1].sortKey - b[1].sortKey)
    .slice(-6)
    .map(([label, item]) => ({ label, value: item.total }));
}

// ---------------------------------------------------------------------------
// 1. PM2 — Laporan Peserta (UC-32, DFD 7.1)
// ---------------------------------------------------------------------------
export async function getLaporanPeserta(period: ReportPeriod) {
  const tanggalDaftar = dateFilter(period);
  const regs = await prisma.pendaftaran.findMany({
    where: tanggalDaftar ? { tanggalDaftar } : undefined,
    orderBy: [{ tanggalDaftar: "desc" }],
    select: {
      id: true,
      tanggalDaftar: true,
      statusPendaftaran: true,
      statusPembayaran: true,
      peserta: { select: { akun: { select: { nama: true, email: true } } } },
      kelas: {
        select: {
          namaKelas: true,
          program: { select: { namaProgram: true } },
        },
      },
    },
  });

  const totalPendaftar = regs.length;
  const pesertaAktif = regs.filter(
    (r) => r.statusPendaftaran === "AKTIF",
  ).length;
  const menungguPembayaran = totalPendaftar - pesertaAktif;

  const weeklyChart = groupByWeek(regs.map((r) => r.tanggalDaftar));

  const rows = regs.map((r) => ({
    id: r.id,
    nama: r.peserta.akun.nama,
    email: r.peserta.akun.email,
    kelas: r.kelas.namaKelas,
    program: r.kelas.program.namaProgram,
    tanggalDaftar: r.tanggalDaftar,
    statusLabel: r.statusPendaftaran === "AKTIF" ? "Aktif" : "Menunggu Pembayaran",
    isAktif: r.statusPendaftaran === "AKTIF",
  }));

  const exportable: ExportableReportTable = {
    kind: "peserta",
    title: "Laporan Peserta",
    subtitle: "Pendaftaran dan status peserta per periode",
    periodLabel: period.label,
    periodSlug: period.fileSlug,
    summary: [
      { label: "Total Pendaftar", value: String(totalPendaftar) },
      { label: "Peserta Aktif", value: String(pesertaAktif) },
      { label: "Menunggu Pembayaran", value: String(menungguPembayaran) },
    ],
    headers: ["Nama", "Kelas", "Program", "Tanggal Daftar", "Status Pendaftaran"],
    rows: rows.map((r) => [
      r.nama,
      r.kelas,
      r.program,
      formatTanggalSingkat(r.tanggalDaftar),
      r.statusLabel,
    ]),
  };

  return {
    totalPendaftar,
    pesertaAktif,
    menungguPembayaran,
    weeklyChart,
    rows,
    exportable,
  };
}

// ---------------------------------------------------------------------------
// 2. PM3 — Laporan Kelas & Jadwal (UC-33, DFD 7.2)
// ---------------------------------------------------------------------------
export async function getLaporanKelas(period: ReportPeriod) {
  const tanggalDaftar = dateFilter(period);
  const kelasList = await prisma.kelas.findMany({
    orderBy: [{ namaKelas: "asc" }],
    select: {
      id: true,
      namaKelas: true,
      hari: true,
      jamMulai: true,
      jamSelesai: true,
      kuota: true,
      jumlahPendaftar: true,
      program: { select: { namaProgram: true } },
      instruktur: { select: { akun: { select: { nama: true } } } },
      pendaftaran: tanggalDaftar
        ? {
            where: { tanggalDaftar },
            select: { id: true },
          }
        : false,
    },
  });

  const rows = kelasList.map((k) => {
    const pendaftarPeriode = tanggalDaftar
      ? Array.isArray(k.pendaftaran)
        ? k.pendaftaran.length
        : 0
      : k.jumlahPendaftar;
    const keterisianPct =
      k.kuota > 0 ? Math.min(100, Math.round((pendaftarPeriode / k.kuota) * 100)) : 0;

    return {
      id: k.id,
      namaKelas: k.namaKelas,
      namaProgram: k.program.namaProgram,
      namaInstruktur: k.instruktur.akun.nama,
      jadwal: `${k.hari}, ${k.jamMulai}–${k.jamSelesai}`,
      pendaftar: pendaftarPeriode,
      kuota: k.kuota,
      keterisianPct,
    };
  });

  const jumlahKelas = rows.length;
  const totalPendaftar = rows.reduce((acc, r) => acc + r.pendaftar, 0);
  const totalKuota = rows.reduce((acc, r) => acc + r.kuota, 0);
  const rataKeterisian =
    totalKuota > 0 ? Math.min(100, Math.round((totalPendaftar / totalKuota) * 100)) : 0;

  const occupancyChart: StackedBarPoint[] = rows.slice(0, 8).map((r) => ({
    label: r.namaKelas.length > 10 ? `${r.namaKelas.slice(0, 9)}…` : r.namaKelas,
    primary: r.pendaftar,
    secondary: Math.max(0, r.kuota - r.pendaftar),
  }));

  const exportable: ExportableReportTable = {
    kind: "kelas",
    title: "Laporan Kelas dan Jadwal",
    subtitle: "Keterisian kelas dan jadwal mengajar",
    periodLabel: period.label,
    periodSlug: period.fileSlug,
    summary: [
      { label: "Jumlah Kelas", value: String(jumlahKelas) },
      { label: "Total Pendaftar", value: String(totalPendaftar) },
      { label: "Rata-rata Keterisian", value: `${rataKeterisian}%` },
    ],
    headers: ["Kelas", "Program", "Instruktur", "Jadwal", "Pendaftar / Kuota"],
    rows: rows.map((r) => [
      r.namaKelas,
      r.namaProgram,
      r.namaInstruktur,
      r.jadwal,
      `${r.pendaftar} / ${r.kuota}`,
    ]),
  };

  return {
    jumlahKelas,
    totalPendaftar,
    rataKeterisian,
    occupancyChart,
    rows,
    exportable,
  };
}

// ---------------------------------------------------------------------------
// 3. PM4 — Laporan Pembayaran (UC-34, DFD 7.3)
// ---------------------------------------------------------------------------
export async function getLaporanPembayaran(period: ReportPeriod) {
  const dateRange = dateFilter(period);
  const payments = await prisma.pembayaran.findMany({
    where: {
      statusVerifikasi: "DITERIMA",
      ...(dateRange
        ? {
            OR: [
              { tanggalVerifikasi: dateRange },
              {
                AND: [
                  { tanggalVerifikasi: null },
                  { tanggalBayar: dateRange },
                ],
              },
            ],
          }
        : {}),
    },
    orderBy: [{ tanggalVerifikasi: "desc" }, { tanggalBayar: "desc" }],
    select: {
      id: true,
      tanggalBayar: true,
      tanggalVerifikasi: true,
      jumlahBayar: true,
      metodePembayaran: true,
      pendaftaran: {
        select: {
          peserta: { select: { akun: { select: { nama: true } } } },
          kelas: { select: { namaKelas: true } },
        },
      },
    },
  });

  const rows = payments.map((p) => {
    const isTunai = p.metodePembayaran.toUpperCase() === "TUNAI";
    const tanggal = p.tanggalVerifikasi ?? p.tanggalBayar ?? new Date();
    return {
      id: p.id,
      tanggal,
      peserta: p.pendaftaran.peserta.akun.nama,
      kelas: p.pendaftaran.kelas.namaKelas,
      metode: isTunai ? "Tunai" : "Transfer",
      isTunai,
      jumlah: Number(p.jumlahBayar),
      status: "Terverifikasi",
    };
  });

  const viaTransfer = rows
    .filter((r) => !r.isTunai)
    .reduce((acc, r) => acc + r.jumlah, 0);
  const viaTunai = rows
    .filter((r) => r.isTunai)
    .reduce((acc, r) => acc + r.jumlah, 0);
  const totalTerverifikasi = viaTransfer + viaTunai;

  const monthlyChart = groupPaymentsByMonth(
    rows.map((r) => ({ date: r.tanggal, amount: r.jumlah })),
  );

  const methodDonut: DonutSlice[] = [
    { label: "Transfer", value: viaTransfer, color: "#023859" },
    { label: "Tunai", value: viaTunai, color: "#54acbf" },
  ];

  const exportable: ExportableReportTable = {
    kind: "pembayaran",
    title: "Laporan Pembayaran",
    subtitle: "Pembayaran terverifikasi per periode",
    periodLabel: period.label,
    periodSlug: period.fileSlug,
    summary: [
      { label: "Total Terverifikasi", value: formatRupiah(totalTerverifikasi) },
      { label: "Via Transfer", value: formatRupiah(viaTransfer) },
      { label: "Via Tunai", value: formatRupiah(viaTunai) },
    ],
    headers: ["Tanggal", "Peserta", "Kelas", "Metode", "Jumlah", "Status"],
    rows: rows.map((r) => [
      formatTanggalSingkat(r.tanggal),
      r.peserta,
      r.kelas,
      r.metode,
      formatRupiah(r.jumlah),
      r.status,
    ]),
  };

  return {
    totalTerverifikasi,
    viaTransfer,
    viaTunai,
    monthlyChart,
    methodDonut,
    rows,
    exportable,
  };
}

// ---------------------------------------------------------------------------
// 4. PM5 — Laporan Nilai & Kelulusan (UC-35, DFD 7.4)
// ---------------------------------------------------------------------------
export async function getLaporanNilai(period: ReportPeriod) {
  const tanggalDaftar = dateFilter(period);
  const grades = await prisma.nilai.findMany({
    where: {
      nilaiAkhir: { not: null },
      statusKelulusan: { not: null },
      ...(tanggalDaftar ? { pendaftaran: { tanggalDaftar } } : {}),
    },
    orderBy: [{ pendaftaran: { tanggalDaftar: "desc" } }],
    select: {
      id: true,
      nilaiAkhir: true,
      statusKelulusan: true,
      pendaftaran: {
        select: {
          peserta: { select: { akun: { select: { nama: true } } } },
          kelas: {
            select: {
              id: true,
              namaKelas: true,
              program: { select: { nilaiMinimal: true } },
            },
          },
        },
      },
    },
  });

  const rows = grades.map((g) => ({
    id: g.id,
    peserta: g.pendaftaran.peserta.akun.nama,
    kelasId: g.pendaftaran.kelas.id,
    kelas: g.pendaftaran.kelas.namaKelas,
    nilaiAkhir: Number(g.nilaiAkhir ?? 0),
    nilaiMinimal: Number(g.pendaftaran.kelas.program.nilaiMinimal),
    lulus: g.statusKelulusan === "LULUS",
    statusLabel: g.statusKelulusan === "LULUS" ? "Lulus" : "Tidak Lulus",
  }));

  const pesertaDinilai = rows.length;
  const lulusCount = rows.filter((r) => r.lulus).length;
  const tidakLulusCount = pesertaDinilai - lulusCount;

  // Agregasi per kelas untuk stacked bar chart
  const byClass = new Map<
    string,
    { label: string; lulus: number; tidakLulus: number }
  >();
  for (const r of rows) {
    const existing = byClass.get(r.kelasId);
    if (existing) {
      if (r.lulus) existing.lulus += 1;
      else existing.tidakLulus += 1;
    } else {
      byClass.set(r.kelasId, {
        label: r.kelas.length > 10 ? `${r.kelas.slice(0, 9)}…` : r.kelas,
        lulus: r.lulus ? 1 : 0,
        tidakLulus: r.lulus ? 0 : 1,
      });
    }
  }

  const classPassChart: StackedBarPoint[] = Array.from(byClass.values())
    .slice(0, 8)
    .map((c) => ({
      label: c.label,
      primary: c.lulus,
      secondary: c.tidakLulus,
    }));

  const exportable: ExportableReportTable = {
    kind: "nilai",
    title: "Laporan Nilai dan Kelulusan",
    subtitle: "Hasil penilaian dan kelulusan per periode",
    periodLabel: period.label,
    periodSlug: period.fileSlug,
    summary: [
      { label: "Peserta Dinilai", value: String(pesertaDinilai) },
      { label: "Lulus", value: String(lulusCount) },
      { label: "Tidak Lulus", value: String(tidakLulusCount) },
    ],
    headers: ["Peserta", "Kelas", "Nilai Akhir", "Nilai Minimal", "Status Kelulusan"],
    rows: rows.map((r) => [
      r.peserta,
      r.kelas,
      formatNilaiAngka(r.nilaiAkhir),
      formatNilaiAngka(r.nilaiMinimal),
      r.statusLabel,
    ]),
  };

  return {
    pesertaDinilai,
    lulusCount,
    tidakLulusCount,
    classPassChart,
    rows,
    exportable,
  };
}

// ---------------------------------------------------------------------------
// 5. PM6 — Laporan Sertifikat (UC-36, DFD 7.5)
// ---------------------------------------------------------------------------
export async function getLaporanSertifikat(period: ReportPeriod) {
  const tanggalPengajuan = dateFilter(period);
  const certs = await prisma.sertifikat.findMany({
    where: tanggalPengajuan ? { tanggalPengajuan } : undefined,
    orderBy: [{ tanggalPengajuan: "desc" }],
    select: {
      id: true,
      nomorSertifikat: true,
      tanggalPengajuan: true,
      tanggalTerbit: true,
      statusPengajuan: true,
      pendaftaran: {
        select: {
          peserta: { select: { akun: { select: { nama: true } } } },
          kelas: { select: { namaKelas: true } },
        },
      },
    },
  });

  const rows = certs.map((c) => ({
    id: c.id,
    nomor: c.nomorSertifikat ?? "—",
    peserta: c.pendaftaran.peserta.akun.nama,
    kelas: c.pendaftaran.kelas.namaKelas,
    tanggalPengajuan: c.tanggalPengajuan,
    tanggalTerbit: c.tanggalTerbit,
    statusPengajuan: c.statusPengajuan,
    statusLabel:
      c.statusPengajuan === "DISETUJUI"
        ? "Disetujui · Terbit"
        : c.statusPengajuan === "DITOLAK"
          ? "Ditolak"
          : "Menunggu",
  }));

  const diajukan = rows.length;
  const disetujui = rows.filter((r) => r.statusPengajuan === "DISETUJUI").length;
  const menunggu = rows.filter((r) => r.statusPengajuan === "DIAJUKAN").length;
  const ditolak = rows.filter((r) => r.statusPengajuan === "DITOLAK").length;

  const statusDonut: DonutSlice[] = [
    { label: "Disetujui", value: disetujui, color: "#023859" },
    { label: "Menunggu", value: menunggu, color: "#54acbf" },
    { label: "Ditolak", value: ditolak, color: "#dceef3" },
  ];

  const exportable: ExportableReportTable = {
    kind: "sertifikat",
    title: "Laporan Sertifikat",
    subtitle: "Pengajuan dan penerbitan sertifikat per periode",
    periodLabel: period.label,
    periodSlug: period.fileSlug,
    summary: [
      { label: "Diajukan", value: String(diajukan) },
      { label: "Disetujui", value: String(disetujui) },
      { label: "Menunggu", value: String(menunggu) },
      { label: "Ditolak", value: String(ditolak) },
    ],
    headers: ["Nomor", "Peserta", "Kelas", "Tanggal Terbit", "Status"],
    rows: rows.map((r) => [
      r.nomor,
      r.peserta,
      r.kelas,
      r.tanggalTerbit ? formatTanggalSingkat(r.tanggalTerbit) : "—",
      r.statusLabel,
    ]),
  };

  return {
    diajukan,
    disetujui,
    menunggu,
    ditolak,
    statusDonut,
    rows,
    exportable,
  };
}

export async function getExportableReport(
  kind: ReportKind,
  period: ReportPeriod,
): Promise<ExportableReportTable> {
  if (kind === "peserta") return (await getLaporanPeserta(period)).exportable;
  if (kind === "kelas") return (await getLaporanKelas(period)).exportable;
  if (kind === "pembayaran")
    return (await getLaporanPembayaran(period)).exportable;
  if (kind === "nilai") return (await getLaporanNilai(period)).exportable;
  return (await getLaporanSertifikat(period)).exportable;
}

/**
 * Data grafik nyata untuk Dashboard Pimpinan (PM0 — D-25).
 */
export async function getPimpinanDashboardCharts(): Promise<{
  pendaftarPerMinggu: ChartPoint[];
  pembayaranPerBulan: ChartPoint[];
}> {
  const [regs, payments] = await Promise.all([
    prisma.pendaftaran.findMany({
      orderBy: { tanggalDaftar: "asc" },
      select: { tanggalDaftar: true },
    }),
    prisma.pembayaran.findMany({
      where: { statusVerifikasi: "DITERIMA" },
      orderBy: { tanggalVerifikasi: "asc" },
      select: { tanggalVerifikasi: true, tanggalBayar: true, jumlahBayar: true },
    }),
  ]);

  return {
    pendaftarPerMinggu: groupByWeek(regs.map((r) => r.tanggalDaftar)),
    pembayaranPerBulan: groupPaymentsByMonth(
      payments.map((p) => ({
        date: p.tanggalVerifikasi ?? p.tanggalBayar ?? new Date(),
        amount: Number(p.jumlahBayar),
      })),
    ),
  };
}
