# Rencana Teknis

Status: **F1 s.d. F10 selesai — seluruh 67/67 requirement `Tested`, migrasi Prisma formal sinkron, 26 test otomatis Vitest lulus, dan build produksi bersih.**
Keputusan yang berlaku: **D-01 s.d. D-25** (lihat `docs/decisions/open-questions.md`).

## 1. Stack yang Sudah Ada

| Komponen | Versi / Kondisi |
|---|---|
| Next.js | **16.4.6** (App Router, Turbopack default) |
| React | 19.3.0 |
| TypeScript | ^5 |
| Tailwind CSS | 4.3.3 (via `@tailwindcss/turbopack`) |
| ESLint | ^9 (flat config) |
| Config | `cacheComponents: false` (D-12), `agentFeedback: true` |
| Database | PostgreSQL 17.6 + Prisma 6.19.3 (D-03) |
| Auth | iron-session + bcrypt cost 12 (D-04) |
| Testing | Vitest (`npm test` — 3 suite, 26 test lulus) + browser E2E per fase F1–F10 |

Fondasi yang dipertahankan: Next.js + React + TypeScript + Tailwind. Tidak mengganti stack tanpa persetujuan.

## 2. Arsitektur Aplikasi

```text
Browser
  │  form submit / navigasi
  ▼
Next.js App Router (Server Components, dinamis per D-12)
  ├── Route segments per peran (admin, peserta, instruktur, pimpinan)
  ├── Server Actions  → validasi (Zod) → cek sesi & peran → Prisma
  ├── Route Handlers  → upload file, unduh PDF/CSV/berkas terautentikasi
  └── Data Access Layer (DAL) → satu-satunya pintu query Prisma
        │
        ├── Database (PostgreSQL — D-03)
        ├── File storage lokal `uploads/` di luar `public/` (D-05)
        └── Layanan email (dev: outbox/console; prod: provider terpilih — D-19)
```

Prinsip:

1. **Server-first**: data diambil di Server Component/DAL; tidak ada query langsung dari Client Component.
2. **Server Actions** untuk mutasi (form), dengan verifikasi sesi & otorisasi di dalam setiap action.
3. **Route Handler** hanya untuk upload/unduh dan endpoint yang membutuhkan streaming (PDF/CSV/berkas).
4. **Tidak ada API publik tambahan** di luar kebutuhan UI.
5. **Satu sumber validasi** (skema Zod) dipakai di form dan action.

## 3. Struktur Folder

```text
my-app/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   ├── registrasi/page.tsx
│   │   └── reset-sandi/page.tsx      # F2b — verifikasi token reset email (D-19)
│   ├── (dashboard)/
│   │   ├── layout.tsx                # shell: sidebar navy 240px + header 92px (D-20)
│   │   ├── profil/                   # Profil Saya (diakses dari dropdown header)
│   │   ├── admin/
│   │   │   ├── page.tsx              # dashboard Admin (AD0)
│   │   │   ├── program/              # F2a
│   │   │   ├── instruktur/           # F2b
│   │   │   ├── kelas/                # F2a
│   │   │   ├── peserta/              # F3
│   │   │   ├── pendaftaran/          # F3
│   │   │   ├── pembayaran/           # F4 (transfer & tunai)
│   │   │   └── sertifikat/           # F8
│   │   ├── peserta/
│   │   │   ├── page.tsx              # dashboard Peserta (2:3090)
│   │   │   ├── kelas/                # F3 + detail kelas & materi (D-20)
│   │   │   ├── pendaftaran/          # F3
│   │   │   ├── pembayaran/           # F4
│   │   │   ├── kartu/                # F5 (CR80, D-14)
│   │   │   ├── nilai/                # F6 (Nilai & Kelulusan)
│   │   │   └── sertifikat/           # F8
│   │   ├── instruktur/
│   │   │   ├── page.tsx              # dashboard Instruktur (IN0)
│   │   │   └── kelas/                # F2a/F6/F7 (detail kelas: peserta, materi, nilai)
│   │   └── pimpinan/
│   │       ├── page.tsx              # dashboard Pimpinan (PM0)
│   │       ├── sertifikat/           # F8
│   │       └── laporan/              # F9 (PDF + CSV, D-16)
│   ├── api/
│   │   ├── uploads/[...path]/route.ts
│   │   └── dokumen/[jenis]/[id]/route.ts
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── ui/                  # tombol, input, textarea, label, card, stat-card, status-badge, data-table, alert
│   ├── layout/              # sidebar, sidebar-nav, app-header, dashboard-frame, dashboard-shell, skeleton
│   ├── auth/                # login/registrasi forms & shell
│   └── profile/             # ganti kata sandi
├── lib/
│   ├── db.ts                # Prisma client tunggal
│   ├── session.ts           # iron-session, requireSession, requireRole
│   ├── auth.ts              # login/logout/hash bcrypt
│   ├── dashboard.ts         # query ringkasan dashboard per peran
│   ├── permissions.ts       # matriks peran & navigasi
│   ├── validation/          # skema Zod
│   ├── email/               # F2b — transport dev console/outbox + adapter prod (D-19)
│   ├── storage.ts           # F4/F7 — abstraksi file `uploads/` (D-05)
│   └── pdf/                 # F5/F8/F9 — kartu CR80, sertifikat, laporan PDF/CSV
├── prisma/
│   ├── schema.prisma        # 11 entitas ERD + 7 enum
│   ├── migrations/          # migrasi formal sebelum produksi
│   └── seed.mjs
├── proxy.ts                 # pengganti middleware (Next 16)
├── tests/                   # unit/integration/e2e (ditambahkan bertahap)
└── docs/
```

Catatan Next.js 16:

- `middleware.ts` tidak dipakai; gunakan **`proxy.ts`** untuk redirect kasar berbasis cookie, sedangkan otorisasi sebenarnya selalu di server (`requireSession`/`requireRole`).
- `cookies()`, `params`, dan `searchParams` adalah **async**; wajib di-`await`.
- `cacheComponents: false` (D-12); semua rute dirender dinamis.
- Perintah `next lint` sudah dihapus; gunakan script `eslint` (`npm run lint`).

## 4. Rencana Database

### 4.1 Tabel (11 Entitas ERD)

| Tabel | Kolom inti | Catatan |
|---|---|---|
| `akun` | id, nama, email (unik), kata_sandi (hash), peran | Peran: ADMIN/PESERTA/INSTRUKTUR/PIMPINAN (D-06) |
| `peserta` | id, id_akun (unik), no_hp, alamat | Nama dari `akun.nama` (D-07) |
| `instruktur` | id, id_akun (unik), keahlian, no_hp | Nama dari `akun.nama` (D-07) |
| `program_kursus` | id, nama_program, deskripsi, biaya, nilai_minimal | "Program Kursus" |
| `kelas` | id, id_program, id_instruktur, nama_kelas, kuota, jumlah_pendaftar, hari, jam_mulai, jam_selesai | D-09, D-10 |
| `pendaftaran` | id, id_peserta, id_kelas, tanggal_daftar, total_tagihan, status_pendaftaran, status_pembayaran | Unik `(id_peserta, id_kelas)` (D-11) |
| `pembayaran` | id, id_pendaftaran, id_akun_verifikator?, tanggal_bayar, jumlah_bayar, metode_pembayaran, bukti_transfer, status_verifikasi, alasan_penolakan, tanggal_verifikasi | 1:N dari `pendaftaran`; unggah ulang buat record baru (D-18) |
| `nilai` | id, id_pendaftaran (unik), nilai_akhir, status_kelulusan | Enum `LULUS`/`TIDAK_LULUS` (D-08) |
| `sertifikat` | id, id_pendaftaran (unik), id_akun_penyetuju?, nomor_sertifikat (unik), tanggal_pengajuan, tanggal_terbit, status_pengajuan, alasan_penolakan | Tanpa QR sementara (D-15) |
| `pertemuan` | id, id_kelas, nomor_pertemuan, judul_pertemuan | Dikonfirmasi implementasi (D-13) |
| `materi` | id, id_pertemuan, judul_materi, jenis_materi, lokasi_materi, tanggal_unggah | D-05 untuk tipe `FILE` |

Catatan token reset sandi (F2b / D-19): penyimpanan token reset (hash token + kadaluarsa + single-use) akan dirancang secara non-intrusif dan dimintakan persetujuan sebelum menambah tabel/kolom baru bila menyentuh ERD (mis. opsi token bertanda tangan / tabel teknis khusus token setelah disetujui pemilik).

### 4.2 Constraint & Integritas

- `akun.email` unik.
- `peserta.id_akun`, `instruktur.id_akun` unik.
- `pendaftaran` unik `(id_peserta, id_kelas)`.
- `nilai.id_pendaftaran`, `sertifikat.id_pendaftaran` unik (1:1).
- `sertifikat.nomor_sertifikat` unik.
- `pertemuan` unik `(id_kelas, nomor_pertemuan)`.
- Semua perubahan `jumlah_pendaftar` dan status pembayaran dilakukan dalam transaksi database.

### 4.3 Migrasi & Seed

- Lokal saat ini memakai `prisma db push`; migrasi formal (`prisma/migrations/`) akan dibuat sebelum deployment produksi.
- Seed `prisma/seed.mjs` hanya berisi 4 akun uji fiktif. Jangan dijalankan ulang tanpa izin pemilik.

## 5. Rencana Autentikasi & Otorisasi

| Aspek | Rencana |
|---|---|
| Hash sandi | `bcrypt` cost 12 (D-04) |
| Sesi | `iron-session`; cookie `httpOnly`, `secure` (produksi), `sameSite=lax`, TTL 8 jam |
| Login | Server Action; verifikasi email + hash (dummy hash saat email tak ditemukan) |
| Logout | Hapus cookie sesi |
| Ganti sandi | Verifikasi sandi lama + konfirmasi |
| Reset sandi (Admin) | Dipicu Admin → kirim tautan/token reset ke email; mode dev outbox/console + `.env.example` (D-19, F2b) |
| Otorisasi | `permissions.ts` + cek peran di setiap action/route (`requireSession`/`requireRole`) |
| Data access | Semua query lewat DAL; filter berdasarkan pemilik data (anti-IDOR) |
| CSRF | Server Actions Next.js + cookie `sameSite=lax` |

## 6. Rencana Modul & Urutan Implementasi

| Fase | Modul | Use Case | Status / Prasyarat |
|---|---|---|---|
| **F1** | Fondasi: DB, auth, shell seragam, dashboard awal, profil, komponen UI | UC-01, UC-07 | **Selesai (E2E + visual Figma)** |
| **F2a** | Program Kursus + Kelas & Jadwal (+ Jadwal Mengajar Instruktur) | UC-20, UC-22, UC-02 | **Selesai (E2E + visual Figma)** |
| **F2b** | Instruktur & Akun + Reset Sandi via Email (+ revisi `.drawio`/DFD/UC) | UC-21, DFD 8.4 | **Selesai (E2E + visual Figma)** |
| **F3** | Data Peserta + Pendaftaran peserta & manual | UC-08–UC-10, UC-23, UC-24 | **Selesai (E2E + visual Figma)** |
| **F4** | Pembayaran & verifikasi (+ unggah ulang record baru D-18) | UC-11–UC-13, UC-25–UC-28 | **Selesai (E2E + visual Figma)** |
| **F5** | Kartu peserta (CR80, D-14, D-22) | UC-14, UC-15 | **Selesai (E2E + PDF CR80 + visual)** |
| **F6** | Nilai & kelulusan | UC-03–UC-05, UC-17 | **Selesai (E2E + visual Figma)** |
| **F7** | Pertemuan & materi (D-13, akses via detail kelas D-20) | UC-06, UC-18, UC-19 | **Selesai (E2E + visual Figma)** |
| **F8** | Sertifikat (tanpa QR, D-15, D-23) | UC-16, UC-29–UC-31 | **Selesai (E2E + PDF A4 + visual Figma)** |
| **F9** | Laporan (PDF + CSV, D-16, D-24) & penyempurnaan grafik dashboard | UC-32–UC-37, dashboard | **Selesai (E2E + PDF/CSV + visual Figma)** |
| **F10** | Integrasi, migrasi formal, test suite otomatis, verifikasi visual penuh | Semua | **Selesai (migrasi formal, 26 test Vitest, audit 1280×832 & 390×844)** |

Setiap fase mengikuti alur wajib: requirement → diagram → Figma → implementasi → validasi → permission → test → verifikasi visual → update traceability.

## 7. Rencana UI

- Reproduksi sistem desain Luna (terverifikasi via Figma MCP pada `AD0`/`IN0`/`PM0`/`AD9`/`A1`/`2:3090`):
  - Sidebar 240px `#023859`, teks putih, active state `#f3f9fb` teks `#010e21`, brand `"Kursus"`.
  - Header 92px `#ffffff`, border `#d3e3ea`, ikon chat + bell, dropdown profil nama saja.
  - Latar `#f3f9fb`, font **Inter**, konten maks. `1200px`, border halus `#d3e3ea`, border input `#7fa0b1`, aksi `#26658c`, aksen `#54acbf`, header tabel `#dceef3`.
- Layar tanpa frame Figma, state error/empty/loading, dan perilaku responsif memakai pola yang sama dan dicatat sebagai **`project-defined`** (D-17).

## 8. Rencana Pengujian

| Jenis | Alat | Cakupan |
|---|---|---|
| Unit | Vitest (direncanakan) | validasi Zod, kalkulasi kelulusan, permission, format nomor |
| Integrasi | Vitest + Prisma test DB | transaksi pendaftaran, pembayaran, sertifikat |
| E2E | Browser / Playwright | alur per peran, login, pendaftaran, verifikasi, sertifikat, laporan |
| Visual | Screenshot browser vs Figma | perbandingan before/after terhadap frame Figma |
| Manual | Checklist | state error/empty/loading, akses lintas peran, responsif mobile |

## 9. Keamanan

- Tidak menyimpan sandi plaintext; tidak mencatat token/sandi/isi `.env` di log, chat, atau dokumen.
- Validasi seluruh input di server (Zod).
- Cek otorisasi di setiap action dan route handler.
- Upload: batasi tipe (PDF/JPG/PNG) dan ukuran (usulan maks. 5 MB); simpan di luar `public/` (`uploads/`); unduh lewat route terautentikasi (D-05).
- Cegah IDOR: peserta/instruktur hanya dapat mengakses data miliknya.
- Token reset sandi (F2b): acak kriptografis, berumur pendek (usulan 30–60 menit), sekali pakai, disimpan sebagai hash (tidak plaintext).
- `.env` tetap di-.gitignore; `.env.example` hanya berisi nama variabel dan contoh non-rahasia.
