# F2b — Data Instruktur & Akun + Reset Kata Sandi via Email

Tanggal: 2026-12-11
Status: **Implemented, diuji end-to-end (CRUD Instruktur, kebijakan sandi, reset via email token sekali pakai, otorisasi peran), dan diverifikasi visual terhadap Figma (`AD2`, `A1`).**

## Ruang Lingkup

F2b menerapkan keputusan **D-19** dan **D-21** beserta modul **UC-21** (`AD2 2:1059`) dan revisi **DFD 8.4**:

1. **Pembaruan Diagram & Dokumen Analisis (D-19, D-21)**:
   - `docs/diagrams/DFD_Kelompok1_IMK_Revisi.drawio`: memperbarui Diagram Konteks (`p0`), DFD Level 0 (`p1` proses 8.0), DFD Level 1 Proses 8.0 (`l1_8.0`, menambah entitas eksternal `Layanan Email` + alur lupa/reset sandi 4 peran), serta Use Case Diagram (`uc-n3` & `uc-n23`).
   - `docs/analysis/01-use-case.md` dan `docs/analysis/02-dfd.md` diselaraskan dengan revisi diagram.
2. **Skema Teknis Token Reset & Layanan Email (D-21)**:
   - Menambah tabel teknis `password_reset_token` (`id`, `id_akun`, `token_hash`, `expires_at`, `used_at`, `created_at`) di luar 11 entitas bisnis ERD (diterapkan aditif via `prisma db push` tanpa reset/seed ulang database).
   - Token acak 32-byte disimpan sebagai hash SHA-256, berlaku **30 menit**, **sekali pakai**, dan otomatis membatalkan token lama milik akun yang sama.
   - `lib/email/index.ts`: mode pengembangan `EMAIL_PROVIDER=dev` menulis pesan ke console & folder `outbox/` lokal (di-ignore Git); adapter produksi `resend` (via HTTP API) dan placeholder `smtp` dikonfigurasi melalui `.env.example` tanpa kredensial nyata.
3. **Kebijakan Kata Sandi (D-21)**:
   - `passwordSchema` pada `lib/validation/auth.ts` mensyaratkan minimal 8 karakter dengan kombinasi minimal 1 huruf dan 1 angka pada registrasi, ganti kata sandi, pembuatan instruktur, dan reset kata sandi.
4. **UC-21 · Data Instruktur dan Akun (`/admin/instruktur` — Figma `AD2`)**:
   - Admin mengelola data `Akun` (`peran = INSTRUKTUR`) dan `Instruktur` (`keahlian`, `no_hp`) secara transaksional.
   - Saat menambah instruktur baru, Admin dapat mengisi kata sandi awal atau mengosongkannya agar sistem langsung mengirim tautan atur sandi ke email instruktur.
   - Admin dapat memicu pengiriman tautan reset kata sandi untuk instruktur terpilih maupun akun pengguna mana pun (DFD 8.4).
   - Penghapusan instruktur diblokir bila masih mengampu kelas terkait.
5. **Alur Lupa & Atur Ulang Kata Sandi Mandiri (`/lupa-sandi`, `/reset-sandi`)**:
   - `/lupa-sandi` (selaras pola kartu `A1`, dicatat **`project-defined`** per D-17): selalu menampilkan respons netral agar tidak membocorkan apakah email terdaftar.
   - `/reset-sandi?token=...` (`project-defined` per D-17): memvalidasi token, menerapkan kebijakan sandi, memperbarui hash bcrypt secara transaksional, dan menolak penggunaan ulang token.

## Berkas Utama

| Area | Berkas |
|---|---|
| Diagram & analisis | `docs/diagrams/DFD_Kelompok1_IMK_Revisi.drawio`, `docs/analysis/01-use-case.md`, `docs/analysis/02-dfd.md` |
| Skema & env | `prisma/schema.prisma`, `.env.example`, `.gitignore` |
| Email & token reset | `lib/email/index.ts`, `lib/password-reset.ts` |
| Validasi & DAL | `lib/validation/auth.ts`, `lib/validation/instruktur.ts`, `lib/instructors.ts` |
| Admin Instruktur | `app/(dashboard)/admin/instruktur/page.tsx`, `actions.ts`, `components/admin/instruktur-manager.tsx` |
| Lupa & Reset Sandi | `app/(auth)/lupa-sandi/**`, `app/(auth)/reset-sandi/**`, `components/auth/forgot-password-form.tsx`, `reset-password-form.tsx` |
| Navigasi & auth forms | `lib/permissions.ts`, `components/auth/login-form.tsx`, `register-form.tsx`, `components/profile/change-password-form.tsx` |

## Verifikasi yang Sudah Dijalankan (2026-12-11)

### Statis, database & build

- `npx prisma validate`, `npx prisma db push` (aditif), `npx prisma generate` — Lulus.
- `npm run typecheck` — Lulus (0 error).
- `npm run lint` — Lulus (0 error, 0 warning).
- `npm run build` — Lulus (Next.js 16.4.6 Turbopack; rute `/admin/instruktur`, `/lupa-sandi`, `/reset-sandi` seluruhnya dinamis).

### End-to-end & Otorisasi (Browser 1440×900 terhadap PostgreSQL lokal)

| Test | Skenario | Hasil |
|---|---|---|
| Otorisasi lintas peran | Peserta mengakses `/admin/instruktur` → dialihkan ke `/peserta` | **Lulus** |
| TC-INST-01 | Validasi kebijakan sandi (`abcdefgg` tanpa angka) ditolak sambil mempertahankan input form lain | **Lulus** |
| TC-INST-02 | Tambah instruktur tanpa sandi awal → tautan email masuk ke `outbox/` dev; ubah keahlian; hapus instruktur uji | **Lulus** |
| TC-INST-03 | Admin kirim tautan reset sandi → buka `/reset-sandi?token=...` → uji kebijakan sandi → simpan sandi baru → kunjungi ulang tautan (ditolak sebagai sudah digunakan) → login berhasil dengan sandi baru | **Lulus** |
| Lupa sandi mandiri | `/lupa-sandi` dengan email tidak terdaftar mengembalikan pesan netral tanpa membocorkan status akun | **Lulus** |

### Verifikasi Visual terhadap Figma

- `/admin/instruktur` selaras dengan `AD2 2:1059` (tabel 5 kolom `Nama`, `Keahlian`, `No HP`, `Email`, `Aksi`, panel kanan `340px` `"Tambah / Ubah Instruktur"`, header `"Data Instruktur dan Akun"`). Panel kirim tautan reset lintas akun dicatat **`project-defined` (D-17)**.
- `/lupa-sandi` dan `/reset-sandi` memakai pola kartu autentikasi `A1` (`project-defined`, D-17).
- Akun uji sementara (`uji.instruktur@kursus.test`) dan file outbox sementara sudah dibersihkan.
