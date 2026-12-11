import { describe, expect, it } from "vitest";
import {
  getPageTitle,
  isPeran,
  NAV_ITEMS,
  PERAN,
  roleHome,
} from "@/lib/permissions";
import {
  gantiKataSandiSchema,
  loginSchema,
  passwordSchema,
  registerSchema,
} from "@/lib/validation/auth";

describe("Permissions & Navigation (F1–F9)", () => {
  it("recognizes all 4 approved ERD roles and rejects unknown roles", () => {
    expect(isPeran("ADMIN")).toBe(true);
    expect(isPeran("PESERTA")).toBe(true);
    expect(isPeran("INSTRUKTUR")).toBe(true);
    expect(isPeran("PIMPINAN")).toBe(true);
    expect(isPeran("SUPERADMIN")).toBe(false);
    expect(isPeran(null)).toBe(false);
  });

  it("maps each role to its expected home dashboard path", () => {
    expect(roleHome(PERAN.ADMIN)).toBe("/admin");
    expect(roleHome(PERAN.PESERTA)).toBe("/peserta");
    expect(roleHome(PERAN.INSTRUKTUR)).toBe("/instruktur");
    expect(roleHome(PERAN.PIMPINAN)).toBe("/pimpinan");
  });

  it("has all navigation routes enabled (ready: true) across all 4 roles after F9", () => {
    for (const peran of Object.values(PERAN)) {
      const items = NAV_ITEMS[peran];
      expect(items.length).toBeGreaterThan(0);
      expect(items.every((item) => item.ready === true)).toBe(true);
    }
  });

  it("enforces D-20 sidebar rules (no Profil Saya or Materi Kelas in sidebar)", () => {
    for (const peran of Object.values(PERAN)) {
      const labels = NAV_ITEMS[peran].map((i) => i.label);
      expect(labels).not.toContain("Profil Saya");
      expect(labels).not.toContain("Materi Kelas");
    }
    expect(NAV_ITEMS.PESERTA.map((i) => i.label)).toContain("Nilai & Kelulusan");
  });

  it("resolves exact route title overrides and nested paths", () => {
    expect(getPageTitle("ADMIN", "/admin/pembayaran/transfer")).toBe(
      "Verifikasi Transfer",
    );
    expect(getPageTitle("ADMIN", "/admin/sertifikat")).toBe(
      "Pengajuan Sertifikat",
    );
    expect(getPageTitle("PESERTA", "/peserta/kartu")).toBe("Kartu Peserta");
    expect(getPageTitle("PIMPINAN", "/pimpinan/laporan/pembayaran")).toBe(
      "Laporan Pembayaran",
    );
    expect(getPageTitle("INSTRUKTUR", "/instruktur/kelas/abc123/nilai")).toBe(
      "Kelas Saya",
    );
    expect(getPageTitle("ADMIN", "/profil")).toBe("Profil Saya");
  });
});

describe("Auth & Password Policy Validation (D-21)", () => {
  it("accepts strong password with >= 8 chars, letter, and digit", () => {
    expect(passwordSchema.safeParse("Kursus2026!").success).toBe(true);
    expect(passwordSchema.safeParse("abc12345").success).toBe(true);
  });

  it("rejects short, letters-only, or digits-only passwords", () => {
    expect(passwordSchema.safeParse("Abc123").success).toBe(false);
    expect(passwordSchema.safeParse("abcdefgh").success).toBe(false);
    expect(passwordSchema.safeParse("12345678").success).toBe(false);
  });

  it("validates login and registration schemas", () => {
    expect(
      loginSchema.safeParse({
        email: "admin@kursus.test",
        kataSandi: "Admin123!",
      }).success,
    ).toBe(true);

    expect(
      loginSchema.safeParse({
        email: "bukan-email",
        kataSandi: "",
      }).success,
    ).toBe(false);

    expect(
      registerSchema.safeParse({
        nama: "Budi Santoso",
        email: "budi@kursus.test",
        kataSandi: "Rahasia123",
        konfirmasiKataSandi: "Rahasia123",
        noHp: "081234567890",
        alamat: "Jl. Merdeka 1",
      }).success,
    ).toBe(true);

    expect(
      gantiKataSandiSchema.safeParse({
        kataSandiLama: "Lama1234",
        kataSandiBaru: "Baru1234",
        konfirmasiKataSandi: "Beda1234",
      }).success,
    ).toBe(false);
  });
});
