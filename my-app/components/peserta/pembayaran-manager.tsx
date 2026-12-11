"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { uploadBuktiTransferAction } from "@/app/(dashboard)/peserta/pembayaran/actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { FieldError } from "@/components/ui/field-error";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { StatusBadge } from "@/components/ui/status-badge";
import type {
  PesertaPaymentHistoryItem,
  PesertaUnpaidRegistration,
} from "@/lib/payments";
import { formatRupiah, formatTanggalSingkat } from "@/lib/utils";
import type { PaymentActionState } from "@/lib/validation/pembayaran";

const initialState: PaymentActionState = {};

function todayInputValue(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function PesertaPembayaranManager({
  unpaidRegistrations,
  history,
}: {
  unpaidRegistrations: PesertaUnpaidRegistration[];
  history: PesertaPaymentHistoryItem[];
}) {
  const uploadable = unpaidRegistrations.filter(
    (item) => !item.hasPendingTransfer,
  );
  const [selectedRegId, setSelectedRegId] = useState<string>(
    uploadable[0]?.id ?? "",
  );

  const [state, formAction, pending] = useActionState(
    uploadBuktiTransferAction,
    initialState,
  );

  const activeReg =
    uploadable.find((item) => item.id === selectedRegId) ??
    uploadable[0] ??
    null;

  return (
    <div className="space-y-6">
      <p className="text-[14px] text-[#4a6478]">
        Kirim bukti transfer dan pantau status verifikasi pembayaran Anda
      </p>

      <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
        <div className="min-w-0 flex-1 space-y-6">
          {unpaidRegistrations.length > 0 ? (
            <section className="space-y-3">
              <h2 className="text-[16px] font-semibold text-[#010e21]">
                Tagihan Aktif
              </h2>
              <div className="space-y-3">
                {unpaidRegistrations.map((reg) => (
                  <Card key={reg.id} className="space-y-2 p-5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-[15px] font-semibold text-[#010e21]">
                          {reg.namaKelas}
                        </p>
                        <p className="text-[12px] text-[#4a6478]">
                          {reg.namaProgram} · Total tagihan:{" "}
                          <strong className="text-[#010e21]">
                            {formatRupiah(reg.totalTagihan)}
                          </strong>
                        </p>
                      </div>
                      {reg.hasPendingTransfer ? (
                        <StatusBadge tone="warning">
                          Menunggu Verifikasi
                        </StatusBadge>
                      ) : reg.lastRejectionReason ? (
                        <StatusBadge tone="danger">
                          Perlu Unggah Ulang
                        </StatusBadge>
                      ) : (
                        <StatusBadge tone="info">Belum Dibayar</StatusBadge>
                      )}
                    </div>

                    {reg.lastRejectionReason && !reg.hasPendingTransfer ? (
                      <Alert variant="error">
                        Alasan penolakan sebelumnya: {reg.lastRejectionReason}
                      </Alert>
                    ) : null}

                    {reg.hasPendingTransfer ? (
                      <p className="text-[12px] text-[#4a6478]">
                        Bukti transfer Anda sedang diperiksa oleh Admin.
                      </p>
                    ) : (
                      <div>
                        <button
                          type="button"
                          onClick={() => setSelectedRegId(reg.id)}
                          className="cursor-pointer text-[12px] font-semibold text-[#26658c] hover:underline"
                        >
                          {reg.lastRejectionReason
                            ? "Pilih untuk unggah ulang bukti →"
                            : "Pilih untuk unggah bukti →"}
                        </button>
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            </section>
          ) : null}

          <section className="space-y-3">
            <h2 className="text-[16px] font-semibold text-[#010e21]">
              Riwayat Pembayaran
            </h2>
            <DataTable
              columns={[
                "Tanggal",
                "Kelas",
                "Metode",
                "Jumlah",
                "Bukti",
                "Status",
                "Keterangan",
              ]}
              isEmpty={history.length === 0}
              emptyMessage="Belum ada riwayat pembayaran."
            >
              {history.map((item, index) => (
                <tr
                  key={item.id}
                  className={index % 2 === 0 ? "bg-[#f3f9fb]" : "bg-white"}
                >
                  <td className="px-4 py-3 whitespace-nowrap">
                    {formatTanggalSingkat(item.tanggalBayar)}
                  </td>
                  <td className="px-4 py-3 font-medium text-[#010e21]">
                    {item.namaKelas}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {item.metodePembayaran === "TUNAI" ? "Tunai" : "Transfer"}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {formatRupiah(item.jumlahBayar)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {item.buktiUrl ? (
                      <a
                        href={item.buktiUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-[#26658c] hover:underline"
                      >
                        Lihat Bukti
                      </a>
                    ) : (
                      <span className="text-[#4a6478]">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {item.statusVerifikasi === "DITERIMA" ? (
                      <StatusBadge tone="success">Terverifikasi</StatusBadge>
                    ) : item.statusVerifikasi === "DITOLAK" ? (
                      <StatusBadge tone="danger">Ditolak</StatusBadge>
                    ) : (
                      <StatusBadge tone="warning">
                        Menunggu Verifikasi
                      </StatusBadge>
                    )}
                  </td>
                  <td className="max-w-[220px] px-4 py-3 text-[12px] text-[#4a6478]">
                    {item.statusVerifikasi === "DITOLAK"
                      ? (item.alasanPenolakan ?? "-")
                      : item.statusVerifikasi === "DITERIMA"
                        ? `Diverifikasi ${formatTanggalSingkat(item.tanggalVerifikasi)}`
                        : "Menunggu pemeriksaan Admin"}
                  </td>
                </tr>
              ))}
            </DataTable>
          </section>
        </div>

        <aside className="w-full shrink-0 rounded-[10px] border border-[#d3e3ea] bg-white p-6 xl:w-[340px]">
          <h2 className="mb-3 text-[16px] font-semibold text-[#010e21]">
            {activeReg?.lastRejectionReason
              ? "Unggah Ulang Bukti Transfer"
              : "Kirim Bukti Transfer"}
          </h2>

          {state.error ? (
            <div className="mb-3">
              <Alert variant="error">{state.error}</Alert>
            </div>
          ) : null}

          {state.success ? (
            <div className="mb-3">
              <Alert variant="success">{state.success}</Alert>
            </div>
          ) : null}

          {uploadable.length === 0 ? (
            <div className="space-y-3 text-[13px] text-[#4a6478]">
              <p>
                {unpaidRegistrations.length > 0
                  ? "Semua tagihan Anda sedang menunggu verifikasi Admin."
                  : "Tidak ada tagihan kelas yang perlu dibayar saat ini."}
              </p>
              {unpaidRegistrations.length === 0 ? (
                <Link
                  href="/peserta/kelas"
                  className="inline-flex h-[38px] items-center justify-center rounded-[6px] border border-[#26658c] bg-white px-4 text-[13px] font-semibold text-[#26658c] hover:bg-[#f3f9fb]"
                >
                  Lihat Kelas Tersedia
                </Link>
              ) : null}
            </div>
          ) : (
            <form
              key={`${activeReg?.id ?? "none"}-${state.resetKey ?? 0}`}
              action={formAction}
              className="space-y-3.5"
              noValidate
            >
              <div className="space-y-1.5">
                <Label htmlFor="idPendaftaran">Pendaftaran kelas</Label>
                <Select
                  id="idPendaftaran"
                  name="idPendaftaran"
                  value={activeReg?.id ?? ""}
                  onChange={(event) => setSelectedRegId(event.target.value)}
                  invalid={Boolean(state.fieldErrors?.idPendaftaran)}
                  required
                >
                  {uploadable.map((reg) => (
                    <option key={reg.id} value={reg.id}>
                      {reg.namaKelas} — {formatRupiah(reg.totalTagihan)}
                    </option>
                  ))}
                </Select>
                <FieldError messages={state.fieldErrors?.idPendaftaran} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="tanggalBayar">Tanggal transfer</Label>
                <Input
                  id="tanggalBayar"
                  name="tanggalBayar"
                  type="date"
                  defaultValue={todayInputValue()}
                  invalid={Boolean(state.fieldErrors?.tanggalBayar)}
                  required
                />
                <FieldError messages={state.fieldErrors?.tanggalBayar} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="jumlahBayar">Jumlah transfer (Rp)</Label>
                <Input
                  id="jumlahBayar"
                  name="jumlahBayar"
                  type="number"
                  min={activeReg?.totalTagihan ?? 1}
                  step="1000"
                  defaultValue={activeReg ? String(activeReg.totalTagihan) : ""}
                  invalid={Boolean(state.fieldErrors?.jumlahBayar)}
                  required
                />
                <FieldError messages={state.fieldErrors?.jumlahBayar} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="buktiTransfer">Bukti transfer</Label>
                <input
                  id="buktiTransfer"
                  name="buktiTransfer"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                  required
                  className="block w-full cursor-pointer rounded-[6px] border border-[#7fa0b1] bg-white px-3 py-2 text-[13px] text-[#010e21] file:mr-3 file:cursor-pointer file:rounded-[4px] file:border-0 file:bg-[#dceef3] file:px-3 file:py-1 file:text-[12px] file:font-semibold file:text-[#023859]"
                />
                <p className="text-[11px] text-[#4a6478]">
                  Format PDF, JPG, atau PNG (maks. 5 MB). Unggah ulang akan
                  menyimpan riwayat pembayaran sebelumnya.
                </p>
                <FieldError messages={state.fieldErrors?.buktiTransfer} />
              </div>

              <Button type="submit" className="w-full" disabled={pending}>
                {pending
                  ? "Mengunggah..."
                  : activeReg?.lastRejectionReason
                    ? "Unggah Ulang Bukti"
                    : "Kirim Bukti Transfer"}
              </Button>
            </form>
          )}
        </aside>
      </div>
    </div>
  );
}
