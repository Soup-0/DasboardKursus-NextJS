import { notFound } from "next/navigation";
import { ClassDetailHeader } from "@/components/instruktur/class-detail-header";
import { MateriManager } from "@/components/instruktur/materi-manager";
import { getInstrukturClassMaterials } from "@/lib/materials";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Kelola Materi Kelas" };

export default async function InstrukturClassMaterialsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireRole("INSTRUKTUR");
  const { id } = await params;

  const detail = await getInstrukturClassMaterials(id, session.akunId);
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
        activeTab="materi"
      />

      <MateriManager kelasId={detail.id} pertemuan={detail.pertemuan} />
    </div>
  );
}
