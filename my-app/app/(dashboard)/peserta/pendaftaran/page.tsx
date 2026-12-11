import Link from "next/link";
import { Alert } from "@/components/ui/alert";
import { DataTable } from "@/components/ui/data-table";
import { StatusBadge } from "@/components/ui/status-badge";
import { listRegistrationsForPeserta } from "@/lib/registrations";
import { requireRole } from "@/lib/session";
import { formatRupiah, formatTanggalSingkat } from "@/lib/utils";

export const metadata = { title: "Pendaftaran Saya" };

export default async function PesertaPendaftaranPage({
  searchParams,
}: {
  searchParams: Promise<{ baru?: string | string[] }>;
}) {
  const session = await requireRole("PESERTA");
  const params = await searchParams;
  const baruTerdaftar = params.baru === "1";

  const registrations = await listRegistrationsForPeserta(session.akunId);

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <p className="text-[14px] text-[#4a6478]">
          Status pendaftaran dan pembayaran per kelas
        </p>
        <p className="text-[12px] text-[#4a6478]">
          &ldquo;Buka Kelas&rdquo; hanya aktif untuk pendaftaran yang
          pembayarannya sudah terverifikasi. &ldquo;Unggah Ulang&rdquo; muncul
          jika bukti transfer ditolak Admin.
        </p>
      </div>

      {baruTerdaftar ? (
        <Alert variant="success">
          Pendaftaran kelas berhasil dicatat. Silakan lakukan pembayaran agar
          status pendaftaran menjadi aktif.
        </Alert>
      ) : null}

      <DataTable
        columns={[
          "Kelas",
          "Tanggal Daftar",
          "Status Pendaftaran",
          "Status Pembayaran",
          "Aksi",
        ]}
        isEmpty={registrations.length === 0}
        emptyMessage="Anda belum memiliki pendaftaran kelas. Kunjungi menu Kelas Tersedia untuk mendaftar."
      >
        {registrations.map((item, index) => (
          <tr
            key={item.id}
            className={index % 2 === 0 ? "bg-[#f3f9fb]" : "bg-white"}
          >
            <td className="px-4 py-3">
              <p className="font-medium text-[#010e21]">{item.namaKelas}</p>
              <p className="text-[12px] text-[#4a6478]">
                {item.namaProgram} · {formatRupiah(item.totalTagihan)}
              </p>
            </td>
            <td className="px-4 py-3 whitespace-nowrap">
              {formatTanggalSingkat(item.tanggalDaftar)}
            </td>
            <td className="px-4 py-3">
              <StatusBadge tone={item.status.pendaftaranTone}>
                {item.status.pendaftaranLabel}
              </StatusBadge>
            </td>
            <td className="px-4 py-3">
              <StatusBadge tone={item.status.pembayaranTone}>
                {item.status.pembayaranLabel}
              </StatusBadge>
            </td>
            <td className="px-4 py-3">
              {item.status.aksiKind === "buka" ? (
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href="/peserta/kartu"
                    className="inline-flex items-center rounded-[6px] bg-[#26658c] px-3 py-1.5 text-[12px] font-semibold text-white transition-colors hover:bg-[#023859]"
                  >
                    Kartu Peserta
                  </Link>
                  <button
                    type="button"
                    disabled
                    title="Materi kelas akan tersedia pada fase F7"
                    className="inline-flex cursor-not-allowed items-center rounded-[6px] border border-[#26658c] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#26658c] opacity-60"
                  >
                    Buka Kelas
                  </button>
                </div>
              ) : item.status.aksiKind === "lihat" ? (
                <Link
                  href="/peserta/pembayaran"
                  className="inline-flex items-center rounded-[6px] border border-[#26658c] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#26658c] transition-colors hover:bg-[#f3f9fb]"
                >
                  Lihat Status
                </Link>
              ) : item.status.aksiKind === "unggah-ulang" ? (
                <Link
                  href="/peserta/pembayaran"
                  className="inline-flex items-center rounded-[6px] bg-[#26658c] px-3 py-1.5 text-[12px] font-semibold text-white transition-colors hover:bg-[#023859]"
                >
                  Unggah Ulang
                </Link>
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
        ))}
      </DataTable>

      {registrations.length === 0 ? (
        <div>
          <Link
            href="/peserta/kelas"
            className="inline-flex h-[41px] items-center justify-center rounded-[6px] bg-[#26658c] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#023859]"
          >
            Lihat Kelas Tersedia
          </Link>
        </div>
      ) : null}
    </div>
  );
}
