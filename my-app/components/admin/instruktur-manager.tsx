"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import {
  adminSendResetLinkAction,
  deleteInstrukturAction,
  saveInstrukturAction,
} from "@/app/(dashboard)/admin/instruktur/actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { FieldError } from "@/components/ui/field-error";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import type {
  AccountResetOption,
  InstrukturListItem,
} from "@/lib/instructors";
import { ROLE_LABEL } from "@/lib/permissions";
import type { InstrukturActionState } from "@/lib/validation/instruktur";

const initialState: InstrukturActionState = {};

export function InstrukturManager({
  instructors,
  accounts,
}: {
  instructors: InstrukturListItem[];
  accounts: AccountResetOption[];
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [lastAction, setLastAction] = useState<
    "save" | "delete" | "reset-selected" | null
  >(null);

  const [saveState, saveFormAction, saving] = useActionState(
    async (prev: InstrukturActionState, formData: FormData) => {
      const result = await saveInstrukturAction(prev, formData);
      setLastAction("save");
      if (result.success) {
        setSelectedId(null);
        setConfirmDelete(false);
      }
      return result;
    },
    initialState,
  );

  const [deleteState, deleteFormAction, deleting] = useActionState(
    async (prev: InstrukturActionState, formData: FormData) => {
      const result = await deleteInstrukturAction(prev, formData);
      setLastAction("delete");
      if (result.success) {
        setSelectedId(null);
        setConfirmDelete(false);
      }
      return result;
    },
    initialState,
  );

  const [resetSelectedState, resetSelectedAction, resettingSelected] =
    useActionState(async (prev: InstrukturActionState, formData: FormData) => {
      const result = await adminSendResetLinkAction(prev, formData);
      setLastAction("reset-selected");
      return result;
    }, initialState);

  const [resetAnyState, resetAnyAction, resettingAny] = useActionState(
    adminSendResetLinkAction,
    initialState,
  );

  const selected = instructors.find((item) => item.id === selectedId) ?? null;

  const activeFeedback =
    lastAction === "delete"
      ? deleteState
      : lastAction === "reset-selected"
        ? resetSelectedState
        : lastAction === "save"
          ? saveState
          : null;

  const savedValues = lastAction === "save" ? saveState.values : undefined;
  const fieldErrors = lastAction === "save" ? saveState.fieldErrors : undefined;

  function handleSelect(id: string) {
    setSelectedId(id);
    setConfirmDelete(false);
    setLastAction(null);
  }

  function handleCancel() {
    setSelectedId(null);
    setConfirmDelete(false);
    setLastAction(null);
  }

  const formKey = `${selected?.id ?? "new"}-${saveState.resetKey ?? 0}-${deleteState.resetKey ?? 0}`;

  return (
    <div className="space-y-6">
      <p className="text-[14px] text-[#4a6478]">
        Kelola instruktur dan akun login mereka
      </p>

      <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
        <div className="min-w-0 flex-1 space-y-6">
          <DataTable
            columns={["Nama", "Keahlian", "No HP", "Email", "Aksi"]}
            isEmpty={instructors.length === 0}
            emptyMessage="Belum ada data instruktur. Tambahkan instruktur baru melalui formulir di samping."
          >
            {instructors.map((item, index) => {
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
                  <td className="px-4 py-3">{item.keahlian ?? "-"}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {item.noHp ?? "-"}
                  </td>
                  <td className="px-4 py-3">{item.email}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleSelect(item.id)}
                      className="inline-flex cursor-pointer items-center rounded-[6px] border border-[#26658c] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#26658c] transition-colors hover:bg-[#f3f9fb]"
                    >
                      Ubah
                    </button>
                  </td>
                </tr>
              );
            })}
          </DataTable>

          <Card className="p-6">
            <CardTitle>Kirim Tautan Reset Kata Sandi Akun</CardTitle>
            <CardDescription className="mt-1">
              Kirim tautan reset kata sandi sekali pakai (berlaku 30 menit) ke
              email akun mana pun (Admin, Peserta, Instruktur, atau Pimpinan).
            </CardDescription>

            {resetAnyState.error ? (
              <div className="mt-4">
                <Alert variant="error">{resetAnyState.error}</Alert>
              </div>
            ) : null}

            {resetAnyState.success ? (
              <div className="mt-4 space-y-2">
                <Alert variant="success">{resetAnyState.success}</Alert>
                {resetAnyState.devResetUrl ? (
                  <div className="rounded-[6px] border border-[#d3e3ea] bg-[#f3f9fb] p-3 text-[12px] text-[#023859]">
                    <p className="font-semibold">
                      Mode pengembangan (outbox lokal:{" "}
                      <code>{resetAnyState.devOutboxFile}</code>)
                    </p>
                    <p className="mt-1 break-all">
                      Tautan uji:{" "}
                      <Link
                        href={resetAnyState.devResetUrl}
                        className="font-semibold text-[#26658c] underline"
                      >
                        Buka halaman reset kata sandi
                      </Link>
                    </p>
                  </div>
                ) : null}
              </div>
            ) : null}

            <form
              action={resetAnyAction}
              className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
            >
              <div className="flex-1 space-y-1.5">
                <Label htmlFor="resetIdAkun">Pilih akun</Label>
                <Select id="resetIdAkun" name="idAkun" defaultValue="" required>
                  <option value="">Pilih akun pengguna</option>
                  {accounts.map((akun) => (
                    <option key={akun.id} value={akun.id}>
                      {akun.nama} — {akun.email} ({ROLE_LABEL[akun.peran]})
                    </option>
                  ))}
                </Select>
              </div>
              <Button
                type="submit"
                variant="secondary"
                disabled={resettingAny}
                className="shrink-0"
              >
                {resettingAny ? "Mengirim..." : "Kirim Tautan Reset"}
              </Button>
            </form>
          </Card>
        </div>

        <aside className="w-full shrink-0 rounded-[10px] border border-[#d3e3ea] bg-white p-6 xl:w-[340px]">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-[16px] font-semibold text-[#010e21]">
              Tambah / Ubah Instruktur
            </h2>
            {selected ? (
              <button
                type="button"
                onClick={handleCancel}
                className="cursor-pointer text-[12px] font-medium text-[#26658c] hover:underline"
              >
                Batal
              </button>
            ) : null}
          </div>

          {selected ? (
            <p className="mb-3 rounded-[6px] bg-[#f3f9fb] px-3 py-2 text-[12px] text-[#023859]">
              Sedang mengubah: <strong>{selected.nama}</strong>
            </p>
          ) : null}

          {activeFeedback?.error ? (
            <div className="mb-3">
              <Alert variant="error">{activeFeedback.error}</Alert>
            </div>
          ) : null}

          {activeFeedback?.success ? (
            <div className="mb-3 space-y-2">
              <Alert variant="success">{activeFeedback.success}</Alert>
              {activeFeedback.devResetUrl ? (
                <div className="rounded-[6px] border border-[#d3e3ea] bg-[#f3f9fb] p-3 text-[12px] text-[#023859]">
                  <p className="font-semibold">
                    Mode dev (<code>{activeFeedback.devOutboxFile}</code>)
                  </p>
                  <p className="mt-1">
                    <Link
                      href={activeFeedback.devResetUrl}
                      className="font-semibold text-[#26658c] underline"
                    >
                      Buka tautan atur/reset kata sandi
                    </Link>
                  </p>
                </div>
              ) : null}
            </div>
          ) : null}

          <form
            key={formKey}
            action={saveFormAction}
            className="space-y-3"
            noValidate
          >
            {selected ? (
              <input type="hidden" name="id" value={selected.id} />
            ) : null}

            <div className="space-y-1.5">
              <Label htmlFor="nama">Nama instruktur</Label>
              <Input
                id="nama"
                name="nama"
                placeholder="Nama lengkap"
                defaultValue={savedValues?.nama ?? selected?.nama ?? ""}
                invalid={Boolean(fieldErrors?.nama)}
                required
              />
              <FieldError messages={fieldErrors?.nama} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="keahlian">Keahlian</Label>
              <Input
                id="keahlian"
                name="keahlian"
                placeholder="Bidang keahlian"
                defaultValue={savedValues?.keahlian ?? selected?.keahlian ?? ""}
                invalid={Boolean(fieldErrors?.keahlian)}
              />
              <FieldError messages={fieldErrors?.keahlian} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="noHp">No HP</Label>
              <Input
                id="noHp"
                name="noHp"
                type="tel"
                placeholder="08xxxxxxxxxx"
                defaultValue={savedValues?.noHp ?? selected?.noHp ?? ""}
                invalid={Boolean(fieldErrors?.noHp)}
              />
              <FieldError messages={fieldErrors?.noHp} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email">Email (untuk login)</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="nama@email.com"
                defaultValue={savedValues?.email ?? selected?.email ?? ""}
                invalid={Boolean(fieldErrors?.email)}
                required
              />
              <FieldError messages={fieldErrors?.email} />
            </div>

            {!selected ? (
              <div className="space-y-1.5">
                <Label htmlFor="kataSandiAwal">Kata sandi sementara</Label>
                <Input
                  id="kataSandiAwal"
                  name="kataSandiAwal"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Kosongkan untuk kirim tautan email"
                  invalid={Boolean(fieldErrors?.kataSandiAwal)}
                />
                <p className="text-[11px] text-[#4a6478]">
                  Opsional. Jika diisi: minimal 8 karakter (huruf &amp; angka).
                  Jika dikosongkan, tautan atur sandi dikirim ke email.
                </p>
                <FieldError messages={fieldErrors?.kataSandiAwal} />
              </div>
            ) : null}

            <Button type="submit" className="w-full" disabled={saving}>
              {saving
                ? "Menyimpan..."
                : selected
                  ? "Simpan Perubahan"
                  : "Simpan Instruktur"}
            </Button>
          </form>

          {selected ? (
            <div className="mt-4 space-y-3 border-t border-[#d3e3ea] pt-4">
              <form action={resetSelectedAction}>
                <input type="hidden" name="idAkun" value={selected.idAkun} />
                <Button
                  type="submit"
                  variant="secondary"
                  className="w-full"
                  disabled={resettingSelected}
                >
                  {resettingSelected
                    ? "Mengirim tautan..."
                    : "Kirim Tautan Reset Sandi"}
                </Button>
              </form>

              {selected.jumlahKelas > 0 ? (
                <p className="text-[12px] text-[#4a6478]">
                  Instruktur ini masih mengampu {selected.jumlahKelas} kelas dan
                  tidak dapat dihapus sebelum kelas dialihkan atau dihapus.
                </p>
              ) : !confirmDelete ? (
                <Button
                  type="button"
                  variant="secondary"
                  className="w-full border-[#b42318] text-[#b42318] hover:bg-[#fdf3f2]"
                  onClick={() => setConfirmDelete(true)}
                >
                  Hapus Instruktur
                </Button>
              ) : (
                <form action={deleteFormAction} className="space-y-2">
                  <input type="hidden" name="id" value={selected.id} />
                  <p className="text-[12px] text-[#b42318]">
                    Yakin ingin menghapus instruktur &ldquo;{selected.nama}
                    &rdquo; beserta akun loginnya?
                  </p>
                  <div className="flex gap-2">
                    <Button
                      type="submit"
                      variant="danger"
                      className="flex-1"
                      disabled={deleting}
                    >
                      {deleting ? "Menghapus..." : "Ya, Hapus"}
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      className="flex-1"
                      onClick={() => setConfirmDelete(false)}
                    >
                      Batal
                    </Button>
                  </div>
                </form>
              )}
            </div>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
