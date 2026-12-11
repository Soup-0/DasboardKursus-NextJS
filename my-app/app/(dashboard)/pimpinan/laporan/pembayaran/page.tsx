import {
  BarChartCard,
  DonutChartCard,
} from "@/components/pimpinan/report-charts";
import { ReportToolbar } from "@/components/pimpinan/report-toolbar";
import { DataTable } from "@/components/ui/data-table";
import { StatCard } from "@/components/ui/stat-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { resolveReportPeriod } from "@/lib/reports/period";
import { getLaporanPembayaran } from "@/lib/reports/queries";
import { requireRole } from "@/lib/session";
import { formatRupiah, formatTanggalSingkat } from "@/lib/utils";

export const metadata = { title: "Laporan Pembayaran" };

function formatShortRupiah(value: number): string {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, "")} jt`;
  }
  if (value >= 1_000) {
    return `${Math.round(value / 1_000)} rb`;
  }
  return String(value);
}

export default async function LaporanPembayaranPage({
  searchParams,
}: {
  searchParams: Promise<{
    mode?: string | string[];
    dari?: string | string[];
    sampai?: string | string[];
  }>;
}) {
  await requireRole("PIMPINAN");
  const period = resolveReportPeriod(await searchParams);
  const data = await getLaporanPembayaran(period);

  return (
    <div className="space-y-5">
      <p className="text-[14px] text-[#4a6478]">
        Pembayaran terverifikasi per periode
      </p>

      <ReportToolbar
        kind="pembayaran"
        basePath="/pimpinan/laporan/pembayaran"
        period={period}
      />

      <section
        aria-label="Ringkasan laporan pembayaran"
        className="grid gap-5 sm:grid-cols-3"
      >
        <StatCard
          label="Total Terverifikasi"
          value={formatRupiah(data.totalTerverifikasi)}
        />
        <StatCard label="Via Transfer" value={formatRupiah(data.viaTransfer)} />
        <StatCard label="Via Tunai" value={formatRupiah(data.viaTunai)} />
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <BarChartCard
          title="Pembayaran per bulan"
          data={data.monthlyChart}
          formatValue={formatShortRupiah}
          emptyMessage="Belum ada pembayaran terverifikasi pada periode ini."
        />
        <DonutChartCard
          title="Transfer dibanding tunai"
          slices={data.methodDonut}
          formatValue={formatRupiah}
          emptyMessage="Belum ada pembayaran terverifikasi pada periode ini."
        />
      </section>

      <DataTable
        columns={["Tanggal", "Peserta", "Metode", "Jumlah", "Status"]}
        isEmpty={data.rows.length === 0}
        emptyMessage="Tidak ada pembayaran terverifikasi pada periode yang dipilih."
      >
        {data.rows.map((item, index) => (
          <tr
            key={item.id}
            className={index % 2 === 0 ? "bg-[#f3f9fb]" : "bg-white"}
          >
            <td className="px-4 py-3 whitespace-nowrap text-[#010e21]">
              {formatTanggalSingkat(item.tanggal)}
            </td>
            <td className="px-4 py-3">
              <p className="font-medium text-[#010e21]">{item.peserta}</p>
              <p className="text-[12px] text-[#4a6478]">{item.kelas}</p>
            </td>
            <td className="px-4 py-3">
              <span
                className={
                  item.isTunai
                    ? "text-[#010e21]"
                    : "font-medium text-[#26658c]"
                }
              >
                {item.metode}
              </span>
            </td>
            <td className="px-4 py-3 whitespace-nowrap font-medium text-[#010e21]">
              {formatRupiah(item.jumlah)}
            </td>
            <td className="px-4 py-3">
              <StatusBadge tone="success">{item.status}</StatusBadge>
            </td>
          </tr>
        ))}
      </DataTable>
    </div>
  );
}
