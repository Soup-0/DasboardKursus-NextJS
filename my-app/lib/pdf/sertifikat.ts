import { PDFDocument, StandardFonts, rgb, type PDFFont } from "pdf-lib";
import type { IssuedCertificatePdfData } from "@/lib/certificates";
import { formatTanggal } from "@/lib/utils";
import { formatNilaiAngka } from "@/lib/validation/nilai";

// A4 Landscape: 297 x 210 mm = 841.89 x 595.28 pt (D-23)
export const A4_LANDSCAPE_WIDTH_PT = 841.89;
export const A4_LANDSCAPE_HEIGHT_PT = 595.28;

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
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2026/g, "...")
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function drawCenteredText(params: {
  page: ReturnType<PDFDocument["addPage"]>;
  text: string;
  y: number;
  size: number;
  font: PDFFont;
  color: ReturnType<typeof rgb>;
  pageWidth: number;
  maxWidth?: number;
}) {
  const { page, y, font, color, pageWidth, maxWidth = pageWidth - 140 } = params;
  let size = params.size;
  const clean = sanitizePdfText(params.text);

  while (size > 8 && font.widthOfTextAtSize(clean, size) > maxWidth) {
    size -= 0.5;
  }

  const width = font.widthOfTextAtSize(clean, size);
  page.drawText(clean, {
    x: (pageWidth - width) / 2,
    y,
    size,
    font,
    color,
  });
}

/**
 * Generator PDF Sertifikat Kelulusan A4 Lanskap (D-15: tanpa QR; D-23: palet Luna,
 * nomor CERT/YYYY/XXXX, penandatangan nama Pimpinan penyetuju).
 */
export async function generateSertifikatPdf(
  data: IssuedCertificatePdfData,
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle(
    `Sertifikat Kelulusan - ${sanitizePdfText(data.namaPeserta)} (${sanitizePdfText(data.nomorSertifikat)})`,
  );
  doc.setSubject(`Sertifikat Program ${sanitizePdfText(data.namaProgram)}`);
  doc.setCreator("Course Center Management System");

  const page = doc.addPage([A4_LANDSCAPE_WIDTH_PT, A4_LANDSCAPE_HEIGHT_PT]);
  const fontSans = await doc.embedFont(StandardFonts.Helvetica);
  const fontSansBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontSerifBold = await doc.embedFont(StandardFonts.TimesRomanBold);

  const W = A4_LANDSCAPE_WIDTH_PT;
  const H = A4_LANDSCAPE_HEIGHT_PT;

  const navy = hexRgb("#023859");
  const primary = hexRgb("#26658c");
  const teal = hexRgb("#54acbf");
  const cyanTint = hexRgb("#a7ebf2");
  const surface = hexRgb("#f3f9fb");
  const subtleBorder = hexRgb("#d3e3ea");
  const ink = hexRgb("#010e21");
  const muted = hexRgb("#4a6478");
  const white = hexRgb("#ffffff");

  // Outer light Luna backdrop + inner pure white sheet
  page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: surface });
  page.drawRectangle({
    x: 24,
    y: 24,
    width: W - 48,
    height: H - 48,
    color: white,
    borderColor: navy,
    borderWidth: 2.5,
  });

  // Inner refined frame border
  page.drawRectangle({
    x: 34,
    y: 34,
    width: W - 68,
    height: H - 68,
    borderColor: teal,
    borderWidth: 1,
  });

  // Top decorative navy ribbon + teal accent bar inside frame
  const ribbonH = 62;
  const ribbonY = H - 34 - ribbonH;
  page.drawRectangle({
    x: 34.5,
    y: ribbonY,
    width: W - 69,
    height: ribbonH,
    color: navy,
  });
  page.drawRectangle({
    x: 34.5,
    y: ribbonY - 4,
    width: W - 69,
    height: 4,
    color: teal,
  });

  // Brand emblem in header
  const emblemX = 64;
  const emblemY = ribbonY + 15;
  page.drawRectangle({
    x: emblemX,
    y: emblemY,
    width: 32,
    height: 32,
    color: white,
  });
  const kW = fontSansBold.widthOfTextAtSize("K", 18);
  page.drawText("K", {
    x: emblemX + (32 - kW) / 2,
    y: emblemY + 9,
    size: 18,
    font: fontSansBold,
    color: navy,
  });

  page.drawText("Kursus", {
    x: emblemX + 44,
    y: ribbonY + 33,
    size: 16,
    font: fontSansBold,
    color: white,
  });
  page.drawText("SISTEM INFORMASI KURSUS", {
    x: emblemX + 44,
    y: ribbonY + 18,
    size: 8.5,
    font: fontSans,
    color: cyanTint,
  });

  // Certificate Number on top-right of ribbon
  const certNoLabel = "NOMOR SERTIFIKAT";
  const certNoLabelW = fontSans.widthOfTextAtSize(certNoLabel, 8);
  page.drawText(certNoLabel, {
    x: W - 64 - certNoLabelW,
    y: ribbonY + 37,
    size: 8,
    font: fontSans,
    color: cyanTint,
  });
  const certNoVal = sanitizePdfText(data.nomorSertifikat);
  const certNoValW = fontSansBold.widthOfTextAtSize(certNoVal, 12);
  page.drawText(certNoVal, {
    x: W - 64 - certNoValW,
    y: ribbonY + 19,
    size: 12,
    font: fontSansBold,
    color: white,
  });

  // Main certificate heading
  drawCenteredText({
    page,
    text: "SERTIFIKAT KELULUSAN",
    y: 440,
    size: 28,
    font: fontSansBold,
    color: navy,
    pageWidth: W,
  });

  // Ornamental divider
  page.drawLine({
    start: { x: W / 2 - 90, y: 426 },
    end: { x: W / 2 + 90, y: 426 },
    thickness: 2,
    color: teal,
  });

  drawCenteredText({
    page,
    text: "Dengan ini menyatakan bahwa",
    y: 396,
    size: 12,
    font: fontSans,
    color: muted,
    pageWidth: W,
  });

  // Recipient name
  drawCenteredText({
    page,
    text: data.namaPeserta,
    y: 344,
    size: 34,
    font: fontSerifBold,
    color: ink,
    pageWidth: W,
  });

  page.drawLine({
    start: { x: W / 2 - 190, y: 332 },
    end: { x: W / 2 + 190, y: 332 },
    thickness: 0.8,
    color: subtleBorder,
  });

  drawCenteredText({
    page,
    text: "Telah menyelesaikan seluruh rangkaian pembelajaran dan dinyatakan LULUS pada program:",
    y: 304,
    size: 11.5,
    font: fontSans,
    color: muted,
    pageWidth: W,
  });

  // Program & Class box
  const boxW = 540;
  const boxH = 82;
  const boxX = (W - boxW) / 2;
  const boxY = 204;
  page.drawRectangle({
    x: boxX,
    y: boxY,
    width: boxW,
    height: boxH,
    color: surface,
    borderColor: subtleBorder,
    borderWidth: 1,
  });

  drawCenteredText({
    page,
    text: data.namaProgram,
    y: boxY + 52,
    size: 18,
    font: fontSansBold,
    color: primary,
    pageWidth: W,
    maxWidth: boxW - 36,
  });

  drawCenteredText({
    page,
    text: `Kelas: ${data.namaKelas}   |   Instruktur: ${data.namaInstruktur}`,
    y: boxY + 31,
    size: 10.5,
    font: fontSans,
    color: ink,
    pageWidth: W,
    maxWidth: boxW - 36,
  });

  drawCenteredText({
    page,
    text: `Nilai Akhir: ${formatNilaiAngka(data.nilaiAkhir)}   -   Predikat: LULUS`,
    y: boxY + 13,
    size: 10,
    font: fontSansBold,
    color: navy,
    pageWidth: W,
    maxWidth: boxW - 36,
  });

  // Footer left: Issue Date & official statement (D-15: no QR)
  const leftX = 76;
  const tanggalStr = sanitizePdfText(formatTanggal(data.tanggalTerbit));
  page.drawText("Diterbitkan pada", {
    x: leftX,
    y: 138,
    size: 9.5,
    font: fontSans,
    color: muted,
  });
  page.drawText(tanggalStr, {
    x: leftX,
    y: 120,
    size: 12,
    font: fontSansBold,
    color: ink,
  });
  page.drawText(`Nomor: ${certNoVal}`, {
    x: leftX,
    y: 96,
    size: 9,
    font: fontSans,
    color: muted,
  });
  page.drawText("Dokumen resmi diterbitkan oleh Sistem Informasi Kursus.", {
    x: leftX,
    y: 78,
    size: 8.5,
    font: fontSans,
    color: muted,
  });

  // Footer right: Approving Pimpinan Signatory Block (D-23)
  const signCenterX = W - 185;
  const drawRightCentered = (
    text: string,
    y: number,
    size: number,
    font: PDFFont,
    color: ReturnType<typeof rgb>,
  ) => {
    const clean = sanitizePdfText(text);
    const w = font.widthOfTextAtSize(clean, size);
    page.drawText(clean, {
      x: signCenterX - w / 2,
      y,
      size,
      font,
      color,
    });
  };

  drawRightCentered("Disetujui dan disahkan oleh,", 146, 9.5, fontSans, muted);

  page.drawLine({
    start: { x: signCenterX - 95, y: 102 },
    end: { x: signCenterX + 95, y: 102 },
    thickness: 0.9,
    color: navy,
  });

  drawRightCentered(data.namaPenyetuju, 86, 12, fontSansBold, ink);
  drawRightCentered("Pimpinan Lembaga Kursus", 70, 9.5, fontSans, primary);

  return doc.save();
}
