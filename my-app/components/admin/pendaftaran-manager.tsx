"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import {
  cancelPendaftaranAction,
  registerManualAction,
} from "@/app/(dashboard)/admin/pendaftaran/actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { FieldError } from "@/components/ui/field-error";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { StatusBadge } from "@/components/ui/status-badge";
import type { PesertaListItem } from "@/lib/participants";
import type {
  AdminRegistrationClassOption,
  AdminRegistrationItem,
} from "@/lib/registrations";
import { formatTanggalSingkat } from "@/lib/utils";
import type { PendaftaranActionState } from "@/lib/validation/pendaftaran";

const initialState: PendaftaranActionState = {};

export function PendaftaranManager({
  registrations,
  participants,
  classes,
}: {
  registrations: AdminRegistrationItem[];
  participants: PesertaListItem[];
  classes: AdminRegistrationClassOption[];
}) {
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [lastAction, setLastAction] = useState<"register" | "cancel" | null>(
    null,
  );

  const [registerState, registerFormAction, registering] = useActionState(
    async (prev: PendaftaranActionState, formData: FormData) => {
      const result = await registerManualAction(prev, formData);
      setLastAction("register");
      return result;
    },
    initialState,
  );

  const [cancelState, cancelFormAction, canceling] = useActionState(
    async (prev: PendaftaranActionState, formData: FormData) => {
      const result = await cancelPendaftaranAction(prev, formData);
      setLastAction("cancel");
      if (result.success) {
        setConfirmCancelId(null);
      }
      return result;
    },
    initialState,
  );

  const activeFeedback =
    lastAction === "cancel"
      ? cancelState
      : lastAction === "register"
        ? registerState
        : null;

  const missingDeps = participants.length === 0 || classes.length === 0;

  return (
    <div className="space-y-6">
      <p className="text-[14px] text-[#4a6478]">
        Daftar pendaftaran peserta ke kelas
      </p>

      {lastAction === "cancel" && activeFeedback?.error ? (
        <Alert variant="error">{activeFeedback.error}</Alert>
      ) : null}

      {lastAction === "cancel" && activeFeedback?.success ? (
        <Alert variant="success">{activeFeedback.success}</Alert>
      ) : null}

      <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
        <div className="min-w-0 flex-1">
          <DataTable
            columns={[
              "Peserta",
              "Kelas",
              "Tanggal",
              "Status Pendaftaran",
              "Status Pembayaran",
              "Aksi",
            ]}
            isEmpty={registrations.length === 0}
            emptyMessage="Belum ada pendaftaran kelas yang masuk."
          >
            {registrations.map((item, index) => (
              <tr
                key={item.id}
                className={index % 2 === 0 ? "bg-[#f3f9fb]" : "bg-white"}
              >
                <td className="px-4 py-3 font-medium text-[#010e21]">
                  {item.pesertaNama}
                </td>
                <td className="px-4 py-3">{item.kelasNama}</td>
                <td className="px-4 py-3 whitespace-nowrap">
                  {formatTanggalSingkat(item.tanggalDaftar)}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge tone={item.status.pendaftaranTone}>
                    {item.status.pendaftaranLabel}
                  </StatusBadge>
                </td>
                <td className="px-4 py-3">
                  <StatusBadge tone={item.status.pembayaranTone}>
                    {item.status.pembayaranLabel}
                  </StatusBadge>
                </td>
                <td className="px-4 py-3">
                  {!item.canCancel ? (
                    <span className="text-[12px] text-[#4a6478]">—</span>
                  ) : confirmCancelId === item.id ? (
                    <form
                      action={cancelFormAction}
                      className="flex items-center gap-1.5"
                    >
                      <input type="hidden" name="id" value={item.id} />
                      <button
                        type="submit"
                        disabled={canceling}
                        className="cursor-pointer rounded-[6px] bg-[#b42318] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#912018] disabled:opacity-60"
                      >
                        {canceling ? "..." : "Ya"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmCancelId(null)}
                        className="cursor-pointer rounded-[6px] border border-[#d3e3ea] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#4a6478] hover:bg-[#f3f9fb]"
                      >
                        Batal
                      </button>
                    </form>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmCancelId(item.id)}
                      className="cursor-pointer rounded-[6px] border border-[#b42318] bg-white px-2.5 py-1 text-[12px] font-semibold text-[#b42318] transition-colors hover:bg-[#fdf3f2]"
                    >
                      Batalkan
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </DataTable>
        </div>

        <aside className="w-full shrink-0 rounded-[10px] border border-[#d3e3ea] bg-white p-6 xl:w-[340px]">
          <h2 className="mb-3 text-[16px] font-semibold text-[#010e21]">
            Daftarkan Peserta ke Kelas
          </h2>

          {classes.length === 0 ? (
            <div className="mb-3">
              <Alert variant="info">
                Belum ada kelas tersedia.{" "}
                <Link href="/admin/kelas" className="font-semibold underline">
                  Tambah kelas terlebih dahulu
                </Link>
                .
              </Alert>
            </div>
          ) : null}

          {lastAction === "register" && registerState.error ? (
            <div className="mb-3">
              <Alert variant="error">{registerState.error}</Alert>
            </div>
          ) : null}

          {lastAction === "register" && registerState.success ? (
            <div className="mb-3">
              <Alert variant="success">{registerState.success}</Alert>
            </div>
          ) : null}

          <form
            key={registerState.resetKey ?? 0}
            action={registerFormAction}
            className="space-y-3.5"
            noValidate
          >
            <div className="space-y-1.5">
              <Label htmlFor="idPeserta">Peserta</Label>
              <Select
                id="idPeserta"
                name="idPeserta"
                defaultValue=""
                invalid={Boolean(registerState.fieldErrors?.idPeserta)}
                disabled={participants.length === 0}
                required
              >
                <option value="">Pilih peserta terdaftar</option>
                {participants.map((peserta) => (
                  <option key={peserta.id} value={peserta.id}>
                    {peserta.nama} — {peserta.email}
                  </option>
                ))}
              </Select>
              <FieldError messages={registerState.fieldErrors?.idPeserta} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="idKelas">Kelas</Label>
              <Select
                id="idKelas"
                name="idKelas"
                defaultValue=""
                invalid={Boolean(registerState.fieldErrors?.idKelas)}
                disabled={classes.length === 0}
                required
              >
                <option value="">Pilih kelas (sisa kuota tampil)</option>
                {classes.map((kelas) => (
                  <option key={kelas.id} value={kelas.id}>
                    {kelas.namaKelas} — {kelas.namaProgram} (sisa{" "}
                    {kelas.sisaKuota}/{kelas.kuota})
                  </option>
                ))}
              </Select>
              <FieldError messages={registerState.fieldErrors?.idKelas} />
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={registering || missingDeps}
            >
              {registering ? "Mendaftarkan..." : "Daftarkan"}
            </Button>
          </form>
        </aside>
      </div>
    </div>
  );
}
