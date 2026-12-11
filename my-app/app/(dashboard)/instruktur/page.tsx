import { DataTable } from "@/components/ui/data-table";
import { StatCard } from "@/components/ui/stat-card";
import { getInstrukturDashboardData } from "@/lib/dashboard";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Dashboard Instruktur" };

export default async function InstrukturPage() {
  const session = await requireRole("INSTRUKTUR");
  const nama = session.nama ?? "Instruktur";
  const data = await getInstrukturDashboardData(session.akunId);

  return (
    <div className="space-y-6">
      <p className="text-[14px] text-[#4a6478]">Halo, {nama}</p>

      <section
        aria-label="Ringkasan instruktur"
        className="grid gap-5 sm:grid-cols-3"
      >
        <StatCard label="Kelas Diampu" value={data.kelasDiampu} />
        <StatCard label="Peserta Aktif" value={data.pesertaAktif} />
        <StatCard label="Kelas Belum Dinilai" value={data.kelasBelumDinilai} />
      </section>

      <section className="space-y-3">
        <h2 className="text-[18px] font-semibold text-[#010e21]">
          Jadwal Mengajar Terdekat
        </h2>

        <DataTable
          columns={["Kelas", "Hari dan Jam", "Peserta Aktif", "Aksi"]}
          isEmpty={data.jadwalMengajar.length === 0}
          emptyMessage="Belum ada kelas yang diampu."
        >
          {data.jadwalMengajar.map((item, index) => (
            <tr
              key={item.id}
              className={index % 2 === 0 ? "bg-[#f3f9fb]" : "bg-white"}
            >
              <td className="px-4 py-3">{item.namaKelas}</td>
              <td className="px-4 py-3">{item.jadwal}</td>
              <td className="px-4 py-3">{item.pesertaAktif}</td>
              <td className="px-4 py-3">
                <button
                  type="button"
                  disabled
                  title="Detail kelas instruktur akan tersedia pada fase berikutnya"
                  className="inline-flex cursor-not-allowed items-center rounded-[6px] border border-[#26658c] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#26658c] opacity-60"
                >
                  Buka Kelas
                </button>
              </td>
            </tr>
          ))}
        </DataTable>
      </section>
    </div>
  );
}
