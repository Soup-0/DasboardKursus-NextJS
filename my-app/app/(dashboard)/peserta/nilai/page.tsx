import Link from "next/link";
import { Card } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { StatCard } from "@/components/ui/stat-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { listPesertaGrades } from "@/lib/grades";
import { requireRole } from "@/lib/session";
import { formatNilaiAngka } from "@/lib/validation/nilai";

export const metadata = { title: "Nilai & Kelulusan" };

export default async function PesertaNilaiPage() {
  const session = await requireRole("PESERTA");
  const data = await listPesertaGrades(session.akunId);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <p className="text-[14px] text-[#4a6478]">
          Hasil nilai akhir dan status kelulusan untuk kelas aktif Anda
        </p>
        <p className="text-[12px] text-[#4a6478]">
          Kelulusan ditentukan otomatis apabila nilai akhir ≥ nilai minimal
          program.
        </p>
      </div>

      <section
        aria-label="Ringkasan nilai dan kelulusan"
        className="grid gap-5 sm:grid-cols-3"
      >
        <StatCard label="Kelas Aktif" value={data.kelasAktif} />
        <StatCard label="Sudah Dinilai" value={data.sudahDinilai} />
        <StatCard label="Lulus" value={data.lulus} />
      </section>

      {data.rows.length === 0 ? (
        <Card className="space-y-3">
          <h2 className="text-[16px] font-semibold text-[#010e21]">
            Belum Ada Nilai Tersedia
          </h2>
          <p className="text-[13px] text-[#4a6478]">
            Nilai akhir hanya ditampilkan untuk pendaftaran kelas yang sudah
            berstatus Aktif dan pembayarannya Terverifikasi.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/peserta/pendaftaran"
              className="inline-flex h-[38px] items-center justify-center rounded-[6px] bg-[#26658c] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#023859]"
            >
              Lihat Pendaftaran Saya
            </Link>
            <Link
              href="/peserta/kelas"
              className="inline-flex h-[38px] items-center justify-center rounded-[6px] border border-[#26658c] bg-white px-4 text-[13px] font-semibold text-[#26658c] transition-colors hover:bg-[#f3f9fb]"
            >
              Lihat Kelas Tersedia
            </Link>
          </div>
        </Card>
      ) : (
        <DataTable
          columns={[
            "Kelas",
            "Instruktur",
            "Nilai Akhir",
            "Nilai Minimal",
            "Status Kelulusan",
            "Keterangan",
          ]}
          isEmpty={false}
          emptyMessage="Belum ada nilai tersedia."
        >
          {data.rows.map((item, index) => {
            const nilaiMinText = formatNilaiAngka(item.nilaiMinimal);
            const keterangan =
              item.statusKelulusan === "LULUS"
                ? `Memenuhi nilai minimal (≥ ${nilaiMinText})`
                : item.statusKelulusan === "TIDAK_LULUS"
                  ? `Belum mencapai nilai minimal (${nilaiMinText})`
                  : "Menunggu input nilai dari Instruktur";

            return (
              <tr
                key={item.pendaftaranId}
                className={index % 2 === 0 ? "bg-[#f3f9fb]" : "bg-white"}
              >
                <td className="px-4 py-3">
                  <p className="font-medium text-[#010e21]">{item.namaKelas}</p>
                  <p className="text-[12px] text-[#4a6478]">
                    {item.namaProgram} · {item.jadwal}
                  </p>
                </td>
                <td className="px-4 py-3 text-[#010e21]">
                  {item.namaInstruktur}
                </td>
                <td className="px-4 py-3 font-semibold text-[#010e21]">
                  {formatNilaiAngka(item.nilaiAkhir)}
                </td>
                <td className="px-4 py-3 text-[#010e21]">{nilaiMinText}</td>
                <td className="px-4 py-3">
                  {item.statusKelulusan === "LULUS" ? (
                    <StatusBadge tone="success">Lulus</StatusBadge>
                  ) : item.statusKelulusan === "TIDAK_LULUS" ? (
                    <StatusBadge tone="danger">Tidak Lulus</StatusBadge>
                  ) : (
                    <StatusBadge tone="info">Belum Dinilai</StatusBadge>
                  )}
                </td>
                <td className="px-4 py-3 text-[12px] text-[#4a6478]">
                  {keterangan}
                </td>
              </tr>
            );
          })}
        </DataTable>
      )}
    </div>
  );
}
