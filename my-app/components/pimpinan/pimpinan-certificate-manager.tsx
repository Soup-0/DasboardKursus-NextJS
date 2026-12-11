"use client";

import { useActionState, useState } from "react";
import {
  approveCertificateAction,
  rejectCertificateAction,
  type PimpinanCertificateActionState,
} from "@/app/(dashboard)/pimpinan/sertifikat/actions";
import { Alert } from "@/components/ui/alert";
import { Card } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StatusBadge } from "@/components/ui/status-badge";
import type { PimpinanCertificateItem } from "@/lib/certificates";
import { formatTanggalSingkat } from "@/lib/utils";
import { formatNilaiAngka } from "@/lib/validation/nilai";

type PimpinanCertificateManagerProps = {
  pending: PimpinanCertificateItem[];
  history: PimpinanCertificateItem[];
};

const initialState: PimpinanCertificateActionState = {};

export function PimpinanCertificateManager({
  pending,
  history,
}: PimpinanCertificateManagerProps) {
  const [approveState, approveAction, isApproving] = useActionState(
    approveCertificateAction,
    initialState,
  );
  const [rejectState, rejectAction, isRejecting] = useActionState(
    rejectCertificateAction,
    initialState,
  );

  const [selectedId, setSelectedId] = useState<string>(
    pending[0]?.sertifikatId ?? "",
  );
  const [alasan, setAlasan] = useState("");

  const activeItem =
    pending.find((item) => item.sertifikatId === selectedId) ??
    pending[0] ??
    null;

  const isBusy = isApproving || isRejecting;
  const feedbackError = rejectState.error ?? approveState.error;
  const feedbackSuccess = approveState.success ?? rejectState.success;

  return (
    <div className="space-y-6">
      <p className="text-[14px] text-[#4a6478]">
        Tinjau pengajuan, lalu setujui atau tolak
      </p>

      {feedbackError ? <Alert variant="error">{feedbackError}</Alert> : null}
      {feedbackSuccess ? (
        <Alert variant="success">{feedbackSuccess}</Alert>
      ) : null}

      {/* Tata letak 2 kolom sesuai Figma PM1 */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <div className="flex-1 space-y-4">
          <DataTable
            columns={["Peserta", "Kelas", "Nilai", "Diajukan", "Aksi"]}
            isEmpty={pending.length === 0}
            emptyMessage="Tidak ada pengajuan sertifikat yang menunggu persetujuan saat ini."
          >
            {pending.map((item, index) => {
              const isSelected = activeItem?.sertifikatId === item.sertifikatId;
              return (
                <tr
                  key={item.sertifikatId}
                  className={index % 2 === 0 ? "bg-[#f3f9fb]" : "bg-white"}
                >
                  <td className="px-4 py-3 font-medium text-[#010e21]">
                    {item.namaPeserta}
                  </td>
                  <td className="px-4 py-3 text-[#010e21]">{item.namaKelas}</td>
                  <td className="px-4 py-3 text-[#010e21]">
                    {formatNilaiAngka(item.nilaiAkhir)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-[#010e21]">
                    {formatTanggalSingkat(item.tanggalPengajuan)}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedId(item.sertifikatId);
                        setAlasan("");
                      }}
                      className={
                        isSelected
                          ? "inline-flex items-center rounded-[6px] bg-[#26658c] px-3 py-1.5 text-[12px] font-semibold text-white"
                          : "inline-flex items-center rounded-[6px] border border-[#26658c] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#26658c] transition-colors hover:bg-[#f3f9fb]"
                      }
                    >
                      Tinjau
                    </button>
                  </td>
                </tr>
              );
            })}
          </DataTable>

          <p className="text-[12px] text-[#4a6478]">
            Jika disetujui, sertifikat terbit otomatis dan tampil di akun
            Peserta. Jika ditolak, status Ditolak beserta alasannya tampil di
            akun Peserta dan Admin.
          </p>
        </div>

        {/* Panel kanan 340px: Detail Pengajuan (sesuai Figma PM1) */}
        <Card className="w-full shrink-0 space-y-4 p-6 lg:w-[340px]">
          <h2 className="text-[16px] font-semibold text-[#010e21]">
            Detail Pengajuan
          </h2>

          {!activeItem ? (
            <p className="text-[13px] text-[#4a6478]">
              Pilih pengajuan sertifikat dari daftar untuk meninjau kelayakan
              dan mengambil keputusan.
            </p>
          ) : (
            <div className="space-y-4">
              <dl className="space-y-2 text-[13px]">
                <p className="text-[#4a6478]">
                  Peserta ·{" "}
                  <strong className="font-medium text-[#010e21]">
                    {activeItem.namaPeserta}
                  </strong>
                </p>
                <p className="text-[#4a6478]">
                  Kelas ·{" "}
                  <strong className="font-medium text-[#010e21]">
                    {activeItem.namaKelas}
                  </strong>
                </p>
                <p className="text-[#4a6478]">
                  Program ·{" "}
                  <strong className="font-medium text-[#010e21]">
                    {activeItem.namaProgram}
                  </strong>
                </p>
                <p className="text-[#4a6478]">
                  Nilai akhir ·{" "}
                  <strong className="font-medium text-[#010e21]">
                    {formatNilaiAngka(activeItem.nilaiAkhir)} (min.{" "}
                    {formatNilaiAngka(activeItem.nilaiMinimal)})
                  </strong>
                </p>
                <p className="text-[#4a6478]">
                  Status kelulusan ·{" "}
                  <strong className="font-medium text-[#18794e]">Lulus</strong>
                </p>
                <p className="text-[#4a6478]">
                  Status pembayaran ·{" "}
                  <strong className="font-medium text-[#010e21]">
                    Terverifikasi
                  </strong>
                </p>
                <p className="text-[#4a6478]">
                  Diajukan ·{" "}
                  <strong className="font-medium text-[#010e21]">
                    {formatTanggalSingkat(activeItem.tanggalPengajuan)}
                  </strong>
                </p>
              </dl>

              <div className="space-y-3 border-t border-[#d3e3ea] pt-3">
                <div className="space-y-1.5">
                  <Label htmlFor="alasanPenolakan">
                    Alasan penolakan (jika ditolak)
                  </Label>
                  <Input
                    id="alasanPenolakan"
                    value={alasan}
                    onChange={(e) => setAlasan(e.target.value)}
                    placeholder="Tulis alasan singkat"
                    disabled={isBusy}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <form action={approveAction}>
                    <input
                      type="hidden"
                      name="sertifikatId"
                      value={activeItem.sertifikatId}
                    />
                    <button
                      type="submit"
                      disabled={isBusy}
                      className="inline-flex h-[40px] w-full items-center justify-center rounded-[6px] bg-[#26658c] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#023859] disabled:opacity-60"
                    >
                      {isApproving ? "Memproses..." : "Setujui"}
                    </button>
                  </form>

                  <form
                    action={async (fd) => {
                      await rejectAction(fd);
                      setAlasan("");
                    }}
                  >
                    <input
                      type="hidden"
                      name="sertifikatId"
                      value={activeItem.sertifikatId}
                    />
                    <input type="hidden" name="alasanPenolakan" value={alasan} />
                    <button
                      type="submit"
                      disabled={isBusy}
                      className="inline-flex h-[40px] w-full items-center justify-center rounded-[6px] border border-[#26658c] bg-white px-4 text-[13px] font-semibold text-[#26658c] transition-colors hover:bg-[#f3f9fb] disabled:opacity-60"
                    >
                      {isRejecting ? "Memproses..." : "Tolak"}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Riwayat keputusan Pimpinan */}
      {history.length > 0 ? (
        <section className="space-y-3 pt-2">
          <h2 className="text-[16px] font-semibold text-[#010e21]">
            Riwayat Persetujuan Sertifikat
          </h2>
          <DataTable
            columns={[
              "Peserta",
              "Kelas",
              "Status",
              "Nomor / Keterangan",
              "Aksi",
            ]}
            isEmpty={false}
            emptyMessage="Belum ada riwayat persetujuan."
          >
            {history.map((item, index) => (
              <tr
                key={item.sertifikatId}
                className={index % 2 === 0 ? "bg-[#f3f9fb]" : "bg-white"}
              >
                <td className="px-4 py-3 font-medium text-[#010e21]">
                  {item.namaPeserta}
                </td>
                <td className="px-4 py-3 text-[#010e21]">{item.namaKelas}</td>
                <td className="px-4 py-3">
                  {item.statusPengajuan === "DISETUJUI" ? (
                    <StatusBadge tone="success">Disetujui</StatusBadge>
                  ) : (
                    <StatusBadge tone="danger">Ditolak</StatusBadge>
                  )}
                </td>
                <td className="px-4 py-3 text-[12px] text-[#4a6478]">
                  {item.statusPengajuan === "DISETUJUI" ? (
                    <span className="font-semibold text-[#023859]">
                      {item.nomorSertifikat} · Terbit{" "}
                      {formatTanggalSingkat(item.tanggalTerbit)}
                    </span>
                  ) : (
                    <span>{item.alasanPenolakan ?? "Ditolak"}</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  {item.statusPengajuan === "DISETUJUI" ? (
                    <a
                      href={`/api/dokumen/sertifikat/${item.sertifikatId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center rounded-[6px] border border-[#26658c] bg-white px-3 py-1 text-[12px] font-semibold text-[#26658c] transition-colors hover:bg-[#f3f9fb]"
                    >
                      Lihat PDF
                    </a>
                  ) : (
                    <span className="text-[12px] text-[#4a6478]">—</span>
                  )}
                </td>
              </tr>
            ))}
          </DataTable>
        </section>
      ) : null}
    </div>
  );
}
