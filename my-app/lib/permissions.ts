export const PERAN = {
  ADMIN: "ADMIN",
  PESERTA: "PESERTA",
  INSTRUKTUR: "INSTRUKTUR",
  PIMPINAN: "PIMPINAN",
} as const;

export type Peran = (typeof PERAN)[keyof typeof PERAN];

export const ROLE_LABEL: Record<Peran, string> = {
  ADMIN: "Admin",
  PESERTA: "Peserta",
  INSTRUKTUR: "Instruktur",
  PIMPINAN: "Pimpinan",
};

export const ROLE_HOME: Record<Peran, string> = {
  ADMIN: "/admin",
  PESERTA: "/peserta",
  INSTRUKTUR: "/instruktur",
  PIMPINAN: "/pimpinan",
};

export type NavItem = {
  label: string;
  href: string;
  ready: boolean;
  section?: string;
};

export const NAV_ITEMS: Record<Peran, NavItem[]> = {
  ADMIN: [
    { label: "Dashboard", href: "/admin", ready: true, section: "ADMIN" },
    { label: "Program Kursus", href: "/admin/program", ready: true },
    { label: "Instruktur", href: "/admin/instruktur", ready: true },
    { label: "Kelas & Jadwal", href: "/admin/kelas", ready: true },
    { label: "Peserta", href: "/admin/peserta", ready: true },
    { label: "Pendaftaran Masuk", href: "/admin/pendaftaran", ready: true },
    {
      label: "Verifikasi Transfer",
      href: "/admin/pembayaran/transfer",
      ready: true,
    },
    {
      label: "Pembayaran Tunai",
      href: "/admin/pembayaran/tunai",
      ready: true,
    },
    { label: "Sertifikat", href: "/admin/sertifikat", ready: true },
  ],
  PESERTA: [
    { label: "Dashboard", href: "/peserta", ready: true, section: "PESERTA" },
    { label: "Kelas Tersedia", href: "/peserta/kelas", ready: true },
    { label: "Pendaftaran Saya", href: "/peserta/pendaftaran", ready: true },
    { label: "Pembayaran", href: "/peserta/pembayaran", ready: true },
    { label: "Kartu Peserta", href: "/peserta/kartu", ready: true },
    { label: "Nilai & Kelulusan", href: "/peserta/nilai", ready: true },
    { label: "Sertifikat", href: "/peserta/sertifikat", ready: true },
  ],
  INSTRUKTUR: [
    {
      label: "Dashboard",
      href: "/instruktur",
      ready: true,
      section: "INSTRUKTUR",
    },
    { label: "Kelas Saya", href: "/instruktur/kelas", ready: true },
  ],
  PIMPINAN: [
    { label: "Dashboard", href: "/pimpinan", ready: true, section: "PIMPINAN" },
    {
      label: "Persetujuan Sertifikat",
      href: "/pimpinan/sertifikat",
      ready: true,
    },
    {
      label: "Laporan Peserta",
      href: "/pimpinan/laporan/peserta",
      ready: true,
      section: "LAPORAN",
    },
    {
      label: "Laporan Kelas & Jadwal",
      href: "/pimpinan/laporan/kelas",
      ready: true,
    },
    {
      label: "Laporan Pembayaran",
      href: "/pimpinan/laporan/pembayaran",
      ready: true,
    },
    {
      label: "Laporan Nilai & Kelulusan",
      href: "/pimpinan/laporan/nilai",
      ready: true,
    },
    {
      label: "Laporan Sertifikat",
      href: "/pimpinan/laporan/sertifikat",
      ready: true,
    },
  ],
};

const ROUTE_TITLE_OVERRIDES: Record<string, string> = {
  "/profil": "Profil Saya",
  "/admin/program": "Data Program Kursus",
  "/admin/instruktur": "Data Instruktur dan Akun",
  "/admin/kelas": "Data Kelas dan Jadwal",
  "/admin/peserta": "Data Peserta",
  "/admin/pendaftaran": "Pendaftaran Masuk",
  "/admin/pembayaran/transfer": "Verifikasi Transfer",
  "/admin/pembayaran/tunai": "Catat Pembayaran Tunai",
  "/admin/sertifikat": "Pengajuan Sertifikat",
  "/peserta/kelas": "Kelas Tersedia",
  "/peserta/pendaftaran": "Pendaftaran Saya",
  "/peserta/pembayaran": "Pembayaran",
  "/peserta/kartu": "Kartu Peserta",
  "/peserta/nilai": "Nilai & Kelulusan",
  "/peserta/sertifikat": "Sertifikat",
  "/instruktur/kelas": "Kelas Saya",
  "/pimpinan/sertifikat": "Persetujuan Sertifikat",
  "/pimpinan/laporan/peserta": "Laporan Peserta",
  "/pimpinan/laporan/kelas": "Laporan Kelas dan Jadwal",
  "/pimpinan/laporan/pembayaran": "Laporan Pembayaran",
  "/pimpinan/laporan/nilai": "Laporan Nilai dan Kelulusan",
  "/pimpinan/laporan/sertifikat": "Laporan Sertifikat",
};

export function getPageTitle(peran: Peran, pathname: string): string {
  const exactOverride = ROUTE_TITLE_OVERRIDES[pathname];
  if (exactOverride) {
    return exactOverride;
  }

  if (pathname.startsWith("/profil/")) {
    return "Profil Saya";
  }

  const items = NAV_ITEMS[peran];
  const exact = items.find((item) => item.href === pathname);
  if (exact) return exact.label;

  const nested = items.find(
    (item) =>
      item.href !== ROLE_HOME[peran] && pathname.startsWith(`${item.href}/`),
  );
  if (nested) return nested.label;

  return "Dashboard";
}

export function isPeran(value: unknown): value is Peran {
  return (
    typeof value === "string" &&
    (Object.values(PERAN) as string[]).includes(value)
  );
}

export function roleHome(peran: Peran): string {
  return ROLE_HOME[peran];
}
