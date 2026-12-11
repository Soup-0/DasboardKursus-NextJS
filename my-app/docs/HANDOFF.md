# Handoff Proyek — Course Center Management System

Tanggal pembaruan: 2026-12-12
Status: **Selesai seluruh fase implementasi & finalisasi (F1 s.d. F10).**
Traceability: **67/67 `Tested`** (37 Use Case, 9 DFD, 11 entitas ERD, 10 Non-Functional), `0 Analyzed`, `0 Waiting`, `0 Planned`, `0 In Progress`, `0 Approved` (menunggu persetujuan akhir pemilik proyek).

## Ringkasan Fase yang Diselesaikan

| Fase | Ringkasan | Status |
|---|---|---|
| **F1** | Fondasi DB, auth (iron-session + bcrypt), profil, koreksi desain shell Luna & dashboard 4 peran | Selesai & di-commit |
| **F2a** | Program Kursus, Kelas & Jadwal, Jadwal Mengajar Instruktur | Selesai & di-commit |
| **F2b** | Instruktur & Akun, kebijakan sandi (D-21), reset via email + revisi `.drawio`/DFD 8.4 (D-19) | Selesai & di-commit |
| **F3** | Data Peserta, Katalog & Detail Kelas, Pendaftaran mandiri/manual transaksional (D-10, D-11) | Selesai & di-commit |
| **F4** | Pembayaran Transfer, Unggah Ulang record baru (D-18), Verifikasi Transfer, Pembayaran Tunai, storage aman `uploads/` (D-05) | Selesai & di-commit |
| **F5** | Kartu Peserta CR80 lanskap (`85,6 × 54 mm`, D-14, D-22) & syarat status aktif (UC-15) | Selesai & di-commit |
| **F6** | Daftar Peserta Kelas, Input Nilai batch (`0–100`), kalkulasi kelulusan otomatis (D-08), kunci nilai sertifikat | Selesai & di-commit |
| **F7** | Pertemuan & Materi file/tautan (D-13, anti-XSS), kontrol akses materi DFD 9.2 pada detail kelas (D-20) | Selesai & di-commit |
| **F8** | Pengajuan Peserta & manual Admin, Persetujuan/Penolakan Pimpinan, nomor `CERT/YYYY/XXXX`, PDF A4 lanskap tanpa QR (D-15, D-23) | Selesai & di-commit |
| **F9** | 5 Laporan Pimpinan (`PM2`–`PM6`) filter periode + ekspor PDF & CSV (D-16, D-24), grafik live dashboard `PM0` (D-25) | Selesai & di-commit |
| **F10** | Migrasi Prisma formal (`20261212000000_init`), 26 test otomatis Vitest (`npm test`), audit responsif `1280×832` & `390×844` | Selesai |

## Keputusan Terbuka Tersisa

- **Q-20 (Prioritas P2)**: Penentuan target deployment akhir & konfigurasi email produksi (`EMAIL_PROVIDER=resend|smtp` sesuai `.env.example`).
- **Q-21 (Prioritas P2)**: Diskusi ulang kriteria *highlight selected state* untuk tombol aksi inline (tanpa perpindahan halaman, mis. tombol `Ubah` di pengelolaan materi).
- **Q-22 (Prioritas P2)**: Pertimbangan wewenang pembuatan akun Admin & kebutuhan manajemen multi-Admin.

## Perintah Verifikasi Cepat (di `my-app/`)

```powershell
npm test                   # 26 test otomatis Vitest
npm run typecheck          # TypeScript
npm run lint               # ESLint
npm run build              # Build produksi Next.js 16.4.6
npm run db:test            # Cek koneksi PostgreSQL lokal
npx prisma migrate status  # Cek sinkronisasi migrasi Prisma formal
```

Akun starter lokal terdokumentasi di `my-app/README.md` (jangan dipakai di produksi; jangan jalankan ulang `npm run db:seed` atau reset DB tanpa izin pemilik).
