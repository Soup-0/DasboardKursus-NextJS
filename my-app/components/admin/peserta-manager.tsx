"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import {
  resetPesertaPasswordAction,
  updatePesertaAction,
} from "@/app/(dashboard)/admin/peserta/actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { FieldError } from "@/components/ui/field-error";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { PesertaListItem } from "@/lib/participants";
import type { PesertaAdminActionState } from "@/lib/validation/peserta";

const initialState: PesertaAdminActionState = {};

export function PesertaManager({
  participants,
}: {
  participants: PesertaListItem[];
}) {
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [lastAction, setLastAction] = useState<"update" | "reset" | null>(null);

  const [updateState, updateFormAction, updating] = useActionState(
    async (prev: PesertaAdminActionState, formData: FormData) => {
      const result = await updatePesertaAction(prev, formData);
      setLastAction("update");
      if (result.success) {
        setSelectedId(null);
      }
      return result;
    },
    initialState,
  );

  const [resetState, resetFormAction, resetting] = useActionState(
    async (prev: PesertaAdminActionState, formData: FormData) => {
      const result = await resetPesertaPasswordAction(prev, formData);
      setLastAction("reset");
      return result;
    },
    initialState,
  );

  const normalized = query.trim().toLowerCase();
  const filtered = normalized
    ? participants.filter(
        (item) =>
          item.nama.toLowerCase().includes(normalized) ||
          item.email.toLowerCase().includes(normalized),
      )
    : participants;

  const selected =
    participants.find((item) => item.id === selectedId) ?? null;

  const activeFeedback =
    lastAction === "reset"
      ? resetState
      : lastAction === "update"
        ? updateState
        : null;

  const savedValues = lastAction === "update" ? updateState.values : undefined;
  const fieldErrors =
    lastAction === "update" ? updateState.fieldErrors : undefined;

  function handleSelect(id: string) {
    setSelectedId(id);
    setLastAction(null);
  }

  function handleCancel() {
    setSelectedId(null);
    setLastAction(null);
  }

  return (
    <div className="space-y-5">
      <p className="text-[14px] text-[#4a6478]">
        Ubah data peserta dan reset kata sandi
      </p>

      <div className="space-y-1.5">
        <Label htmlFor="cariPeserta">Cari peserta</Label>
        <Input
          id="cariPeserta"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Nama atau email"
        />
      </div>

      {activeFeedback?.error ? (
        <Alert variant="error">{activeFeedback.error}</Alert>
      ) : null}

      {activeFeedback?.success ? (
        <div className="space-y-2">
          <Alert variant="success">{activeFeedback.success}</Alert>
          {activeFeedback.devResetUrl ? (
            <div className="rounded-[6px] border border-[#d3e3ea] bg-white p-3 text-[12px] text-[#023859]">
              <p className="font-semibold">
                Mode pengembangan (outbox lokal:{" "}
                <code>{activeFeedback.devOutboxFile}</code>)
              </p>
              <p className="mt-1">
                <Link
                  href={activeFeedback.devResetUrl}
                  className="font-semibold text-[#26658c] underline"
                >
                  Buka tautan reset kata sandi
                </Link>
              </p>
            </div>
          ) : null}
        </div>
      ) : null}

      {selected ? (
        <Card className="p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-[16px] font-semibold text-[#010e21]">
              Ubah Data Peserta: {selected.nama}
            </h2>
            <button
              type="button"
              onClick={handleCancel}
              className="cursor-pointer text-[12px] font-medium text-[#26658c] hover:underline"
            >
              Batal
            </button>
          </div>

          <form
            key={`${selected.id}-${updateState.resetKey ?? 0}`}
            action={updateFormAction}
            className="grid gap-4 md:grid-cols-2"
            noValidate
          >
            <input type="hidden" name="id" value={selected.id} />

            <div className="space-y-1.5">
              <Label htmlFor="editNama">Nama peserta</Label>
              <Input
                id="editNama"
                name="nama"
                defaultValue={savedValues?.nama ?? selected.nama}
                invalid={Boolean(fieldErrors?.nama)}
                required
              />
              <FieldError messages={fieldErrors?.nama} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="editEmail">Email</Label>
              <Input
                id="editEmail"
                name="email"
                type="email"
                defaultValue={savedValues?.email ?? selected.email}
                invalid={Boolean(fieldErrors?.email)}
                required
              />
              <FieldError messages={fieldErrors?.email} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="editNoHp">No HP</Label>
              <Input
                id="editNoHp"
                name="noHp"
                type="tel"
                placeholder="08xxxxxxxxxx"
                defaultValue={savedValues?.noHp ?? selected.noHp ?? ""}
                invalid={Boolean(fieldErrors?.noHp)}
              />
              <FieldError messages={fieldErrors?.noHp} />
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="editAlamat">Alamat</Label>
              <Textarea
                id="editAlamat"
                name="alamat"
                placeholder="Alamat peserta"
                defaultValue={savedValues?.alamat ?? selected.alamat ?? ""}
                invalid={Boolean(fieldErrors?.alamat)}
              />
              <FieldError messages={fieldErrors?.alamat} />
            </div>

            <div className="flex items-center gap-3 md:col-span-2">
              <Button type="submit" disabled={updating}>
                {updating ? "Menyimpan..." : "Simpan Perubahan"}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={handleCancel}
              >
                Batal
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      <DataTable
        columns={["Nama", "Email", "No HP", "Alamat", "Aksi"]}
        isEmpty={filtered.length === 0}
        emptyMessage={
          normalized
            ? "Tidak ada peserta yang cocok dengan kata kunci pencarian."
            : "Belum ada data peserta terdaftar."
        }
      >
        {filtered.map((item, index) => {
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
                {item.nama}
              </td>
              <td className="px-4 py-3">{item.email}</td>
              <td className="px-4 py-3 whitespace-nowrap">
                {item.noHp ?? "-"}
              </td>
              <td className="max-w-[240px] truncate px-4 py-3" title={item.alamat ?? ""}>
                {item.alamat ?? "-"}
              </td>
              <td className="px-4 py-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    className="inline-flex cursor-pointer items-center rounded-[6px] border border-[#26658c] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#26658c] transition-colors hover:bg-[#f3f9fb]"
                  >
                    Ubah Data
                  </button>
                  <form action={resetFormAction}>
                    <input type="hidden" name="idAkun" value={item.idAkun} />
                    <button
                      type="submit"
                      disabled={resetting}
                      className="inline-flex cursor-pointer items-center rounded-[6px] border border-[#26658c] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#26658c] transition-colors hover:bg-[#f3f9fb] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      Reset Kata Sandi
                    </button>
                  </form>
                </div>
              </td>
            </tr>
          );
        })}
      </DataTable>

      <p className="text-[12px] text-[#4a6478]">
        Admin dapat mengubah data peserta dan mengirim tautan reset kata sandi
        ke email peserta. Data peserta tidak dapat dihapus.
      </p>
    </div>
  );
}
