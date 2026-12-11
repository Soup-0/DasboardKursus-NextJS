import { LineChartCard } from "@/components/pimpinan/report-charts";
import { ReportToolbar } from "@/components/pimpinan/report-toolbar";
import { DataTable } from "@/components/ui/data-table";
import { StatCard } from "@/components/ui/stat-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { resolveReportPeriod } from "@/lib/reports/period";
import { getLaporanPeserta } from "@/lib/reports/queries";
import { requireRole } from "@/lib/session";
import { formatTanggalSingkat } from "@/lib/utils";

export const metadata = { title: "Laporan Peserta" };

export default async function LaporanPesertaPage({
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
  const data = await getLaporanPeserta(period);

  return (
    <div className="space-y-5">
      <p className="text-[14px] text-[#4a6478]">
        Pendaftaran dan status peserta per periode
      </p>

      <ReportToolbar
        kind="peserta"
        basePath="/pimpinan/laporan/peserta"
        period={period}
      />

      <section
        aria-label="Ringkasan laporan peserta"
        className="grid gap-5 sm:grid-cols-3"
      >
        <StatCard label="Total Pendaftar" value={data.totalPendaftar} />
        <StatCard label="Peserta Aktif" value={data.pesertaAktif} />
        <StatCard
          label="Menunggu Pembayaran"
          value={data.menungguPembayaran}
        />
      </section>

      <LineChartCard
        title="Pendaftar per minggu"
        data={data.weeklyChart}
        emptyMessage="Belum ada data pendaftar pada periode yang dipilih."
      />

      <DataTable
        columns={["Nama", "Kelas", "Tanggal Daftar", "Status Pendaftaran"]}
        isEmpty={data.rows.length === 0}
        emptyMessage="Tidak ada pendaftaran peserta pada periode yang dipilih."
      >
        {data.rows.map((item, index) => (
          <tr
            key={item.id}
            className={index % 2 === 0 ? "bg-[#f3f9fb]" : "bg-white"}
          >
            <td className="px-4 py-3 font-medium text-[#010e21]">
              {item.nama}
            </td>
            <td className="px-4 py-3 text-[#010e21]">{item.kelas}</td>
            <td className="px-4 py-3 whitespace-nowrap text-[#010e21]">
              {formatTanggalSingkat(item.tanggalDaftar)}
            </td>
            <td className="px-4 py-3">
              <StatusBadge tone={item.isAktif ? "success" : "warning"}>
                {item.statusLabel}
              </StatusBadge>
            </td>
          </tr>
        ))}
      </DataTable>
    </div>
  );
}
