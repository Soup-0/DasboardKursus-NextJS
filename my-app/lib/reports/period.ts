export type ReportPeriodMode = "rentang" | "semua";

export type ReportPeriod = {
  mode: ReportPeriodMode;
  dariStr: string; // YYYY-MM-DD (empty when mode === "semua")
  sampaiStr: string; // YYYY-MM-DD (empty when mode === "semua")
  startDate: Date | null;
  endExclusiveDate: Date | null;
  label: string;
  fileSlug: string;
};

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function toIsoDateInput(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function getMonthRange(year: number, monthIndex: number): {
  dari: string;
  sampai: string;
} {
  const start = new Date(year, monthIndex, 1);
  const end = new Date(year, monthIndex + 1, 0);
  return {
    dari: toIsoDateInput(start),
    sampai: toIsoDateInput(end),
  };
}

function parseIsoDateOnly(raw: string | undefined): Date | null {
  if (!raw || !/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    return null;
  }
  const [y, m, d] = raw.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  if (
    dt.getFullYear() !== y ||
    dt.getMonth() !== m - 1 ||
    dt.getDate() !== d
  ) {
    return null;
  }
  return dt;
}

function formatIndoDate(date: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

/**
 * D-24: Default filter adalah Bulan & Tahun berjalan, mendukung "Semua Periode" (mode=semua)
 * serta rentang tanggal bebas (dari & sampai).
 */
export function resolveReportPeriod(params: {
  mode?: string | string[];
  dari?: string | string[];
  sampai?: string | string[];
}): ReportPeriod {
  const modeParam = Array.isArray(params.mode) ? params.mode[0] : params.mode;
  const dariParam = Array.isArray(params.dari) ? params.dari[0] : params.dari;
  const sampaiParam = Array.isArray(params.sampai)
    ? params.sampai[0]
    : params.sampai;

  if (modeParam === "semua") {
    return {
      mode: "semua",
      dariStr: "",
      sampaiStr: "",
      startDate: null,
      endExclusiveDate: null,
      label: "Semua Periode",
      fileSlug: "semua-periode",
    };
  }

  const now = new Date();
  const defaultRange = getMonthRange(now.getFullYear(), now.getMonth());

  let start = parseIsoDateOnly(dariParam);
  let end = parseIsoDateOnly(sampaiParam);

  if (!start && !end) {
    start = parseIsoDateOnly(defaultRange.dari)!;
    end = parseIsoDateOnly(defaultRange.sampai)!;
  } else if (start && !end) {
    end = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  } else if (!start && end) {
    start = new Date(end.getFullYear(), end.getMonth(), 1);
  }

  // Pastikan start <= end
  if (start && end && start.getTime() > end.getTime()) {
    const tmp = start;
    start = end;
    end = tmp;
  }

  const safeStart = start!;
  const safeEnd = end!;
  const endExclusive = new Date(
    safeEnd.getFullYear(),
    safeEnd.getMonth(),
    safeEnd.getDate() + 1,
  );
  const dariStr = toIsoDateInput(safeStart);
  const sampaiStr = toIsoDateInput(safeEnd);

  return {
    mode: "rentang",
    dariStr,
    sampaiStr,
    startDate: safeStart,
    endExclusiveDate: endExclusive,
    label: `${formatIndoDate(safeStart)} – ${formatIndoDate(safeEnd)}`,
    fileSlug: `${dariStr}_sd_${sampaiStr}`,
  };
}

export function buildPeriodQueryString(period: ReportPeriod): string {
  const qs = new URLSearchParams();
  if (period.mode === "semua") {
    qs.set("mode", "semua");
  } else {
    qs.set("dari", period.dariStr);
    qs.set("sampai", period.sampaiStr);
  }
  return qs.toString();
}
