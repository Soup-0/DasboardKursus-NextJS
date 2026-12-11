# F3 — Data Peserta & Pendaftaran (Mandiri dan Manual)

Tanggal: 2026-12-11
Status: **Implemented, diuji end-to-end (CRUD Peserta, katalog & detail kelas, pendaftaran mandiri & manual transaksional, validasi kuota/duplikasi, otorisasi peran), dan diverifikasi visual terhadap Figma (`AD4`, `AD5`, `Kelas Tersedia`, `Kelas detail`, `Pendaftaran Saya`).**

## Ruang Lingkup

F3 menyelesaikan seluruh modul Data Master (`DFD 1.4`) dan Pendaftaran (`DFD 2.2–2.4`):

1. **UC-23 · Data Peserta (`/admin/peserta` — Figma `AD4 2:1279`)**:
   - Admin dapat mencari peserta berdasarkan nama atau email, mengubah data `Akun` (`nama`, `email` unik) dan `Peserta` (`no_hp`, `alamat`) secara transaksional, serta memicu pengiriman tautan reset kata sandi via email (memakai layanan F2b `sendPasswordResetEmail`).
   - Sesuai catatan `AD4`, data peserta tidak memiliki tombol hapus.
2. **UC-24 · Pendaftaran Masuk & Daftarkan Manual (`/admin/pendaftaran` — Figma `AD5 2:1375`)**:
   - Admin melihat seluruh pendaftaran masuk beserta status pendaftaran dan status pembayaran.
   - Admin dapat mendaftarkan peserta terdaftar ke kelas secara manual; dropdown kelas menampilkan sisa kuota `(sisa X/Y)`.
   - Admin dapat membatalkan pendaftaran yang masih `MENUNGGU` + `BELUM_LUNAS` (tanpa pembayaran/nilai/sertifikat) secara atomik dengan mengembalikan `jumlah_pendaftar`.
3. **UC-09 · Kelas Tersedia (`/peserta/kelas` — Figma `2:3269`)**:
   - Peserta melihat katalog kelas dengan filter pencarian nama/instruktur dan filter program, menampilkan program, instruktur (`Akun.nama`), jadwal, sisa kuota, biaya, serta penanda `Terdaftar` / `Penuh`.
4. **UC-08 · Detail & Daftar Kelas (`/peserta/kelas/[id]` — Figma `2:3444`)**:
   - Peserta melihat detail kelas, deskripsi program, nilai minimal kelulusan, biaya, dan panel `"Konfirmasi Pendaftaran"`.
   - Pendaftaran dijalankan secara atomik dalam `prisma.$transaction`: menolak duplikasi `(idPeserta, idKelas)` (D-11), menolak jika `jumlah_pendaftar >= kuota` dengan pembaruan bersyarat atomik (D-10, D-11), menyalin `program.biaya` ke `total_tagihan`, dan menaikkan `jumlah_pendaftar`.
5. **UC-10 · Pendaftaran Saya (`/peserta/pendaftaran` — Figma `2:3508`)**:
   - Peserta melihat daftar pendaftaran miliknya saja (filter berdasarkan `session.akunId`, anti-IDOR) beserta tanggal daftar, status pendaftaran, status pembayaran, dan aksi (tombol pembayaran/buka kelas tetap dinonaktifkan dengan keterangan jujur hingga F4/F7).

## Berkas Utama

| Area | Berkas |
|---|---|
| Validasi Zod | `lib/validation/peserta.ts`, `lib/validation/pendaftaran.ts` |
| Data Access Layer & Transaksi | `lib/participants.ts`, `lib/registrations.ts` |
| UI bersama | `components/ui/status-badge.tsx` (menambah varian `success`) |
| Admin Peserta & Pendaftaran | `app/(dashboard)/admin/peserta/**`, `components/admin/peserta-manager.tsx`, `app/(dashboard)/admin/pendaftaran/**`, `components/admin/pendaftaran-manager.tsx` |
| Peserta Kelas & Pendaftaran | `app/(dashboard)/peserta/kelas/**`, `components/peserta/available-classes-browser.tsx`, `enroll-class-card.tsx`, `app/(dashboard)/peserta/pendaftaran/page.tsx`, `app/(dashboard)/peserta/page.tsx` |
| Navigasi & judul | `lib/permissions.ts` |

## Keputusan yang Diterapkan

- **D-07**: Nama peserta dan instruktur diambil dari `Akun.nama`.
- **D-10**: `Kelas.jumlah_pendaftar` diperbarui secara transaksional saat mendaftar maupun membatalkan pendaftaran.
- **D-11**: Constraint unik `(id_peserta, id_kelas)` dan penolakan atomik bila kuota kelas penuh.
- **D-17**: Form edit peserta inline, konfirmasi pembatalan inline, dan empty state dicatat sebagai **`project-defined`**.

## Verifikasi yang Sudah Dijalankan (2026-12-11)

### Statis & build

- `npm run typecheck` — Lulus (0 error).
- `npm run lint` — Lulus (0 error, 0 warning).
- `npm run build` — Lulus (Next.js 16.4.6 Turbopack; rute `/admin/peserta`, `/admin/pendaftaran`, `/peserta/kelas`, `/peserta/kelas/[id]`, `/peserta/pendaftaran` seluruhnya dinamis).

### End-to-end & Otorisasi (Browser 1440×900 terhadap PostgreSQL lokal)

| Test | Skenario | Hasil |
|---|---|---|
| Otorisasi lintas peran | Peserta mengakses `/admin/peserta`, `/admin/pendaftaran` → dialihkan ke `/peserta`; Admin mengakses `/peserta/kelas` → dialihkan ke `/admin` | **Lulus** |
| TC-PART-01 | Cari peserta di `/admin/peserta`, ubah alamat `"Peserta Contoh"` → tersimpan & dikembalikan ke semula | **Lulus** |
| TC-CLASS-02 | Katalog `/peserta/kelas` menampilkan kelas tersedia, sisa kuota, biaya, dan filter program | **Lulus** |
| TC-REG-03..05 | Peserta membuka detail kelas → mendaftar → redirect `/peserta/pendaftaran?baru=1`, sisa kuota berkurang (`1 dari 2`), status `"Anda sudah terdaftar di kelas ini."`, dashboard Peserta menampilkan `Menunggu Pembayaran = 1` | **Lulus** |
| TC-REG-06 + D-11 | Admin mencoba mendaftarkan ulang peserta pada kelas sama → ditolak duplikasi; pendaftaran manual ke kelas berkuota 1 berhasil dan sisa kuota menjadi `0/1` | **Lulus** |
| Pembersihan uji | Pembatalan pendaftaran mengembalikan kuota ke penuh; kelas & program uji dihapus lewat UI | **Lulus** |

### Verifikasi Visual terhadap Figma

- `/admin/peserta` selaras dengan `AD4 2:1279` (cari peserta, tabel 5 kolom, aksi `Ubah Data` & `Reset Kata Sandi`, catatan data peserta tidak dapat dihapus).
- `/admin/pendaftaran` selaras dengan `AD5 2:1375` (tabel status pendaftaran/pembayaran + panel kanan `340px` `"Daftarkan Peserta ke Kelas"` dengan sisa kuota).
- `/peserta/kelas`, `/peserta/kelas/[id]`, dan `/peserta/pendaftaran` selaras dengan frame IMK (`2:3269`, `2:3444`, `2:3508`) dalam shell Luna seragam (D-20).
