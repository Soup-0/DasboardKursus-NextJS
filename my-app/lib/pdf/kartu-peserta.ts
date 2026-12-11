import { PDFDocument, StandardFonts, rgb, type PDFFont } from "pdf-lib";
import { getInitials, type ParticipantCardItem } from "@/lib/cards";
import { formatTanggalSingkat } from "@/lib/utils";

// ISO/IEC 7810 ID-1 (CR80) landscape: 85.6 mm x 54.0 mm
const MM_TO_PT = 72 / 25.4;
export const CR80_WIDTH_MM = 85.6;
export const CR80_HEIGHT_MM = 54.0;
export const CR80_WIDTH_PT = Number((CR80_WIDTH_MM * MM_TO_PT).toFixed(2));
export const CR80_HEIGHT_PT = Number((CR80_HEIGHT_MM * MM_TO_PT).toFixed(2));

function hexRgb(hex: string) {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return rgb(r, g, b);
}

/**
 * Standard PDF fonts (Helvetica) use WinAnsi encoding.
 * Replace common typographic Unicode punctuation with ASCII equivalents.
 */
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

function fitText(
  text: string,
  font: PDFFont,
  size: number,
  maxWidth: number,
): string {
  const clean = sanitizePdfText(text);
  if (font.widthOfTextAtSize(clean, size) <= maxWidth) {
    return clean;
  }
  const ellipsis = "...";
  let result = clean;
  while (
    result.length > 1 &&
    font.widthOfTextAtSize(`${result}${ellipsis}`, size) > maxWidth
  ) {
    result = result.slice(0, -1);
  }
  return `${result.trimEnd()}${ellipsis}`;
}

export async function generateKartuPesertaPdf(
  card: ParticipantCardItem,
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle(`Kartu Peserta - ${sanitizePdfText(card.namaPeserta)}`);
  doc.setSubject(`Kartu Peserta Kursus ${sanitizePdfText(card.namaKelas)}`);
  doc.setCreator("Course Center Management System");

  const page = doc.addPage([CR80_WIDTH_PT, CR80_HEIGHT_PT]);
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);

  const navy = hexRgb("#023859");
  const primary = hexRgb("#26658c");
  const teal = hexRgb("#54acbf");
  const cyanTint = hexRgb("#a7ebf2");
  const surface = hexRgb("#f3f9fb");
  const avatarBg = hexRgb("#dceef3");
  const borderSubtle = hexRgb("#d3e3ea");
  const borderStrong = hexRgb("#7fa0b1");
  const ink = hexRgb("#010e21");
  const muted = hexRgb("#4a6478");
  const white = hexRgb("#ffffff");
  const successBg = hexRgb("#dcfce7");
  const successInk = hexRgb("#166534");

  const W = CR80_WIDTH_PT;
  const H = CR80_HEIGHT_PT;

  // Card white background
  page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: white });

  // Footer surface strip
  const footerHeight = 32;
  page.drawRectangle({
    x: 0,
    y: 0,
    width: W,
    height: footerHeight,
    color: surface,
  });
  page.drawLine({
    start: { x: 0, y: footerHeight },
    end: { x: W, y: footerHeight },
    thickness: 0.6,
    color: borderSubtle,
  });

  // Top navy header band + teal accent stripe
  const headerHeight = 30;
  const headerY = H - headerHeight;
  page.drawRectangle({
    x: 0,
    y: headerY,
    width: W,
    height: headerHeight,
    color: navy,
  });
  page.drawRectangle({
    x: 0,
    y: headerY - 2.5,
    width: W,
    height: 2.5,
    color: teal,
  });

  // Brand icon box "K"
  page.drawRectangle({
    x: 12,
    y: headerY + 7,
    width: 16,
    height: 16,
    color: white,
  });
  const kWidth = fontBold.widthOfTextAtSize("K", 10);
  page.drawText("K", {
    x: 12 + (16 - kWidth) / 2,
    y: headerY + 11.5,
    size: 10,
    font: fontBold,
    color: navy,
  });

  // Brand name & subtitle
  page.drawText("Kursus", {
    x: 33,
    y: headerY + 15.5,
    size: 9.5,
    font: fontBold,
    color: white,
  });
  page.drawText("SISTEM INFORMASI KURSUS", {
    x: 33,
    y: headerY + 8,
    size: 4.8,
    font: fontRegular,
    color: cyanTint,
  });

  // Right header: KARTU PESERTA + AKTIF badge
  const cardLabel = "KARTU PESERTA";
  const cardLabelW = fontBold.widthOfTextAtSize(cardLabel, 6.2);
  page.drawText(cardLabel, {
    x: W - 12 - cardLabelW,
    y: headerY + 17.5,
    size: 6.2,
    font: fontBold,
    color: cyanTint,
  });

  const badgeW = 30;
  const badgeH = 10.5;
  const badgeX = W - 12 - badgeW;
  const badgeY = headerY + 4.5;
  page.drawRectangle({
    x: badgeX,
    y: badgeY,
    width: badgeW,
    height: badgeH,
    color: successBg,
  });
  const aktifText = "AKTIF";
  const aktifW = fontBold.widthOfTextAtSize(aktifText, 5.5);
  page.drawText(aktifText, {
    x: badgeX + (badgeW - aktifW) / 2,
    y: badgeY + 3.2,
    size: 5.5,
    font: fontBold,
    color: successInk,
  });

  // Left body: Initials avatar box (D-22: no required photo upload)
  const avatarX = 12;
  const avatarY = 63;
  const avatarW = 44;
  const avatarH = 48;
  page.drawRectangle({
    x: avatarX,
    y: avatarY,
    width: avatarW,
    height: avatarH,
    color: avatarBg,
    borderColor: borderStrong,
    borderWidth: 0.75,
  });

  const initials = sanitizePdfText(getInitials(card.namaPeserta));
  const initialsW = fontBold.widthOfTextAtSize(initials, 16);
  page.drawText(initials, {
    x: avatarX + (avatarW - initialsW) / 2,
    y: avatarY + 18,
    size: 16,
    font: fontBold,
    color: navy,
  });

  // Registration ID underneath avatar
  page.drawText("ID PENDAFTARAN", {
    x: avatarX,
    y: 53.5,
    size: 4.3,
    font: fontRegular,
    color: muted,
  });
  page.drawText(fitText(card.kodeKartu, fontBold, 5.6, 48), {
    x: avatarX,
    y: 45.5,
    size: 5.6,
    font: fontBold,
    color: navy,
  });

  // Right body: Participant details
  const detailX = 65;
  const detailMaxW = W - detailX - 12;

  page.drawText(fitText(card.namaPeserta, fontBold, 9.2, detailMaxW), {
    x: detailX,
    y: 103.5,
    size: 9.2,
    font: fontBold,
    color: ink,
  });
  page.drawText(fitText(card.namaProgram, fontBold, 6.6, detailMaxW), {
    x: detailX,
    y: 93.5,
    size: 6.6,
    font: fontBold,
    color: primary,
  });

  page.drawLine({
    start: { x: detailX, y: 88.5 },
    end: { x: W - 12, y: 88.5 },
    thickness: 0.5,
    color: borderSubtle,
  });

  const rows: Array<[string, string]> = [
    ["Kelas", card.namaKelas],
    ["Jadwal", card.jadwal],
    ["Instruktur", card.namaInstruktur],
    ["Email", card.emailPeserta],
  ];

  const labelW = 36;
  const valX = detailX + labelW;
  const valMaxW = W - valX - 12;

  rows.forEach(([label, value], idx) => {
    const y = 78 - idx * 11.2;
    page.drawText(label, {
      x: detailX,
      y,
      size: 5.8,
      font: fontRegular,
      color: muted,
    });
    page.drawText(":", {
      x: valX - 5,
      y,
      size: 5.8,
      font: fontRegular,
      color: muted,
    });
    page.drawText(fitText(value, fontBold, 5.9, valMaxW), {
      x: valX,
      y,
      size: 5.9,
      font: fontBold,
      color: ink,
    });
  });

  // Footer left: issue date & validity note
  const tanggalTerbitStr = formatTanggalSingkat(card.tanggalTerbit);
  page.drawText("Tanggal Terbit", {
    x: 12,
    y: 21,
    size: 4.8,
    font: fontRegular,
    color: muted,
  });
  page.drawText(sanitizePdfText(tanggalTerbitStr), {
    x: 12,
    y: 13,
    size: 6,
    font: fontBold,
    color: ink,
  });
  page.drawText("Status: Terverifikasi & Aktif", {
    x: 12,
    y: 5,
    size: 4.6,
    font: fontRegular,
    color: muted,
  });

  // Footer right: Signatory block (D-22: Pengelola Kursus)
  const disahkan = "Disahkan oleh,";
  const disahkanW = fontRegular.widthOfTextAtSize(disahkan, 4.8);
  page.drawText(disahkan, {
    x: W - 12 - disahkanW,
    y: 22.5,
    size: 4.8,
    font: fontRegular,
    color: muted,
  });
  page.drawLine({
    start: { x: W - 74, y: 12.5 },
    end: { x: W - 12, y: 12.5 },
    thickness: 0.5,
    color: borderStrong,
  });
  const pengelola = "Pengelola Kursus";
  const pengelolaW = fontBold.widthOfTextAtSize(pengelola, 5.8);
  page.drawText(pengelola, {
    x: W - 12 - pengelolaW,
    y: 5,
    size: 5.8,
    font: fontBold,
    color: navy,
  });

  // Subtle outer card border
  page.drawRectangle({
    x: 0.4,
    y: 0.4,
    width: W - 0.8,
    height: H - 0.8,
    borderColor: borderSubtle,
    borderWidth: 0.8,
  });

  return doc.save();
}
