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
};

export const NAV_ITEMS: Record<Peran, NavItem[]> = {
  ADMIN: [
    { label: "Dashboard", href: "/admin", ready: true },
    { label: "Profil Saya", href: "/profil", ready: true },
    { label: "Data Program Kursus", href: "/admin/program", ready: false },
    { label: "Data Instruktur & Akun", href: "/admin/instruktur", ready: false },
    { label: "Data Kelas & Jadwal", href: "/admin/kelas", ready: false },
    { label: "Data Peserta", href: "/admin/peserta", ready: false },
    { label: "Pendaftaran Masuk", href: "/admin/pendaftaran", ready: false },
    { label: "Pembayaran", href: "/admin/pembayaran", ready: false },
    { label: "Pengajuan Sertifikat", href: "/admin/sertifikat", ready: false },
  ],
  PESERTA: [
    { label: "Dashboard", href: "/peserta", ready: true },
    { label: "Profil Saya", href: "/profil", ready: true },
    { label: "Kelas Tersedia", href: "/peserta/kelas", ready: false },
    { label: "Pendaftaran Saya", href: "/peserta/pendaftaran", ready: false },
    { label: "Pembayaran", href: "/peserta/pembayaran", ready: false },
    { label: "Kartu Peserta", href: "/peserta/kartu", ready: false },
    { label: "Hasil Nilai", href: "/peserta/nilai", ready: false },
    { label: "Sertifikat", href: "/peserta/sertifikat", ready: false },
    { label: "Materi Kelas", href: "/peserta/materi", ready: false },
  ],
  INSTRUKTUR: [
    { label: "Dashboard", href: "/instruktur", ready: true },
    { label: "Profil Saya", href: "/profil", ready: true },
    { label: "Kelas & Jadwal Mengajar", href: "/instruktur/kelas", ready: false },
    { label: "Input Nilai", href: "/instruktur/nilai", ready: false },
    { label: "Pertemuan & Materi", href: "/instruktur/materi", ready: false },
  ],
  PIMPINAN: [
    { label: "Dashboard", href: "/pimpinan", ready: true },
    { label: "Profil Saya", href: "/profil", ready: true },
    { label: "Persetujuan Sertifikat", href: "/pimpinan/sertifikat", ready: false },
    { label: "Laporan", href: "/pimpinan/laporan", ready: false },
  ],
};

export function isPeran(value: unknown): value is Peran {
  return (
    typeof value === "string" &&
    (Object.values(PERAN) as string[]).includes(value)
  );
}

export function roleHome(peran: Peran): string {
  return ROLE_HOME[peran];
}
