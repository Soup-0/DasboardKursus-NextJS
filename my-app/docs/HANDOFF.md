# HANDOFF — Course Center Management System

Tanggal handoff: **2026-11-24**
Disiapkan oleh: OpenCode (DeepSeek V4.1 Flash Free)
Untuk: implementer berikutnya (manusia atau agen AI)

Dokumen ini merangkum kondisi repository **yang sebenarnya** pada tanggal di atas.
Jangan menganggap bagian yang ditandai "belum" sebagai sudah selesai.

---

## 1. Identitas Proyek

| Item | Nilai |
|---|---|
| Nama | Course Center Management System (Sistem Informasi Kursus) |
| Tujuan | Aplikasi web pengelolaan tempat kursus: data master, pendaftaran, pembayaran, kartu peserta, nilai, sertifikat, materi, laporan |
| Lokasi proyek | `C:\Project\DashboardKursus-NextJS\my-app` |
| Root Git | `C:\Project\DashboardKursus-NextJS` |
| Branch / commit | `main` / `c93294c` ("first commit") |
| Status working tree | Bersih (tidak ada perubahan belum di-commit) |
| Bahasa dokumen | Indonesia; kode dan identifier mengikuti konvensi proyek |

### Sumber kebenaran (jangan diganti dengan asumsi)

1. `AGENTS.md` — aturan kerja agen.
2. `MASTER_PROMPT.md` — prompt induk proyek.
3. Diagram sistem — `docs/diagrams/DFD_Kelompok1_IMK_Revisi.drawio`
   (Use Case, DFD, ERD, Class Diagram; file asli tidak boleh diubah).
4. Figma — file **tempatkursus**, key `KFnyU5JyO2XeNI6UU0RlX4`.
5. Keputusan pemilik proyek — `docs/decisions/open-questions.md` (D-01 s.d. D-12).

Dokumen analisis dan inventaris desain ada di `docs/analysis/` dan
`docs/design/`. Ringkasan isi proyek ada di `README.md` dan `docs/README.md`.

---

## 2. Fase & Status Saat Ini

Tahap: **Phase 5 — F1 (fondasi) selesai dan teruji end-to-end.**
Modul bisnis (F2–F10) **belum dimulai**.

| Fase | Cakupan | Status |
|---|---|---|
| F1 | Skema DB, auth, otorisasi, layout, profil, ganti sandi, komponen UI | **Selesai diuji**; verifikasi visual Figma belum |
| F2 | Program, Instruktur & Akun, Kelas | Belum dimulai |
| F3 | Pendaftaran peserta & manual | Belum dimulai |
| F4 | Pembayaran & verifikasi | Belum dimulai |
| F5 | Kartu peserta | Belum dimulai |
| F6 | Nilai & kelulusan | Belum dimulai |
| F7 | Pertemuan & materi | Belum dimulai |
| F8 | Sertifikat | Belum dimulai |
| F9 | Laporan & dashboard | Belum dimulai |
| F10 | Integrasi, pengujian menyeluruh, verifikasi visual | Belum dimulai |

Status requirement (dari `docs/traceability/requirements-matrix.md`,
total **67** baris requirement):

| Status | Jumlah |
|---|---|
| Analyzed | 34 |
| Waiting for Clarification | 25 |
| Planned | 1 |
| In Progress | 1 |
| Tested | 6 |
| Implemented | 0 |
| Approved | 0 |

**Proyek belum selesai.** Jangan menyatakan 100% atau `Approved` selama modul
bisnis dan verifikasi visual belum dikerjakan.

---

## 3. Pekerjaan yang Sudah Selesai

### 3.1 Analisis dan perencanaan

- Analisis Use Case (37 use case, 4 aktor), DFD (9 proses Level 0, 33 sub-proses,
  10 data store), ERD (11 entitas), dan Class Diagram (13 class).
- Inventaris Figma: 27 frame Low-fi + 7 frame IMK, komponen, token warna,
  dimensi, dan daftar gap desain.
- Rencana teknis: arsitektur, struktur folder, skema DB, auth, modul F1–F10,
  strategi pengujian, keamanan, dan risiko.
- Gap review dan keputusan terbuka Q-01 s.d. Q-20 beserta D-01 s.d. D-12.

### 3.2 F1 — Fondasi (kode)

- **Skema Prisma 11 entitas**: `akun`, `peserta`, `instruktur`,
  `program_kursus`, `kelas`, `pendaftaran`, `pembayaran`, `nilai`,
  `sertifikat`, `pertemuan`, `materi`; 7 enum.
- **Seed** `prisma/seed.mjs`: 4 akun uji (satu per peran).
- **Autentikasi**: login, logout, registrasi peserta, ganti kata sandi.
  iron-session (cookie terenkripsi) + bcrypt (cost 12) + Zod.
- **Otorisasi server-side**: `requireSession` / `requireRole`; redirect per
  peran; `proxy.ts` sebagai penjaga awal rute dashboard.
- **Layout**: sidebar, header, dashboard shell, skeleton, halaman awal
  Admin/Peserta/Instruktur/Pimpinan.
- **Profil** dan form ganti kata sandi.
- **Komponen UI dasar**: alert, button, card, field-error, input, label,
  textarea.
- **Penanda modul belum tersedia** ("Segera") di navigasi agar tidak terlihat
  seperti fitur yang sudah berfungsi.

### 3.3 Database lokal

- PostgreSQL **17.6** terpasang; database `course_center` dimiliki role
  aplikasi `course_center_app`.
- `DATABASE_URL` dan `SESSION_SECRET` ada di `my-app/.env` (di-ignore Git;
  jangan pernah dicetak atau di-commit).
- `prisma db push` membuat 11 tabel; `prisma db seed` membuat 4 akun uji.
- Superuser `postgres` sempat di-reset melalui prosedur aman (backup
  `pg_hba.conf`, aturan `trust` sementara hanya loopback, reset, restore,
  verifikasi). `pg_hba.conf` sudah dikembalikan ke `scram-sha-256`.
- Akun uji sementara `uji.*` sudah dihapus. Database saat ini berisi akun seed
  dan satu akun milik pemilik proyek.

### 3.4 Dokumentasi

- `docs/implementation/f1-foundation.md` — ruang lingkup, keamanan, hasil uji,
  hal yang belum diverifikasi.
- `docs/implementation/database-setup.md` — panduan pemula setup database.
- `docs/traceability/requirements-matrix.md` — 67 requirement dengan status.
- `docs/decisions/open-questions.md` — Q-01..Q-20 dan D-01..D-12.
- `docs/README.md` dan `README.md` — indeks, stack, perintah, akun uji.

---

## 4. Verifikasi yang Sudah Dijalankan

Semua hasil di bawah berasal dari eksekusi nyata pada sesi sebelumnya.

| Pemeriksaan | Hasil |
|---|---|
| `prisma format` / `prisma validate` / `prisma generate` | Lulus (Prisma Client 6.19.3) |
| `npm run typecheck` | Lulus |
| `npm run lint` | Lulus — 0 error, 0 warning |
| `npm run build` | Lulus — "Compiled successfully"; semua rute dinamis |
| `npm run db:test` | Lulus — `course_center` / `course_center_app` / PostgreSQL 17.6 |
| `prisma db push` | Lulus — 11 tabel |
| `prisma db seed` | Lulus — 4 akun uji |
| E2E HTTP terhadap dev server | **Lulus** (seluruh skenario tercatat) |

Rincian E2E: login benar, login salah, akses tanpa sesi, logout, ganti sandi
(sandi lama salah), ganti sandi benar + login ulang, registrasi peserta,
dashboard peserta, dan redirect peran dua arah. Tabel lengkap ada di
`docs/implementation/f1-foundation.md`.

Catatan build: PowerShell dapat melaporkan exit code 1 karena npm menulis
warning ke stderr. Yang menjadi bukti adalah output build "Compiled
successfully", bukan exit code PowerShell semata.

### Belum diverifikasi

- Perbandingan visual dengan frame Figma (layout, spacing, warna, tipografi).
- Interaksi di browser nyata (dropdown, hover, fokus, state loading/error).
- Responsif pada viewport lain; Figma belum menyediakan desain mobile/tablet.
- Reset kata sandi oleh Admin (Q-18 masih terbuka).
- Suite test otomatis permanen — E2E di atas dijalankan ad hoc via HTTP,
  belum ada folder `tests/`.
- Deployment produksi dan migrasi Prisma formal (`prisma/migrations/` belum ada;
  saat ini memakai `db push` untuk lokal).

---

## 5. Keputusan Kunci

### 5.1 Keputusan yang sudah disetujui

| ID | Keputusan |
|---|---|
| D-01 | Opsi A: aplikasi + dokumentasi di dalam `my-app`; root dibersihkan |
| D-02 | Figma MCP utama; REST API fallback |
| D-03 | Database PostgreSQL + Prisma |
| D-04 | Autentikasi iron-session + bcrypt |
| D-05 | File lokal di `uploads/` **di luar `public/`** + route terautentikasi |
| D-06 | Satu tabel `Akun` + `peran` (Admin/Peserta/Instruktur/Pimpinan) |
| D-07 | Nama Peserta/Instruktur diambil dari `Akun.nama` |
| D-08 | `status_kelulusan` enum `LULUS` / `TIDAK_LULUS` |
| D-09 | Jadwal kelas datar: `hari`, `jam_mulai`, `jam_selesai` |
| D-10 | `jumlah_pendaftar` disimpan, diperbarui transaksional |
| D-11 | Unik `(idPeserta, idKelas)`; tolak pendaftaran jika kuota penuh |
| D-12 | `cacheComponents: false` — semua rute dinamis |

Alasan D-12: iron-session memanggil `Date.now()` saat membuka cookie sehingga
prerender gagal; setelah `connection()` ditambahkan, pembacaan sesi di dalam
Suspense tidak pernah selesai pada permintaan dokumen. Cache Components tidak
memberi manfaat karena seluruh halaman bergantung pada sesi.

### 5.2 Keputusan terbuka (wajib sebelum modul terkait)

| ID | Topik | Dampak |
|---|---|---|
| **Q-08** | `Pertemuan` ada di ERD/Class tetapi tidak di DFD | F7 materi/pertemuan |
| **Q-11** | Format kartu peserta (ukuran, isi, penandatangan, cetak/unduh) | F5 |
| **Q-12** | Format & penomoran sertifikat, penandatangan, QR/verifikasi | F8 |
| **Q-13** | Format & periode laporan (PDF/Excel/CSV, filter, kolom) | F9 |
| **Q-14** | Metrik dashboard per peran (P2) | F9 |
| **Q-15** | Frame Figma yang belum ada + state error/empty/loading + responsif | Semua UI |
| **Q-17** | Alasan penolakan & unggah ulang bukti (record baru atau timpa?) | F4 |
| **Q-18** | Mekanisme reset sandi & kebijakan sandi | F2 (UC-21) |
| Q-16 | Pengambilan detail Figma (status, bukan keputusan owner) | Fidelity visual |
| Q-19 | Apakah seed boleh di-commit (P2) | Demo/pengujian |
| Q-20 | Target deployment (P2) | DB/storage/env produksi |

Catatan: Q-05 s.d. Q-07, Q-09, dan Q-10 sudah dijawab oleh D-07 s.d. D-11.

---

## 6. Struktur Proyek

```
my-app/
├─ app/
│  ├─ (auth)/                  # layout publik + loading
│  │  ├─ login/                # page + Server Action
│  │  └─ registrasi/           # page + Server Action
│  ├─ (dashboard)/             # layout terautentikasi + loading
│  │  ├─ admin/ peserta/ instruktur/ pimpinan/   # halaman awal per peran
│  │  ├─ profil/               # profil + ganti sandi
│  │  └─ actions.ts            # logout
│  ├─ layout.tsx, page.tsx, globals.css
├─ components/
│  ├─ auth/                    # login/register form, shell, loading
│  ├─ dashboard/role-home.tsx
│  ├─ layout/                  # sidebar, nav, header, shell, skeleton
│  ├─ profile/change-password-form.tsx
│  └─ ui/                      # alert, button, card, field-error, input, label, textarea
├─ lib/
│  ├─ auth.ts                  # hash/verify, getCurrentAkun
│  ├─ constants.ts             # nama cookie sesi
│  ├─ db.ts                    # Prisma client tunggal
│  ├─ permissions.ts           # PERAN, ROLE_HOME, NAV_ITEMS
│  ├─ session.ts               # iron-session, requireSession, requireRole
│  ├─ utils.ts
│  └─ validation/auth.ts       # skema Zod
├─ prisma/
│  ├─ schema.prisma            # 11 model + 7 enum
│  └─ seed.mjs                 # 4 akun uji
├─ scripts/
│  ├─ setup-db.cmd / .ps1      # buat DB + role + tulis .env
│  ├─ test-db.mjs              # SELECT 1
│  └─ pg-reset-*.ps1           # tooling pemulihan superuser (sudah selesai; jangan dijalankan tanpa perlu)
├─ docs/                       # analisis, desain, keputusan, traceability, implementasi
├─ proxy.ts                    # penjaga rute (pengganti middleware Next 16)
├─ next.config.ts              # cacheComponents: false, agentFeedback, turbopack
├─ .env / .env.example         # .env di-ignore Git
├─ README.md, AGENTS.md, MASTER_PROMPT.md
```

Konvensi yang dipakai:

- Route group `(auth)` dan `(dashboard)`; Server Action berada di samping
  halaman (`actions.ts`).
- Query database melalui `lib/db.ts`; pembacaan sesi di server.
- Nama kolom database mengikuti ERD (`snake_case`) melalui `@map`; properti
  Prisma memakai camelCase.
- UI dasar memakai Tailwind CSS v4 tanpa library komponen tambahan.

---

## 7. Integrasi

### 7.1 Figma

- File: `tempatkursus`, key `KFnyU5JyO2XeNI6UU0RlX4`.
- MCP Figma adalah jalur utama (D-02), tetapi **tidak tersedia** pada sesi
  terakhir (limit paket Starter / tidak ada di katalog tool). REST API dipakai
  sebagai fallback.
- REST `depth=3` berhasil untuk inventaris struktur; `depth=6` terkena
  **429 Rate limit**. Teks, gaya detail, dan data prototipe belum lengkap.
- Token Figma dibaca dari `.env` (`FIGMA_TOKEN`, `FIGMA_FILE_KEY`). Jangan
  mencetak atau meng-commit nilainya.
- Jangan mengarang nilai desain yang belum terambil. Catat gap di
  `docs/design/figma-inventory.md`.

### 7.2 PostgreSQL + Prisma

- Provider `postgresql`; koneksi melalui `DATABASE_URL`.
- Database lokal `course_center`, role aplikasi `course_center_app`,
  PostgreSQL 17.6.
- `npm run db:test` hanya menjalankan `SELECT 1`.
- Skema saat ini diterapkan dengan `prisma db push` (belum ada folder
  `prisma/migrations/`). Untuk produksi, buat migrasi formal lebih dulu.
- Seed memakai `prisma/seed.mjs`; data fiktif, bukan data pribadi nyata.

### 7.3 Autentikasi

- iron-session: cookie `httpOnly`, `sameSite=lax`, `secure` di produksi,
  TTL 8 jam, dienkripsi `SESSION_SECRET` (minimal 32 karakter).
- bcrypt cost 12; perbandingan hash dummy saat email tidak ditemukan untuk
  mengurangi perbedaan waktu respons.
- `proxy.ts` hanya penjaga awal berbasis keberadaan cookie. Otorisasi
  sebenarnya tetap di server (`requireSession` / `requireRole`).

### 7.4 Penyimpanan file dan PDF (belum diimplementasikan)

- Rencana D-05: `uploads/` di luar `public/`, akses melalui route
  terautentikasi, validasi tipe/ukuran (usulan PDF/JPG/PNG maks. 5 MB).
- Belum ada folder `uploads/` maupun route unduhan.
- PDF kartu, sertifikat, dan laporan belum ada; menunggu Q-11–Q-13.

### 7.5 Konfigurasi Next.js

- Next.js **16.4.6**, React 19.3.0, Tailwind 4.3.3, TypeScript 5.
- `middleware.ts` tidak dipakai; Next 16 memakai `proxy.ts`.
- `cookies()`, `params`, dan `searchParams` bersifat async.
- `experimental.agentFeedback: true` aktif; `next dev` menulis blok aturan
  agen ke `AGENTS.md` dan menambahkannya kembali bila dihapus. Commit file
  tersebut bersama perubahan lain agar working tree tetap bersih.

---

## 8. Blocker & Risiko yang Diketahui

1. **Verifikasi visual Figma terblokir.** Jendela browser otomasi tidak pernah
   melukis halaman (runtime frame tidak berjalan), sehingga screenshot dan
   rendering client gagal. Jangan mengklaim fidelity visual sampai verifikasi
   benar-benar dilakukan (browser lain, screenshot manual, atau sesi baru).
2. **Detail Figma belum lengkap.** MCP tidak tersedia dan REST depth lebih
   dalam kena rate limit. State error/empty/loading, interaksi, dan desain
   responsif belum terinventarisasi.
3. **Keputusan terbuka menghalangi modul.** Q-08, Q-11–Q-13, Q-15, Q-17, dan
   Q-18 harus diputuskan sebelum modul terkait; jangan mengisi sendiri.
4. **`npm audit` melaporkan 4 kerentanan high pada tooling Prisma CLI.**
   Perbaikan otomatis menurunkan versi Prisma. Jangan jalankan
   `npm audit fix --force` tanpa persetujuan; evaluasi dampaknya lebih dulu.
5. **Belum ada migrasi Prisma formal.** `db push` cocok untuk lokal, tetapi
   tidak cukup untuk deployment produksi.
6. **Redirect otorisasi mengembalikan HTTP 200** dengan instruksi redirect RSC
   pada permintaan dokumen (response sudah streaming), bukan 3xx. Pengujian
   harus memeriksa isi respons, bukan hanya status code.
7. **Belum ada test suite permanen.** Hasil E2E sebelumnya tidak otomatis
   dijalankan ulang oleh `npm test` (script tersebut belum ada).
8. **Dev server tidak sedang berjalan** saat handoff ini ditulis. Database
   lokal dalam keadaan siap.

---

## 9. Langkah Berikutnya (Urutan yang Disarankan)

1. **Putuskan pertanyaan terbuka** yang relevan: Q-08, Q-11–Q-13, Q-15, Q-17,
   Q-18 (dan Q-14/Q-19/Q-20 bila sudah waktunya). Perbarui
   `docs/decisions/open-questions.md` dan matriks traceability.
2. **Verifikasi visual F1** terhadap frame Figma: login, registrasi, dashboard
   per peran, profil. Catat hasil dan gap; jangan klaim fidelity tanpa bukti.
3. **Mulai F2 (data master)**: Program Kursus (UC-20), Instruktur & Akun
   (UC-21, menunggu Q-18), Kelas & Jadwal (UC-22). Ikuti alur wajib:
   requirement → diagram → Figma → implementasi → validasi → permission →
   test → verifikasi visual → update traceability.
4. Lanjutkan F3–F10 sesuai urutan di `docs/architecture/technical-plan.md`.
5. Tambahkan migrasi Prisma formal dan test suite otomatis (unit/integration
   dan E2E) sebelum dianggap siap produksi.
6. Perbarui `docs/implementation/`, `docs/traceability/`, dan `docs/README.md`
   setiap kali fase selesai.

---

## 10. Jangan Diubah Tanpa Persetujuan Pemilik

- **Diagram asli** (`docs/diagrams/*.drawio`) dan isi requirement yang
  diturunkan darinya.
- **File Figma** dan arah desain; jangan membuat dashboard alternatif.
- **Peran** (hanya ADMIN, PESERTA, INSTRUKTUR, PIMPINAN) dan hak aksesnya.
- **Entitas, atribut, relasi, enum, dan constraint** ERD — termasuk 11 entitas,
  `@@unique([idPeserta, idKelas])`, dan enum kelulusan.
- **Keputusan D-01 s.d. D-12**, termasuk lokasi `uploads/` di luar `public/`
  dan `cacheComponents: false`.
- **Alur bisnis** (pendaftaran, pembayaran, kartu, nilai, sertifikat, materi,
  laporan) tanpa keputusan eksplisit.
- **Kredensial/rahasia**: jangan menulis isi `.env`, kata sandi, token, atau
  `SESSION_SECRET` ke kode, dokumen, log, atau chat.
- **Data pribadi nyata** untuk pengujian; gunakan data fiktif.
- **Status requirement** menjadi `Approved` atau proyek menjadi "100%" tanpa
  implementasi, pengujian, dan verifikasi visual.
- **Blok otomatis di `AGENTS.md`** (`nextjs-agent-rules`,
  `nextjs-agent-feedback`); `next dev` akan menuliskannya kembali.
- **Skrip `scripts/pg-reset-*.ps1`** — hanya untuk pemulihan darurat; jangan
  dijalankan tanpa kebutuhan karena sempat melemahkan `pg_hba.conf` sementara.

---

## 11. Mulai Cepat

```powershell
cd C:\Project\DashboardKursus-NextJS\my-app

# Prasyarat: .env sudah berisi DATABASE_URL dan SESSION_SECRET
npm run db:test      # cek koneksi
npm run dev          # jalankan di http://localhost:3000

# Pemeriksaan sebelum commit
npm run typecheck
npm run lint
npm run build
```

Akun uji pengembangan ada di `README.md` dan
`docs/implementation/f1-foundation.md`. Jangan memakai akun tersebut di
produksi.

Untuk konteks lengkap, baca berurutan:

1. `AGENTS.md`
2. `docs/README.md`
3. `docs/decisions/open-questions.md`
4. `docs/traceability/requirements-matrix.md`
5. `docs/implementation/f1-foundation.md`
6. `docs/architecture/technical-plan.md`
