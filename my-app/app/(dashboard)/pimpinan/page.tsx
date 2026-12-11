import { DataTable } from "@/components/ui/data-table";
import { StatCard } from "@/components/ui/stat-card";
import { getPimpinanDashboardData } from "@/lib/dashboard";
import { requireRole } from "@/lib/session";
import { formatRupiah, formatTanggalSingkat } from "@/lib/utils";

export const metadata = { title: "Dashboard Pimpinan" };

export default async function PimpinanPage() {
  await requireRole("PIMPINAN");
  const data = await getPimpinanDashboardData();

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
            <button
              type="button"
              disabled
              title="Persetujuan sertifikat akan tersedia pada fase F8"
              className="inline-flex cursor-not-allowed items-center rounded-[6px] bg-[#26658c] px-3 py-1.5 text-[12px] font-semibold text-white opacity-60"
            >
              Tinjau Sekarang
            </button>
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
        <div className="flex flex-col gap-2 rounded-[10px] border border-[#d3e3ea] bg-white p-4">
          <h2 className="text-[14px] font-semibold text-[#010e21]">
            Pendaftar per minggu
          </h2>
          <div className="grid h-[170px] place-items-center rounded-[8px] border border-[#d3e3ea] bg-[#f3f9fb]/50 px-4 text-center text-[13px] text-[#4a6478]">
            {data.hasPendaftarChartData
              ? "Grafik tren mingguan akan ditampilkan pada modul laporan (F9)."
              : "Belum ada data pendaftar mingguan."}
          </div>
        </div>

        <div className="flex flex-col gap-2 rounded-[10px] border border-[#d3e3ea] bg-white p-4">
          <h2 className="text-[14px] font-semibold text-[#010e21]">
            Pembayaran per bulan
          </h2>
          <div className="grid h-[170px] place-items-center rounded-[8px] border border-[#d3e3ea] bg-[#f3f9fb]/50 px-4 text-center text-[13px] text-[#4a6478]">
            {data.hasPembayaranChartData
              ? "Grafik pembayaran bulanan akan ditampilkan pada modul laporan (F9)."
              : "Belum ada data pembayaran bulanan."}
          </div>
        </div>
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
                <button
                  type="button"
                  disabled
                  title="Persetujuan sertifikat akan tersedia pada fase F8"
                  className={
                    index === 0
                      ? "inline-flex cursor-not-allowed items-center rounded-[6px] bg-[#26658c] px-3 py-1.5 text-[12px] font-semibold text-white opacity-60"
                      : "inline-flex cursor-not-allowed items-center rounded-[6px] border border-[#26658c] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#26658c] opacity-60"
                  }
                >
                  Tinjau
                </button>
              </td>
            </tr>
          ))}
        </DataTable>
      </section>
    </div>
  );
}
