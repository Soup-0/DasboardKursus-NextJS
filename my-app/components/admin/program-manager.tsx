"use client";

import { useActionState, useState } from "react";
import {
  deleteProgramAction,
  saveProgramAction,
} from "@/app/(dashboard)/admin/program/actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { FieldError } from "@/components/ui/field-error";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ProgramListItem } from "@/lib/programs";
import { formatRupiah } from "@/lib/utils";
import type { ProgramActionState } from "@/lib/validation/program";

const initialState: ProgramActionState = {};

export function ProgramManager({ programs }: { programs: ProgramListItem[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [lastAction, setLastAction] = useState<"save" | "delete" | null>(null);

  const [saveState, saveFormAction, saving] = useActionState(
    async (prev: ProgramActionState, formData: FormData) => {
      const result = await saveProgramAction(prev, formData);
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
    async (prev: ProgramActionState, formData: FormData) => {
      const result = await deleteProgramAction(prev, formData);
      setLastAction("delete");
      if (result.success) {
        setSelectedId(null);
        setConfirmDelete(false);
      }
      return result;
    },
    initialState,
  );

  const selected = programs.find((item) => item.id === selectedId) ?? null;
  const activeFeedback =
    lastAction === "delete"
      ? deleteState
      : lastAction === "save"
        ? saveState
        : null;
  const feedbackError = activeFeedback?.error;
  const feedbackSuccess = activeFeedback?.success;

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

  const savedValues = lastAction === "save" ? saveState.values : undefined;
  const fieldErrors = lastAction === "save" ? saveState.fieldErrors : undefined;
  const formKey = `${selected?.id ?? "new"}-${saveState.resetKey ?? 0}-${deleteState.resetKey ?? 0}`;

  return (
    <div className="space-y-6">
      <p className="text-[14px] text-[#4a6478]">
        Kelola program yang ditawarkan
      </p>

      <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
        <div className="min-w-0 flex-1">
          <DataTable
            columns={[
              "Nama Program",
              "Biaya",
              "Nilai Minimal",
              "Jumlah Kelas",
              "Aksi",
            ]}
            isEmpty={programs.length === 0}
            emptyMessage="Belum ada program kursus. Tambahkan program baru melalui formulir di samping."
          >
            {programs.map((item, index) => {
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
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#010e21]">
                      {item.namaProgram}
                    </p>
                    {item.deskripsi ? (
                      <p className="mt-0.5 line-clamp-1 text-[12px] text-[#4a6478]">
                        {item.deskripsi}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {formatRupiah(item.biaya)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {item.nilaiMinimal}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {item.jumlahKelas}
                  </td>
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
        </div>

        <aside className="w-full shrink-0 rounded-[10px] border border-[#d3e3ea] bg-white p-6 xl:w-[340px]">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-[16px] font-semibold text-[#010e21]">
              Tambah / Ubah Program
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
              Sedang mengubah: <strong>{selected.namaProgram}</strong>
            </p>
          ) : null}

          {feedbackError ? (
            <div className="mb-3">
              <Alert variant="error">{feedbackError}</Alert>
            </div>
          ) : null}

          {feedbackSuccess ? (
            <div className="mb-3">
              <Alert variant="success">{feedbackSuccess}</Alert>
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
              <Label htmlFor="namaProgram">Nama program</Label>
              <Input
                id="namaProgram"
                name="namaProgram"
                placeholder="Nama program"
                defaultValue={savedValues?.namaProgram ?? selected?.namaProgram ?? ""}
                invalid={Boolean(fieldErrors?.namaProgram)}
                required
              />
              <FieldError messages={fieldErrors?.namaProgram} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="deskripsi">Deskripsi</Label>
              <Textarea
                id="deskripsi"
                name="deskripsi"
                placeholder="Deskripsi singkat"
                defaultValue={savedValues?.deskripsi ?? selected?.deskripsi ?? ""}
                invalid={Boolean(fieldErrors?.deskripsi)}
              />
              <FieldError messages={fieldErrors?.deskripsi} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="biaya">Biaya (Rp)</Label>
              <Input
                id="biaya"
                name="biaya"
                type="number"
                min={0}
                step="1000"
                placeholder="500000"
                defaultValue={
                  savedValues?.biaya ?? (selected ? String(selected.biaya) : "")
                }
                invalid={Boolean(fieldErrors?.biaya)}
                required
              />
              <FieldError messages={fieldErrors?.biaya} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="nilaiMinimal">Nilai minimal kelulusan</Label>
              <Input
                id="nilaiMinimal"
                name="nilaiMinimal"
                type="number"
                min={0}
                max={100}
                step="0.01"
                placeholder="70"
                defaultValue={
                  savedValues?.nilaiMinimal ??
                  (selected ? String(selected.nilaiMinimal) : "70")
                }
                invalid={Boolean(fieldErrors?.nilaiMinimal)}
                required
              />
              <FieldError messages={fieldErrors?.nilaiMinimal} />
            </div>

            <Button type="submit" className="w-full" disabled={saving}>
              {saving
                ? "Menyimpan..."
                : selected
                  ? "Simpan Perubahan"
                  : "Simpan Program"}
            </Button>
          </form>

          {selected ? (
            <div className="mt-4 border-t border-[#d3e3ea] pt-4">
              {selected.jumlahKelas > 0 ? (
                <p className="text-[12px] text-[#4a6478]">
                  Program ini memiliki {selected.jumlahKelas} kelas terkait dan
                  tidak dapat dihapus sebelum kelasnya dihapus.
                </p>
              ) : !confirmDelete ? (
                <Button
                  type="button"
                  variant="secondary"
                  className="w-full border-[#b42318] text-[#b42318] hover:bg-[#fdf3f2]"
                  onClick={() => setConfirmDelete(true)}
                >
                  Hapus Program
                </Button>
              ) : (
                <form action={deleteFormAction} className="space-y-2">
                  <input type="hidden" name="id" value={selected.id} />
                  <p className="text-[12px] text-[#b42318]">
                    Yakin ingin menghapus program &ldquo;{selected.namaProgram}
                    &rdquo;?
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
