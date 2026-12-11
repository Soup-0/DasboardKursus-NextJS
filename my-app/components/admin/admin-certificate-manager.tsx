"use client";

import { useActionState, useState } from "react";
import {
  adminCreateCertificateRequestAction,
  type CertificateActionState,
} from "@/app/(dashboard)/admin/sertifikat/actions";
import { Alert } from "@/components/ui/alert";
import { Card } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { StatusBadge, type BadgeTone } from "@/components/ui/status-badge";
import type { AdminCertificateRow } from "@/lib/certificates";
import { formatTanggalSingkat } from "@/lib/utils";
import { formatNilaiAngka } from "@/lib/validation/nilai";

type AdminCertificateManagerProps = {
  rows: AdminCertificateRow[];
};

const initialState: CertificateActionState = {};

function statusBadgeInfo(
  status: AdminCertificateRow["statusPengajuan"],
): { label: string; tone: BadgeTone } {
  if (status === "DIAJUKAN") {
    return { label: "Menunggu Persetujuan Pimpinan", tone: "warning" };
  }
  if (status === "DISETUJUI") {
    return { label: "Disetujui · Terbit", tone: "success" };
  }
  if (status === "DITOLAK") {
    return { label: "Ditolak oleh Pimpinan", tone: "danger" };
  }
  return { label: "Belum Diajukan", tone: "info" };
}

export function AdminCertificateManager({
  rows,
}: AdminCertificateManagerProps) {
  const [state, formAction, isPending] = useActionState(
    adminCreateCertificateRequestAction,
    initialState,
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedRow =
    rows.find((row) => row.pendaftaranId === selectedId) ?? null;

  return (
    <div className="space-y-5">
      <p className="text-[14px] text-[#4a6478]">
        Pantau pengajuan; persetujuan dilakukan oleh Pimpinan
      </p>

      {state.error ? <Alert variant="error">{state.error}</Alert> : null}
      {state.success ? <Alert variant="success">{state.success}</Alert> : null}

      <DataTable
        columns={[
          "Peserta",
          "Kelas",
          "Nilai Akhir",
          "Status Pengajuan",
          "Aksi",
        ]}
        isEmpty={rows.length === 0}
        emptyMessage="Belum ada peserta lulus dan lunas yang memenuhi syarat pengajuan sertifikat."
      >
        {rows.map((row, index) => {
          const badge = statusBadgeInfo(row.statusPengajuan);
          const isSelected = selectedRow?.pendaftaranId === row.pendaftaranId;

          return (
            <tr
              key={row.pendaftaranId}
              className={index % 2 === 0 ? "bg-[#f3f9fb]" : "bg-white"}
            >
              <td className="px-4 py-3">
                <p className="font-medium text-[#010e21]">{row.namaPeserta}</p>
                <p className="text-[12px] text-[#4a6478]">{row.emailPeserta}</p>
              </td>
              <td className="px-4 py-3">
                <p className="text-[#010e21]">{row.namaKelas}</p>
                <p className="text-[12px] text-[#4a6478]">{row.namaProgram}</p>
              </td>
              <td className="px-4 py-3 font-medium text-[#010e21]">
                {formatNilaiAngka(row.nilaiAkhir)}
              </td>
              <td className="px-4 py-3">
                <StatusBadge tone={badge.tone}>{badge.label}</StatusBadge>
              </td>
              <td className="px-4 py-3">
                <div className="flex flex-wrap items-center gap-2">
                  {row.statusPengajuan === null ||
                  row.statusPengajuan === "DITOLAK" ? (
                    <form action={formAction}>
                      <input
                        type="hidden"
                        name="pendaftaranId"
                        value={row.pendaftaranId}
                      />
                      <button
                        type="submit"
                        disabled={isPending}
                        className="inline-flex items-center rounded-[6px] bg-[#26658c] px-3 py-1.5 text-[12px] font-semibold text-white transition-colors hover:bg-[#023859] disabled:opacity-60"
                      >
                        {row.statusPengajuan === "DITOLAK"
                          ? "Ajukan Ulang"
                          : "Buat Pengajuan"}
                      </button>
                    </form>
                  ) : null}

                  {row.statusPengajuan !== null ? (
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedId(isSelected ? null : row.pendaftaranId)
                      }
                      className="inline-flex items-center rounded-[6px] border border-[#26658c] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#26658c] transition-colors hover:bg-[#f3f9fb]"
                    >
                      {isSelected ? "Tutup" : "Lihat"}
                    </button>
                  ) : null}
                </div>
              </td>
            </tr>
          );
        })}
      </DataTable>

      {selectedRow ? (
        <Card className="space-y-3 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-[15px] font-semibold text-[#010e21]">
              Detail Pengajuan Sertifikat — {selectedRow.namaPeserta}
            </h3>
            <StatusBadge tone={statusBadgeInfo(selectedRow.statusPengajuan).tone}>
              {statusBadgeInfo(selectedRow.statusPengajuan).label}
            </StatusBadge>
          </div>
          <dl className="grid gap-x-6 gap-y-2 text-[13px] sm:grid-cols-2">
            <div>
              <dt className="text-[#4a6478]">Kelas &amp; Program</dt>
              <dd className="font-medium text-[#010e21]">
                {selectedRow.namaKelas} ({selectedRow.namaProgram})
              </dd>
            </div>
            <div>
              <dt className="text-[#4a6478]">Nilai Akhir</dt>
              <dd className="font-medium text-[#010e21]">
                {formatNilaiAngka(selectedRow.nilaiAkhir)} (min.{" "}
                {formatNilaiAngka(selectedRow.nilaiMinimal)})
              </dd>
            </div>
            <div>
              <dt className="text-[#4a6478]">Tanggal Pengajuan</dt>
              <dd className="font-medium text-[#010e21]">
                {formatTanggalSingkat(selectedRow.tanggalPengajuan)}
              </dd>
            </div>
            {selectedRow.nomorSertifikat ? (
              <div>
                <dt className="text-[#4a6478]">Nomor Sertifikat</dt>
                <dd className="font-semibold text-[#023859]">
                  {selectedRow.nomorSertifikat}
                </dd>
              </div>
            ) : null}
            {selectedRow.tanggalTerbit ? (
              <div>
                <dt className="text-[#4a6478]">Tanggal Terbit</dt>
                <dd className="font-medium text-[#010e21]">
                  {formatTanggalSingkat(selectedRow.tanggalTerbit)}
                </dd>
              </div>
            ) : null}
            {selectedRow.namaPenyetuju ? (
              <div>
                <dt className="text-[#4a6478]">Diproses oleh Pimpinan</dt>
                <dd className="font-medium text-[#010e21]">
                  {selectedRow.namaPenyetuju}
                </dd>
              </div>
            ) : null}
          </dl>

          {selectedRow.alasanPenolakan ? (
            <div className="rounded-[6px] border border-[#f5c2c7] bg-[#fff5f5] px-3.5 py-2.5 text-[13px] text-[#842029]">
              <strong>Alasan penolakan Pimpinan:</strong>{" "}
              {selectedRow.alasanPenolakan}
            </div>
          ) : null}

          {selectedRow.statusPengajuan === "DISETUJUI" &&
          selectedRow.sertifikatId ? (
            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href={`/api/dokumen/sertifikat/${selectedRow.sertifikatId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center rounded-[6px] border border-[#26658c] bg-white px-3.5 py-1.5 text-[12px] font-semibold text-[#26658c] transition-colors hover:bg-[#f3f9fb]"
              >
                Buka PDF Sertifikat
              </a>
              <a
                href={`/api/dokumen/sertifikat/${selectedRow.sertifikatId}?download=1`}
                className="inline-flex items-center rounded-[6px] bg-[#26658c] px-3.5 py-1.5 text-[12px] font-semibold text-white transition-colors hover:bg-[#023859]"
              >
                Unduh PDF
              </a>
            </div>
          ) : null}
        </Card>
      ) : null}

      <p className="text-[12px] text-[#4a6478]">
        Pengajuan dari Peserta otomatis masuk daftar ini. Admin boleh membuat
        pengajuan manual untuk peserta yang lulus dan pembayarannya
        terverifikasi, tetapi tidak dapat menyetujui.
      </p>
    </div>
  );
}
