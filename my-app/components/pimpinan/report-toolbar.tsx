"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  buildPeriodQueryString,
  getMonthRange,
  type ReportPeriod,
} from "@/lib/reports/period";
import type { ReportKind } from "@/lib/reports/queries";

type ReportToolbarProps = {
  kind: ReportKind;
  basePath: string;
  period: ReportPeriod;
};

export function ReportToolbar({ kind, basePath, period }: ReportToolbarProps) {
  const router = useRouter();
  const [dari, setDari] = useState(period.dariStr);
  const [sampai, setSampai] = useState(period.sampaiStr);

  const exportQuery = buildPeriodQueryString(period);

  function applyRange(nextDari: string, nextSampai: string) {
    setDari(nextDari);
    setSampai(nextSampai);
    const qs = new URLSearchParams({ dari: nextDari, sampai: nextSampai });
    router.push(`${basePath}?${qs.toString()}`);
  }

  function handleBulanIni() {
    const now = new Date();
    const range = getMonthRange(now.getFullYear(), now.getMonth());
    applyRange(range.dari, range.sampai);
  }

  function handleBulanLalu() {
    const now = new Date();
    const range = getMonthRange(now.getFullYear(), now.getMonth() - 1);
    applyRange(range.dari, range.sampai);
  }

  function handleSemuaPeriode() {
    setDari("");
    setSampai("");
    router.push(`${basePath}?mode=semua`);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!dari && !sampai) {
      handleSemuaPeriode();
      return;
    }
    const qs = new URLSearchParams();
    if (dari) qs.set("dari", dari);
    if (sampai) qs.set("sampai", sampai);
    router.push(`${basePath}?${qs.toString()}`);
  }

  return (
    <div className="space-y-2 print:hidden">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <form
          onSubmit={handleSubmit}
          className="flex flex-wrap items-end gap-2.5"
        >
          <div className="space-y-1">
            <label
              htmlFor="filter-dari"
              className="block text-[12px] font-semibold text-[#010e21]"
            >
              Dari
            </label>
            <input
              id="filter-dari"
              name="dari"
              type="date"
              value={dari}
              onChange={(e) => setDari(e.target.value)}
              className="h-[38px] rounded-[6px] border border-[#d3e3ea] bg-white px-3 text-[13px] text-[#010e21] outline-none focus:border-[#26658c]"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="filter-sampai"
              className="block text-[12px] font-semibold text-[#010e21]"
            >
              Sampai
            </label>
            <input
              id="filter-sampai"
              name="sampai"
              type="date"
              value={sampai}
              onChange={(e) => setSampai(e.target.value)}
              className="h-[38px] rounded-[6px] border border-[#d3e3ea] bg-white px-3 text-[13px] text-[#010e21] outline-none focus:border-[#26658c]"
            />
          </div>

          <button
            type="button"
            onClick={handleBulanIni}
            className="inline-flex h-[38px] items-center rounded-[6px] border border-[#d3e3ea] bg-white px-3.5 text-[13px] font-semibold text-[#010e21] transition-colors hover:bg-[#f3f9fb]"
          >
            Bulan Ini
          </button>

          <button
            type="button"
            onClick={handleBulanLalu}
            className="inline-flex h-[38px] items-center rounded-[6px] border border-[#d3e3ea] bg-white px-3.5 text-[13px] font-semibold text-[#010e21] transition-colors hover:bg-[#f3f9fb]"
          >
            Bulan Lalu
          </button>

          <button
            type="button"
            onClick={handleSemuaPeriode}
            className={
              period.mode === "semua"
                ? "inline-flex h-[38px] items-center rounded-[6px] border border-[#26658c] bg-[#dceef3] px-3.5 text-[13px] font-semibold text-[#023859]"
                : "inline-flex h-[38px] items-center rounded-[6px] border border-[#d3e3ea] bg-white px-3.5 text-[13px] font-semibold text-[#010e21] transition-colors hover:bg-[#f3f9fb]"
            }
          >
            Semua Periode
          </button>

          <button
            type="submit"
            className="inline-flex h-[38px] items-center rounded-[6px] bg-[#26658c] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#023859]"
          >
            Tampilkan
          </button>
        </form>

        {/* Tombol UC-37: Cetak, Unduh CSV, Unduh PDF (D-16) */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-[38px] items-center rounded-[6px] border border-[#d3e3ea] bg-white px-3.5 text-[13px] font-semibold text-[#010e21] transition-colors hover:bg-[#f3f9fb]"
          >
            Cetak
          </button>

          <a
            href={`/api/dokumen/laporan/${kind}?format=csv&${exportQuery}`}
            className="inline-flex h-[38px] items-center rounded-[6px] border border-[#26658c] bg-white px-3.5 text-[13px] font-semibold text-[#26658c] transition-colors hover:bg-[#f3f9fb]"
          >
            Unduh CSV
          </a>

          <a
            href={`/api/dokumen/laporan/${kind}?format=pdf&${exportQuery}`}
            className="inline-flex h-[38px] items-center rounded-[6px] border border-[#d3e3ea] bg-white px-3.5 text-[13px] font-semibold text-[#010e21] transition-colors hover:border-[#26658c] hover:text-[#26658c]"
          >
            Unduh PDF
          </a>
        </div>
      </div>

      <p className="text-[12px] text-[#4a6478]">
        Periode aktif: <strong className="text-[#010e21]">{period.label}</strong>
      </p>
    </div>
  );
}
