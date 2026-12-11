import { notFound } from "next/navigation";
import { ClassDetailHeader } from "@/components/instruktur/class-detail-header";
import { GradeInputTable } from "@/components/instruktur/grade-input-table";
import { getInstrukturClassDetail } from "@/lib/grades";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Input Nilai Kelas" };

export default async function InstrukturClassGradesPage({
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
        activeTab="nilai"
      />

      <GradeInputTable
        kelasId={detail.id}
        nilaiMinimal={detail.nilaiMinimal}
        participants={detail.participants}
      />
    </div>
  );
}
