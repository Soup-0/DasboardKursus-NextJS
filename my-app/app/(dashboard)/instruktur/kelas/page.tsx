import { DataTable } from "@/components/ui/data-table";
import { listClassesForInstruktur } from "@/lib/classes";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Kelas Saya" };

export default async function InstrukturKelasPage() {
  const session = await requireRole("INSTRUKTUR");
  const classes = await listClassesForInstruktur(session.akunId);

  return (
    <div className="space-y-6">
      <p className="text-[14px] text-[#4a6478]">
        Kelas yang Anda ajar beserta jadwalnya
      </p>

      <DataTable
        columns={[
          "Kelas",
          "Program",
          "Jadwal",
          "Peserta Aktif / Kuota",
          "Aksi",
        ]}
        isEmpty={classes.length === 0}
        emptyMessage="Belum ada kelas yang ditugaskan kepada Anda."
      >
        {classes.map((item, index) => (
          <tr
            key={item.id}
            className={index % 2 === 0 ? "bg-[#f3f9fb]" : "bg-white"}
          >
            <td className="px-4 py-3 font-medium text-[#010e21]">
              {item.namaKelas}
            </td>
            <td className="px-4 py-3">{item.namaProgram}</td>
            <td className="px-4 py-3 whitespace-nowrap">
              {item.hari}, {item.jamMulai}–{item.jamSelesai}
            </td>
            <td className="px-4 py-3 whitespace-nowrap">
              {item.pesertaAktif} / {item.kuota}
            </td>
            <td className="px-4 py-3">
              <button
                type="button"
                disabled
                title="Daftar peserta, materi, dan input nilai akan aktif pada fase F6–F7"
                className="inline-flex cursor-not-allowed items-center rounded-[6px] bg-[#26658c] px-3 py-1.5 text-[12px] font-semibold text-white opacity-60"
              >
                Buka Kelas
              </button>
            </td>
          </tr>
        ))}
      </DataTable>

      <p className="text-[12px] text-[#4a6478]">
        Jadwal dan data kelas diatur oleh Admin. Anda hanya dapat melihatnya.
      </p>
    </div>
  );
}
