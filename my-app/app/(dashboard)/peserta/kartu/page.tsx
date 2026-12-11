import { KartuPesertaView } from "@/components/peserta/kartu-peserta-view";
import { listPesertaCards } from "@/lib/cards";
import { requireRole } from "@/lib/session";

export const metadata = { title: "Kartu Peserta" };

export default async function PesertaKartuPage() {
  const session = await requireRole("PESERTA");
  const cards = await listPesertaCards(session.akunId);

  return <KartuPesertaView cards={cards} />;
}
