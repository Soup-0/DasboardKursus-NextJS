"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import {
  deleteKelasAction,
  saveKelasAction,
} from "@/app/(dashboard)/admin/kelas/actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { FieldError } from "@/components/ui/field-error";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import type { KelasAdminItem, OptionItem } from "@/lib/classes";
import { HARI_OPTIONS, type KelasActionState } from "@/lib/validation/kelas";

const initialState: KelasActionState = {};

export function KelasManager({
  classes,
  programs,
  instructors,
}: {
  classes: KelasAdminItem[];
  programs: OptionItem[];
  instructors: OptionItem[];
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [lastAction, setLastAction] = useState<"save" | "delete" | null>(null);

  const [saveState, saveFormAction, saving] = useActionState(
    async (prev: KelasActionState, formData: FormData) => {
      const result = await saveKelasAction(prev, formData);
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
    async (prev: KelasActionState, formData: FormData) => {
      const result = await deleteKelasAction(prev, formData);
      setLastAction("delete");
      if (result.success) {
        setSelectedId(null);
        setConfirmDelete(false);
      }
      return result;
    },
    initialState,
  );

  const selected = classes.find((item) => item.id === selectedId) ?? null;
  const activeFeedback =
    lastAction === "delete"
      ? deleteState
      : lastAction === "save"
        ? saveState
        : null;
  const feedbackError = activeFeedback?.error;
  const feedbackSuccess = activeFeedback?.success;

  const missingDependencies = programs.length === 0 || instructors.length === 0;
  const canDeleteSelected =
    selected !== null &&
    selected.jumlahPendaftar === 0 &&
    selected.jumlahPertemuan === 0;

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
        Atur kelas, instruktur, jadwal, dan kuota
      </p>

      <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
        <div className="min-w-0 flex-1">
          <DataTable
            columns={[
              "Kelas",
              "Program",
              "Instruktur",
              "Jadwal",
              "Kuota",
              "Aksi",
            ]}
            isEmpty={classes.length === 0}
            emptyMessage="Belum ada kelas yang terdaftar. Tambahkan kelas baru melalui formulir di samping."
          >
            {classes.map((item, index) => {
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
                    {item.namaKelas}
                  </td>
                  <td className="px-4 py-3">{item.namaProgram}</td>
                  <td className="px-4 py-3">{item.namaInstruktur}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {item.hari}, {item.jamMulai}–{item.jamSelesai}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {item.jumlahPendaftar}/{item.kuota}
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
              Tambah / Ubah Kelas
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
              Sedang mengubah: <strong>{selected.namaKelas}</strong>
            </p>
          ) : null}

          {programs.length === 0 ? (
            <div className="mb-3">
              <Alert variant="info">
                Belum ada program kursus.{" "}
                <Link
                  href="/admin/program"
                  className="font-semibold underline"
                >
                  Tambah program terlebih dahulu
                </Link>{" "}
                sebelum membuat kelas.
              </Alert>
            </div>
          ) : null}

          {instructors.length === 0 ? (
            <div className="mb-3">
              <Alert variant="info">
                Belum ada data instruktur yang tersedia untuk ditugaskan.
              </Alert>
            </div>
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
              <Label htmlFor="namaKelas">Nama kelas</Label>
              <Input
                id="namaKelas"
                name="namaKelas"
                placeholder="Contoh: Web Dasar Batch 1"
                defaultValue={savedValues?.namaKelas ?? selected?.namaKelas ?? ""}
                invalid={Boolean(fieldErrors?.namaKelas)}
                disabled={missingDependencies && !selected}
                required
              />
              <FieldError messages={fieldErrors?.namaKelas} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="idProgram">Program</Label>
              <Select
                id="idProgram"
                name="idProgram"
                defaultValue={savedValues?.idProgram ?? selected?.idProgram ?? ""}
                invalid={Boolean(fieldErrors?.idProgram)}
                disabled={programs.length === 0}
                required
              >
                <option value="">Pilih program</option>
                {programs.map((program) => (
                  <option key={program.id} value={program.id}>
                    {program.label}
                  </option>
                ))}
              </Select>
              <FieldError messages={fieldErrors?.idProgram} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="idInstruktur">Instruktur</Label>
              <Select
                id="idInstruktur"
                name="idInstruktur"
                defaultValue={
                  savedValues?.idInstruktur ?? selected?.idInstruktur ?? ""
                }
                invalid={Boolean(fieldErrors?.idInstruktur)}
                disabled={instructors.length === 0}
                required
              >
                <option value="">Pilih instruktur</option>
                {instructors.map((instruktur) => (
                  <option key={instruktur.id} value={instruktur.id}>
                    {instruktur.label}
                  </option>
                ))}
              </Select>
              <FieldError messages={fieldErrors?.idInstruktur} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="hari">Hari jadwal</Label>
              <Select
                id="hari"
                name="hari"
                defaultValue={savedValues?.hari ?? selected?.hari ?? "Senin"}
                invalid={Boolean(fieldErrors?.hari)}
                disabled={missingDependencies && !selected}
                required
              >
                {HARI_OPTIONS.map((hari) => (
                  <option key={hari} value={hari}>
                    {hari}
                  </option>
                ))}
              </Select>
              <FieldError messages={fieldErrors?.hari} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="jamMulai">Jam mulai</Label>
                <Input
                  id="jamMulai"
                  name="jamMulai"
                  type="time"
                  defaultValue={
                    savedValues?.jamMulai ?? selected?.jamMulai ?? "19:00"
                  }
                  invalid={Boolean(fieldErrors?.jamMulai)}
                  disabled={missingDependencies && !selected}
                  required
                />
                <FieldError messages={fieldErrors?.jamMulai} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="jamSelesai">Jam selesai</Label>
                <Input
                  id="jamSelesai"
                  name="jamSelesai"
                  type="time"
                  defaultValue={
                    savedValues?.jamSelesai ?? selected?.jamSelesai ?? "21:00"
                  }
                  invalid={Boolean(fieldErrors?.jamSelesai)}
                  disabled={missingDependencies && !selected}
                  required
                />
                <FieldError messages={fieldErrors?.jamSelesai} />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="kuota">Kuota</Label>
              <Input
                id="kuota"
                name="kuota"
                type="number"
                min={selected ? Math.max(1, selected.jumlahPendaftar) : 1}
                max={1000}
                placeholder="30"
                defaultValue={
                  savedValues?.kuota ??
                  (selected ? String(selected.kuota) : "30")
                }
                invalid={Boolean(fieldErrors?.kuota)}
                disabled={missingDependencies && !selected}
                required
              />
              <FieldError messages={fieldErrors?.kuota} />
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={saving || (missingDependencies && !selected)}
            >
              {saving
                ? "Menyimpan..."
                : selected
                  ? "Simpan Perubahan"
                  : "Simpan Kelas"}
            </Button>
          </form>

          {selected ? (
            <div className="mt-4 border-t border-[#d3e3ea] pt-4">
              {!canDeleteSelected ? (
                <p className="text-[12px] text-[#4a6478]">
                  Kelas yang sudah memiliki pendaftaran atau pertemuan tidak
                  dapat dihapus.
                </p>
              ) : !confirmDelete ? (
                <Button
                  type="button"
                  variant="secondary"
                  className="w-full border-[#b42318] text-[#b42318] hover:bg-[#fdf3f2]"
                  onClick={() => setConfirmDelete(true)}
                >
                  Hapus Kelas
                </Button>
              ) : (
                <form action={deleteFormAction} className="space-y-2">
                  <input type="hidden" name="id" value={selected.id} />
                  <p className="text-[12px] text-[#b42318]">
                    Yakin ingin menghapus kelas &ldquo;{selected.namaKelas}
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
