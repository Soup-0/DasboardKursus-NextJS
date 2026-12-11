import Link from "next/link";
import { Card } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { StatCard } from "@/components/ui/stat-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { getPesertaDashboardData } from "@/lib/dashboard";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Dashboard Peserta" };

export default async function PesertaPage() {
  const session = await requireRole("PESERTA");
  const nama = session.nama ?? "Peserta";
  const data = await getPesertaDashboardData(session.akunId);

  const pendingPembayaran = data.pendaftaran.find(
    (item) => item.statusPembayaran === "BELUM_LUNAS",
  );

  return (
    <div className="space-y-6">
      <p className="text-[14px] text-[#4a6478]">Halo, {nama}</p>

      <section
        aria-label="Ringkasan peserta"
        className="grid gap-5 sm:grid-cols-3"
      >
        <StatCard label="Kelas Aktif" value={data.kelasAktif} />
        <StatCard label="Menunggu Pembayaran" value={data.menungguPembayaran} />
        <StatCard label="Sertifikat Terbit" value={data.sertifikatTerbit} />
      </section>

      <Card className="space-y-2">
        <h2 className="text-[15px] font-semibold text-[#010e21]">
          Langkah Berikutnya
        </h2>
        {pendingPembayaran ? (
          <>
            <p className="text-[13px] text-[#4a6478]">
              Unggah bukti transfer untuk {pendingPembayaran.kelas.namaKelas}{" "}
              agar pendaftaran aktif.
            </p>
            <div className="pt-1">
              <Link
                href="/peserta/pembayaran"
                className="inline-flex items-center rounded-[6px] bg-[#26658c] px-3 py-1.5 text-[12px] font-semibold text-white transition-colors hover:bg-[#023859]"
              >
                Bayar Sekarang
              </Link>
            </div>
          </>
        ) : data.kelasAktif > 0 ? (
          <div className="space-y-3">
            <p className="text-[13px] text-[#4a6478]">
              Anda memiliki {data.kelasAktif} kelas aktif. Anda dapat mencetak
              kartu peserta atau melihat detail pendaftaran Anda.
            </p>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/peserta/kartu"
                className="inline-flex items-center rounded-[6px] bg-[#26658c] px-3 py-1.5 text-[12px] font-semibold text-white transition-colors hover:bg-[#023859]"
              >
                Buka Kartu Peserta
              </Link>
              <Link
                href="/peserta/kelas"
                className="inline-flex items-center rounded-[6px] border border-[#26658c] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#26658c] transition-colors hover:bg-[#f3f9fb]"
              >
                Lihat Kelas Tersedia
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-[13px] text-[#4a6478]">
              Anda belum mendaftar kelas apa pun. Pilih kelas yang tersedia
              untuk mulai belajar.
            </p>
            <Link
              href="/peserta/kelas"
              className="inline-flex items-center rounded-[6px] bg-[#26658c] px-3 py-1.5 text-[12px] font-semibold text-white transition-colors hover:bg-[#023859]"
            >
              Lihat Kelas Tersedia
            </Link>
          </div>
        )}
      </Card>

      <section className="space-y-3">
        <h2 className="text-[18px] font-semibold text-[#010e21]">
          Pendaftaran Saya
        </h2>

        <DataTable
          columns={["Kelas", "Status Pendaftaran", "Status Pembayaran", "Aksi"]}
          isEmpty={data.pendaftaran.length === 0}
          emptyMessage="Belum ada pendaftaran kelas."
        >
          {data.pendaftaran.map((item, index) => {
            const aktif = item.statusPendaftaran === "AKTIF";
            const lunas = item.statusPembayaran === "LUNAS";

            return (
              <tr
                key={item.id}
                className={index % 2 === 0 ? "bg-[#f3f9fb]" : "bg-white"}
              >
                <td className="px-4 py-3 font-normal text-[#010e21]">
                  {item.kelas.namaKelas}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge tone={aktif ? "info" : "warning"}>
                    {aktif ? "Aktif" : "Menunggu Pembayaran"}
                  </StatusBadge>
                </td>
                <td className="px-4 py-3">
                  <StatusBadge tone={lunas ? "info" : "warning"}>
                    {lunas ? "Terverifikasi" : "Belum Dibayar"}
                  </StatusBadge>
                </td>
                <td className="px-4 py-3">
                  {aktif ? (
                    <button
                      type="button"
                      disabled
                      title="Detail kelas akan tersedia pada fase berikutnya"
                      className="inline-flex cursor-not-allowed items-center rounded-[6px] border border-[#26658c] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#26658c] opacity-60"
                    >
                      Buka Kelas
                    </button>
                  ) : (
                    <Link
                      href="/peserta/pembayaran"
                      className="inline-flex items-center rounded-[6px] bg-[#26658c] px-3 py-1.5 text-[12px] font-semibold text-white transition-colors hover:bg-[#023859]"
                    >
                      Bayar
                    </Link>
                  )}
                </td>
              </tr>
            );
          })}
        </DataTable>
      </section>
    </div>
  );
}
