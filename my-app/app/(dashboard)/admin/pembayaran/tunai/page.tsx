import { CashPaymentManager } from "@/components/admin/cash-payment-manager";
import { getAdminCashData } from "@/lib/payments";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Catat Pembayaran Tunai" };

export default async function AdminPembayaranTunaiPage() {
  await requireRole("ADMIN");
  const data = await getAdminCashData();

  return (
    <CashPaymentManager
      cashPayments={data.cashPayments}
      unpaidOptions={data.unpaidOptions}
    />
  );
}
