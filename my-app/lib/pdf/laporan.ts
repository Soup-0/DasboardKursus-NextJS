import { PDFDocument, StandardFonts, rgb, type PDFFont } from "pdf-lib";
import type { ExportableReportTable } from "@/lib/reports/queries";
import { formatTanggal } from "@/lib/utils";

// A4 Portrait: 595.28 x 841.89 pt
const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN_X = 36;
const CONTENT_W = PAGE_W - MARGIN_X * 2;

function hexRgb(hex: string) {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return rgb(r, g, b);
}

function sanitizePdfText(value: string): string {
  return value
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/\u00b7/g, "-")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function fitCell(
  text: string,
  font: PDFFont,
  size: number,
  maxWidth: number,
): string {
  const clean = sanitizePdfText(text);
  if (font.widthOfTextAtSize(clean, size) <= maxWidth) return clean;
  const ellipsis = "...";
  let out = clean;
  while (
    out.length > 1 &&
    font.widthOfTextAtSize(`${out}${ellipsis}`, size) > maxWidth
  ) {
    out = out.slice(0, -1);
  }
  return `${out.trimEnd()}${ellipsis}`;
}

export async function generateReportPdf(
  report: ExportableReportTable,
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle(`${sanitizePdfText(report.title)} (${sanitizePdfText(report.periodLabel)})`);
  doc.setCreator("Course Center Management System");

  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);

  const navy = hexRgb("#023859");
  const teal = hexRgb("#54acbf");
  const cyanTint = hexRgb("#a7ebf2");
  const headerBg = hexRgb("#dceef3");
  const zebraBg = hexRgb("#f3f9fb");
  const borderColor = hexRgb("#d3e3ea");
  const ink = hexRgb("#010e21");
  const muted = hexRgb("#4a6478");
  const white = hexRgb("#ffffff");

  const colCount = report.headers.length;
  const colW = CONTENT_W / colCount;
  const rowH = 22;
  const headerH = 24;
  const footerReservedY = 48;
  const printedDate = sanitizePdfText(formatTanggal(new Date()));

  const pages: Array<ReturnType<PDFDocument["addPage"]>> = [];

  function drawHeaderBand(page: ReturnType<PDFDocument["addPage"]>, isFirst: boolean) {
    // Top navy banner
    const bannerH = isFirst ? 56 : 36;
    page.drawRectangle({
      x: 0,
      y: PAGE_H - bannerH,
      width: PAGE_W,
      height: bannerH,
      color: navy,
    });
    page.drawRectangle({
      x: 0,
      y: PAGE_H - bannerH - 3,
      width: PAGE_W,
      height: 3,
      color: teal,
    });

    if (isFirst) {
      page.drawText("Kursus  |  SISTEM INFORMASI KURSUS", {
        x: MARGIN_X,
        y: PAGE_H - 22,
        size: 8.5,
        font: fontBold,
        color: cyanTint,
      });
      page.drawText(sanitizePdfText(report.title), {
        x: MARGIN_X,
        y: PAGE_H - 42,
        size: 16,
        font: fontBold,
        color: white,
      });

      const periodText = `Periode: ${sanitizePdfText(report.periodLabel)}`;
      const periodW = fontRegular.widthOfTextAtSize(periodText, 8.5);
      page.drawText(periodText, {
        x: PAGE_W - MARGIN_X - periodW,
        y: PAGE_H - 26,
        size: 8.5,
        font: fontRegular,
        color: white,
      });

      const dateText = `Dicetak: ${printedDate}`;
      const dateW = fontRegular.widthOfTextAtSize(dateText, 8);
      page.drawText(dateText, {
        x: PAGE_W - MARGIN_X - dateW,
        y: PAGE_H - 40,
        size: 8,
        font: fontRegular,
        color: cyanTint,
      });

      return PAGE_H - bannerH - 22;
    } else {
      page.drawText(`${sanitizePdfText(report.title)} (Lanjutan)`, {
        x: MARGIN_X,
        y: PAGE_H - 23,
        size: 11,
        font: fontBold,
        color: white,
      });
      return PAGE_H - bannerH - 18;
    }
  }

  function drawTableHeader(page: ReturnType<PDFDocument["addPage"]>, topY: number) {
    const y = topY - headerH;
    page.drawRectangle({
      x: MARGIN_X,
      y,
      width: CONTENT_W,
      height: headerH,
      color: headerBg,
      borderColor,
      borderWidth: 0.6,
    });
    report.headers.forEach((header, idx) => {
      page.drawText(fitCell(header, fontBold, 8.5, colW - 12), {
        x: MARGIN_X + idx * colW + 6,
        y: y + 8,
        size: 8.5,
        font: fontBold,
        color: ink,
      });
    });
    return y;
  }

  let page = doc.addPage([PAGE_W, PAGE_H]);
  pages.push(page);
  let cursorY = drawHeaderBand(page, true);

  // Summary cards row
  const summaryCount = report.summary.length;
  if (summaryCount > 0) {
    const gap = 8;
    const cardW = (CONTENT_W - gap * (summaryCount - 1)) / summaryCount;
    const cardH = 44;
    const cardY = cursorY - cardH;

    report.summary.forEach((item, idx) => {
      const x = MARGIN_X + idx * (cardW + gap);
      page.drawRectangle({
        x,
        y: cardY,
        width: cardW,
        height: cardH,
        color: zebraBg,
        borderColor,
        borderWidth: 0.8,
      });
      page.drawText(fitCell(item.label, fontRegular, 7.5, cardW - 14), {
        x: x + 8,
        y: cardY + 28,
        size: 7.5,
        font: fontRegular,
        color: muted,
      });
      page.drawText(fitCell(item.value, fontBold, 11.5, cardW - 14), {
        x: x + 8,
        y: cardY + 10,
        size: 11.5,
        font: fontBold,
        color: navy,
      });
    });

    cursorY = cardY - 16;
  }

  cursorY = drawTableHeader(page, cursorY);

  if (report.rows.length === 0) {
    const emptyY = cursorY - 32;
    page.drawRectangle({
      x: MARGIN_X,
      y: emptyY,
      width: CONTENT_W,
      height: 32,
      color: white,
      borderColor,
      borderWidth: 0.6,
    });
    page.drawText("Tidak ada data pada periode yang dipilih.", {
      x: MARGIN_X + 10,
      y: emptyY + 12,
      size: 8.5,
      font: fontRegular,
      color: muted,
    });
  } else {
    report.rows.forEach((row, rIdx) => {
      if (cursorY - rowH < footerReservedY) {
        page = doc.addPage([PAGE_W, PAGE_H]);
        pages.push(page);
        cursorY = drawHeaderBand(page, false);
        cursorY = drawTableHeader(page, cursorY);
      }

      const y = cursorY - rowH;
      page.drawRectangle({
        x: MARGIN_X,
        y,
        width: CONTENT_W,
        height: rowH,
        color: rIdx % 2 === 0 ? zebraBg : white,
        borderColor,
        borderWidth: 0.4,
      });

      row.forEach((cell, cIdx) => {
        page.drawText(fitCell(cell, fontRegular, 8, colW - 12), {
          x: MARGIN_X + cIdx * colW + 6,
          y: y + 7.5,
          size: 8,
          font: fontRegular,
          color: ink,
        });
      });

      cursorY = y;
    });
  }

  // Page numbers on every page
  const totalPages = pages.length;
  pages.forEach((p, idx) => {
    const label = `Halaman ${idx + 1} dari ${totalPages}`;
    const w = fontRegular.widthOfTextAtSize(label, 8);
    p.drawText("Course Center Management System - Laporan Resmi Pimpinan", {
      x: MARGIN_X,
      y: 24,
      size: 7.5,
      font: fontRegular,
      color: muted,
    });
    p.drawText(label, {
      x: PAGE_W - MARGIN_X - w,
      y: 24,
      size: 8,
      font: fontRegular,
      color: muted,
    });
  });

  return doc.save();
}
