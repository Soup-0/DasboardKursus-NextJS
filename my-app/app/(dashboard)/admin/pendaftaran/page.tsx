import { PendaftaranManager } from "@/components/admin/pendaftaran-manager";
import { listParticipants } from "@/lib/participants";
import {
  listClassesForRegistrationOption,
  listRegistrationsForAdmin,
} from "@/lib/registrations";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Pendaftaran Masuk" };

export default async function AdminPendaftaranPage() {
  await requireRole("ADMIN");

  const [registrations, participants, classes] = await Promise.all([
    listRegistrationsForAdmin(),
    listParticipants(),
    listClassesForRegistrationOption(),
  ]);

  return (
    <PendaftaranManager
      registrations={registrations}
      participants={participants}
      classes={classes}
    />
  );
}
