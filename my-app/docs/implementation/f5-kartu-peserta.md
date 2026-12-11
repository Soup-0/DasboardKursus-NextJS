# F5 — Kartu Peserta (CR80 · 85,6 × 54 mm)

Tanggal: 2026-12-11
Status: **Implemented, diuji end-to-end (pengecekan status pendaftaran UC-15, pratinjau kartu CR80, unduh/cetak PDF CR80, otorisasi peran, anti-IDOR, dan pengecekan visual `project-defined`).**

## Ruang Lingkup

F5 menyelesaikan modul Pembuatan Kartu Peserta (`DFD 4.1–4.2`, `UC-14`, `UC-15`, keputusan **D-14**, **D-17**, **D-22**):

1. **DFD 4.1 / UC-15 · Periksa Status Pendaftaran (`lib/cards.ts`)**:
   - Hanya pendaftaran dengan `status_pendaftaran = AKTIF` **dan** `status_pembayaran = LUNAS` yang memenuhi syarat cetak kartu peserta.
   - Pemeriksaan dilakukan baik di tampilan UI (`/peserta/kartu`) maupun secara ketat di server pada route PDF (`/api/dokumen/kartu/[id]`) sehingga permintaan langsung ke ID pendaftaran yang belum lunas ditolak dengan HTTP `403`.
   - Pendaftaran yang belum memenuhi syarat tetap ditampilkan di bagian `"Belum Memenuhi Syarat Cetak"` lengkap dengan alasan status pembayaran dan tombol `"Ke Pembayaran"`.
2. **DFD 4.2 / UC-14 · Buat & Cetak Kartu Peserta CR80 (`lib/pdf/kartu-peserta.ts`, `/api/dokumen/kartu/[id]`)**:
   - Menghasilkan PDF vektor siap cetak berukuran standar kartu ID **CR80 lanskap (`85,6 × 54 mm` / `242,65 × 153,07 pt`)** menggunakan `pdf-lib` (dipakai ulang nanti untuk F8 Sertifikat & F9 Laporan).
   - **D-22**: Tanpa upload foto wajib (kotak inisial/avatar berpalet Luna), menampilkan logo & nama `Kursus`, label `KARTU PESERTA`, badge `AKTIF`, nama peserta (`Akun.nama`), ID pendaftaran (`KP-XXXXXXXX`), program & kelas, jadwal (`hari, jam`), instruktur, email, tanggal terbit, serta pengesahan `Pengelola Kursus`.
   - Mendukung mode pratinjau inline (`/api/dokumen/kartu/[id]`) dan unduh langsung (`/api/dokumen/kartu/[id]?download=1`).
   - Proteksi anti-IDOR: Peserta hanya dapat mengunduh kartu miliknya sendiri (`id_akun === session.akunId`); Instruktur ditolak (`403`); permintaan tanpa sesi ditolak (`401`).
3. **Halaman Peserta (`/peserta/kartu` — `project-defined` D-17)**:
   - Menampilkan pratinjau visual kartu ID dengan proporsi CR80 lanskap (`856/540`) yang seragam dengan keluaran PDF, tombol `"Buka / Cetak PDF"` & `"Unduh Kartu (PDF)"`, bagian pendaftaran yang belum memenuhi syarat, serta empty state jujur.
   - Menautkan langsung tombol `"Kartu Peserta"` dari `/peserta/pendaftaran` (untuk pendaftaran aktif) dan panel `"Langkah Berikutnya"` di `/peserta`.

## Berkas Utama

| Area | Berkas |
|---|---|
| DAL & aturan kelayakan (DFD 4.1) | `lib/cards.ts` |
| Generator PDF CR80 (`pdf-lib`) | `lib/pdf/kartu-peserta.ts` |
| Route Handler PDF terautentikasi | `app/api/dokumen/kartu/[id]/route.ts` |
| Halaman & komponen UI Peserta | `app/(dashboard)/peserta/kartu/page.tsx`, `components/peserta/kartu-peserta-view.tsx` |
| Navigasi & tautan aktif | `lib/permissions.ts`, `app/(dashboard)/peserta/page.tsx`, `app/(dashboard)/peserta/pendaftaran/page.tsx` |

## Keputusan yang Diterapkan

- **D-14 & D-22**: Kartu ID CR80 lanskap (`85,6 × 54 mm`), kotak inisial/avatar (tanpa upload foto wajib), pengesahan `Pengelola Kursus`.
- **D-17**: Halaman `/peserta/kartu` dan pratinjau kartu dicatat sebagai **`project-defined`** mengikuti sistem desain Luna karena tidak memiliki frame khusus di Figma.

## Verifikasi yang Sudah Dijalankan (2026-12-11)

### Statis & build

- `npm run typecheck` — Lulus (0 error).
- `npm run lint` — Lulus (0 error, 0 warning).
- `npm run build` — Lulus tanpa warning (Next.js 16.4.6 Turbopack; rute `/peserta/kartu` dan `/api/dokumen/kartu/[id]` aktif dinamis).

### End-to-end, PDF CR80, Otorisasi & Anti-IDOR (Browser 1440×900 terhadap PostgreSQL lokal)

| Test | Skenario | Hasil |
|---|---|---|
| Otorisasi lintas peran | Admin ke `/peserta/kartu` → redirect `/admin`; Instruktur ke `/peserta/kartu` → redirect `/instruktur` | **Lulus** |
| TC-CARD-01 (UC-14) | Pendaftaran aktif `"Uji Kelas Aktif F5"` tampil pada `"Kartu Peserta Aktif (1)"` dengan pratinjau CR80 lengkap; `/api/dokumen/kartu/[id]` mengembalikan PDF valid (`2.371 bytes`, `Content-Type: application/pdf`, `inline` & `?download=1` `attachment`) dan dirender utuh 1 halaman lanskap CR80 dengan seluruh teks lengkap | **Lulus** |
| TC-CARD-02 (UC-15 / DFD 4.1) | Pendaftaran belum lunas `"Uji Kelas Menunggu F5"` masuk ke `"Belum Memenuhi Syarat Cetak (1)"` dengan CTA `"Ke Pembayaran"`; akses langsung `GET /api/dokumen/kartu/{pendingId}` ditolak server dengan HTTP `403` | **Lulus** |
| Anti-IDOR & autentikasi | Instruktur memanggil `/api/dokumen/kartu/{activeId}` → HTTP `403`; tanpa sesi (logged out) → HTTP `401` | **Lulus** |
| Pembersihan uji | Seluruh data sementara `"Uji Program F5"` (1 pembayaran, 2 pendaftaran, 2 kelas, 1 program) dibersihkan tanpa menyentuh data seed maupun akun pemilik | **Lulus** |

### Verifikasi Visual (`project-defined`, D-17)

- Screenshot `/peserta/kartu` pada `1440×900` diperiksa langsung: shell Luna seragam, pratinjau kartu ID CR80 proporsional tanpa tumpang tindih, warna/tipografi konsisten (`#023859`, `#54acbf`, `#dceef3`, `#f3f9fb`), dan bagian `"Belum Memenuhi Syarat Cetak"` jelas terbaca.
