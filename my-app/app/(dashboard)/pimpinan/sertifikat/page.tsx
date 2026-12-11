import { PimpinanCertificateManager } from "@/components/pimpinan/pimpinan-certificate-manager";
import { getPimpinanCertificatesData } from "@/lib/certificates";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Persetujuan Sertifikat" };

export default async function PimpinanSertifikatPage() {
  await requireRole("PIMPINAN");
  const { pending, history } = await getPimpinanCertificatesData();

  return <PimpinanCertificateManager pending={pending} history={history} />;
}
