"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  pesertaRequestCertificateAction,
  type PesertaCertificateActionState,
} from "@/app/(dashboard)/peserta/sertifikat/actions";
import { Alert } from "@/components/ui/alert";
import { Card } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { StatusBadge } from "@/components/ui/status-badge";
import type { PesertaCertificateItem } from "@/lib/certificates";
import { formatTanggalSingkat } from "@/lib/utils";
import { formatNilaiAngka } from "@/lib/validation/nilai";

type PesertaCertificateManagerProps = {
  terbitCount: number;
  menungguCount: number;
  siapAjukanCount: number;
  items: PesertaCertificateItem[];
};

const initialState: PesertaCertificateActionState = {};

export function PesertaCertificateManager({
  terbitCount,
  menungguCount,
  siapAjukanCount,
  items,
}: PesertaCertificateManagerProps) {
  const [state, formAction, isPending] = useActionState(
    pesertaRequestCertificateAction,
    initialState,
  );

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <p className="text-[14px] text-[#4a6478]">
          Ajukan dan unduh sertifikat kelulusan untuk kelas yang telah Anda
          selesaikan
        </p>
        <p className="text-[12px] text-[#4a6478]">
          Sertifikat dapat diajukan apabila pembayaran terverifikasi dan status
          kelulusan <strong>Lulus</strong>. Unduh PDF aktif setelah disetujui
          Pimpinan.
        </p>
      </div>

      <section
        aria-label="Ringkasan sertifikat peserta"
        className="grid gap-5 sm:grid-cols-3"
      >
        <StatCard label="Sertifikat Terbit" value={terbitCount} />
        <StatCard label="Menunggu Persetujuan" value={menungguCount} />
        <StatCard label="Siap Diajukan" value={siapAjukanCount} />
      </section>

      {state.error ? <Alert variant="error">{state.error}</Alert> : null}
      {state.success ? <Alert variant="success">{state.success}</Alert> : null}

      {items.length === 0 ? (
        <Card className="space-y-3">
          <h2 className="text-[16px] font-semibold text-[#010e21]">
            Belum Ada Kelas Aktif
          </h2>
          <p className="text-[13px] text-[#4a6478]">
            Selesaikan pendaftaran, pembayaran, dan penilaian akhir pada kelas
            Anda untuk mengajukan sertifikat kelulusan.
          </p>
          <div>
            <Link
              href="/peserta/kelas"
              className="inline-flex h-[38px] items-center justify-center rounded-[6px] bg-[#26658c] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#023859]"
            >
              Lihat Kelas Tersedia
            </Link>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {items.map((item) => {
            const isIssued =
              item.statusPengajuan === "DISETUJUI" && item.sertifikatId;
            const isWaiting = item.statusPengajuan === "DIAJUKAN";
            const isRejected = item.statusPengajuan === "DITOLAK";

            return (
              <Card
                key={item.pendaftaranId}
                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-[15px] font-semibold text-[#010e21]">
                      {item.namaKelas}
                    </h3>
                    {isIssued ? (
                      <StatusBadge tone="success">Terbit</StatusBadge>
                    ) : isWaiting ? (
                      <StatusBadge tone="warning">
                        Menunggu Persetujuan Pimpinan
                      </StatusBadge>
                    ) : isRejected ? (
                      <StatusBadge tone="danger">Ditolak</StatusBadge>
                    ) : item.eligible ? (
                      <StatusBadge tone="info">Memenuhi Syarat</StatusBadge>
                    ) : item.statusKelulusan === "TIDAK_LULUS" ? (
                      <StatusBadge tone="danger">Tidak Lulus</StatusBadge>
                    ) : (
                      <StatusBadge tone="neutral">Belum Dinilai</StatusBadge>
                    )}
                  </div>

                  <p className="text-[13px] text-[#4a6478]">
                    {item.namaProgram} · Instruktur: {item.namaInstruktur}
                  </p>

                  <p className="text-[12px] text-[#4a6478]">
                    Nilai Akhir:{" "}
                    <strong className="text-[#010e21]">
                      {formatNilaiAngka(item.nilaiAkhir)}
                    </strong>{" "}
                    (minimal {formatNilaiAngka(item.nilaiMinimal)})
                  </p>

                  {isIssued && item.nomorSertifikat ? (
                    <p className="text-[12px] text-[#023859]">
                      Nomor: <strong>{item.nomorSertifikat}</strong> · Terbit{" "}
                      {formatTanggalSingkat(item.tanggalTerbit)} · Disetujui
                      oleh {item.namaPenyetuju ?? "Pimpinan"}
                    </p>
                  ) : null}

                  {isWaiting && item.tanggalPengajuan ? (
                    <p className="text-[12px] text-[#8a5a00]">
                      Diajukan pada{" "}
                      {formatTanggalSingkat(item.tanggalPengajuan)}. Sedang
                      menunggu tinjauan Pimpinan.
                    </p>
                  ) : null}

                  {isRejected && item.alasanPenolakan ? (
                    <p className="rounded-[6px] border border-[#f5c2c7] bg-[#fff5f5] px-3 py-1.5 text-[12px] text-[#842029]">
                      <strong>Alasan penolakan Pimpinan:</strong>{" "}
                      {item.alasanPenolakan}
                    </p>
                  ) : null}

                  {!item.eligible && !isIssued && !isWaiting && !isRejected ? (
                    <p className="text-[12px] text-[#4a6478]">
                      {item.statusKelulusan === "TIDAK_LULUS"
                        ? "Belum memenuhi syarat sertifikat karena nilai akhir di bawah nilai minimal."
                        : "Menunggu Instruktur menginput nilai akhir dan menentukan kelulusan."}
                    </p>
                  ) : null}
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {isIssued && item.sertifikatId ? (
                    <>
                      <a
                        href={`/api/dokumen/sertifikat/${item.sertifikatId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-[36px] items-center justify-center rounded-[6px] border border-[#26658c] bg-white px-3.5 text-[12px] font-semibold text-[#26658c] transition-colors hover:bg-[#f3f9fb]"
                      >
                        Buka / Cetak PDF
                      </a>
                      <a
                        href={`/api/dokumen/sertifikat/${item.sertifikatId}?download=1`}
                        className="inline-flex h-[36px] items-center justify-center rounded-[6px] bg-[#26658c] px-4 text-[12px] font-semibold text-white transition-colors hover:bg-[#023859]"
                      >
                        Unduh Sertifikat (PDF)
                      </a>
                    </>
                  ) : item.eligible && (item.statusPengajuan === null || isRejected) ? (
                    <form action={formAction}>
                      <input
                        type="hidden"
                        name="pendaftaranId"
                        value={item.pendaftaranId}
                      />
                      <button
                        type="submit"
                        disabled={isPending}
                        className="inline-flex h-[36px] items-center justify-center rounded-[6px] bg-[#26658c] px-4 text-[12px] font-semibold text-white transition-colors hover:bg-[#023859] disabled:opacity-60"
                      >
                        {isPending
                          ? "Mengirim..."
                          : isRejected
                            ? "Ajukan Ulang Sertifikat"
                            : "Ajukan Sertifikat"}
                      </button>
                    </form>
                  ) : null}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
