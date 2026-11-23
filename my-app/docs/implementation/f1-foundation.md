# F1 — Fondasi: Catatan Implementasi

Tanggal: 2026-11-22 (diperbarui 2026-11-23)
Status: **Implemented dan diuji end-to-end terhadap PostgreSQL lokal. Verifikasi
visual Figma belum dilakukan.**

## Ruang Lingkup

F1 mencakup fondasi teknis yang dibutuhkan sebelum modul bisnis:

1. Skema database Prisma untuk 11 entitas ERD.
2. Koneksi database terpusat dan seed akun uji.
3. Autentikasi (login, logout, registrasi peserta) dengan iron-session + bcrypt.
4. Otorisasi berbasis `peran` di server.
5. Ganti kata sandi.
6. Layout dashboard, sidebar, header, dan halaman awal per peran.
7. Komponen UI dasar dan validasi form dengan Zod.

F1 **tidak** mengimplementasikan modul bisnis (program, kelas, pendaftaran,
pembayaran, kartu, nilai, sertifikat, materi, laporan).

## Berkas Utama

| Area | Berkas |
|---|---|
| Skema | `prisma/schema.prisma` |
| Seed | `prisma/seed.mjs` |
| DB client | `lib/db.ts` |
| Sesi | `lib/session.ts`, `lib/constants.ts` |
| Auth | `lib/auth.ts` |
| Permission & navigasi | `lib/permissions.ts` |
| Validasi | `lib/validation/auth.ts` |
| Login/registrasi | `app/(auth)/**`, `components/auth/**` |
| Dashboard | `app/(dashboard)/**`, `components/layout/**`, `components/dashboard/**` |
| Profil | `app/(dashboard)/profil/**`, `components/profile/**` |
| Proteksi rute | `proxy.ts` |
| UI dasar | `components/ui/**` |

## Keputusan yang Diterapkan

- D-03 PostgreSQL + Prisma.
- D-04 iron-session + bcrypt.
- D-06 satu tabel `Akun` + `peran`.
- D-07 nama peserta/instruktur dari `Akun.nama`.
- D-08 enum `status_kelulusan`.
- D-09 jadwal datar pada `Kelas`.
- D-10 `jumlah_pendaftar` disimpan.
- D-11 unik `(id_peserta, id_kelas)`.
- D-12 Cache Components dinonaktifkan (lihat `docs/decisions/open-questions.md`).

## Perilaku Keamanan

- Kata sandi di-hash bcrypt (cost 12); hash tidak pernah dikirim ke client.
- Login memakai perbandingan hash dummy saat email tidak ditemukan untuk mengurangi
  perbedaan waktu respons.
- Sesi disimpan pada cookie `httpOnly`, `sameSite=lax`, `secure` di produksi,
  maksimal 8 jam, dienkripsi iron-session.
- `proxy.ts` melakukan redirect awal untuk rute dashboard tanpa cookie sesi.
- Pemeriksaan sesi dan peran tetap dilakukan di server (`requireSession`,
  `requireRole`) — proxy bukan satu-satunya kontrol.
- Validasi input memakai Zod di server; pesan error tidak membocorkan detail internal.
- Seed hanya berisi akun fiktif; bukan data nyata.

## Verifikasi yang Sudah Dijalankan

### Statis dan build

| Pemeriksaan | Hasil |
|---|---|
| `prisma format` | Lulus |
| `prisma validate` | Lulus |
| `prisma generate` | Lulus (Prisma Client 6.19.3) |
| `npm run typecheck` | Lulus |
| `npm run lint` | Lulus (0 error, 0 warning) |
| `npm run build` | Lulus (Next.js 16.4.6, semua rute dinamis) |

### Database

| Pemeriksaan | Hasil |
|---|---|
| `npm run db:test` | Lulus — `course_center` / `course_center_app` / PostgreSQL 17.6 |
| `prisma db push` | Lulus — 11 tabel dibuat |
| `prisma db seed` | Lulus — 4 akun uji |

Tabel yang terbentuk: `akun`, `peserta`, `instruktur`, `program_kursus`, `kelas`,
`pendaftaran`, `pembayaran`, `nilai`, `sertifikat`, `pertemuan`, `materi`.

### End-to-end (HTTP terhadap dev server)

| Test | Skenario | Hasil |
|---|---|---|
| TC-AUTH-01 | Login admin dengan kredensial benar | 303 → `/admin`, sesi dibuat |
| TC-AUTH-02 | Login dengan kata sandi salah | Ditolak, pesan "Email atau kata sandi salah." |
| TC-AUTH-03 | Akses `/admin` tanpa sesi | Dialihkan ke `/login` |
| TC-AUTH-04 | Logout | 303 → `/login`, cookie sesi dihapus |
| TC-AUTH-05 | Ganti kata sandi (sandi lama salah) | Ditolak, pesan "Kata sandi lama tidak cocok." |
| TC-AUTH-06 | Ganti kata sandi (benar) lalu login ulang | Berhasil; sandi lama tidak berlaku lagi |
| TC-REG-01 | Registrasi peserta baru | 303 → `/peserta`; `Akun` + `Peserta` dibuat; sandi bcrypt |
| TC-REG-02 | Akses dashboard peserta | Halaman peserta tampil dengan nama pengguna |
| TC-ROLE-01 | Peserta membuka `/admin` | Dialihkan ke `/peserta` |
| TC-ROLE-02 | Admin membuka `/peserta` | Dialihkan ke `/admin` |

Catatan: redirect otorisasi pada permintaan dokumen mengembalikan HTTP 200 dengan
instruksi redirect RSC (response sudah mulai streaming), bukan 3xx. Perilaku ini
sesuai App Router dan sudah diverifikasi dari isi respons.

## Belum Diverifikasi

- Perbandingan visual terhadap frame Figma (layout, spacing, warna, tipografi).
  Jendela browser otomasi tidak dapat merender frame saat pengujian terakhir.
- Perilaku interaktif di browser nyata (menu, dropdown, state fokus/hover).
- Uji responsif pada ukuran viewport lain.
- Reset kata sandi oleh admin (Q-18 masih terbuka).

## Akun Seed (pengembangan)

| Peran | Email | Kata sandi |
|---|---|---|
| Admin | `admin@kursus.test` | `Admin123!` |
| Pimpinan | `pimpinan@kursus.test` | `Pimpinan123!` |
| Instruktur | `instruktur@kursus.test` | `Instruktur123!` |
| Peserta | `peserta@kursus.test` | `Peserta123!` |

Akun ini hanya untuk pengembangan lokal. Jangan dipakai di produksi.

## Langkah Menjalankan Database

Panduan pemula lengkap: `docs/implementation/database-setup.md`.

```powershell
# 1. Buat database + user aplikasi (interaktif, password tidak ditampilkan)
.\scripts\setup-db.cmd

# 2. Uji koneksi Prisma (hanya SELECT 1)
npm run db:test

# 3. Terapkan skema dan seed
npm run db:push
npm run db:seed

# 4. Jalankan aplikasi
npm run dev
```

## Catatan Teknis

- Next.js 16: `middleware` diganti `proxy.ts`; `cookies()` bersifat async;
  `params`/`searchParams` async.
- Cache Components dinonaktifkan (D-12). Alasannya: seluruh halaman bergantung
  pada sesi, sehingga PPR tidak memberi manfaat dan justru menahan pembacaan
  sesi pada boundary Suspense. Build dan runtime lulus tanpa flag tersebut.
- `loading.tsx` disediakan per segmen `(auth)` dan `(dashboard)` sebagai fallback
  navigasi. `loading.tsx` di root dihapus agar tidak menampilkan "Memuat..."
  untuk seluruh aplikasi.
- Halaman dashboard menandai modul yang belum tersedia sebagai "Segera" agar
  tidak terlihat seperti fitur yang sudah berfungsi.

## Langkah Berikutnya

1. Verifikasi visual terhadap Figma untuk halaman login, registrasi, dashboard
   per peran, dan profil.
2. Mulai F2 (data master) setelah Q-08, Q-11–Q-13, Q-15, Q-17, Q-18 yang relevan
   diputuskan.
3. Tambahkan test otomatis (unit/integration) agar hasil uji tidak hanya manual.
