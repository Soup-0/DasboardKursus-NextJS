import { notFound } from "next/navigation";
import { ClassDetailHeader } from "@/components/instruktur/class-detail-header";
import { DataTable } from "@/components/ui/data-table";
import { getInstrukturClassDetail } from "@/lib/grades";
import { requireRole } from "@/lib/session";
import { formatTanggalSingkat } from "@/lib/utils";

export const metadata = { title: "Daftar Peserta Kelas" };

export default async function InstrukturClassParticipantsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireRole("INSTRUKTUR");
  const { id } = await params;

  const detail = await getInstrukturClassDetail(id, session.akunId);
  if (!detail) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <ClassDetailHeader
        kelasId={detail.id}
        namaKelas={detail.namaKelas}
        namaProgram={detail.namaProgram}
        jadwal={detail.jadwal}
        activeTab="peserta"
      />

      <DataTable
        columns={["Nama", "Email", "No HP", "Tanggal Daftar"]}
        isEmpty={detail.participants.length === 0}
        emptyMessage="Belum ada peserta berstatus aktif pada kelas ini."
      >
        {detail.participants.map((item, index) => (
          <tr
            key={item.pendaftaranId}
            className={index % 2 === 0 ? "bg-[#f3f9fb]" : "bg-white"}
          >
            <td className="px-4 py-3 font-medium text-[#010e21]">
              {item.namaPeserta}
            </td>
            <td className="px-4 py-3 text-[#010e21]">{item.email}</td>
            <td className="px-4 py-3 whitespace-nowrap text-[#010e21]">
              {item.noHp || "—"}
            </td>
            <td className="px-4 py-3 whitespace-nowrap text-[#010e21]">
              {formatTanggalSingkat(item.tanggalDaftar)}
            </td>
          </tr>
        ))}
      </DataTable>

      <p className="text-[12px] text-[#4a6478]">
        Hanya peserta berstatus aktif (pembayaran terverifikasi) yang
        ditampilkan.
      </p>
    </div>
  );
}
