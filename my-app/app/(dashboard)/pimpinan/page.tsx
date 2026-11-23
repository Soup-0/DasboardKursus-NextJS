import { RoleHome } from "@/components/dashboard/role-home";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Dashboard Pimpinan" };

export default async function PimpinanPage() {
  const session = await requireRole("PIMPINAN");
  return <RoleHome peran="PIMPINAN" nama={session.nama ?? "Pimpinan"} />;
}
