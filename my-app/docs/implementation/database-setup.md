# Panduan Setup Database PostgreSQL (Pemula)

Status lokal: **sudah dijalankan** (2026-11-23). Database `course_center` dan role
`course_center_app` sudah ada, `DATABASE_URL` sudah terisi, `prisma db push` dan
seed sudah diterapkan. Panduan ini dipertahankan untuk instalasi ulang.

Tujuan: membuat database `course_center` dan user aplikasi khusus, tanpa
menyentuh database lain, lalu menghubungkan Prisma.

## Ringkasan yang Akan Dibuat

| Item | Nilai |
|---|---|
| Database | `course_center` |
| User aplikasi | `course_center_app` |
| Password aplikasi | dibuat acak oleh skrip, hanya ditulis ke `.env` |
| Host/port | `localhost:5432` |
| Koneksi | `DATABASE_URL` di `my-app/.env` |

Skrip **tidak** menghapus database, **tidak** mengubah database lain, dan
**tidak** menjalankan migration/seed.

## Langkah 1 — Jalankan skrip setup

Buka PowerShell di folder `my-app`, lalu jalankan:

```powershell
.\scripts\setup-db.cmd
```

Atau klik dua kali `scripts\setup-db.cmd`.

Skrip akan minta **password superuser `postgres`**. Ini adalah password yang
Anda tentukan saat memasang PostgreSQL 17. Input tidak ditampilkan saat diketik.

Yang dilakukan skrip:

1. Memeriksa layanan PostgreSQL berjalan.
2. Login sebagai `postgres` (hanya untuk membuat role/database baru).
3. Membuat role `course_center_app` dengan password acak 32 byte.
4. Membuat database `course_center` milik role tersebut.
5. Menguji koneksi sebagai `course_center_app`.
6. Menulis `DATABASE_URL` ke `.env` tanpa menampilkan nilainya.
7. Membuat `SESSION_SECRET` bila belum ada.

Jika role atau database sudah ada:

- Role sudah ada → skrip berhenti dan tidak mengubah apa pun.
- Database sudah ada tetapi milik user lain → skrip berhenti.
- Ingin merotasi password aplikasi → jalankan
  `.\scripts\setup-db.ps1 -RotateAppPassword` (hanya mengubah role aplikasi).

## Langkah 2 — Uji koneksi Prisma

Dari folder `my-app`:

```powershell
npm run db:test
```

Perintah ini hanya menjalankan `SELECT 1` dan menampilkan nama database, user,
serta versi PostgreSQL. Tidak ada data yang diubah.

Hasil yang diharapkan:

```text
Koneksi Prisma berhasil.
Database : course_center
User     : course_center_app
Versi    : PostgreSQL 17...
```

## Langkah 3 — Berhenti di sini

**Jangan** menjalankan `npm run db:push`, `npm run db:migrate`, atau
`npm run db:seed` sebelum:

1. `npm run db:test` berhasil, dan
2. pemilik proyek menyetujui penerapan skema.

## Jika Password Superuser Tidak Diketahui

Jangan mengubah `pg_hba.conf` atau melakukan reset password tanpa pendampingan.
Prosedur yang dipakai proyek ini memakai tiga skrip dan **selalu** mengembalikan
autentikasi semula:

1. `scripts/pg-reset-prepare.ps1`
   - membuat backup `pg_hba.conf.backup-<timestamp>`,
   - menambahkan trust **hanya** untuk user `postgres` dari loopback,
   - reload konfigurasi (UAC),
   - menguji koneksi trust.
2. Reset password secara interaktif:
   ```powershell
   & "C:\Program Files\PostgreSQL\17\bin\psql.exe" -U postgres -h 127.0.0.1 -d postgres
   \password postgres
   \q
   ```
3. `scripts/pg-reset-restore.ps1`
   - mengembalikan `pg_hba.conf` dari backup,
   - reload konfigurasi (UAC),
   - memastikan koneksi tanpa password sudah ditolak.
4. `scripts/pg-reset-verify.ps1`
   - meminta password baru secara tersembunyi,
   - menjalankan `SELECT current_user` untuk memverifikasi login.

Peringatan:

- Selama jeda antara langkah 1 dan 3, proses lokal dapat terhubung sebagai
  `postgres` tanpa password. Jeda harus sesingkat mungkin.
- Jika reload setelah restore gagal, server mungkin masih memakai trust lama.
  Restart service `postgresql-x64-17` sebagai Administrator dan periksa
  `pg_hba.conf`.
- Backup lama boleh dihapus setelah verifikasi berhasil, tetapi jangan dihapus
  sebelum itu.

Jika tetap tidak bisa, minta bantuan admin/pemasang PostgreSQL. Reset password
superuser adalah tindakan tingkat sistem dan memerlukan persetujuan terpisah.

## Keamanan

- Password aplikasi hanya ada di `.env`; `.env` sudah diabaikan Git.
- Jangan menyalin isi `.env` ke chat, screenshot, atau laporan.
- User aplikasi hanya memiliki hak atas database `course_center`.
- Jangan memakai user `postgres` untuk aplikasi.
