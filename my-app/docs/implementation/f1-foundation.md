# F1 — Fondasi: Catatan Implementasi

Tanggal: 2026-11-22 (diperbarui 2026-12-11 — verifikasi visual & koreksi desain shell/dashboard)
Status: **Implemented, diuji end-to-end terhadap PostgreSQL lokal, dan diverifikasi visual terhadap Figma (before/after).**

## Ruang Lingkup

F1 mencakup fondasi teknis yang dibutuhkan sebelum modul bisnis:

1. Skema database Prisma untuk 11 entitas ERD.
2. Koneksi database terpusat dan seed akun uji.
3. Autentikasi (login, logout, registrasi peserta) dengan iron-session + bcrypt.
4. Otorisasi berbasis `peran` di server.
5. Ganti kata sandi.
6. Layout dashboard seragam sesuai Figma (sidebar navy 240px, header 92px, latar `#f3f9fb`, konten maks. 1200px) dan halaman awal per peran dengan query data nyata (`0`/empty state jujur).
7. Komponen UI dasar (`input`, `textarea`, `label`, `button`, `card`, `stat-card`, `status-badge`, `data-table`, `alert`, `field-error`) dan validasi form dengan Zod.

F1 **tidak** mengimplementasikan modul bisnis CRUD/transaksi (F2–F9). Menu modul yang belum aktif tetap ditandai `"Segera"` dan tidak dapat diklik.

## Berkas Utama

| Area | Berkas |
|---|---|
| Skema | `prisma/schema.prisma` |
| Seed | `prisma/seed.mjs` |
| DB client | `lib/db.ts` |
| Query dashboard | `lib/dashboard.ts` |
| Sesi | `lib/session.ts`, `lib/constants.ts` |
| Auth | `lib/auth.ts` |
| Permission & navigasi | `lib/permissions.ts` |
| Validasi | `lib/validation/auth.ts` |
| Login/registrasi | `app/(auth)/**`, `components/auth/**`, `public/images/login-bg.png` |
| Dashboard shell & halaman | `app/(dashboard)/**`, `components/layout/**`, `public/icons/*.svg` |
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
- D-12 Cache Components dinonaktifkan.
- D-17 State error/empty/loading & drawer responsif mobile (`< 1024px`) dicatat sebagai **`project-defined`**, bukan klaim frame Figma.
- D-20 Koreksi desain F1: sidebar 240px navy `#023859` (brand `"Kursus"`, tanpa blok user di footer, tanpa `Profil Saya` di sidebar), header 92px putih (ikon chat + bell dari Figma, dropdown profil nama saja), latar `#f3f9fb`, font Inter, konten maks. 1200px, label Peserta `"Nilai & Kelulusan"`, dan `"Materi Kelas"` diakses melalui detail kelas (dihapus dari sidebar).

## Koreksi Desain F1 (2026-12-11)

Perbaikan berikut dilakukan berdasarkan inspeksi langsung frame Figma (`2:3090`, `AD0 2:855`, `IN0 2:1773`, `PM0 2:2216`, `A1 2:4`, `AD9 6:149`) via Figma MCP dan arahan pemilik proyek (D-20):

| Area | Sebelum (Before) | Sesudah (After) | Acuan |
|---|---|---|---|
| Sidebar | Putih, blok user di footer, `Profil Saya` & `Materi Kelas` di sidebar, brand `"Sistem Kursus"` | 240px navy `#023859`, teks putih, active pill `#f3f9fb` teks `#010e21`, brand `"Kursus"`, tanpa blok user di footer, `Profil Saya` hanya di dropdown header, label `"Nilai & Kelulusan"`, tanpa `"Materi Kelas"` di sidebar | Figma `AD0`/`IN0`/`PM0`/`2:3090` + D-20 |
| Header | Tinggi 72px, tanpa ikon chat/bell, dropdown menampilkan email + peran | Tinggi 92px, ikon chat + bell dari aset Figma (`public/icons/`), pemisah vertikal, dropdown profil menampilkan **nama saja** + menu `Profil Saya` & `Keluar` | Figma `AD0` + `2:3090` + D-20 |
| Dashboard 4 peran | Hero gradient buatan + kartu generik "Modul tersedia / Modul berikutnya" | Dihapus; diganti struktur tiap peran sesuai frame Figma (`Halo, {nama}`, kartu statistik 0 dari DB nyata, `Langkah Berikutnya` Peserta, tabel empty state jujur, dan 2 panel grafik empty state Pimpinan) | Figma `2:3090`, `AD0`, `IN0`, `PM0` + D-17/D-20 |
| Profil Saya | Judul `"Data akun"`, tombol tidak full-width | Diselaraskan dengan `AD9` (`Data akun Anda`, kartu `Data {Peran}`, `Ganti Kata Sandi` tombol full-width `Simpan Kata Sandi`, border input `#7fa0b1`) | Figma `AD9 6:149` |
| Login & Registrasi | Latar gradient tanpa foto; input `Nomor HP` setengah lebar | Latar gradient + foto ruang kelas `A1` (`public/images/login-bg.png`), kartu 420px sesuai `A1`, bug lebar `Nomor HP` pada registrasi diperbaiki penuh | Figma `A1 2:4` + perbaikan bug layout |
| Responsif mobile | Sidebar hilang pada `< lg` tanpa tombol buka menu | Drawer sidebar slide-over 240px dari tombol hamburger di header (`< lg`) | `project-defined` (D-17) |

## Perilaku Keamanan

- Kata sandi di-hash bcrypt (cost 12); hash tidak pernah dikirim ke client.
- Login memakai perbandingan hash dummy saat email tidak ditemukan untuk mengurangi perbedaan waktu respons.
- Sesi disimpan pada cookie `httpOnly`, `sameSite=lax`, `secure` di produksi, maksimal 8 jam, dienkripsi iron-session.
- `proxy.ts` melakukan redirect awal untuk rute dashboard tanpa cookie sesi.
- Pemeriksaan sesi dan peran tetap dilakukan di server (`requireSession`, `requireRole`) — proxy bukan satu-satunya kontrol.
- Query dashboard di `lib/dashboard.ts` memfilter data berdasarkan `session.akunId` untuk Peserta dan Instruktur.
- Validasi input memakai Zod di server; pesan error tidak membocorkan detail internal.
- Seed hanya berisi akun fiktif; bukan data nyata.

## Verifikasi yang Sudah Dijalankan

### Statis, build, dan database (2026-12-11)

| Pemeriksaan | Hasil |
|---|---|
| `npm run typecheck` | Lulus (`tsc --noEmit`, 0 error) |
| `npm run lint` | Lulus (`eslint`, 0 error, 0 warning) |
| `npm run db:test` | Lulus — `course_center` / `course_center_app` / PostgreSQL 17.6 |
| `npm run build` | Lulus — Next.js 16.4.6 (Turbopack), semua rute dinamis |

### End-to-end (HTTP & browser terhadap dev server lokal)

| Test | Skenario | Hasil |
|---|---|---|
| TC-AUTH-01 | Login admin dengan kredensial benar | 303 → `/admin`, sesi dibuat |
| TC-AUTH-02 | Login dengan kata sandi salah | Ditolak, pesan "Email atau kata sandi salah." |
| TC-AUTH-03 | Akses `/admin` tanpa sesi | Dialihkan ke `/login` |
| TC-AUTH-04 | Logout (via dropdown header) | 303 → `/login`, cookie sesi dihapus |
| TC-AUTH-05 | Ganti kata sandi (sandi lama salah) | Ditolak, pesan "Kata sandi lama tidak cocok." |
| TC-AUTH-06 | Ganti kata sandi (benar) lalu login ulang | Berhasil; sandi lama tidak berlaku lagi |
| TC-REG-01 | Registrasi peserta baru | 303 → `/peserta`; `Akun` + `Peserta` dibuat; sandi bcrypt |
| TC-REG-02 | Akses dashboard peserta | Halaman peserta tampil dengan nama pengguna |
| TC-ROLE-01 | Peserta membuka `/admin` | Dialihkan ke `/peserta` |
| TC-ROLE-02 | Admin membuka `/peserta` | Dialihkan ke `/admin` |

### Verifikasi visual Figma & interaksi browser (2026-12-11)

Dijalankan pada viewport desktop **1440×900** dan mobile **390×844** terhadap `http://localhost:3000` dengan perbandingan screenshot *before* vs *after* terhadap render Figma MCP:

| Layar | Referensi | Status Verifikasi | Catatan |
|---|---|---|---|
| `/login` | Figma `A1 2:4` | Terverifikasi | Foto latar, kartu 420px, warna `#26658c`, border `#7fa0b1` selaras |
| `/registrasi` | Figma `A1`/`A2` | Terverifikasi | Semua 6 input sejajar penuh 346px (bug `Nomor HP` terselesaikan) |
| `/peserta` | Figma `2:3090` + D-20 | Terverifikasi | Sidebar 240px navy, header 92px, 3 stat = `0`, `Langkah Berikutnya`, tabel `Pendaftaran Saya` empty state |
| `/admin` | Figma `AD0 2:855` + D-20 | Terverifikasi | 3 stat = `0`, 2 tabel empty state (`Transfer Menunggu Verifikasi`, `Pengajuan Sertifikat Terbaru`) |
| `/instruktur` | Figma `IN0 2:1773` + D-20 | Terverifikasi | `Halo, {nama}`, 3 stat = `0`, tabel `Jadwal Mengajar Terdekat` empty state |
| `/pimpinan` | Figma `PM0 2:2216` + D-20 | Terverifikasi | Grup sidebar `PIMPINAN` + `LAPORAN`, 4 stat (`0`, `0`, `Rp 0`, `0`), 2 panel grafik empty state, tabel pengajuan |
| `/profil` | Figma `AD9 6:149` + D-20 | Terverifikasi | Diakses via dropdown header, 2 kolom (`Data {Peran}` + `Ganti Kata Sandi`), tombol full-width |
| Drawer mobile | `project-defined` (D-17) | Terverifikasi | Viewport 390×844: tombol hamburger membuka drawer 240px navy dengan backdrop tanpa overlap |

## Hal yang Masih Terbuka / Fase Berikutnya

- Reset kata sandi via email oleh Admin + pembaruan `.drawio`/DFD/use case dikerjakan pada **F2b** (D-19, Q-18).
- Test suite otomatis permanen (`tests/`) dan migrasi Prisma formal (`prisma/migrations/`) akan ditambahkan sebelum produksi.
- Label `Segera` di sidebar pada item yang panjang (mis. `Verifikasi Transfer`, `Laporan Nilai & Kelulusan`) terpotong elipsis sementara saat badge `SEGERA` tampil — akan otomatis penuh dan rapi begitu modul F2–F9 diaktifkan dan badge `SEGERA` dilepas.

## Akun Seed (pengembangan)

| Peran | Email | Kata sandi |
|---|---|---|
| Admin | `admin@kursus.test` | `Admin123!` |
| Pimpinan | `pimpinan@kursus.test` | `Pimpinan123!` |
| Instruktur | `instruktur@kursus.test` | `Instruktur123!` |
| Peserta | `peserta@kursus.test` | `Peserta123!` |

Akun ini hanya untuk pengembangan lokal. Jangan dipakai di produksi.
