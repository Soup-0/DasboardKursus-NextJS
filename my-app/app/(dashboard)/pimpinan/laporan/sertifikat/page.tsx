import { DonutChartCard } from "@/components/pimpinan/report-charts";
import { ReportToolbar } from "@/components/pimpinan/report-toolbar";
import { DataTable } from "@/components/ui/data-table";
import { StatCard } from "@/components/ui/stat-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { resolveReportPeriod } from "@/lib/reports/period";
import { getLaporanSertifikat } from "@/lib/reports/queries";
import { requireRole } from "@/lib/session";
import { formatTanggalSingkat } from "@/lib/utils";

export const metadata = { title: "Laporan Sertifikat" };

export default async function LaporanSertifikatPage({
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
  const data = await getLaporanSertifikat(period);

  return (
    <div className="space-y-5">
      <p className="text-[14px] text-[#4a6478]">
        Pengajuan dan penerbitan sertifikat per periode
      </p>

      <ReportToolbar
        kind="sertifikat"
        basePath="/pimpinan/laporan/sertifikat"
        period={period}
      />

      <section
        aria-label="Ringkasan laporan sertifikat"
        className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
      >
        <StatCard compact label="Diajukan" value={data.diajukan} />
        <StatCard compact label="Disetujui" value={data.disetujui} />
        <StatCard compact label="Menunggu" value={data.menunggu} />
        <StatCard compact label="Ditolak" value={data.ditolak} />
      </section>

      <DonutChartCard
        title="Status pengajuan"
        slices={data.statusDonut}
        emptyMessage="Belum ada pengajuan sertifikat pada periode yang dipilih."
      />

      <DataTable
        columns={["Nomor", "Peserta", "Kelas", "Tanggal Terbit", "Status"]}
        isEmpty={data.rows.length === 0}
        emptyMessage="Tidak ada pengajuan sertifikat pada periode yang dipilih."
      >
        {data.rows.map((item, index) => (
          <tr
            key={item.id}
            className={index % 2 === 0 ? "bg-[#f3f9fb]" : "bg-white"}
          >
            <td className="px-4 py-3 whitespace-nowrap font-medium text-[#023859]">
              {item.nomor}
            </td>
            <td className="px-4 py-3 font-medium text-[#010e21]">
              {item.peserta}
            </td>
            <td className="px-4 py-3 text-[#010e21]">{item.kelas}</td>
            <td className="px-4 py-3 whitespace-nowrap text-[#010e21]">
              {item.tanggalTerbit
                ? formatTanggalSingkat(item.tanggalTerbit)
                : "—"}
            </td>
            <td className="px-4 py-3">
              <StatusBadge
                tone={
                  item.statusPengajuan === "DISETUJUI"
                    ? "success"
                    : item.statusPengajuan === "DITOLAK"
                      ? "danger"
                      : "warning"
                }
              >
                {item.statusLabel}
              </StatusBadge>
            </td>
          </tr>
        ))}
      </DataTable>
    </div>
  );
}
