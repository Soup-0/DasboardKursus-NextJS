import { StackedBarChartCard } from "@/components/pimpinan/report-charts";
import { ReportToolbar } from "@/components/pimpinan/report-toolbar";
import { DataTable } from "@/components/ui/data-table";
import { StatCard } from "@/components/ui/stat-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { resolveReportPeriod } from "@/lib/reports/period";
import { getLaporanNilai } from "@/lib/reports/queries";
import { requireRole } from "@/lib/session";
import { formatNilaiAngka } from "@/lib/validation/nilai";

export const metadata = { title: "Laporan Nilai dan Kelulusan" };

export default async function LaporanNilaiPage({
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
  const data = await getLaporanNilai(period);

  return (
    <div className="space-y-5">
      <p className="text-[14px] text-[#4a6478]">
        Hasil penilaian dan kelulusan per periode
      </p>

      <ReportToolbar
        kind="nilai"
        basePath="/pimpinan/laporan/nilai"
        period={period}
      />

      <section
        aria-label="Ringkasan laporan nilai dan kelulusan"
        className="grid gap-5 sm:grid-cols-3"
      >
        <StatCard label="Peserta Dinilai" value={data.pesertaDinilai} />
        <StatCard label="Lulus" value={data.lulusCount} />
        <StatCard label="Tidak Lulus" value={data.tidakLulusCount} />
      </section>

      <StackedBarChartCard
        title="Lulus dan tidak lulus per kelas"
        data={data.classPassChart}
        primaryLabel="Lulus"
        secondaryLabel="Tidak Lulus"
        emptyMessage="Belum ada data penilaian pada periode yang dipilih."
      />

      <DataTable
        columns={["Peserta", "Kelas", "Nilai Akhir", "Status Kelulusan"]}
        isEmpty={data.rows.length === 0}
        emptyMessage="Tidak ada hasil penilaian pada periode yang dipilih."
      >
        {data.rows.map((item, index) => (
          <tr
            key={item.id}
            className={index % 2 === 0 ? "bg-[#f3f9fb]" : "bg-white"}
          >
            <td className="px-4 py-3 font-medium text-[#010e21]">
              {item.peserta}
            </td>
            <td className="px-4 py-3 text-[#010e21]">{item.kelas}</td>
            <td className="px-4 py-3 font-medium text-[#010e21]">
              {formatNilaiAngka(item.nilaiAkhir)}
            </td>
            <td className="px-4 py-3">
              <StatusBadge tone={item.lulus ? "success" : "danger"}>
                {item.statusLabel}
              </StatusBadge>
            </td>
          </tr>
        ))}
      </DataTable>
    </div>
  );
}
