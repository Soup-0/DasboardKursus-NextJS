import { ProgramManager } from "@/components/admin/program-manager";
import { listPrograms } from "@/lib/programs";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Data Program Kursus" };

export default async function AdminProgramPage() {
  await requireRole("ADMIN");
  const programs = await listPrograms();

  return <ProgramManager programs={programs} />;
}
