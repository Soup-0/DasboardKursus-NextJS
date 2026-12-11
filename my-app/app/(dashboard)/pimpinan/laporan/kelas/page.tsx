import { StackedBarChartCard } from "@/components/pimpinan/report-charts";
import { ReportToolbar } from "@/components/pimpinan/report-toolbar";
import { DataTable } from "@/components/ui/data-table";
import { StatCard } from "@/components/ui/stat-card";
import { resolveReportPeriod } from "@/lib/reports/period";
import { getLaporanKelas } from "@/lib/reports/queries";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Laporan Kelas dan Jadwal" };

export default async function LaporanKelasPage({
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
  const data = await getLaporanKelas(period);

  return (
    <div className="space-y-5">
      <p className="text-[14px] text-[#4a6478]">
        Keterisian kelas dan jadwal mengajar
      </p>

      <ReportToolbar
        kind="kelas"
        basePath="/pimpinan/laporan/kelas"
        period={period}
      />

      <section
        aria-label="Ringkasan laporan kelas"
        className="grid gap-5 sm:grid-cols-3"
      >
        <StatCard label="Jumlah Kelas" value={data.jumlahKelas} />
        <StatCard label="Total Pendaftar" value={data.totalPendaftar} />
        <StatCard
          label="Rata-rata Keterisian"
          value={`${data.rataKeterisian}%`}
        />
      </section>

      <StackedBarChartCard
        title="Pendaftar dibanding kuota per kelas"
        data={data.occupancyChart}
        primaryLabel="Pendaftar"
        secondaryLabel="Sisa Kuota"
        emptyMessage="Belum ada data kelas yang tercatat."
      />

      <DataTable
        columns={[
          "Kelas",
          "Program",
          "Instruktur",
          "Jadwal",
          "Pendaftar / Kuota",
        ]}
        isEmpty={data.rows.length === 0}
        emptyMessage="Belum ada kelas yang tercatat."
      >
        {data.rows.map((item, index) => (
          <tr
            key={item.id}
            className={index % 2 === 0 ? "bg-[#f3f9fb]" : "bg-white"}
          >
            <td className="px-4 py-3 font-medium text-[#010e21]">
              {item.namaKelas}
            </td>
            <td className="px-4 py-3 text-[#010e21]">{item.namaProgram}</td>
            <td className="px-4 py-3 text-[#010e21]">{item.namaInstruktur}</td>
            <td className="px-4 py-3 whitespace-nowrap text-[#010e21]">
              {item.jadwal}
            </td>
            <td className="px-4 py-3 whitespace-nowrap font-medium text-[#010e21]">
              {item.pendaftar} / {item.kuota}
            </td>
          </tr>
        ))}
      </DataTable>
    </div>
  );
}
