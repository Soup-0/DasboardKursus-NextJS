import { RoleHome } from "@/components/dashboard/role-home";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Dashboard Instruktur" };

export default async function InstrukturPage() {
  const session = await requireRole("INSTRUKTUR");
  return <RoleHome peran="INSTRUKTUR" nama={session.nama ?? "Instruktur"} />;
}
