"use client";

import { useActionState, useState } from "react";
import {
  createPertemuanAction,
  deleteMateriAction,
  deletePertemuanAction,
  saveMateriAction,
  updatePertemuanAction,
  type MateriActionState,
} from "@/app/(dashboard)/instruktur/kelas/[id]/materi/actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StatusBadge } from "@/components/ui/status-badge";
import type { MateriItem, PertemuanWithMateri } from "@/lib/materials";
import { formatTanggalSingkat } from "@/lib/utils";
import { getMateriBadgeLabel } from "@/lib/validation/materi";

type MateriManagerProps = {
  kelasId: string;
  pertemuan: PertemuanWithMateri[];
};

const initialState: MateriActionState = {};

export function MateriManager({ kelasId, pertemuan }: MateriManagerProps) {
  const [createPertState, createPertAction, isCreatingPert] = useActionState(
    createPertemuanAction,
    initialState,
  );
  const [updatePertState, updatePertAction, isUpdatingPert] = useActionState(
    updatePertemuanAction,
    initialState,
  );
  const [deletePertState, deletePertAction, isDeletingPert] = useActionState(
    deletePertemuanAction,
    initialState,
  );
  const [saveMatState, saveMatAction, isSavingMat] = useActionState(
    saveMateriAction,
    initialState,
  );
  const [deleteMatState, deleteMatAction, isDeletingMat] = useActionState(
    deleteMateriAction,
    initialState,
  );

  const [showAddPertemuan, setShowAddPertemuan] = useState(false);
  const [editingPertemuanId, setEditingPertemuanId] = useState<string | null>(
    null,
  );
  const [confirmDeletePertId, setConfirmDeletePertId] = useState<string | null>(
    null,
  );
  const [confirmDeleteMateriId, setConfirmDeleteMateriId] = useState<
    string | null
  >(null);

  // State form kanan (Tambah / Ubah Materi)
  const [editingMateri, setEditingMateri] = useState<MateriItem | null>(null);
  const [selectedPertemuanId, setSelectedPertemuanId] = useState<string>(
    pertemuan[0]?.id ?? "",
  );
  const [judulMateri, setJudulMateri] = useState("");
  const [jenisMateri, setJenisMateri] = useState<"FILE" | "TAUTAN">("FILE");
  const [tautanUrl, setTautanUrl] = useState("");
  const [formNonce, setFormNonce] = useState(0);

  const nextNomorPertemuan =
    pertemuan.length > 0
      ? Math.max(...pertemuan.map((p) => p.nomorPertemuan)) + 1
      : 1;

  const activePertemuanId =
    pertemuan.some((p) => p.id === selectedPertemuanId)
      ? selectedPertemuanId
      : (pertemuan[0]?.id ?? "");

  function startEditMateri(item: MateriItem) {
    setEditingMateri(item);
    setSelectedPertemuanId(item.idPertemuan);
    setJudulMateri(item.judulMateri);
    setJenisMateri(item.jenisMateri);
    setTautanUrl(item.jenisMateri === "TAUTAN" ? item.lokasiMateri : "");
    setFormNonce((n) => n + 1);
  }

  function resetMateriForm() {
    setEditingMateri(null);
    setJudulMateri("");
    setJenisMateri("FILE");
    setTautanUrl("");
    setFormNonce((n) => n + 1);
  }

  const globalError =
    createPertState.error ??
    updatePertState.error ??
    deletePertState.error ??
    deleteMatState.error;

  const globalSuccess =
    createPertState.success ??
    updatePertState.success ??
    deletePertState.success ??
    deleteMatState.success;

  return (
    <div className="space-y-4">
      {globalError ? <Alert variant="error">{globalError}</Alert> : null}
      {globalSuccess ? <Alert variant="success">{globalSuccess}</Alert> : null}

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        {/* Kolom kiri: daftar pertemuan & item materi (sesuai Figma IN3) */}
        <div className="flex-1 space-y-4">
          {pertemuan.length === 0 ? (
            <Card className="space-y-2">
              <p className="text-[14px] font-medium text-[#010e21]">
                Belum ada pertemuan pada kelas ini.
              </p>
              <p className="text-[13px] text-[#4a6478]">
                Klik tombol &ldquo;+ Tambah Pertemuan&rdquo; di bawah untuk
                membuat pertemuan pertama sebelum menambahkan materi.
              </p>
            </Card>
          ) : (
            pertemuan.map((pert) => {
              const isEditingThisPert = editingPertemuanId === pert.id;
              const isConfirmingDeletePert = confirmDeletePertId === pert.id;

              return (
                <div
                  key={pert.id}
                  className="space-y-3 rounded-[10px] border border-[#d3e3ea] bg-white p-5"
                >
                  {/* Header pertemuan */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-[15px] font-semibold text-[#010e21]">
                      Pertemuan {pert.nomorPertemuan} · {pert.judulPertemuan}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPertemuanId(
                            isEditingThisPert ? null : pert.id,
                          );
                          setConfirmDeletePertId(null);
                        }}
                        className="inline-flex items-center rounded-[6px] border border-[#26658c] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#26658c] transition-colors hover:bg-[#f3f9fb]"
                      >
                        {isEditingThisPert ? "Batal" : "Ubah Judul"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmDeletePertId(
                            isConfirmingDeletePert ? null : pert.id,
                          );
                          setEditingPertemuanId(null);
                        }}
                        className="inline-flex items-center rounded-[6px] border border-[#d3e3ea] bg-white px-2.5 py-1.5 text-[12px] font-medium text-[#4a6478] transition-colors hover:border-[#b42318] hover:text-[#b42318]"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>

                  {/* Form inline ubah judul pertemuan */}
                  {isEditingThisPert ? (
                    <form
                      action={async (fd) => {
                        await updatePertAction(fd);
                        setEditingPertemuanId(null);
                      }}
                      className="flex flex-wrap items-center gap-2 rounded-[6px] border border-[#d3e3ea] bg-[#f3f9fb] p-3"
                    >
                      <input type="hidden" name="kelasId" value={kelasId} />
                      <input
                        type="hidden"
                        name="pertemuanId"
                        value={pert.id}
                      />
                      <Input
                        name="judulPertemuan"
                        defaultValue={pert.judulPertemuan}
                        placeholder="Judul pertemuan"
                        className="h-[36px] min-w-[200px] flex-1"
                        required
                      />
                      <Button
                        type="submit"
                        disabled={isUpdatingPert}
                        className="h-[36px] px-3.5 text-[12px]"
                      >
                        {isUpdatingPert ? "Menyimpan..." : "Simpan Judul"}
                      </Button>
                    </form>
                  ) : null}

                  {/* Konfirmasi inline hapus pertemuan */}
                  {isConfirmingDeletePert ? (
                    <form
                      action={async (fd) => {
                        await deletePertAction(fd);
                        setConfirmDeletePertId(null);
                      }}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-[6px] border border-[#f5c2c7] bg-[#fff5f5] px-3 py-2 text-[12px] text-[#842029]"
                    >
                      <input type="hidden" name="kelasId" value={kelasId} />
                      <input
                        type="hidden"
                        name="pertemuanId"
                        value={pert.id}
                      />
                      <span>
                        Yakin hapus Pertemuan {pert.nomorPertemuan} beserta{" "}
                        {pert.materi.length} materi di dalamnya?
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="submit"
                          disabled={isDeletingPert}
                          className="rounded-[6px] bg-[#b42318] px-3 py-1 font-semibold text-white hover:bg-[#912018]"
                        >
                          {isDeletingPert ? "Menghapus..." : "Ya, Hapus"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeletePertId(null)}
                          className="rounded-[6px] border border-[#d3e3ea] bg-white px-2.5 py-1 font-medium text-[#010e21]"
                        >
                          Batal
                        </button>
                      </div>
                    </form>
                  ) : null}

                  {/* Daftar materi dalam pertemuan */}
                  {pert.materi.length === 0 ? (
                    <p className="rounded-[6px] bg-[#f3f9fb] px-3 py-2.5 text-[12px] text-[#4a6478]">
                      Belum ada materi pada pertemuan ini.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {pert.materi.map((item) => {
                        const badgeLabel = getMateriBadgeLabel(
                          item.jenisMateri,
                          item.lokasiMateri,
                        );
                        const href =
                          item.jenisMateri === "FILE"
                            ? `/api/uploads/${item.lokasiMateri}`
                            : item.lokasiMateri;
                        const isConfirmingDeleteMat =
                          confirmDeleteMateriId === item.id;

                        return (
                          <div key={item.id} className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-3 rounded-[6px] bg-[#f3f9fb] px-3 py-2.5">
                              <a
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="min-w-[160px] flex-1 truncate text-[13px] font-medium text-[#010e21] hover:text-[#26658c] hover:underline"
                              >
                                {item.judulMateri}
                              </a>
                              <StatusBadge tone="info">
                                {badgeLabel}
                              </StatusBadge>
                              <span className="text-[12px] whitespace-nowrap text-[#4a6478]">
                                {formatTanggalSingkat(item.tanggalUnggah)}
                              </span>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    startEditMateri(item);
                                    setConfirmDeleteMateriId(null);
                                  }}
                                  className="inline-flex items-center rounded-[6px] border border-[#26658c] bg-white px-3 py-1 text-[12px] font-semibold text-[#26658c] transition-colors hover:bg-[#e6f3f8]"
                                >
                                  Ubah
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmDeleteMateriId(
                                      isConfirmingDeleteMat ? null : item.id,
                                    )
                                  }
                                  className="inline-flex items-center rounded-[6px] border border-[#26658c] bg-white px-3 py-1 text-[12px] font-semibold text-[#26658c] transition-colors hover:border-[#b42318] hover:text-[#b42318]"
                                >
                                  Hapus
                                </button>
                              </div>
                            </div>

                            {isConfirmingDeleteMat ? (
                              <form
                                action={async (fd) => {
                                  await deleteMatAction(fd);
                                  setConfirmDeleteMateriId(null);
                                  if (editingMateri?.id === item.id) {
                                    resetMateriForm();
                                  }
                                }}
                                className="flex flex-wrap items-center justify-between gap-2 rounded-[6px] border border-[#f5c2c7] bg-[#fff5f5] px-3 py-2 text-[12px] text-[#842029]"
                              >
                                <input
                                  type="hidden"
                                  name="kelasId"
                                  value={kelasId}
                                />
                                <input
                                  type="hidden"
                                  name="materiId"
                                  value={item.id}
                                />
                                <span>
                                  Konfirmasi hapus materi &ldquo;
                                  {item.judulMateri}&rdquo;?
                                </span>
                                <div className="flex items-center gap-2">
                                  <button
                                    type="submit"
                                    disabled={isDeletingMat}
                                    className="rounded-[6px] bg-[#b42318] px-3 py-1 font-semibold text-white hover:bg-[#912018]"
                                  >
                                    {isDeletingMat
                                      ? "Menghapus..."
                                      : "Ya, Hapus"}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setConfirmDeleteMateriId(null)
                                    }
                                    className="rounded-[6px] border border-[#d3e3ea] bg-white px-2.5 py-1 font-medium text-[#010e21]"
                                  >
                                    Batal
                                  </button>
                                </div>
                              </form>
                            ) : null}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}

          {/* Tombol + form inline + Tambah Pertemuan (sesuai Figma IN3) */}
          {showAddPertemuan ? (
            <Card className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-[15px] font-semibold text-[#010e21]">
                  Tambah Pertemuan Baru
                </h3>
                <button
                  type="button"
                  onClick={() => setShowAddPertemuan(false)}
                  className="text-[12px] font-medium text-[#4a6478] hover:text-[#010e21]"
                >
                  Batal
                </button>
              </div>
              <form
                key={createPertState.resetKey ?? 0}
                action={async (fd) => {
                  await createPertAction(fd);
                  setShowAddPertemuan(false);
                }}
                className="grid gap-3 sm:grid-cols-[120px_1fr_auto] sm:items-end"
              >
                <input type="hidden" name="kelasId" value={kelasId} />
                <div className="space-y-1.5">
                  <Label htmlFor="nomorPertemuan">Pertemuan ke-</Label>
                  <Input
                    id="nomorPertemuan"
                    name="nomorPertemuan"
                    type="number"
                    min={1}
                    max={99}
                    defaultValue={nextNomorPertemuan}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="judulPertemuan">Judul pertemuan</Label>
                  <Input
                    id="judulPertemuan"
                    name="judulPertemuan"
                    placeholder="Contoh: Pengenalan Dasar"
                    required
                  />
                </div>
                <Button type="submit" disabled={isCreatingPert}>
                  {isCreatingPert ? "Menyimpan..." : "Simpan"}
                </Button>
              </form>
            </Card>
          ) : (
            <div>
              <button
                type="button"
                onClick={() => setShowAddPertemuan(true)}
                className="inline-flex items-center justify-center rounded-[6px] border border-[#26658c] bg-white px-5 py-2.5 text-[14px] font-semibold text-[#26658c] transition-colors hover:bg-[#f3f9fb]"
              >
                + Tambah Pertemuan
              </button>
            </div>
          )}

          <p className="text-[12px] text-[#4a6478]">
            Menghapus materi meminta konfirmasi lebih dulu. Materi hanya dapat
            dilihat Peserta aktif di kelas ini.
          </p>
        </div>

        {/* Kolom kanan 340px: Form Tambah / Ubah Materi (sesuai Figma IN3) */}
        <Card className="w-full shrink-0 space-y-3 p-6 lg:w-[340px]">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[16px] font-semibold text-[#010e21]">
              {editingMateri ? "Ubah Materi" : "Tambah Materi"}
            </h3>
            {editingMateri ? (
              <button
                type="button"
                onClick={resetMateriForm}
                className="text-[12px] font-medium text-[#26658c] hover:underline"
              >
                Batal Ubah
              </button>
            ) : null}
          </div>

          {saveMatState.error ? (
            <Alert variant="error">{saveMatState.error}</Alert>
          ) : null}
          {saveMatState.success ? (
            <Alert variant="success">{saveMatState.success}</Alert>
          ) : null}

          {pertemuan.length === 0 ? (
            <p className="text-[13px] text-[#4a6478]">
              Tambahkan minimal satu pertemuan terlebih dahulu untuk mulai
              mengunggah file atau tautan materi.
            </p>
          ) : (
            <form
              key={`${formNonce}-${saveMatState.resetKey ?? 0}`}
              action={async (fd) => {
                await saveMatAction(fd);
                if (editingMateri) {
                  resetMateriForm();
                } else {
                  setJudulMateri("");
                  setTautanUrl("");
                }
              }}
              className="space-y-3"
              noValidate
            >
              <input type="hidden" name="kelasId" value={kelasId} />
              {editingMateri ? (
                <input type="hidden" name="materiId" value={editingMateri.id} />
              ) : null}

              <div className="space-y-1.5">
                <Label htmlFor="idPertemuan">Pertemuan</Label>
                <select
                  id="idPertemuan"
                  name="idPertemuan"
                  value={activePertemuanId}
                  onChange={(e) => setSelectedPertemuanId(e.target.value)}
                  className="h-[42px] w-full rounded-[6px] border border-[#7fa0b1] bg-white px-3 text-[14px] text-[#010e21] outline-none focus:border-[#26658c]"
                  required
                >
                  {pertemuan.map((p) => (
                    <option key={p.id} value={p.id}>
                      Pertemuan {p.nomorPertemuan} · {p.judulPertemuan}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="judulMateri">Judul materi</Label>
                <Input
                  id="judulMateri"
                  name="judulMateri"
                  value={judulMateri}
                  onChange={(e) => setJudulMateri(e.target.value)}
                  placeholder="Judul materi"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="jenisMateri">Jenis materi</Label>
                <select
                  id="jenisMateri"
                  name="jenisMateri"
                  value={jenisMateri}
                  onChange={(e) =>
                    setJenisMateri(
                      e.target.value === "TAUTAN" ? "TAUTAN" : "FILE",
                    )
                  }
                  className="h-[42px] w-full rounded-[6px] border border-[#7fa0b1] bg-white px-3 text-[14px] text-[#010e21] outline-none focus:border-[#26658c]"
                >
                  <option value="FILE">Unggah file</option>
                  <option value="TAUTAN">Tautan</option>
                </select>
              </div>

              {jenisMateri === "FILE" ? (
                <div className="space-y-1.5">
                  <Label htmlFor="fileMateri">File materi</Label>
                  <input
                    id="fileMateri"
                    name="fileMateri"
                    type="file"
                    accept=".pdf,.pptx,.docx,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                    className="block w-full rounded-[6px] border border-[#7fa0b1] bg-white px-3 py-2 text-[13px] text-[#010e21] file:mr-3 file:rounded-[4px] file:border-0 file:bg-[#dceef3] file:px-2.5 file:py-1 file:text-[12px] file:font-semibold file:text-[#023859] hover:file:bg-[#cce6ee]"
                  />
                  <p className="text-[11px] text-[#4a6478]">
                    {editingMateri && editingMateri.jenisMateri === "FILE"
                      ? "Biarkan kosong jika tetap memakai berkas yang ada. Format: PDF, PPTX, DOCX, JPG, PNG (maks. 5 MB)."
                      : "Format: PDF, PPTX, DOCX, JPG, atau PNG (maks. 5 MB)."}
                  </p>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <Label htmlFor="tautanUrl">URL tautan</Label>
                  <Input
                    id="tautanUrl"
                    name="tautanUrl"
                    type="url"
                    value={tautanUrl}
                    onChange={(e) => setTautanUrl(e.target.value)}
                    placeholder="https://contoh.com/materi"
                    required
                  />
                  <p className="text-[11px] text-[#4a6478]">
                    Gunakan tautan dengan awalan https:// atau http://.
                  </p>
                </div>
              )}

              <Button type="submit" disabled={isSavingMat} className="w-full">
                {isSavingMat
                  ? "Menyimpan..."
                  : editingMateri
                    ? "Simpan Perubahan"
                    : "Simpan Materi"}
              </Button>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
