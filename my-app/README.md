# Course Center Management System

Aplikasi web manajemen tempat kursus berbasis Next.js, dibangun dari diagram
sistem (Use Case, DFD, ERD, Class Diagram), desain Figma, dan keputusan pemilik
proyek (`D-01` s.d. `D-25`).

Status saat ini: **F1–F10 selesai — seluruh 67/67 requirement berstatus `Tested`.**
Seluruh 37 Use Case, 9 proses DFD, 11 entitas ERD, migrasi Prisma formal, test
suite otomatis Vitest (`npm test`, 26 test), serta audit desktop/mobile telah
lulus. Menunggu peninjauan akhir pemilik proyek dan penentuan target deployment (`Q-20`).

## Akun Starter / Akun Uji (Lokal)

Akun berikut dibuat otomatis oleh `npm run db:seed` ([prisma/seed.mjs](prisma/seed.mjs))
untuk login dan pengujian lokal di <http://localhost:3000/login>:

| Peran | Nama | Email | Kata Sandi | Rute Awal | Modul Aktif (F1–F9) |
|---|---|---|---|---|---|
| **Admin** | Administrator | `admin@kursus.test` | `Admin123!` | `/admin` | Dashboard, Program Kursus, Instruktur & Reset Email, Kelas & Jadwal, Peserta, Pendaftaran Masuk, Verifikasi Transfer, Pembayaran Tunai, Pengajuan Sertifikat |
| **Peserta** | Peserta Contoh | `peserta@kursus.test` | `Peserta123!` | `/peserta` | Dashboard, Kelas Tersedia, Detail Kelas & Materi, Pendaftaran Saya, Pembayaran (Transfer & Unggah Ulang), Kartu Peserta CR80 (PDF), Nilai & Kelulusan, Sertifikat A4 (PDF) |
| **Instruktur** | Instruktur Contoh | `instruktur@kursus.test` | `Instruktur123!` | `/instruktur` | Dashboard, Kelas Saya (Daftar Peserta, Kelola Pertemuan & Materi, Input Nilai & Kelulusan) |
| **Pimpinan** | Pimpinan Kursus | `pimpinan@kursus.test` | `Pimpinan123!` | `/pimpinan` | Dashboard & Grafik Live, Persetujuan Sertifikat, 5 Laporan (Peserta, Kelas, Pembayaran, Nilai, Sertifikat — PDF & CSV) |

> **Catatan keamanan:** Akun di atas adalah data fiktif khusus pengembangan lokal
> (`D-25`). **Jangan pernah dipakai di produksi**, dan jangan jalankan ulang
> `npm run db:seed` pada database yang sudah memiliki data nyata tanpa izin.
> Peserta baru juga dapat mendaftar mandiri lewat <http://localhost:3000/registrasi>
> (kebijakan sandi: minimal 8 karakter kombinasi huruf dan angka).

## Teknologi

| Lapisan | Teknologi |
|---|---|
| Framework | Next.js 16.4.6 (App Router, Turbopack) |
| Bahasa | TypeScript |
| UI | Tailwind CSS v4 (sistem desain Luna) |
| Database | PostgreSQL 17 |
| ORM | Prisma 6 |
| Sesi | iron-session (cookie terenkripsi) |
| Kata sandi | bcrypt (cost 12) |
| Validasi | Zod |
| Dokumen PDF | pdf-lib (CR80 kartu peserta, siap untuk F8/F9) |

## Prasyarat

- Node.js 20+
- PostgreSQL 17 (lokal)
- Windows PowerShell (skrip setup disediakan untuk Windows)

## Menjalankan Proyek

```powershell
# 1. Masuk ke folder aplikasi & install dependency
Set-Location my-app
npm install

# 2. Siapkan database + user aplikasi (interaktif, lewati jika DB lokal sudah siap)
.\scripts\setup-db.cmd

# 3. Uji koneksi Prisma
npm run db:test

# 4. Terapkan skema dan seed akun starter (hanya untuk setup awal lokal)
npm run db:push
npm run db:seed

# 5. Jalankan development server
npm run dev
```

Buka <http://localhost:3000/login>. Panduan database lengkap:
`docs/implementation/database-setup.md`.

### Variabel Environment

Lihat contoh lengkap pada `my-app/.env.example`, lalu buat `my-app/.env`
(file `.env` diabaikan Git dan jangan pernah di-commit):

```dotenv
DATABASE_URL="postgresql://course_center_app:PASSWORD@localhost:5432/course_center?schema=public"
SESSION_SECRET="minimal-32-karakter-acak"
EMAIL_PROVIDER="dev"
APP_URL="http://localhost:3000"
```

- `scripts/setup-db.cmd` membuat `DATABASE_URL` dan `SESSION_SECRET` secara otomatis.
- Pada mode `EMAIL_PROVIDER="dev"`, tautan reset kata sandi (`/lupa-sandi` atau pemicu dari Admin) dicatat ke konsol terminal dan berkas lokal `my-app/outbox/` (diabaikan Git) tanpa memerlukan kredensial email nyata.
- Jangan pernah menulis isi `.env`, password DB, token, atau `SESSION_SECRET` ke dokumentasi, log, atau chat.

## Perintah

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Development server (`http://localhost:3000`) |
| `npm run build` | Build produksi |
| `npm start` | Jalankan hasil build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript tanpa emit |
| `npm test` | Test suite otomatis Vitest (26 test) |
| `npm run db:test` | Uji koneksi Prisma (`SELECT 1`) |
| `npx prisma migrate status` | Cek sinkronisasi migrasi Prisma formal |
| `npm run db:push` | Terapkan skema Prisma (dev cepat) |
| `npm run db:seed` | Seed 4 akun starter lokal |
| `npm run db:demo` | Tambah data `[Demo]` 3 tahun (bisa `-- --years=1..5`) secara aditif |
| `npm run db:demo:clean` | Hapus khusus data & file `[Demo]` tanpa menyentuh data nyata |

## Struktur Singkat

```text
my-app/
├── app/                  # route App Router: (auth), (dashboard), api/
├── components/           # UI dasar, auth, layout, profil, admin, peserta
├── lib/                  # db, session, auth, permissions, validation, email, storage, pdf
├── prisma/               # schema.prisma, seed.mjs
├── scripts/              # setup DB + utilitas reset password PostgreSQL
├── uploads/              # berkas unggahan lokal di luar public/ (gitignored)
├── outbox/               # pratinjau email reset sandi mode dev (gitignored)
├── docs/                 # analisis, keputusan, traceability, implementasi F1–F5
└── proxy.ts              # proteksi rute awal (pengganti middleware)
```

## Dokumentasi

- `docs/README.md` — indeks dokumentasi & ringkasan progres
- `docs/implementation/f1-foundation.md` — F1 fondasi & koreksi desain visual
- `docs/implementation/f2a-master-program-kelas.md` — F2a Program, Kelas & Jadwal
- `docs/implementation/f2b-instruktur-reset-sandi.md` — F2b Instruktur & Reset Email
- `docs/implementation/f3-peserta-pendaftaran.md` — F3 Peserta & Pendaftaran
- `docs/implementation/f4-pembayaran.md` — F4 Pembayaran Transfer, Verifikasi & Tunai
- `docs/implementation/f5-kartu-peserta.md` — F5 Kartu Peserta CR80 PDF
- `docs/implementation/f6-nilai-kelulusan.md` — F6 Daftar Peserta & Nilai/Kelulusan
- `docs/implementation/f7-pertemuan-materi.md` — F7 Pertemuan, Materi & Kontrol Akses
- `docs/implementation/f8-sertifikat.md` — F8 Pengajuan, Persetujuan & Sertifikat A4 PDF
- `docs/implementation/f9-laporan-dashboard.md` — F9 5 Laporan PDF/CSV & Grafik Dashboard
- `docs/implementation/f10-finalisasi.md` — F10 Migrasi Formal, Vitest & Audit Akhir
- `docs/traceability/requirements-matrix.md` — matriks requirement (`67/67 Tested`)
- `docs/decisions/open-questions.md` — keputusan pemilik (`D-01` s.d. `D-25`)
- `AGENTS.md`, `MASTER_PROMPT.md` — aturan pengembangan

## Batasan yang Diketahui

- Target deployment produksi (`Q-20`) dan kredensial provider email produksi (`EMAIL_PROVIDER=resend|smtp`) menunggu konfigurasi saat siap rilis.
- `npm audit` melaporkan kerentanan pada tooling CLI tertentu; perbaikan otomatis berisiko menurunkan versi dependency sehingga belum diterapkan.
