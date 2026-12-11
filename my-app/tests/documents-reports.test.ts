import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import {
  CR80_HEIGHT_PT,
  CR80_WIDTH_PT,
  generateKartuPesertaPdf,
} from "@/lib/pdf/kartu-peserta";
import { generateReportPdf } from "@/lib/pdf/laporan";
import {
  A4_LANDSCAPE_HEIGHT_PT,
  A4_LANDSCAPE_WIDTH_PT,
  generateSertifikatPdf,
} from "@/lib/pdf/sertifikat";
import { generateReportCsv } from "@/lib/reports/export-csv";
import {
  buildPeriodQueryString,
  resolveReportPeriod,
} from "@/lib/reports/period";
import type { ExportableReportTable } from "@/lib/reports/queries";

describe("Report Period Resolution (F9 · D-24)", () => {
  it("defaults to current calendar month when no params provided", () => {
    const period = resolveReportPeriod({});
    expect(period.mode).toBe("rentang");
    expect(period.dariStr).toMatch(/^\d{4}-\d{2}-01$/);
    expect(period.startDate).not.toBeNull();
    expect(period.endExclusiveDate).not.toBeNull();
  });

  it("supports mode=semua and swaps inverted date ranges safely", () => {
    const all = resolveReportPeriod({ mode: "semua" });
    expect(all.mode).toBe("semua");
    expect(all.label).toBe("Semua Periode");
    expect(buildPeriodQueryString(all)).toBe("mode=semua");

    const swapped = resolveReportPeriod({
      dari: "2026-12-20",
      sampai: "2026-12-05",
    });
    expect(swapped.dariStr).toBe("2026-12-05");
    expect(swapped.sampaiStr).toBe("2026-12-20");
  });
});

describe("CSV Export & Formula Injection Defense (F9 · D-16)", () => {
  it("emits UTF-8 BOM, RFC 4180 escaping, and neutralizes formula prefixes", () => {
    const sample: ExportableReportTable = {
      kind: "peserta",
      title: "Laporan Peserta",
      subtitle: "Uji CSV",
      periodLabel: "Semua Periode",
      periodSlug: "semua-periode",
      summary: [{ label: "Total", value: "2" }],
      headers: ["Nama", "Catatan"],
      rows: [
        ["=CMD|' /C calc'!A0", 'Halo, "Dunia"'],
        ["+SUM(A1:A2)", "@admin"],
      ],
    };

    const csv = generateReportCsv(sample);
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toContain("'=CMD|' /C calc'!A0");
    expect(csv).toContain("'+SUM(A1:A2)");
    expect(csv).toContain("'@admin");
    expect(csv).toContain('"Halo, ""Dunia"""');
  });
});

describe("PDF Generators (CR80 Card, A4 Certificate, Paginated Report)", () => {
  it("generates exact ISO CR80 landscape PDF (85.6 x 54 mm) for Kartu Peserta (D-14)", async () => {
    const bytes = await generateKartuPesertaPdf({
      pendaftaranId: "cmxj86ifr0006wt7ce92uv22v",
      kodeKartu: "KP-E92UV22V",
      namaPeserta: "Peserta Contoh",
      emailPeserta: "peserta@kursus.test",
      noHpPeserta: "081200000001",
      namaProgram: "Web Fullstack",
      namaKelas: "Batch 1",
      namaInstruktur: "Instruktur Contoh",
      jadwal: "Senin, 09:00–11:00",
      tanggalDaftar: new Date("2026-12-01"),
      tanggalTerbit: new Date("2026-12-02"),
      statusPendaftaran: "AKTIF",
      statusPembayaran: "LUNAS",
      eligible: true,
      ineligibleReason: null,
    });

    const loaded = await PDFDocument.load(bytes);
    expect(loaded.getPageCount()).toBe(1);
    const { width, height } = loaded.getPage(0).getSize();
    expect(width).toBeCloseTo(CR80_WIDTH_PT, 1);
    expect(height).toBeCloseTo(CR80_HEIGHT_PT, 1);
  });

  it("generates exact A4 landscape PDF for Sertifikat Kelulusan (D-15, D-23)", async () => {
    const bytes = await generateSertifikatPdf({
      sertifikatId: "cert-1",
      nomorSertifikat: "CERT/2026/0001",
      tanggalTerbit: new Date("2026-12-12"),
      namaPeserta: "Peserta Contoh",
      namaProgram: "Web Fullstack",
      namaKelas: "Batch 1",
      namaInstruktur: "Instruktur Contoh",
      nilaiAkhir: 92,
      namaPenyetuju: "Pimpinan Kursus",
    });

    const loaded = await PDFDocument.load(bytes);
    expect(loaded.getPageCount()).toBe(1);
    const { width, height } = loaded.getPage(0).getSize();
    expect(width).toBeCloseTo(A4_LANDSCAPE_WIDTH_PT, 1);
    expect(height).toBeCloseTo(A4_LANDSCAPE_HEIGHT_PT, 1);
  });

  it("paginates multi-row report PDFs across multiple pages cleanly (D-16)", async () => {
    const manyRows = Array.from({ length: 45 }, (_, idx) => [
      `Peserta ${idx + 1}`,
      "Kelas Uji",
      "12/12/2026",
      "Aktif",
    ]);

    const bytes = await generateReportPdf({
      kind: "peserta",
      title: "Laporan Peserta",
      subtitle: "Uji paginasi",
      periodLabel: "Semua Periode",
      periodSlug: "semua-periode",
      summary: [
        { label: "Total Pendaftar", value: "45" },
        { label: "Peserta Aktif", value: "45" },
      ],
      headers: ["Nama", "Kelas", "Tanggal Daftar", "Status"],
      rows: manyRows,
    });

    const loaded = await PDFDocument.load(bytes);
    expect(loaded.getPageCount()).toBeGreaterThan(1);
  });
});
