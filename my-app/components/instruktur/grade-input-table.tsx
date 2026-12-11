"use client";

import { useActionState, useState } from "react";
import {
  saveClassGradesAction,
  type SaveGradesActionState,
} from "@/app/(dashboard)/instruktur/kelas/[id]/nilai/actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { StatusBadge } from "@/components/ui/status-badge";
import type { InstrukturClassParticipantItem } from "@/lib/grades";
import {
  formatNilaiAngka,
  hitungStatusKelulusan,
  parseNilaiAkhir,
} from "@/lib/validation/nilai";

type GradeInputTableProps = {
  kelasId: string;
  nilaiMinimal: number;
  participants: InstrukturClassParticipantItem[];
};

const initialState: SaveGradesActionState = {};

export function GradeInputTable({
  kelasId,
  nilaiMinimal,
  participants,
}: GradeInputTableProps) {
  const [state, formAction, isPending] = useActionState(
    saveClassGradesAction,
    initialState,
  );

  const [drafts, setDrafts] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const p of participants) {
      initial[p.pendaftaranId] =
        p.nilaiAkhir !== null ? formatNilaiAngka(p.nilaiAkhir) : "";
    }
    return initial;
  });

  function handleChange(pendaftaranId: string, nextValue: string) {
    setDrafts((prev) => ({ ...prev, [pendaftaranId]: nextValue }));
  }

  const hasUnlockedParticipants = participants.some((p) => !p.isLocked);

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <input type="hidden" name="kelasId" value={kelasId} />

      {state.error ? <Alert variant="error">{state.error}</Alert> : null}
      {state.success ? <Alert variant="success">{state.success}</Alert> : null}

      <DataTable
        columns={[
          "Peserta",
          "Nilai Akhir (0–100)",
          "Nilai Minimal",
          "Status Kelulusan",
          "Keterangan",
        ]}
        isEmpty={participants.length === 0}
        emptyMessage="Belum ada peserta berstatus aktif pada kelas ini."
      >
        {participants.map((item, index) => {
          const currentRaw =
            drafts[item.pendaftaranId] ??
            (item.nilaiAkhir !== null ? formatNilaiAngka(item.nilaiAkhir) : "");
          const parsed = parseNilaiAkhir(currentRaw);
          const previewStatus =
            parsed.ok && parsed.value !== null
              ? hitungStatusKelulusan(parsed.value, nilaiMinimal)
              : null;
          const rowError = state.rowErrors?.[item.pendaftaranId];

          return (
            <tr
              key={item.pendaftaranId}
              className={index % 2 === 0 ? "bg-[#f3f9fb]" : "bg-white"}
            >
              <td className="px-4 py-3">
                <p className="font-medium text-[#010e21]">{item.namaPeserta}</p>
                <p className="text-[12px] text-[#4a6478]">{item.email}</p>
              </td>
              <td className="px-4 py-3">
                <div className="space-y-1">
                  <input
                    type="text"
                    inputMode="decimal"
                    name={`nilai_${item.pendaftaranId}`}
                    aria-label={`Nilai akhir ${item.namaPeserta}`}
                    value={currentRaw}
                    disabled={item.isLocked || isPending}
                    placeholder="—"
                    onChange={(e) =>
                      handleChange(item.pendaftaranId, e.target.value)
                    }
                    className={`w-[88px] rounded-[6px] border px-2.5 py-1.5 text-[13px] text-[#010e21] outline-none transition-colors ${
                      rowError
                        ? "border-[#b42318] bg-[#fff5f5] focus:border-[#b42318]"
                        : item.isLocked
                          ? "cursor-not-allowed border-[#d3e3ea] bg-[#eef4f7] text-[#4a6478]"
                          : "border-[#d3e3ea] bg-white focus:border-[#26658c]"
                    }`}
                  />
                  {rowError ? (
                    <p className="text-[11px] font-medium text-[#b42318]">
                      {rowError}
                    </p>
                  ) : null}
                </div>
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-[#010e21]">
                {formatNilaiAngka(nilaiMinimal)}
              </td>
              <td className="px-4 py-3">
                {previewStatus === "LULUS" ? (
                  <StatusBadge tone="success">Lulus</StatusBadge>
                ) : previewStatus === "TIDAK_LULUS" ? (
                  <StatusBadge tone="danger">Tidak Lulus</StatusBadge>
                ) : !parsed.ok ? (
                  <StatusBadge tone="danger">Tidak Valid</StatusBadge>
                ) : (
                  <StatusBadge tone="info">Belum Dinilai</StatusBadge>
                )}
              </td>
              <td className="px-4 py-3">
                {item.isLocked ? (
                  <StatusBadge tone="info">
                    Terkunci - sertifikat diajukan
                  </StatusBadge>
                ) : (
                  <StatusBadge tone="info">Dapat diubah</StatusBadge>
                )}
              </td>
            </tr>
          );
        })}
      </DataTable>

      {participants.length > 0 ? (
        <div className="space-y-3">
          <div>
            <Button
              type="submit"
              disabled={isPending || !hasUnlockedParticipants}
            >
              {isPending ? "Menyimpan..." : "Simpan Nilai"}
            </Button>
          </div>
          <p className="text-[12px] text-[#4a6478]">
            Status kelulusan dihitung otomatis: lulus jika nilai akhir ≥ nilai
            minimal program. Nilai terkunci setelah peserta mengajukan
            sertifikat.
          </p>
        </div>
      ) : null}
    </form>
  );
}
