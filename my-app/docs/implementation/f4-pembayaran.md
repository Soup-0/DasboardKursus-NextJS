# F4 — Pembayaran & Verifikasi (Transfer, Unggah Ulang, dan Tunai)

Tanggal: 2026-12-11
Status: **Implemented, diuji end-to-end (validasi berkas magic-byte, unggah bukti transfer, tolak dengan alasan wajib, unggah ulang record baru D-18, persetujuan transfer, pembayaran tunai, otorisasi peran, anti-IDOR `/api/uploads/...`), dan diverifikasi visual terhadap Figma (`AD6`, `AD7`, serta `/peserta/pembayaran` `project-defined`).**

## Ruang Lingkup

F4 menyelesaikan seluruh modul Pembayaran (`DFD 3.1–3.4`, `ERD Pembayaran`, `UC-11..13`, `UC-25..28`):

1. **Penyimpanan & Akses Berkas Aman (`lib/storage.ts`, `/api/uploads/[...path]`) — D-05**:
   - Berkas bukti transfer disimpan di `uploads/pembayaran/{idPendaftaran}/` **di luar** `public/`.
   - Validasi batas ukuran 5 MB (`experimental.serverActions.bodySizeLimit: "6mb"`) dan validasi **magic bytes** pada server (hanya PDF, JPG, atau PNG valid).
   - Route `/api/uploads/[...path]` memeriksa sesi dan kepemilikan di database: `ADMIN`/`PIMPINAN` dapat melihat bukti pembayaran, `PESERTA` hanya dapat mengakses bukti milik pendaftarannya sendiri (anti-IDOR), dan `INSTRUKTUR` ditolak dengan HTTP `403`.
   - Path disanitasi (`resolveSafeUploadPath`) untuk mencegah path traversal.
2. **UC-11, UC-12, UC-13 · Pembayaran Peserta (`/peserta/pembayaran` — `project-defined` D-17)**:
   - Menampilkan `Tagihan Aktif` untuk pendaftaran yang belum lunas, form `"Kirim Bukti Transfer"` / `"Unggah Ulang Bukti"`, serta tabel `"Riwayat Pembayaran"` lengkap dengan tautan lihat bukti dan keterangan/alasan penolakan.
   - Memblokir unggahan ganda selama ada pembayaran `MENUNGGU` pada pendaftaran yang sama.
   - **D-18**: Unggah ulang pasca penolakan selalu membuat record `Pembayaran` **baru**; riwayat pembayaran lama yang berstatus `DITOLAK` tetap tersimpan utuh beserta alasannya.
3. **UC-25, UC-26, UC-27 · Verifikasi Transfer (`/admin/pembayaran/transfer` — Figma `AD6 2:1485`)**:
   - Tabel antrean transfer `MENUNGGU` + panel kanan `340px` `"Detail Bukti Transfer"` yang menampilkan pratinjau gambar langsung via `/api/uploads/...` (serta tautan buka di tab baru untuk PDF/gambar), informasi peserta, kelas, tanggal bayar, jumlah, dan total tagihan.
   - Tombol `"Terima"` memperbarui `Pembayaran.status_verifikasi = DITERIMA`, `id_akun_verifikator`, `tanggal_verifikasi`, serta secara atomik memperbarui `Pendaftaran.status_pembayaran = LUNAS` dan `status_pendaftaran = AKTIF`.
   - Tombol `"Tolak"` mewajibkan `alasan_penolakan` minimal 5 karakter (UC-27) dan memindahkan entri ke tabel `"Riwayat Verifikasi Transfer"`.
4. **UC-28, UC-26 · Catat Pembayaran Tunai (`/admin/pembayaran/tunai` — Figma `AD7 2:1585`)**:
   - Tabel daftar pembayaran tunai beserta pencatat (`Akun.nama` verifikator) + panel kanan `340px` `"Catat Pembayaran Tunai"`.
   - Mencatat pembayaran tunai secara atomik dengan `metode_pembayaran = "TUNAI"`, `status_verifikasi = DITERIMA`, `Pendaftaran.status_pembayaran = LUNAS`, `status_pendaftaran = AKTIF`, serta menutup entri transfer `MENUNGGU` yang mungkin masih tertunda pada pendaftaran tersebut.
   - Sesuai aturan ERD ketat, kolom `Catatan` pada frame `AD7` sengaja tidak disimpan karena entitas `Pembayaran` pada ERD tidak memiliki kolom `catatan`.

## Berkas Utama

| Area | Berkas |
|---|---|
| Konfigurasi upload | `next.config.ts` (`experimental.serverActions.bodySizeLimit: "6mb"`) |
| Penyimpanan & route aman | `lib/storage.ts`, `app/api/uploads/[...path]/route.ts` |
| Validasi Zod & DAL | `lib/validation/pembayaran.ts`, `lib/payments.ts` |
| Peserta Pembayaran | `app/(dashboard)/peserta/pembayaran/{page.tsx,actions.ts}`, `components/peserta/pembayaran-manager.tsx` |
| Admin Verifikasi Transfer | `app/(dashboard)/admin/pembayaran/transfer/{page.tsx,actions.ts}`, `components/admin/transfer-verification-manager.tsx` |
| Admin Pembayaran Tunai | `app/(dashboard)/admin/pembayaran/tunai/{page.tsx,actions.ts}`, `components/admin/cash-payment-manager.tsx` |
| Navigasi & tautan aktif | `lib/permissions.ts`, `app/(dashboard)/admin/page.tsx`, `app/(dashboard)/peserta/page.tsx`, `app/(dashboard)/peserta/pendaftaran/page.tsx` |

## Keputusan yang Diterapkan

- **D-05**: File bukti disimpan di `uploads/` di luar `public/` dan diakses hanya melalui route terautentikasi.
- **D-17**: Halaman `/peserta/pembayaran`, tabel riwayat tambahan pada `AD6`, serta state empty/error dicatat sebagai **`project-defined`** memakai sistem desain Luna.
- **D-18**: Unggah ulang bukti transfer selalu membuat record `Pembayaran` baru; riwayat penolakan lama tetap tersimpan.

## Verifikasi yang Sudah Dijalankan (2026-12-11)

### Statis & build

- `npm run typecheck` — Lulus (0 error).
- `npm run lint` — Lulus (0 error, 0 warning).
- `npm run build` — Lulus tanpa warning (Next.js 16.4.6 Turbopack; rute `/admin/pembayaran/transfer`, `/admin/pembayaran/tunai`, `/peserta/pembayaran`, dan `/api/uploads/[...path]` aktif dinamis).

### End-to-end, Validasi, Otorisasi & Anti-IDOR (Browser 1440×900 terhadap PostgreSQL lokal)

| Test | Skenario | Hasil |
|---|---|---|
| Otorisasi lintas peran | Admin ke `/peserta/pembayaran` → redirect `/admin`; Peserta ke `/admin/pembayaran/transfer` & `/admin/pembayaran/tunai` → redirect `/peserta` | **Lulus** |
| TC-PAY-01 (negatif + positif) | Unggah `bukan-gambar.txt` ditolak magic-byte; unggah `bukti-uji-1.png` berhasil, status `Menunggu Verifikasi`, tautan `/api/uploads/pembayaran/...` mengembalikan HTTP `200` | **Lulus** |
| TC-PAY-04 & TC-PAY-06 | Panel `"Detail Bukti Transfer"` merender preview `<img>` (`288×176`, HTTP `200`); tolak dengan alasan kosong ditolak validasi; tolak dengan alasan `"Bukti transfer kurang jelas"` berpindah ke riwayat `Ditolak` | **Lulus** |
| TC-PAY-02 & TC-PAY-03 (D-18) | Peserta melihat alasan penolakan & mengunggah ulang `bukti-uji-2.png` → `Riwayat Pembayaran` menyimpan **2 baris** (`Ditolak` lama tetap ada + `Menunggu Verifikasi` baru) | **Lulus** |
| TC-PAY-04, TC-PAY-05, TC-PAY-07 | Admin menyetujui transfer baru + mencatat pembayaran tunai Rp 500.000 (`Dicatat oleh: Administrator`) → kedua pendaftaran di `/admin/pendaftaran` & dashboard Peserta menjadi `Aktif` + `Terverifikasi` (`Kelas Aktif = 2`, `Menunggu Pembayaran = 0`) | **Lulus** |
| Anti-IDOR `/api/uploads/...` | Login sebagai `instruktur@kursus.test` dan meminta URL bukti transfer peserta → ditolak dengan HTTP `403` | **Lulus** |
| Pembersihan uji | Seluruh data sementara `"Uji Program F4"` (3 pembayaran, 2 pendaftaran, 2 kelas, 1 program, 2 berkas upload) dibersihkan tanpa menyentuh akun seed maupun akun pemilik | **Lulus** |

### Verifikasi Visual terhadap Figma

- `/admin/pembayaran/transfer` diverifikasi langsung terhadap `AD6 2:1485`: tabel 5 kolom (`Peserta`, `Kelas`, `Tanggal`, `Jumlah`, `Aksi` tombol `Periksa`), panel kanan `340px` `"Detail Bukti Transfer"` dengan preview bukti, metadata, input `"Alasan penolakan (jika ditolak)"`, dan tombol `"Terima"` / `"Tolak"`.
- `/admin/pembayaran/tunai` diverifikasi langsung terhadap `AD7 2:1585`: tabel 5 kolom (`Tanggal`, `Peserta`, `Kelas`, `Jumlah`, `Dicatat oleh`) dan panel kanan `340px` `"Catat Pembayaran Tunai"`.
- `/peserta/pembayaran` mengikuti pola visual Luna (`project-defined`, D-17) tanpa overlap atau pemotongan pada viewport `1440×900`.
