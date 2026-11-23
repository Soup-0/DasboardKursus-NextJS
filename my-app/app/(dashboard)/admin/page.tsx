import { RoleHome } from "@/components/dashboard/role-home";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Dashboard Admin" };

export default async function AdminPage() {
  const session = await requireRole("ADMIN");
  return <RoleHome peran="ADMIN" nama={session.nama ?? "Admin"} />;
}
