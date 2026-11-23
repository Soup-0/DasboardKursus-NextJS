# Rencana Teknis (Proposed)

Status: **Keputusan P0 disetujui; implementasi belum dimulai.**
Keputusan 2026-11-21: PostgreSQL + Prisma, iron-session + bcrypt, penyimpanan lokal, satu tabel `Akun` + `peran`.

## 1. Stack yang Sudah Ada

| Komponen | Versi / Kondisi |
|---|---|
| Next.js | **16.4.6** (App Router, Turbopack default) |
| React | 19.3.0 |
| TypeScript | ^5 |
| Tailwind CSS | 4.3.3 (via `@tailwindcss/turbopack`) |
| ESLint | ^9 (flat config) |
| Config | `cacheComponents: true`, `partialPrefetching: true`, `agentFeedback: true` |
| Database | PostgreSQL + Prisma (**diputuskan**) |
| Auth | iron-session + bcrypt (**diputuskan**) |
| Testing | **belum ada** |

Fondasi yang dipertahankan: Next.js + React + TypeScript + Tailwind. Tidak mengganti stack tanpa persetujuan.

## 2. Arsitektur Aplikasi

```text
Browser
  │  form submit / navigasi
  ▼
Next.js App Router (Server Components)
  ├── Route segments per peran (admin, peserta, instruktur, pimpinan)
  ├── Server Actions  → validasi (Zod) → cek sesi & peran → Prisma
  ├── Route Handlers  → upload file, unduh PDF/berkas terautentikasi
  └── Data Access Layer (DAL) → satu-satunya pintu query Prisma
        │
        ▼
   Database (PostgreSQL — Q-01)
        │
        └── File storage lokal `uploads/` + route terautentikasi (Q-03)
```

Prinsip:

1. **Server-first**: data diambil di Server Component/DAL; tidak ada query langsung dari Client Component.
2. **Server Actions** untuk mutasi (form), dengan verifikasi sesi & otorisasi di dalam setiap action.
3. **Route Handler** hanya untuk upload/unduh dan endpoint yang membutuhkan streaming.
4. **Tidak ada API publik tambahan** di luar kebutuhan UI.
5. **Satu sumber validasi** (skema Zod) dipakai di form dan action.

## 3. Struktur Folder yang Diusulkan

```text
my-app/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── registrasi/page.tsx
│   ├── (dashboard)/
│   │   ├── layout.tsx                # shell: sidebar/header sesuai peran
│   │   ├── admin/
│   │   │   ├── page.tsx              # dashboard
│   │   │   ├── program/
│   │   │   ├── instruktur/
│   │   │   ├── kelas/
│   │   │   ├── peserta/
│   │   │   ├── pendaftaran/
│   │   │   ├── pembayaran/
│   │   │   ├── sertifikat/
│   │   │   └── profil/
│   │   ├── peserta/
│   │   │   ├── page.tsx
│   │   │   ├── kelas/
│   │   │   ├── pendaftaran/
│   │   │   ├── pembayaran/
│   │   │   ├── kartu/
│   │   │   ├── nilai/
│   │   │   ├── sertifikat/
│   │   │   ├── materi/
│   │   │   └── profil/
│   │   ├── instruktur/
│   │   │   ├── page.tsx
│   │   │   ├── kelas/
│   │   │   ├── nilai/
│   │   │   ├── materi/
│   │   │   └── profil/
│   │   └── pimpinan/
│   │       ├── page.tsx
│   │       ├── sertifikat/
│   │       ├── laporan/
│   │       └── profil/
│   ├── api/
│   │   ├── uploads/[...path]/route.ts
│   │   └── dokumen/[jenis]/[id]/route.ts
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── ui/                  # tombol, input, tabel, badge, modal
│   ├── layout/              # sidebar, header, dropdown profil
│   └── forms/               # form per modul
├── lib/
│   ├── db.ts                # Prisma client
│   ├── session.ts           # baca/tulis sesi
│   ├── auth.ts              # login/logout/hash
│   ├── permissions.ts       # matriks peran
│   ├── validation/          # skema Zod
│   ├── storage.ts           # abstraksi file
│   └── pdf/                 # kartu, sertifikat, laporan
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
├── proxy.ts                 # pengganti middleware (Next 16)
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
└── docs/
```

Catatan Next.js 16:

- `middleware.ts` sudah **deprecated** dan diganti **`proxy.ts`**; gunakan `proxy.ts` untuk redirect kasar berbasis cookie, tetapi otorisasi tetap di DAL/action.
- `params` dan `searchParams` adalah **async**; harus di-`await`.
- Perintah `next lint` sudah dihapus; gunakan script `eslint` yang sudah ada.
- Dengan `cacheComponents`, pembacaan sesi tidak boleh masuk static shell; gunakan `<Suspense>` / `use cache: private` sesuai panduan.

## 4. Rencana Database

### 4.1 Tabel

| Tabel | Kolom inti | Catatan |
|---|---|---|
| `akun` | id, nama, email (unik), kata_sandi (hash), peran | Peran: ADMIN/PESERTA/INSTRUKTUR/PIMPINAN |
| `peserta` | id, id_akun (unik), no_hp, alamat | Nama dari `akun.nama` (Q-05) |
| `instruktur` | id, id_akun (unik), keahlian, no_hp | |
| `program` | id, nama_program, deskripsi, biaya, nilai_minimal | "Program Kursus" |
| `kelas` | id, id_program, id_instruktur, nama_kelas, kuota, jumlah_pendaftar, hari, jam_mulai, jam_selesai | Q-07, Q-09 |
| `pendaftaran` | id, id_peserta, id_kelas, tanggal_daftar, total_tagihan, status_pendaftaran, status_pembayaran | FK implisit ERD |
| `pembayaran` | id, id_pendaftaran, id_akun_verifikator?, tanggal_bayar, jumlah_bayar, metode, bukti_transfer, status_verifikasi, alasan_penolakan, tanggal_verifikasi | Verifikator dari relasi "Memverifikasi" |
| `nilai` | id, id_pendaftaran (unik), nilai_akhir, status_kelulusan | Q-06 |
| `sertifikat` | id, id_pendaftaran (unik), id_akun_penyetuju?, nomor_sertifikat (unik), tanggal_pengajuan, tanggal_terbit, status_pengajuan, alasan_penolakan | Penyetuju dari relasi "Menyetujui" |
| `pertemuan` | id, id_kelas, nomor_pertemuan, judul_pertemuan | Q-08 |
| `materi` | id, id_pertemuan, judul_materi, jenis_materi, lokasi_materi, tanggal_unggah | |

Enum yang direncanakan: `Peran`, `StatusPendaftaran`, `StatusPembayaran`, `StatusVerifikasi`, `StatusPengajuan`, `JenisMateri`, `StatusKelulusan` (Q-06).

### 4.2 Constraint & Integritas

- `akun.email` unik.
- `peserta.id_akun`, `instruktur.id_akun` unik.
- `nilai.id_pendaftaran`, `sertifikat.id_pendaftaran` unik (1:1).
- `sertifikat.nomor_sertifikat` unik.
- FK `onDelete`/`onUpdate` ditentukan saat implementasi (default: restrict untuk data transaksi).
- Semua perubahan `jumlah_pendaftar` dan status pembayaran dilakukan dalam transaksi database.

### 4.3 Migrasi & Seed

- Migrasi Prisma yang reproducible.
- Seed data fiktif: 4 akun demo (satu per peran), 2 program, 3 kelas, beberapa pendaftaran/pembayaran/nilai/sertifikat.
- Seed **tidak** menggunakan data pribadi nyata.
- Perintah yang direncanakan: `prisma migrate dev`, `prisma db seed`.

## 5. Rencana Autentikasi & Otorisasi

| Aspek | Rencana |
|---|---|
| Hash sandi | `bcrypt` (**diputuskan**) |
| Sesi | `iron-session`; cookie `httpOnly`, `secure` (produksi), `sameSite=lax` |
| Login | Server Action; verifikasi email + hash; regenerasi sesi |
| Logout | Hapus cookie sesi |
| Ganti sandi | Verifikasi sandi lama + konfirmasi |
| Reset sandi (Admin) | Menetapkan sandi sementara (Q-18) |
| Otorisasi | `permissions.ts` + cek peran di setiap action/route; bukan hanya di `proxy.ts` |
| Data access | Semua query lewat DAL; filter berdasarkan pemilik data (peserta hanya melihat datanya) |
| CSRF | Server Actions Next.js + cookie `sameSite` |
| Rate limit login | Opsional; perlu persetujuan |

## 6. Rencana Modul & Urutan Implementasi

Urutan mempertimbangkan dependensi DFD:

| Fase | Modul | Use Case | Prasyarat |
|---|---|---|---|
| F1 | Fondasi: DB, auth, layout, komponen UI | UC-01 | Q-01, Q-02 |
| F2 | Program, Instruktur, Kelas | UC-20, UC-21, UC-22 | F1 |
| F3 | Pendaftaran peserta & manual | UC-07–UC-10, UC-24 | F2 |
| F4 | Pembayaran & verifikasi | UC-11–UC-13, UC-25–UC-28 | F3 |
| F5 | Kartu peserta | UC-14, UC-15 | F4, Q-11 |
| F6 | Nilai & kelulusan | UC-03–UC-05, UC-17 | F3, Q-06 |
| F7 | Pertemuan & materi | UC-06, UC-18, UC-19 | F2, Q-08 |
| F8 | Sertifikat | UC-16, UC-29–UC-31 | F6, Q-12 |
| F9 | Laporan & dashboard | UC-32–UC-37, dashboard | F4–F8, Q-13 |
| F10 | Integrasi, pengujian menyeluruh, verifikasi visual | Semua | F1–F9 |

Setiap fase: implementasi → validasi → permission → test → verifikasi visual → update traceability.

## 7. Rencana UI

- Reproduksi layout 1440×1024 (Low-fi) dan 1280×832 (IMK) dengan Tailwind.
- Token warna: `#011c40`, `#023859`, `#26658c`, `#54acbf`, `#a7ebf2`, `#d3e3ea`, `#f3f9fb`, `#f5f5f5`, `#ffffff`.
- Font: **Inter** (menggantikan Geist pada layout default).
- Komponen bersama: header, sidebar, dropdown profil, tabel, badge status, modal konfirmasi, form field.
- Karena beberapa frame belum ada, gunakan pola yang sama dan tandai sebagai belum terverifikasi (Q-15).

## 8. Rencana Pengujian

| Jenis | Alat | Cakupan |
|---|---|---|
| Unit | Vitest | validasi Zod, kalkulasi kelulusan, permission, format nomor |
| Integrasi | Vitest + Prisma test DB | transaksi pendaftaran, pembayaran, sertifikat |
| E2E | Playwright | alur per peran, login, pendaftaran, verifikasi, sertifikat, laporan |
| Visual | screenshot Playwright | perbandingan dengan frame Figma |
| Manual | checklist | state error/empty/loading, akses lintas peran |

Test case IDs mengikuti matriks traceability (`TC-AUTH-*`, `TC-REG-*`, dst.).

## 9. Keamanan

- Tidak menyimpan sandi plaintext; tidak mencatat token/sandi di log.
- Validasi seluruh input di server (Zod).
- Cek otorisasi di setiap action, termasuk action yang dirender di halaman terautentikasi.
- Upload: batasi tipe (PDF/JPG/PNG) dan ukuran; simpan di luar `public/`; unduh lewat route terautentikasi.
- Cegah IDOR: peserta hanya dapat mengakses `id_pendaftaran` miliknya.
- Jangan menampilkan pesan error internal ke pengguna.
- `.env` tetap di-.gitignore; `.env.example` hanya berisi nama variabel.

## 10. Risiko

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Keputusan Q-01–Q-04 tertunda | Implementasi tidak bisa dimulai | Selesaikan sebelum F1 |
| Frame Figma tidak lengkap | Fidelity visual tidak merata | Dokumentasikan gap; jangan mengklaim fidelity penuh |
| Rate limit Figma | Detail desain tertunda | Ulangi REST; cache metadata |
| `cacheComponents` + sesi | Salah pola caching bisa membocorkan data | Ikuti panduan auth + cache components; uji lintas peran |
| Kompleksitas laporan/PDF | Estimasi meleset | Mulai dari PDF sederhana; perluas setelah approval |

## 11. Yang Dibutuhkan Sebelum Implementasi

1. ✅ **Q-01, Q-02, Q-03, Q-04** sudah diputuskan (D-03–D-06).
2. Persetujuan untuk memulai **F1 (fondasi: DB, auth, layout, komponen UI)**.
3. Konfirmasi cakupan MVP dan urutan fase.
4. Referensi desain tambahan atau izin memakai pola yang ada (Q-15).
