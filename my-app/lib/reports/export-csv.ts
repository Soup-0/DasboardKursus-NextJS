import type { ExportableReportTable } from "@/lib/reports/queries";

/**
 * Mencegah CSV formula injection (Excel/Sheets) dan melakukan escaping RFC 4180.
 */
function escapeCsvCell(raw: string): string {
  const normalized = raw.replace(/\r?\n/g, " ").trim();
  const safe = /^[=+\-@\t\r]/.test(normalized) ? `'${normalized}` : normalized;
  if (/[",]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

/**
 * Menghasilkan konten CSV UTF-8 dengan BOM (\uFEFF) agar terbuka rapi di Microsoft Excel.
 */
export function generateReportCsv(report: ExportableReportTable): string {
  const lines: string[] = [];

  lines.push([escapeCsvCell(report.title)].join(","));
  lines.push([escapeCsvCell("Periode"), escapeCsvCell(report.periodLabel)].join(","));
  lines.push(
    [
      escapeCsvCell("Ringkasan"),
      escapeCsvCell(
        report.summary.map((item) => `${item.label}: ${item.value}`).join(" | "),
      ),
    ].join(","),
  );
  lines.push("");
  lines.push(report.headers.map(escapeCsvCell).join(","));

  for (const row of report.rows) {
    lines.push(row.map(escapeCsvCell).join(","));
  }

  return `\uFEFF${lines.join("\r\n")}\r\n`;
}
