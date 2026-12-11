import Link from "next/link";
import {
  BarChartCard,
  LineChartCard,
} from "@/components/pimpinan/report-charts";
import { DataTable } from "@/components/ui/data-table";
import { StatCard } from "@/components/ui/stat-card";
import { getPimpinanDashboardData } from "@/lib/dashboard";
import { getPimpinanDashboardCharts } from "@/lib/reports/queries";
import { requireRole } from "@/lib/session";
import { formatRupiah, formatTanggalSingkat } from "@/lib/utils";

export const metadata = { title: "Dashboard Pimpinan" };

function formatShortRupiah(value: number): string {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, "")} jt`;
  }
  if (value >= 1_000) {
    return `${Math.round(value / 1_000)} rb`;
  }
  return String(value);
}

export default async function PimpinanPage() {
  await requireRole("PIMPINAN");
  const [data, charts] = await Promise.all([
    getPimpinanDashboardData(),
    getPimpinanDashboardCharts(),
  ]);

  return (
    <div className="space-y-5">
      <p className="text-[14px] text-[#4a6478]">Ringkasan kondisi lembaga</p>

      <section
        aria-label="Ringkasan lembaga"
        className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          compact
          label="Pengajuan Sertifikat Menunggu"
          value={data.pengajuanMenungguCount}
          action={
            <Link
              href="/pimpinan/sertifikat"
              className="inline-flex items-center rounded-[6px] bg-[#26658c] px-3 py-1.5 text-[12px] font-semibold text-white transition-colors hover:bg-[#023859]"
            >
              Tinjau Sekarang
            </Link>
          }
        />
        <StatCard compact label="Peserta Aktif" value={data.pesertaAktif} />
        <StatCard
          compact
          label="Pembayaran Terverifikasi (bulan ini)"
          value={formatRupiah(data.pembayaranBulanIni)}
        />
        <StatCard
          compact
          label="Sertifikat Terbit"
          value={data.sertifikatTerbit}
        />
      </section>

      <section
        aria-label="Grafik ringkasan"
        className="grid gap-5 lg:grid-cols-2"
      >
        <LineChartCard
          title="Pendaftar per minggu"
          data={charts.pendaftarPerMinggu}
          emptyMessage="Belum ada data pendaftar mingguan."
        />

        <BarChartCard
          title="Pembayaran per bulan"
          data={charts.pembayaranPerBulan}
          formatValue={formatShortRupiah}
          emptyMessage="Belum ada data pembayaran bulanan."
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-[16px] font-semibold text-[#010e21]">
          Pengajuan Menunggu Persetujuan
        </h2>

        <DataTable
          columns={["Peserta", "Kelas", "Tanggal Pengajuan", "Aksi"]}
          isEmpty={data.pengajuanMenunggu.length === 0}
          emptyMessage="Belum ada pengajuan sertifikat yang menunggu persetujuan."
        >
          {data.pengajuanMenunggu.map((item, index) => (
            <tr
              key={item.id}
              className={index % 2 === 0 ? "bg-[#f3f9fb]" : "bg-white"}
            >
              <td className="px-4 py-3">{item.peserta}</td>
              <td className="px-4 py-3">{item.kelas}</td>
              <td className="px-4 py-3">
                {formatTanggalSingkat(item.tanggalPengajuan)}
              </td>
              <td className="px-4 py-3">
                <Link
                  href="/pimpinan/sertifikat"
                  className={
                    index === 0
                      ? "inline-flex items-center rounded-[6px] bg-[#26658c] px-3 py-1.5 text-[12px] font-semibold text-white transition-colors hover:bg-[#023859]"
                      : "inline-flex items-center rounded-[6px] border border-[#26658c] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#26658c] transition-colors hover:bg-[#f3f9fb]"
                  }
                >
                  Tinjau
                </Link>
              </td>
            </tr>
          ))}
        </DataTable>
      </section>
    </div>
  );
}
