"use client";

import { useActionState, useState } from "react";
import {
  approveTransferAction,
  rejectTransferAction,
} from "@/app/(dashboard)/admin/pembayaran/transfer/actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { FieldError } from "@/components/ui/field-error";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StatusBadge } from "@/components/ui/status-badge";
import type {
  PendingTransferItem,
  VerifiedTransferHistoryItem,
} from "@/lib/payments";
import { formatRupiah, formatTanggalSingkat } from "@/lib/utils";
import type { PaymentActionState } from "@/lib/validation/pembayaran";

const initialState: PaymentActionState = {};

export function TransferVerificationManager({
  pending,
  recentHistory,
}: {
  pending: PendingTransferItem[];
  recentHistory: VerifiedTransferHistoryItem[];
}) {
  const [selectedId, setSelectedId] = useState<string | null>(
    pending[0]?.id ?? null,
  );
  const [lastAction, setLastAction] = useState<"approve" | "reject" | null>(
    null,
  );

  const [approveState, approveFormAction, approving] = useActionState(
    async (prev: PaymentActionState, formData: FormData) => {
      const result = await approveTransferAction(prev, formData);
      setLastAction("approve");
      if (result.success) {
        setSelectedId(null);
      }
      return result;
    },
    initialState,
  );

  const [rejectState, rejectFormAction, rejecting] = useActionState(
    async (prev: PaymentActionState, formData: FormData) => {
      const result = await rejectTransferAction(prev, formData);
      setLastAction("reject");
      if (result.success) {
        setSelectedId(null);
      }
      return result;
    },
    initialState,
  );

  const selected =
    pending.find((item) => item.id === selectedId) ?? pending[0] ?? null;

  const activeFeedback =
    lastAction === "reject"
      ? rejectState
      : lastAction === "approve"
        ? approveState
        : null;

  return (
    <div className="space-y-6">
      <p className="text-[14px] text-[#4a6478]">
        Periksa bukti transfer, lalu terima atau tolak
      </p>

      {activeFeedback?.error ? (
        <Alert variant="error">{activeFeedback.error}</Alert>
      ) : null}

      {activeFeedback?.success ? (
        <Alert variant="success">{activeFeedback.success}</Alert>
      ) : null}

      <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
        <div className="min-w-0 flex-1 space-y-6">
          <DataTable
            columns={["Peserta", "Kelas", "Tanggal", "Jumlah", "Aksi"]}
            isEmpty={pending.length === 0}
            emptyMessage="Tidak ada transfer yang menunggu verifikasi."
          >
            {pending.map((item, index) => {
              const isSelected = item.id === selected?.id;
              return (
                <tr
                  key={item.id}
                  className={
                    isSelected
                      ? "bg-[#dceef3]/60"
                      : index % 2 === 0
                        ? "bg-[#f3f9fb]"
                        : "bg-white"
                  }
                >
                  <td className="px-4 py-3 font-medium text-[#010e21]">
                    {item.pesertaNama}
                  </td>
                  <td className="px-4 py-3">{item.kelasNama}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {formatTanggalSingkat(item.tanggalBayar)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {formatRupiah(item.jumlahBayar)}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedId(item.id);
                        setLastAction(null);
                      }}
                      className={
                        isSelected
                          ? "inline-flex cursor-pointer items-center rounded-[6px] bg-[#26658c] px-3 py-1.5 text-[12px] font-semibold text-white"
                          : "inline-flex cursor-pointer items-center rounded-[6px] border border-[#26658c] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#26658c] hover:bg-[#f3f9fb]"
                      }
                    >
                      Periksa
                    </button>
                  </td>
                </tr>
              );
            })}
          </DataTable>

          <p className="text-[12px] text-[#4a6478]">
            Jika diterima, status pembayaran menjadi Terverifikasi dan
            pendaftaran aktif. Jika ditolak, Peserta melihat alasan dan dapat
            Unggah Ulang.
          </p>

          {recentHistory.length > 0 ? (
            <section className="space-y-3 pt-2">
              <h2 className="text-[16px] font-semibold text-[#010e21]">
                Riwayat Verifikasi Transfer
              </h2>
              <DataTable
                columns={[
                  "Peserta",
                  "Kelas",
                  "Jumlah",
                  "Status",
                  "Verifikator",
                  "Keterangan",
                ]}
                isEmpty={false}
                emptyMessage=""
              >
                {recentHistory.map((item, index) => (
                  <tr
                    key={item.id}
                    className={index % 2 === 0 ? "bg-[#f3f9fb]" : "bg-white"}
                  >
                    <td className="px-4 py-3 font-medium text-[#010e21]">
                      {item.pesertaNama}
                    </td>
                    <td className="px-4 py-3">{item.kelasNama}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {formatRupiah(item.jumlahBayar)}
                    </td>
                    <td className="px-4 py-3">
                      {item.statusVerifikasi === "DITERIMA" ? (
                        <StatusBadge tone="success">Diterima</StatusBadge>
                      ) : (
                        <StatusBadge tone="danger">Ditolak</StatusBadge>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {item.verifikatorNama ?? "-"}
                    </td>
                    <td className="max-w-[200px] truncate px-4 py-3 text-[12px] text-[#4a6478]">
                      {item.alasanPenolakan ??
                        formatTanggalSingkat(item.tanggalVerifikasi)}
                    </td>
                  </tr>
                ))}
              </DataTable>
            </section>
          ) : null}
        </div>

        <aside className="w-full shrink-0 rounded-[10px] border border-[#d3e3ea] bg-white p-6 xl:w-[340px]">
          <h2 className="mb-4 text-[16px] font-semibold text-[#010e21]">
            Detail Bukti Transfer
          </h2>

          {!selected ? (
            <div className="grid h-44 place-items-center rounded-[8px] border border-dashed border-[#d3e3ea] bg-[#f3f9fb] px-4 text-center text-[13px] text-[#4a6478]">
              Pilih transfer pada tabel di samping untuk memeriksa bukti bayar.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="overflow-hidden rounded-[8px] border border-[#d3e3ea] bg-[#d3ebf0]/50">
                {selected.buktiUrl && selected.buktiIsImage ? (
                  <a
                    href={selected.buktiUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={selected.buktiUrl}
                      alt={`Bukti transfer ${selected.pesertaNama}`}
                      className="h-44 w-full object-contain bg-[#f3f9fb]"
                    />
                  </a>
                ) : selected.buktiUrl ? (
                  <div className="flex h-44 flex-col items-center justify-center gap-2 px-4 text-center">
                    <p className="text-[13px] font-medium text-[#023859]">
                      Dokumen PDF Bukti Transfer
                    </p>
                    <a
                      href={selected.buktiUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex rounded-[6px] border border-[#26658c] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#26658c] hover:bg-[#f3f9fb]"
                    >
                      Buka Berkas PDF
                    </a>
                  </div>
                ) : (
                  <div className="grid h-44 place-items-center text-[12px] text-[#4a6478]">
                    Berkas bukti tidak tersedia.
                  </div>
                )}
              </div>

              {selected.buktiUrl ? (
                <a
                  href={selected.buktiUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block text-[12px] font-semibold text-[#26658c] hover:underline"
                >
                  Buka bukti di tab baru →
                </a>
              ) : null}

              <dl className="space-y-1.5 text-[13px] text-[#010e21]">
                <div>
                  <dt className="inline text-[#4a6478]">Peserta · </dt>
                  <dd className="inline font-medium">{selected.pesertaNama}</dd>
                </div>
                <div>
                  <dt className="inline text-[#4a6478]">Kelas · </dt>
                  <dd className="inline font-medium">{selected.kelasNama}</dd>
                </div>
                <div>
                  <dt className="inline text-[#4a6478]">Tanggal bayar · </dt>
                  <dd className="inline font-medium">
                    {formatTanggalSingkat(selected.tanggalBayar)}
                  </dd>
                </div>
                <div>
                  <dt className="inline text-[#4a6478]">Jumlah · </dt>
                  <dd className="inline font-medium">
                    {formatRupiah(selected.jumlahBayar)}
                  </dd>
                </div>
                <div>
                  <dt className="inline text-[#4a6478]">Total tagihan · </dt>
                  <dd className="inline font-medium">
                    {formatRupiah(selected.totalTagihan)}
                  </dd>
                </div>
              </dl>

              <form
                key={selected.id}
                action={rejectFormAction}
                className="space-y-3 border-t border-[#e6f0f4] pt-3"
                noValidate
              >
                <input
                  type="hidden"
                  name="idPembayaran"
                  value={selected.id}
                />

                <div className="space-y-1.5">
                  <Label htmlFor="alasanPenolakan">
                    Alasan penolakan (jika ditolak)
                  </Label>
                  <Input
                    id="alasanPenolakan"
                    name="alasanPenolakan"
                    placeholder="Tulis alasan singkat"
                    invalid={
                      lastAction === "reject" &&
                      Boolean(rejectState.fieldErrors?.alasanPenolakan)
                    }
                  />
                  {lastAction === "reject" ? (
                    <FieldError
                      messages={rejectState.fieldErrors?.alasanPenolakan}
                    />
                  ) : null}
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <Button
                    type="submit"
                    formAction={approveFormAction}
                    disabled={approving || rejecting}
                    className="w-full"
                  >
                    {approving ? "Memproses..." : "Terima"}
                  </Button>
                  <Button
                    type="submit"
                    variant="secondary"
                    disabled={approving || rejecting}
                    className="w-full"
                  >
                    {rejecting ? "Menolak..." : "Tolak"}
                  </Button>
                </div>
              </form>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
