import { NextResponse } from "next/server";
import { generateReportPdf } from "@/lib/pdf/laporan";
import { isPeran } from "@/lib/permissions";
import { generateReportCsv } from "@/lib/reports/export-csv";
import { resolveReportPeriod } from "@/lib/reports/period";
import { getExportableReport, isReportKind } from "@/lib/reports/queries";
import { getSession } from "@/lib/session";

export async function GET(
  request: Request,
  context: { params: Promise<{ jenis: string }> },
) {
  const session = await getSession();
  if (!session.akunId || !session.peran || !isPeran(session.peran)) {
    return NextResponse.json(
      { error: "Autentikasi diperlukan." },
      { status: 401 },
    );
  }

  if (session.peran !== "PIMPINAN") {
    return NextResponse.json(
      { error: "Hanya Pimpinan yang dapat mengunduh laporan." },
      { status: 403 },
    );
  }

  const { jenis } = await context.params;
  if (!isReportKind(jenis)) {
    return NextResponse.json(
      { error: "Jenis laporan tidak dikenali." },
      { status: 404 },
    );
  }

  const url = new URL(request.url);
  const format = (url.searchParams.get("format") ?? "pdf").toLowerCase();
  if (format !== "pdf" && format !== "csv") {
    return NextResponse.json(
      { error: "Format ekspor harus berupa PDF atau CSV." },
      { status: 400 },
    );
  }

  const period = resolveReportPeriod({
    mode: url.searchParams.get("mode") ?? undefined,
    dari: url.searchParams.get("dari") ?? undefined,
    sampai: url.searchParams.get("sampai") ?? undefined,
  });

  const report = await getExportableReport(jenis, period);
  const baseName = `laporan-${jenis}-${report.periodSlug}`;

  if (format === "csv") {
    const csv = generateReportCsv(report);
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${baseName}.csv"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }

  const pdfBytes = await generateReportPdf(report);
  const isInline = url.searchParams.get("inline") === "1";

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${isInline ? "inline" : "attachment"}; filename="${baseName}.pdf"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
