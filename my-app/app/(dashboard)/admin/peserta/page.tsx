import { PesertaManager } from "@/components/admin/peserta-manager";
import { listParticipants } from "@/lib/participants";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Data Peserta" };

export default async function AdminPesertaPage() {
  await requireRole("ADMIN");
  const participants = await listParticipants();

  return <PesertaManager participants={participants} />;
}
