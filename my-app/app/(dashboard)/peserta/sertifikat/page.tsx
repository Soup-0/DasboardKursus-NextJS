import { PesertaCertificateManager } from "@/components/peserta/peserta-certificate-manager";
import { listCertificatesForPeserta } from "@/lib/certificates";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Sertifikat" };

export default async function PesertaSertifikatPage() {
  const session = await requireRole("PESERTA");
  const data = await listCertificatesForPeserta(session.akunId);

  return (
    <PesertaCertificateManager
      terbitCount={data.terbitCount}
      menungguCount={data.menungguCount}
      siapAjukanCount={data.siapAjukanCount}
      items={data.items}
    />
  );
}
