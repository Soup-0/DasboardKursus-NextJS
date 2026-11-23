import { RoleHome } from "@/components/dashboard/role-home";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Dashboard Peserta" };

export default async function PesertaPage() {
  const session = await requireRole("PESERTA");
  return <RoleHome peran="PESERTA" nama={session.nama ?? "Peserta"} />;
}
