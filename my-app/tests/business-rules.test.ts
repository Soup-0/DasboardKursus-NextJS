import { describe, expect, it } from "vitest";
import { formatCardCode, getInitials, isCardEligible } from "@/lib/cards";
import { isEligibleForCertificate } from "@/lib/certificates";
import { isGradeLockedByCertificate } from "@/lib/grades";
import { deriveRegistrationStatus } from "@/lib/registrations";
import {
  isImagePath,
  mimeFromRelativePath,
  resolveSafeUploadPath,
} from "@/lib/storage";
import {
  getMateriBadgeLabel,
  validateSafeHttpUrl,
} from "@/lib/validation/materi";
import {
  formatNilaiAngka,
  hitungStatusKelulusan,
  parseNilaiAkhir,
} from "@/lib/validation/nilai";

describe("Registration Status Derivation (F3–F4)", () => {
  it("derives AKTIF + LUNAS as buka", () => {
    const status = deriveRegistrationStatus({
      statusPendaftaran: "AKTIF",
      statusPembayaran: "LUNAS",
      latestVerifikasi: "DITERIMA",
    });
    expect(status.aksiKind).toBe("buka");
    expect(status.pendaftaranLabel).toBe("Aktif");
    expect(status.pembayaranLabel).toBe("Terverifikasi");
  });

  it("derives rejected transfer as unggah-ulang (D-18)", () => {
    const status = deriveRegistrationStatus({
      statusPendaftaran: "MENUNGGU",
      statusPembayaran: "BELUM_LUNAS",
      latestVerifikasi: "DITOLAK",
    });
    expect(status.aksiKind).toBe("unggah-ulang");
    expect(status.pembayaranTone).toBe("danger");
  });

  it("derives pending transfer as lihat and unpaid as bayar", () => {
    expect(
      deriveRegistrationStatus({
        statusPendaftaran: "MENUNGGU",
        statusPembayaran: "BELUM_LUNAS",
        latestVerifikasi: "MENUNGGU",
      }).aksiKind,
    ).toBe("lihat");

    expect(
      deriveRegistrationStatus({
        statusPendaftaran: "MENUNGGU",
        statusPembayaran: "BELUM_LUNAS",
        latestVerifikasi: null,
      }).aksiKind,
    ).toBe("bayar");
  });
});

describe("Participant Card Eligibility & Formatting (F5 · D-14, D-22)", () => {
  it("allows card printing ONLY when AKTIF and LUNAS (DFD 4.1 / UC-15)", () => {
    expect(isCardEligible("AKTIF", "LUNAS")).toBe(true);
    expect(isCardEligible("MENUNGGU", "BELUM_LUNAS")).toBe(false);
    expect(isCardEligible("AKTIF", "BELUM_LUNAS")).toBe(false);
    expect(isCardEligible("MENUNGGU", "LUNAS")).toBe(false);
  });

  it("formats card code and participant initials deterministically", () => {
    expect(formatCardCode("cmxj86ifr0006wt7ce92uv22v")).toBe("KP-E92UV22V");
    expect(getInitials("Peserta Contoh")).toBe("PC");
    expect(getInitials("Azriel")).toBe("AZ");
    expect(getInitials("Siti Nur Haliza")).toBe("SH");
  });
});

describe("Grades, Pass/Fail & Certificate Lock (F6 & F8 · D-08)", () => {
  it("parses valid scores 0..100 with up to 2 decimals and rejects invalid values", () => {
    expect(parseNilaiAkhir("")).toEqual({ ok: true, value: null });
    expect(parseNilaiAkhir("85")).toEqual({ ok: true, value: 85 });
    expect(parseNilaiAkhir("87,55")).toEqual({ ok: true, value: 87.55 });
    expect(parseNilaiAkhir("0")).toEqual({ ok: true, value: 0 });
    expect(parseNilaiAkhir("100")).toEqual({ ok: true, value: 100 });

    expect(parseNilaiAkhir("-5").ok).toBe(false);
    expect(parseNilaiAkhir("100.01").ok).toBe(false);
    expect(parseNilaiAkhir("120").ok).toBe(false);
    expect(parseNilaiAkhir("abc").ok).toBe(false);
    expect(parseNilaiAkhir("88.123").ok).toBe(false);
  });

  it("computes LULUS when nilaiAkhir >= nilaiMinimal (D-08)", () => {
    expect(hitungStatusKelulusan(75, 75)).toBe("LULUS");
    expect(hitungStatusKelulusan(88.5, 75)).toBe("LULUS");
    expect(hitungStatusKelulusan(74.99, 75)).toBe("TIDAK_LULUS");
    expect(formatNilaiAngka(85)).toBe("85");
    expect(formatNilaiAngka(85.5)).toBe("85.5");
    expect(formatNilaiAngka(null)).toBe("—");
  });

  it("locks grades when certificate is DIAJUKAN or DISETUJUI, unlocks when DITOLAK or null", () => {
    expect(isGradeLockedByCertificate("DIAJUKAN")).toBe(true);
    expect(isGradeLockedByCertificate("DISETUJUI")).toBe(true);
    expect(isGradeLockedByCertificate("DITOLAK")).toBe(false);
    expect(isGradeLockedByCertificate(null)).toBe(false);
  });

  it("enforces certificate eligibility: AKTIF + LUNAS + LULUS", () => {
    expect(
      isEligibleForCertificate({
        statusPendaftaran: "AKTIF",
        statusPembayaran: "LUNAS",
        statusKelulusan: "LULUS",
      }),
    ).toBe(true);
    expect(
      isEligibleForCertificate({
        statusPendaftaran: "AKTIF",
        statusPembayaran: "LUNAS",
        statusKelulusan: "TIDAK_LULUS",
      }),
    ).toBe(false);
    expect(
      isEligibleForCertificate({
        statusPendaftaran: "MENUNGGU",
        statusPembayaran: "BELUM_LUNAS",
        statusKelulusan: "LULUS",
      }),
    ).toBe(false);
  });
});

describe("Materials URL Anti-XSS & Upload Storage Path Safety (F4 & F7 · D-05)", () => {
  it("allows only http/https material URLs and blocks javascript/data schemes", () => {
    expect(validateSafeHttpUrl("https://example.com/materi").ok).toBe(true);
    expect(validateSafeHttpUrl("http://localhost:3000/doc").ok).toBe(true);
    expect(validateSafeHttpUrl("javascript:alert(1)").ok).toBe(false);
    expect(validateSafeHttpUrl("data:text/html,<script>alert(1)</script>").ok).toBe(
      false,
    );
    expect(validateSafeHttpUrl("file:///etc/passwd").ok).toBe(false);
    expect(validateSafeHttpUrl("").ok).toBe(false);
  });

  it("maps material badges and MIME types cleanly", () => {
    expect(getMateriBadgeLabel("TAUTAN", "https://example.com")).toBe("Tautan");
    expect(getMateriBadgeLabel("FILE", "materi/p1/file.pdf")).toBe("PDF");
    expect(getMateriBadgeLabel("FILE", "materi/p1/slide.pptx")).toBe("PPT");
    expect(getMateriBadgeLabel("FILE", "materi/p1/doc.docx")).toBe("DOC");
    expect(getMateriBadgeLabel("FILE", "materi/p1/pic.png")).toBe("Gambar");
    expect(mimeFromRelativePath("materi/p1/slide.pptx")).toContain("presentationml");
    expect(isImagePath("pembayaran/p1/bukti.png")).toBe(true);
    expect(isImagePath("pembayaran/p1/bukti.pdf")).toBe(false);
  });

  it("blocks path traversal and malformed upload paths", () => {
    expect(resolveSafeUploadPath("pembayaran/reg1/bukti.png")).not.toBeNull();
    expect(resolveSafeUploadPath("../.env")).toBeNull();
    expect(resolveSafeUploadPath("pembayaran/../.env")).toBeNull();
    expect(resolveSafeUploadPath("pembayaran/reg1/file\0.png")).toBeNull();
    expect(resolveSafeUploadPath("onlytwo/segments")).toBeNull();
  });
});
