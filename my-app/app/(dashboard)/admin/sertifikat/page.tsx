import { AdminCertificateManager } from "@/components/admin/admin-certificate-manager";
import { listCertificatesForAdmin } from "@/lib/certificates";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Pengajuan Sertifikat" };

export default async function AdminSertifikatPage() {
  await requireRole("ADMIN");
  const rows = await listCertificatesForAdmin();

  return <AdminCertificateManager rows={rows} />;
}
