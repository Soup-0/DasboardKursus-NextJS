import { DataTable } from "@/components/ui/data-table";
import { StatCard } from "@/components/ui/stat-card";
import { StatusBadge, type BadgeTone } from "@/components/ui/status-badge";
import { getAdminDashboardData } from "@/lib/dashboard";
import { requireRole } from "@/lib/session";
import { formatRupiah, formatTanggalSingkat } from "@/lib/utils";

export const metadata = { title: "Dashboard Admin" };

const STATUS_SERTIFIKAT_LABEL: Record<
  "DIAJUKAN" | "DISETUJUI" | "DITOLAK",
  { label: string; tone: BadgeTone }
> = {
  DIAJUKAN: { label: "Menunggu Persetujuan Pimpinan", tone: "warning" },
  DISETUJUI: { label: "Disetujui", tone: "info" },
  DITOLAK: { label: "Ditolak", tone: "danger" },
};

export default async function AdminPage() {
  await requireRole("ADMIN");
  const data = await getAdminDashboardData();

  return (
    <div className="space-y-6">
      <p className="text-[14px] text-[#4a6478]">
        Ringkasan pekerjaan yang perlu diproses
      </p>

      <section
        aria-label="Ringkasan admin"
        className="grid gap-5 sm:grid-cols-3"
      >
        <StatCard label="Pendaftar Baru" value={data.pendaftarBaru} />
        <StatCard
          label="Transfer Menunggu Verifikasi"
          value={data.transferMenungguCount}
        />
        <StatCard
          label="Pengajuan Sertifikat"
          value={data.pengajuanSertifikatCount}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-[18px] font-semibold text-[#010e21]">
          Transfer Menunggu Verifikasi
        </h2>

        <DataTable
          columns={["Peserta", "Kelas", "Tanggal", "Jumlah", "Aksi"]}
          isEmpty={data.transferMenunggu.length === 0}
          emptyMessage="Belum ada transfer yang menunggu verifikasi."
        >
          {data.transferMenunggu.map((item, index) => (
            <tr
              key={item.id}
              className={index % 2 === 0 ? "bg-[#f3f9fb]" : "bg-white"}
            >
              <td className="px-4 py-3">{item.peserta}</td>
              <td className="px-4 py-3">{item.kelas}</td>
              <td className="px-4 py-3">
                {formatTanggalSingkat(item.tanggal)}
              </td>
              <td className="px-4 py-3">{formatRupiah(item.jumlah)}</td>
              <td className="px-4 py-3">
                <button
                  type="button"
                  disabled
                  title="Verifikasi transfer akan tersedia pada fase F4"
                  className="inline-flex cursor-not-allowed items-center rounded-[6px] bg-[#26658c] px-3 py-1.5 text-[12px] font-semibold text-white opacity-60"
                >
                  Periksa
                </button>
              </td>
            </tr>
          ))}
        </DataTable>
      </section>

      <section className="space-y-3">
        <h2 className="text-[18px] font-semibold text-[#010e21]">
          Pengajuan Sertifikat Terbaru
        </h2>

        <DataTable
          columns={["Peserta", "Kelas", "Status", "Aksi"]}
          isEmpty={data.pengajuanTerbaru.length === 0}
          emptyMessage="Belum ada pengajuan sertifikat."
        >
          {data.pengajuanTerbaru.map((item, index) => {
            const status = STATUS_SERTIFIKAT_LABEL[item.status];
            return (
              <tr
                key={item.id}
                className={index % 2 === 0 ? "bg-[#f3f9fb]" : "bg-white"}
              >
                <td className="px-4 py-3">{item.peserta}</td>
                <td className="px-4 py-3">{item.kelas}</td>
                <td className="px-4 py-3">
                  <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    disabled
                    title="Pengajuan sertifikat akan tersedia pada fase F8"
                    className="inline-flex cursor-not-allowed items-center rounded-[6px] border border-[#26658c] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#26658c] opacity-60"
                  >
                    Lihat
                  </button>
                </td>
              </tr>
            );
          })}
        </DataTable>
      </section>
    </div>
  );
}
