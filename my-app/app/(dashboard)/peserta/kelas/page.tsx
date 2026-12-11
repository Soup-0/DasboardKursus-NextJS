import { AvailableClassesBrowser } from "@/components/peserta/available-classes-browser";
import { listProgramOptions } from "@/lib/classes";
import { listAvailableClassesForPeserta } from "@/lib/registrations";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Kelas Tersedia" };

export default async function PesertaKelasPage() {
  const session = await requireRole("PESERTA");

  const [classes, programs] = await Promise.all([
    listAvailableClassesForPeserta(session.akunId),
    listProgramOptions(),
  ]);

  return <AvailableClassesBrowser classes={classes} programs={programs} />;
}
