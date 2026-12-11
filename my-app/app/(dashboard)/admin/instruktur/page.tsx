import { InstrukturManager } from "@/components/admin/instruktur-manager";
import { listAccountsForReset, listInstructors } from "@/lib/instructors";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Data Instruktur dan Akun" };

export default async function AdminInstrukturPage() {
  await requireRole("ADMIN");
  const [instructors, accounts] = await Promise.all([
    listInstructors(),
    listAccountsForReset(),
  ]);

  return <InstrukturManager instructors={instructors} accounts={accounts} />;
}
