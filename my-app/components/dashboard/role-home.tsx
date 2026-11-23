import Link from "next/link";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import {
  NAV_ITEMS,
  ROLE_LABEL,
  type Peran,
} from "@/lib/permissions";

const ROLE_DESCRIPTION: Record<Peran, string> = {
  ADMIN:
    "Kelola data master, pendaftaran, pembayaran, dan pengajuan sertifikat.",
  PESERTA:
    "Daftar kelas, pantau pembayaran, lihat nilai, dan akses materi.",
  INSTRUKTUR:
    "Kelola kelas yang diajar, nilai peserta, pertemuan, dan materi.",
  PIMPINAN:
    "Setujui sertifikat serta akses laporan dan ringkasan dashboard.",
};

export function RoleHome({ peran, nama }: { peran: Peran; nama: string }) {
  const items = NAV_ITEMS[peran];
  const ready = items.filter((item) => item.ready);
  const upcoming = items.filter((item) => !item.ready);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-[linear-gradient(120deg,#023859_0%,#26658c_55%,#54acbf_100%)] p-6 text-white shadow-sm lg:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#a7ebf2]">
          Dashboard {ROLE_LABEL[peran]}
        </p>
        <h2 className="mt-2 text-2xl font-semibold">Selamat datang, {nama}</h2>
        <p className="mt-2 max-w-2xl text-sm text-white/80">
          {ROLE_DESCRIPTION[peran]}
        </p>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardTitle>Modul tersedia</CardTitle>
          <CardDescription>
            Fondasi akun, sesi, dan navigasi sudah aktif.
          </CardDescription>
          <ul className="mt-4 space-y-2">
            {ready.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="flex items-center justify-between rounded-lg border border-[#d3e3ea] px-3 py-2 text-sm text-[#023859] hover:bg-[#f3f9fb]"
                >
                  <span>{item.label}</span>
                  <span aria-hidden>→</span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <CardTitle>Modul berikutnya</CardTitle>
          <CardDescription>
            Akan diimplementasikan bertahap sesuai urutan fase.
          </CardDescription>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {upcoming.map((item) => (
              <li
                key={item.href}
                className="flex items-center justify-between gap-2 rounded-lg bg-[#f3f9fb] px-3 py-2 text-sm text-[#6b8798]"
              >
                <span>{item.label}</span>
                <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide">
                  Segera
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className="border-[#c9e3ef] bg-[#f3f9fb]">
        <CardTitle>Status implementasi</CardTitle>
        <CardDescription>
          F1 (fondasi) mencakup database, autentikasi, sesi, layout, dan profil.
          Modul bisnis belum diimplementasikan dan tidak ditampilkan sebagai
          fitur yang sudah berfungsi.
        </CardDescription>
      </Card>
    </div>
  );
}
