import Link from "next/link";

type ClassDetailHeaderProps = {
  kelasId: string;
  namaKelas: string;
  namaProgram: string;
  jadwal: string;
  activeTab: "peserta" | "materi" | "nilai";
};

export function ClassDetailHeader({
  kelasId,
  namaKelas,
  namaProgram,
  jadwal,
  activeTab,
}: ClassDetailHeaderProps) {
  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <Link
          href="/instruktur/kelas"
          className="inline-flex items-center text-[14px] text-[#4a6478] transition-colors hover:text-[#023859]"
        >
          ← Kembali ke Kelas Saya
        </Link>
        <div>
          <h2 className="text-[20px] font-semibold text-[#010e21]">
            {namaKelas}
          </h2>
          <p className="text-[13px] text-[#4a6478]">
            {namaProgram} · {jadwal}
          </p>
        </div>
      </div>

      <nav aria-label="Tab detail kelas" className="flex flex-wrap gap-2">
        <Link
          href={`/instruktur/kelas/${kelasId}`}
          className={
            activeTab === "peserta"
              ? "inline-flex items-center rounded-[6px] bg-[#26658c] px-4 py-2 text-[13px] font-semibold text-white"
              : "inline-flex items-center rounded-[6px] border border-[#d3e3ea] bg-white px-4 py-2 text-[13px] font-normal text-[#010e21] transition-colors hover:bg-[#f3f9fb]"
          }
        >
          Daftar Peserta
        </Link>

        <Link
          href={`/instruktur/kelas/${kelasId}/materi`}
          className={
            activeTab === "materi"
              ? "inline-flex items-center rounded-[6px] bg-[#26658c] px-4 py-2 text-[13px] font-semibold text-white"
              : "inline-flex items-center rounded-[6px] border border-[#d3e3ea] bg-white px-4 py-2 text-[13px] font-normal text-[#010e21] transition-colors hover:bg-[#f3f9fb]"
          }
        >
          Materi
        </Link>

        <Link
          href={`/instruktur/kelas/${kelasId}/nilai`}
          className={
            activeTab === "nilai"
              ? "inline-flex items-center rounded-[6px] bg-[#26658c] px-4 py-2 text-[13px] font-semibold text-white"
              : "inline-flex items-center rounded-[6px] border border-[#d3e3ea] bg-white px-4 py-2 text-[13px] font-normal text-[#010e21] transition-colors hover:bg-[#f3f9fb]"
          }
        >
          Input Nilai
        </Link>
      </nav>
    </div>
  );
}
