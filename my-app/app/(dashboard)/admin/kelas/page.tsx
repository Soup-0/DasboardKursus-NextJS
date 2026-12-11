import { KelasManager } from "@/components/admin/kelas-manager";
import {
  listClassesForAdmin,
  listInstrukturOptions,
  listProgramOptions,
} from "@/lib/classes";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Data Kelas dan Jadwal" };

export default async function AdminKelasPage() {
  await requireRole("ADMIN");
  const [classes, programs, instructors] = await Promise.all([
    listClassesForAdmin(),
    listProgramOptions(),
    listInstrukturOptions(),
  ]);

  return (
    <KelasManager
      classes={classes}
      programs={programs}
      instructors={instructors}
    />
  );
}
