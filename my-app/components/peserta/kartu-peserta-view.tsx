import Link from "next/link";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { getInitials, type ParticipantCardItem } from "@/lib/cards";
import { formatTanggalSingkat } from "@/lib/utils";

type KartuPesertaViewProps = {
  cards: ParticipantCardItem[];
};

function Cr80CardPreview({ card }: { card: ParticipantCardItem }) {
  const initials = getInitials(card.namaPeserta);

  return (
    <div className="space-y-3 rounded-[10px] border border-[#d3e3ea] bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-[15px] font-semibold text-[#010e21]">
            {card.namaKelas}
          </h3>
          <p className="text-[12px] text-[#4a6478]">
            {card.namaProgram} · ID {card.kodeKartu}
          </p>
        </div>
        <StatusBadge tone="success">Siap Cetak (CR80)</StatusBadge>
      </div>

      {/* Pratinjau proporsi kartu ID CR80 lanskap (85,6 x 54 mm -> rasio ~1.585:1) */}
      <div className="mx-auto w-full max-w-[460px]">
        <div
          className="relative flex w-full flex-col overflow-hidden rounded-[10px] border border-[#d3e3ea] bg-white shadow-[0_6px_20px_rgba(2,56,89,0.08)] sm:aspect-[856/540]"
          aria-label={`Pratinjau Kartu Peserta ${card.namaKelas}`}
        >
          {/* Header navy + accent stripe */}
          <div className="bg-[#023859] px-4 py-2.5 text-white">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[5px] bg-white text-[13px] font-bold text-[#023859]">
                  K
                </div>
                <div className="leading-tight">
                  <p className="text-[13px] font-bold tracking-tight">Kursus</p>
                  <p className="text-[8px] tracking-[0.06em] text-[#a7ebf2] uppercase">
                    Sistem Informasi Kursus
                  </p>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="text-[9px] font-bold tracking-[0.08em] text-[#a7ebf2] uppercase">
                  Kartu Peserta
                </span>
                <span className="rounded-[4px] bg-[#dcfce7] px-2 py-0.5 text-[9px] font-bold text-[#166534]">
                  AKTIF
                </span>
              </div>
            </div>
          </div>
          <div className="h-[3px] w-full bg-[#54acbf]" />

          {/* Body */}
          <div className="flex flex-1 items-center gap-4 px-4 py-3">
            <div className="flex w-[82px] shrink-0 flex-col items-center gap-1.5">
              <div className="flex h-[84px] w-[76px] items-center justify-center rounded-[6px] border border-[#7fa0b1] bg-[#dceef3] text-[24px] font-bold text-[#023859]">
                {initials}
              </div>
              <div className="text-center leading-tight">
                <p className="text-[7.5px] tracking-[0.05em] text-[#4a6478] uppercase">
                  ID Pendaftaran
                </p>
                <p className="text-[9.5px] font-bold text-[#023859]">
                  {card.kodeKartu}
                </p>
              </div>
            </div>

            <div className="min-w-0 flex-1 space-y-1.5">
              <div>
                <p className="truncate text-[14px] font-bold text-[#010e21]">
                  {card.namaPeserta}
                </p>
                <p className="truncate text-[11px] font-semibold text-[#26658c]">
                  {card.namaProgram}
                </p>
              </div>
              <div className="border-t border-[#d3e3ea] pt-1.5 text-[10.5px]">
                <dl className="grid grid-cols-[62px_1fr] gap-y-0.5">
                  <dt className="text-[#4a6478]">Kelas</dt>
                  <dd className="truncate font-semibold text-[#010e21]">
                    : {card.namaKelas}
                  </dd>
                  <dt className="text-[#4a6478]">Jadwal</dt>
                  <dd className="truncate font-semibold text-[#010e21]">
                    : {card.jadwal}
                  </dd>
                  <dt className="text-[#4a6478]">Instruktur</dt>
                  <dd className="truncate font-semibold text-[#010e21]">
                    : {card.namaInstruktur}
                  </dd>
                  <dt className="text-[#4a6478]">Email</dt>
                  <dd className="truncate font-semibold text-[#010e21]">
                    : {card.emailPeserta}
                  </dd>
                </dl>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-end justify-between border-t border-[#d3e3ea] bg-[#f3f9fb] px-4 py-2 text-[9px]">
            <div className="leading-tight">
              <p className="text-[#4a6478]">Tanggal Terbit</p>
              <p className="text-[10.5px] font-semibold text-[#010e21]">
                {formatTanggalSingkat(card.tanggalTerbit)}
              </p>
              <p className="text-[8px] text-[#4a6478]">
                Status: Terverifikasi &amp; Aktif
              </p>
            </div>
            <div className="text-right leading-tight">
              <p className="text-[#4a6478]">Disahkan oleh,</p>
              <div className="mt-2.5 border-t border-[#7fa0b1] pt-0.5 text-[10px] font-bold text-[#023859]">
                Pengelola Kursus
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tombol aksi PDF */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#d3e3ea] pt-3">
        <p className="text-[12px] text-[#4a6478]">
          Format PDF ukuran kartu ID CR80 (85,6 × 54 mm, lanskap).
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={`/api/dokumen/kartu/${card.pendaftaranId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-[36px] items-center justify-center rounded-[6px] border border-[#26658c] bg-white px-3.5 text-[13px] font-semibold text-[#26658c] transition-colors hover:bg-[#f3f9fb]"
          >
            Buka / Cetak PDF
          </a>
          <a
            href={`/api/dokumen/kartu/${card.pendaftaranId}?download=1`}
            className="inline-flex h-[36px] items-center justify-center rounded-[6px] bg-[#26658c] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#023859]"
          >
            Unduh Kartu (PDF)
          </a>
        </div>
      </div>
    </div>
  );
}

export function KartuPesertaView({ cards }: KartuPesertaViewProps) {
  const activeCards = cards.filter((c) => c.eligible);
  const pendingCards = cards.filter((c) => !c.eligible);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <p className="text-[14px] text-[#4a6478]">
          Pratinjau dan cetak kartu peserta resmi berukuran kartu ID CR80 (85,6
          × 54 mm) untuk kelas yang sudah aktif.
        </p>
        <p className="text-[12px] text-[#4a6478]">
          Sesuai aturan pendaftaran, kartu peserta hanya tersedia bagi
          pendaftaran berstatus <strong>Aktif</strong> dengan pembayaran{" "}
          <strong>Terverifikasi</strong>.
        </p>
      </div>

      {cards.length === 0 ? (
        <Card className="space-y-3">
          <h2 className="text-[16px] font-semibold text-[#010e21]">
            Belum Ada Kartu Peserta
          </h2>
          <p className="text-[13px] text-[#4a6478]">
            Anda belum terdaftar di kelas mana pun. Pilih kelas dan selesaikan
            pembayaran agar kartu peserta dapat dicetak.
          </p>
          <div>
            <Link
              href="/peserta/kelas"
              className="inline-flex h-[40px] items-center justify-center rounded-[6px] bg-[#26658c] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#023859]"
            >
              Lihat Kelas Tersedia
            </Link>
          </div>
        </Card>
      ) : (
        <>
          <section className="space-y-3" aria-label="Kartu Peserta Aktif">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[16px] font-semibold text-[#010e21]">
                Kartu Peserta Aktif ({activeCards.length})
              </h2>
            </div>

            {activeCards.length === 0 ? (
              <Card className="space-y-2">
                <p className="text-[14px] font-medium text-[#010e21]">
                  Belum ada pendaftaran yang memenuhi syarat cetak kartu.
                </p>
                <p className="text-[13px] text-[#4a6478]">
                  Selesaikan pembayaran pada pendaftaran Anda di bawah ini agar
                  Admin dapat memverifikasi dan mengaktifkan kartu peserta.
                </p>
              </Card>
            ) : (
              <div className="grid gap-5 lg:grid-cols-2">
                {activeCards.map((card) => (
                  <Cr80CardPreview key={card.pendaftaranId} card={card} />
                ))}
              </div>
            )}
          </section>

          {pendingCards.length > 0 ? (
            <section
              className="space-y-3"
              aria-label="Pendaftaran Belum Memenuhi Syarat Cetak"
            >
              <h2 className="text-[16px] font-semibold text-[#010e21]">
                Belum Memenuhi Syarat Cetak ({pendingCards.length})
              </h2>
              <div className="space-y-3">
                {pendingCards.map((card) => (
                  <Card
                    key={card.pendaftaranId}
                    className="flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-[14px] font-semibold text-[#010e21]">
                          {card.namaKelas}
                        </p>
                        <StatusBadge tone="warning">
                          Menunggu Pembayaran
                        </StatusBadge>
                      </div>
                      <p className="text-[12px] text-[#4a6478]">
                        {card.namaProgram} · {card.jadwal}
                      </p>
                      {card.ineligibleReason ? (
                        <p className="text-[12px] text-[#9a6700]">
                          {card.ineligibleReason}
                        </p>
                      ) : null}
                    </div>
                    <Link
                      href="/peserta/pembayaran"
                      className="inline-flex h-[36px] items-center justify-center rounded-[6px] bg-[#26658c] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#023859]"
                    >
                      Ke Pembayaran
                    </Link>
                  </Card>
                ))}
              </div>
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}
