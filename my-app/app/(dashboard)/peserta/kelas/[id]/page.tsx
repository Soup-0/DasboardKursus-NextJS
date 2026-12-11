import Link from "next/link";
import { notFound } from "next/navigation";
import { EnrollClassCard } from "@/components/peserta/enroll-class-card";
import { Card } from "@/components/ui/card";
import { getAvailableClassDetailForPeserta } from "@/lib/registrations";
import { requireRole } from "@/lib/session";
import { formatRupiah } from "@/lib/utils";

export const metadata = { title: "Detail Kelas" };

export default async function PesertaKelasDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireRole("PESERTA");
  const { id } = await params;

  const kelas = await getAvailableClassDetailForPeserta(session.akunId, id);
  if (!kelas) {
    notFound();
  }

  return (
    <div className="space-y-5">
      <Link
        href="/peserta/kelas"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#26658c] hover:underline"
      >
        <span aria-hidden>←</span>
        <span>Kembali ke Kelas Tersedia</span>
      </Link>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <Card className="flex-1 space-y-5 p-6">
          <div className="space-y-2">
            <span className="inline-flex rounded-[6px] bg-[#dceef3] px-2.5 py-1 text-[12px] font-semibold text-[#023859]">
              {kelas.namaProgram}
            </span>
            <h2 className="text-[22px] font-semibold text-[#010e21]">
              {kelas.namaKelas}
            </h2>
            <p className="text-[14px] text-[#4a6478]">
              {kelas.deskripsiProgram ??
                "Belum ada deskripsi program untuk kelas ini."}
            </p>
          </div>

          <dl className="space-y-3 border-t border-[#e6f0f4] pt-4 text-[14px]">
            <div className="flex justify-between gap-4 border-b border-[#e6f0f4] pb-2.5">
              <dt className="text-[#4a6478]">Program</dt>
              <dd className="text-right font-medium text-[#010e21]">
                {kelas.namaProgram}
              </dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-[#e6f0f4] pb-2.5">
              <dt className="text-[#4a6478]">Instruktur</dt>
              <dd className="text-right font-medium text-[#010e21]">
                {kelas.namaInstruktur}
              </dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-[#e6f0f4] pb-2.5">
              <dt className="text-[#4a6478]">Jadwal</dt>
              <dd className="text-right font-medium text-[#010e21]">
                {kelas.hari}, {kelas.jamMulai}–{kelas.jamSelesai}
              </dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-[#e6f0f4] pb-2.5">
              <dt className="text-[#4a6478]">Kuota</dt>
              <dd className="text-right font-medium text-[#010e21]">
                Sisa {kelas.sisaKuota} dari {kelas.kuota}
              </dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-[#e6f0f4] pb-2.5">
              <dt className="text-[#4a6478]">Nilai minimal kelulusan</dt>
              <dd className="text-right font-medium text-[#010e21]">
                {kelas.nilaiMinimal}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#4a6478]">Biaya</dt>
              <dd className="text-right font-semibold text-[#010e21]">
                {formatRupiah(kelas.biaya)}
              </dd>
            </div>
          </dl>
        </Card>

        <EnrollClassCard
          kelasId={kelas.id}
          biaya={kelas.biaya}
          sisaKuota={kelas.sisaKuota}
          sudahTerdaftar={kelas.sudahTerdaftar}
        />
      </div>
    </div>
  );
}
