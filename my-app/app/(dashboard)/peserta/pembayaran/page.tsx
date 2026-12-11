import { PesertaPembayaranManager } from "@/components/peserta/pembayaran-manager";
import { getPesertaPaymentsData } from "@/lib/payments";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Pembayaran" };

export default async function PesertaPembayaranPage() {
  const session = await requireRole("PESERTA");
  const data = await getPesertaPaymentsData(session.akunId);

  return (
    <PesertaPembayaranManager
      unpaidRegistrations={data.unpaidRegistrations}
      history={data.history}
    />
  );
}
