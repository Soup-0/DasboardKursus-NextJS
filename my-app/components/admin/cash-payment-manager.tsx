"use client";

import { useActionState, useState } from "react";
import { recordCashPaymentAction } from "@/app/(dashboard)/admin/pembayaran/tunai/actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { FieldError } from "@/components/ui/field-error";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import type {
  CashPaymentItem,
  UnpaidRegistrationOption,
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

export function CashPaymentManager({
  cashPayments,
  unpaidOptions,
}: {
  cashPayments: CashPaymentItem[];
  unpaidOptions: UnpaidRegistrationOption[];
}) {
  const [selectedRegId, setSelectedRegId] = useState("");
  const [state, formAction, pending] = useActionState(
    async (prev: PaymentActionState, formData: FormData) => {
      const result = await recordCashPaymentAction(prev, formData);
      if (result.success) {
        setSelectedRegId("");
      }
      return result;
    },
    initialState,
  );

  const selectedOption =
    unpaidOptions.find((item) => item.id === selectedRegId) ?? null;

  return (
    <div className="space-y-6">
      <p className="text-[14px] text-[#4a6478]">
        Untuk peserta yang membayar langsung ke Admin
      </p>

      <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
        <div className="min-w-0 flex-1 space-y-4">
          <DataTable
            columns={["Tanggal", "Peserta", "Kelas", "Jumlah", "Dicatat oleh"]}
            isEmpty={cashPayments.length === 0}
            emptyMessage="Belum ada pembayaran tunai yang dicatat."
          >
            {cashPayments.map((item, index) => (
              <tr
                key={item.id}
                className={index % 2 === 0 ? "bg-[#f3f9fb]" : "bg-white"}
              >
                <td className="px-4 py-3 whitespace-nowrap">
                  {formatTanggalSingkat(item.tanggalBayar)}
                </td>
                <td className="px-4 py-3 font-medium text-[#010e21]">
                  {item.pesertaNama}
                </td>
                <td className="px-4 py-3">{item.kelasNama}</td>
                <td className="px-4 py-3 whitespace-nowrap">
                  {formatRupiah(item.jumlahBayar)}
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  {item.dicatatOleh}
                </td>
              </tr>
            ))}
          </DataTable>

          <p className="text-[12px] text-[#4a6478]">
            Setelah dicatat, status pembayaran otomatis Terverifikasi dan
            pendaftaran menjadi Aktif.
          </p>
        </div>

        <aside className="w-full shrink-0 rounded-[10px] border border-[#d3e3ea] bg-white p-6 xl:w-[340px]">
          <h2 className="mb-3 text-[16px] font-semibold text-[#010e21]">
            Catat Pembayaran Tunai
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

          {unpaidOptions.length === 0 ? (
            <p className="text-[13px] text-[#4a6478]">
              Tidak ada pendaftaran yang belum lunas saat ini.
            </p>
          ) : (
            <form
              key={`${selectedRegId || "empty"}-${state.resetKey ?? 0}`}
              action={formAction}
              className="space-y-3.5"
              noValidate
            >
              <div className="space-y-1.5">
                <Label htmlFor="idPendaftaran">Pendaftaran</Label>
                <Select
                  id="idPendaftaran"
                  name="idPendaftaran"
                  value={selectedRegId}
                  onChange={(event) => setSelectedRegId(event.target.value)}
                  invalid={Boolean(state.fieldErrors?.idPendaftaran)}
                  required
                >
                  <option value="">Pilih peserta dan kelas</option>
                  {unpaidOptions.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.pesertaNama} — {opt.kelasNama} (
                      {formatRupiah(opt.totalTagihan)})
                    </option>
                  ))}
                </Select>
                <FieldError messages={state.fieldErrors?.idPendaftaran} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="tanggalBayar">Tanggal bayar</Label>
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
                <Label htmlFor="jumlahBayar">Jumlah bayar (Rp)</Label>
                <Input
                  id="jumlahBayar"
                  name="jumlahBayar"
                  type="number"
                  min={selectedOption?.totalTagihan ?? 1}
                  step="1000"
                  placeholder="0"
                  defaultValue={
                    selectedOption ? String(selectedOption.totalTagihan) : ""
                  }
                  invalid={Boolean(state.fieldErrors?.jumlahBayar)}
                  required
                />
                <FieldError messages={state.fieldErrors?.jumlahBayar} />
              </div>

              <Button type="submit" className="w-full" disabled={pending}>
                {pending ? "Mencatat..." : "Catat Pembayaran"}
              </Button>
            </form>
          )}
        </aside>
      </div>
    </div>
  );
}
