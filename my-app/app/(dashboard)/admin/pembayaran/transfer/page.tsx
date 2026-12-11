import { TransferVerificationManager } from "@/components/admin/transfer-verification-manager";
import { getAdminTransferData } from "@/lib/payments";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Verifikasi Transfer" };

export default async function AdminVerifikasiTransferPage() {
  await requireRole("ADMIN");
  const data = await getAdminTransferData();

  return (
    <TransferVerificationManager
      pending={data.pending}
      recentHistory={data.recentHistory}
    />
  );
}
