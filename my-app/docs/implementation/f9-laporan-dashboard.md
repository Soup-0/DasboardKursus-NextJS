# F9 — Laporan Pimpinan (PDF + CSV) & Grafik Dashboard

Tanggal: 2026-12-12
Status: **Implemented, diuji end-to-end (5 laporan Pimpinan `PM2`–`PM6`, grafik live dashboard `PM0`, filter periode default bulan berjalan + `Bulan Lalu` + `Semua Periode`, ekspor PDF & CSV, otorisasi ketat Pimpinan, dan verifikasi visual terhadap Figma `PM0` & `PM2`–`PM6`).**

## Ruang Lingkup

F9 menyelesaikan seluruh modul Laporan & Dashboard (`DFD 7.1–7.6`, `UC-32` s.d. `UC-37`, keputusan **D-16**, **D-24**, **D-25**):

1. **Filter Periode Bersama (`lib/reports/period.ts`, `components/pimpinan/report-toolbar.tsx` — D-24)**:
   - Default periode adalah **Bulan & Tahun berjalan** (`Dari`–`Sampai`), dilengkapi pintasan **`Bulan Ini`**, **`Bulan Lalu`**, **`Semua Periode`** (`?mode=semua`), serta input rentang tanggal bebas (`Tampilkan`).
   - Tombol **`Cetak`** (`window.print()`), **`Unduh CSV`**, dan **`Unduh PDF`** meneruskan periode aktif secara persis ke endpoint ekspor.
2. **Lima Halaman Laporan Pimpinan (`PM2`–`PM6`, `UC-32`–`UC-36`)**:
   - **UC-32 · Laporan Peserta (`/pimpinan/laporan/peserta` — Figma `PM2 2:2426`)**: 3 kartu ringkasan (`Total Pendaftar`, `Peserta Aktif`, `Menunggu Pembayaran`), grafik garis `Pendaftar per minggu`, dan tabel 4 kolom.
   - **UC-33 · Laporan Kelas dan Jadwal (`/pimpinan/laporan/kelas` — Figma `PM3 2:2533`)**: 3 kartu (`Jumlah Kelas`, `Total Pendaftar`, `Rata-rata Keterisian`), grafik stacked bar `Pendaftar dibanding kuota per kelas`, dan tabel 5 kolom.
   - **UC-34 · Laporan Pembayaran (`/pimpinan/laporan/pembayaran` — Figma `PM4 2:2672`)**: 3 kartu (`Total Terverifikasi`, `Via Transfer`, `Via Tunai`), 2 grafik (`Pembayaran per bulan` bar + `Transfer dibanding tunai` donut), dan tabel 5 kolom.
   - **UC-35 · Laporan Nilai dan Kelulusan (`/pimpinan/laporan/nilai` — Figma `PM5 2:2822`)**: 3 kartu (`Peserta Dinilai`, `Lulus`, `Tidak Lulus`), grafik stacked bar `Lulus dan tidak lulus per kelas`, dan tabel 4 kolom.
   - **UC-36 · Laporan Sertifikat (`/pimpinan/laporan/sertifikat` — Figma `PM6 2:2956`)**: 4 kartu (`Diajukan`, `Disetujui`, `Menunggu`, `Ditolak`), grafik donut `Status pengajuan`, dan tabel 5 kolom.
3. **Ekspor PDF & CSV (`UC-37` — `/api/dokumen/laporan/[jenis]`, D-16)**:
   - **PDF (`lib/pdf/laporan.ts` via `pdf-lib`)**: laporan A4 berpalet Luna dengan header resmi, periode aktif, tanggal cetak, kartu ringkasan, tabel terpaginasi otomatis, dan nomor halaman (`Halaman X dari Y`).
   - **CSV (`lib/reports/export-csv.ts`)**: UTF-8 dengan BOM (`\uFEFF`) agar rapi di Excel, escaping RFC 4180, serta proteksi **CSV formula injection**.
   - Otorisasi ketat: hanya peran **`PIMPINAN`** yang diizinkan; peran lain ditolak dengan HTTP `403` dan tanpa sesi ditolak `401`.
4. **Grafik Live Dashboard Pimpinan (`/pimpinan` — Figma `PM0 2:2216`, D-25)**:
   - Mengganti placeholder F1 dengan grafik SVG nyata berbasis database untuk **`Pendaftar per minggu`** dan **`Pembayaran per bulan`**, sambil mempertahankan empty state jujur bila belum ada data.
   - Seluruh 5 menu laporan di sidebar Pimpinan aktif (tidak ada lagi menu `"Segera"` pada seluruh 4 peran).

## Berkas Utama

| Area | Berkas |
|---|---|
| Filter periode & DAL laporan | `lib/reports/period.ts`, `lib/reports/queries.ts` |
| Ekspor CSV & PDF A4 | `lib/reports/export-csv.ts`, `lib/pdf/laporan.ts`, `app/api/dokumen/laporan/[jenis]/route.ts` |
| Grafik SVG Luna & Toolbar | `components/pimpinan/report-charts.tsx`, `components/pimpinan/report-toolbar.tsx` |
| 5 Halaman Laporan Pimpinan | `app/(dashboard)/pimpinan/laporan/{peserta,kelas,pembayaran,nilai,sertifikat}/page.tsx` |
| Dashboard & Navigasi | `app/(dashboard)/pimpinan/page.tsx`, `lib/permissions.ts` |

## Verifikasi yang Sudah Dijalankan (2026-12-12)

### Statis & build

- `npm run typecheck` — Lulus (0 error).
- `npm run lint` — Lulus (0 error, 0 warning).
- `npm run build` — Lulus tanpa warning (Next.js 16.4.6 Turbopack; seluruh 5 rute `/pimpinan/laporan/*` dan `/api/dokumen/laporan/[jenis]` aktif dinamis).

### End-to-end, Ekspor PDF/CSV & Otorisasi (Browser 1440×900 terhadap PostgreSQL lokal)

| Test | Skenario | Hasil |
|---|---|---|
| `PM0` Dashboard Live Charts | Kedua grafik (`Pendaftar per minggu` & `Pembayaran per bulan`) merender SVG data nyata; 5 menu laporan sidebar aktif tanpa badge `SEGERA` | **Lulus** |
| TC-REP-01..05 (`PM2`–`PM6`) | Default filter bulan berjalan (`01/12/2026 – 31/12/2026`), ganti `Bulan Lalu` & `Semua Periode` (`?mode=semua`), kartu statistik, grafik SVG, tabel, serta empty state jujur pada Laporan Sertifikat | **Lulus** |
| TC-REP-06 (`UC-37` PDF & CSV) | Unduh PDF (`laporan-peserta` `2.119 B`, `laporan-pembayaran` `2.169 B`, terinspeksi rapi) & CSV UTF-8 (`peserta`, `kelas`, `nilai`, `Content-Type: text/csv; charset=utf-8`, isi judul/periode/header/baris akurat) | **Lulus** |
| Otorisasi lintas peran | Admin & Peserta mengakses `/pimpinan/laporan/*` dialihkan ke dashboard masing-masing; mengakses `/api/dokumen/laporan/*` ditolak HTTP `403`; tanpa sesi ditolak HTTP `401` | **Lulus** |

### Verifikasi Visual terhadap Figma

- Seluruh 6 screenshot (`PM0`, `PM2`, `PM3`, `PM4`, `PM5`, `PM6`) pada viewport `1440×900` telah diperiksa langsung terhadap frame Figma: toolbar periode + tombol ekspor, kartu ringkasan, grafik SVG palet Luna (`#023859` / `#54acbf`), dan tabel data tampil konsisten tanpa tumpang tindih.
