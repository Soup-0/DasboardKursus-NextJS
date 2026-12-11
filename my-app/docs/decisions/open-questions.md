# Gap Review & Keputusan Terbuka

Status: **Seluruh keputusan P0 dan P1 telah disetujui pemilik (D-01 s.d. D-25)**; tersisa 1 item P2 (`Q-20` target deployment).
Sumber: Use Case, DFD, ERD, Class Diagram, Figma, serta kondisi repository.

Legenda prioritas:

- **P0** — memblokir perancangan skema/arsitektur; harus diputuskan sebelum implementasi modul terkait.
- **P1** — memblokir implementasi modul tertentu; dapat dikerjakan setelah modul lain.
- **P2** — penyempurnaan; tidak memblokir fondasi.

## A. Keputusan Teknis Inti

### Q-01 — Database engine & ORM (P0) — **RESOLVED**

- **Keputusan:** **PostgreSQL + Prisma** (D-03).
- **Implikasi:** gunakan enum native PostgreSQL; sediakan konfigurasi koneksi lewat `.env`; migrasi Prisma menjadi sumber skema.

### Q-02 — Autentikasi & sesi (P0) — **RESOLVED**

- **Keputusan:** **iron-session + bcrypt** (D-04).
- **Implikasi:** sesi cookie terenkripsi; verifikasi sesi dan peran di setiap Server Action/route; seluruh rute dirender dinamis (`cacheComponents: false`, D-12).

### Q-03 — Penyimpanan file (P0) — **RESOLVED**

- **Keputusan:** **lokal `uploads/` di luar `public/` + route handler terautentikasi** (D-05).
- **Implikasi:** validasi tipe/ukuran file; akses unduh harus melewati pengecekan sesi dan kepemilikan data. Batas ukuran/tipe final ditentukan saat implementasi (usulan: PDF/JPG/PNG, maks. 5 MB).

## B. Model Data

### Q-04 — Model akun Admin/Pimpinan (P0) — **RESOLVED**

- **Keputusan:** **satu tabel `Akun` + `peran`** (D-06), sesuai ERD.
- **Implikasi:** Admin/Pimpinan tidak memiliki tabel sendiri; identitas verifikator/penyetuju mengacu ke `Akun`. Class Diagram `Admin`/`Pimpinan` dipetakan sebagai objek peran, bukan entitas tabel.

### Q-05 — Sumber nama Peserta/Instruktur (P1) — **RESOLVED**

- **Keputusan:** gunakan `Akun.nama` (D-07). Tidak menambah kolom `nama` di `Peserta`/`Instruktur`.
- **Implikasi:** semua tampilan/laporan mengambil nama melalui relasi `Akun`.

### Q-06 — Tipe `status_kelulusan` (P1) — **RESOLVED**

- **Keputusan:** enum `LULUS` / `TIDAK_LULUS` (D-08), konsisten dengan status lain.
- **Implikasi:** disimpan di `Nilai.status_kelulusan`; ditampilkan sebagai label, bukan boolean.

### Q-07 — Representasi jadwal kelas (P1) — **RESOLVED**

- **Keputusan:** kolom datar `hari`, `jam_mulai`, `jam_selesai` pada `Kelas` (D-09), sesuai ERD.
- **Implikasi:** satu kelas memiliki satu hari dan satu rentang jam. Kebutuhan multi-hari dianggap tidak ada sampai ada keputusan lain.

### Q-08 — Pertemuan tidak ada di DFD (P1) — **RESOLVED**

- **Keputusan:** **Ya**, implementasikan entitas `Pertemuan` sesuai ERD & Class Diagram (D-13).
- **Implikasi:** modul materi/pertemuan (F7) memakai `Pertemuan` → `Materi` sesuai skema Prisma yang sudah dibuat.

### Q-09 — `jumlah_pendaftar` disimpan atau dihitung (P1) — **RESOLVED**

- **Keputusan:** disimpan sebagai kolom dan diperbarui dalam transaksi pendaftaran (D-10), sesuai DFD 2.3.
- **Implikasi:** semua perubahan pendaftaran wajib memperbarui kolom ini secara atomik.

### Q-10 — Duplikasi pendaftaran & kuota (P1) — **RESOLVED**

- **Keputusan:** satu peserta hanya boleh punya satu pendaftaran per kelas (`@@unique([idPeserta, idKelas])`); tolak pendaftaran baru jika `jumlah_pendaftar >= kuota` (D-11).
- **Implikasi:** pendaftaran ulang setelah penolakan mengikuti aturan status pendaftaran yang akan diverifikasi pada modul F3.

## C. Output & Desain

### Q-11 — Format kartu peserta (P1) — **RESOLVED (D-14, D-22)**

- **Keputusan:** ukuran kartu ID standar **CR80 (85,6 × 54 mm)** orientasi **lanskap**, tanpa upload foto wajib (kotak inisial/avatar), berisi logo & nama `Kursus`, label `KARTU PESERTA`, nama peserta, ID pendaftaran, program & kelas, jadwal (`hari, jam`), status `Aktif`, tanggal terbit, dan pengesahan `Pengelola Kursus` (D-14, D-22).

### Q-12 — Format & penomoran sertifikat (P1) — **RESOLVED (D-15, D-23)**

- **Keputusan:** sementara **tanpa QR/verifikasi publik** (D-15); layout **A4 lanskap** palet Luna, pola nomor **`CERT/YYYY/XXXX`** (inkremental per tahun, unik), penandatangan nama **Pimpinan penyetuju** (`Sertifikat.penyetuju.nama`) dengan jabatan `Pimpinan Lembaga Kursus` (D-23).

### Q-13 — Format & periode laporan (P1) — **RESOLVED (D-16, D-24)**

- **Keputusan:** format ekspor **PDF + CSV** (D-16); filter default **Bulan & Tahun** (default bulan berjalan) + opsi `Semua Periode` & rentang tanggal (`Dari`–`Sampai`); kolom wajib mengikuti usulan proyek dan diselaraskan dengan frame laporan Figma (PM2–PM6) saat F9 (D-24).

### Q-14 — Cakupan dashboard (P2) — **RESOLVED (D-25)**

- **Keputusan:** metrik dashboard tiap peran mengikuti frame Figma (`AD0`, `IN0`, `PM0`, `2:3090`) dengan angka nyata dari database; grafik `PM0` diisi data nyata pada F9 (D-25).

### Q-15 — State Figma yang belum tersedia & responsif (P1) — **RESOLVED**

- **Keputusan:** **tidak akan dibuat frame Figma tambahan** (D-17). Agen boleh merancang sendiri state error/empty/loading, layar tanpa frame, dan perilaku responsif memakai pola visual Luna yang sudah ada, dengan syarat **dicatat sebagai `project-defined`**, bukan "sesuai Figma".
- **Implikasi:** drawer mobile (`< 1024px`) dan empty state tabel pada F1 dicatat sebagai `project-defined`.

### Q-16 — Pengambilan data Figma mendalam (P2, status) — **MITIGATED**

- **Kondisi:** Figma MCP resmi kini aktif (akun paket *Starter*, seat *View*). Frame F1 (`2:3090`, `AD0`, `IN0`, `PM0`, `A1`, `AD9`) sudah berhasil diinspeksi langsung melalui Figma MCP beserta aset ikon/gambarnya.
- **Catatan:** karena kuota paket *Starter* terbatas, pemanggilan Figma MCP untuk F2–F9 dilakukan hemat dan terarah per modul.

## D. Alur & Keamanan

### Q-17 — Alasan penolakan & unggah ulang (P1) — **RESOLVED**

- **Keputusan:** unggah ulang bukti transfer **membuat record `Pembayaran` baru**; riwayat pembayaran lama tetap tersimpan, dan alasan penolakan wajib diisi saat Admin menolak (D-18).
- **Implikasi:** skema `Pendaftaran 1:N Pembayaran` yang sudah ada mendukung penuh riwayat pembayaran tanpa perubahan ERD.

### Q-18 — Reset kata sandi & kebijakan sandi (P1) — **RESOLVED (D-19, D-21)**

- **Keputusan:** DFD 8.4 diperbarui (dengan izin pemilik: `.drawio`, dokumen DFD, use case, dan kode) agar reset sandi dipicu Admin melalui **tautan/token reset email** (D-19). Detail yang disetujui (D-21):
  1. **Kebijakan sandi:** minimal 8 karakter, wajib kombinasi huruf dan angka.
  2. **Kewajiban ganti sandi login pertama:** tidak diperlukan karena pengguna langsung menetapkan sandi baru melalui tautan reset sekali pakai (kadaluarsa 30 menit).
  3. **Lupa kata sandi mandiri (`/lupa-sandi`):** disetujui, dengan respons netral (tidak membocorkan apakah email terdaftar).
  4. **Penyimpanan token:** menambah tabel teknis `password_reset_token` (`id`, `id_akun`, `token_hash`, `expires_at`, `used_at`, `created_at`) agar token benar-benar *single-use* dan dapat dibatalkan (di luar 11 entitas bisnis ERD, disetujui pemilik).
  5. **Layanan email:** abstraksi `lib/email` dengan mode dev `console`/outbox tanpa kredensial nyata, serta adapter produksi SMTP (`nodemailer`) / Resend via `.env.example`.

### Q-19 — Seed data & akun demo (P2) — **RESOLVED (D-25)**

- **Keputusan:** `prisma/seed.mjs` (4 akun uji fiktif) tetap di-commit untuk pengembangan lokal, tidak dipakai di produksi, dan tidak dijalankan ulang tanpa izin pemilik (D-25).

### Q-20 — Target deployment (P2)

- **Kondisi:** belum ditentukan.
- **Perlu jawaban (P2):** target deployment akhir (lokal/demo kampus, VPS/Docker + PostgreSQL lokal, atau Vercel + PostgreSQL terkelola + object storage).

### Q-21 — Kriteria highlight selected state untuk tombol aksi inline (P2)

- **Konteks (uji manual 2026-12-12):** perilaku edit materi pada panel kanan (`materi-manager.tsx`) diputuskan pemilik proyek **bukan bug**, namun cukup membingungkan karena tombol yang hanya memicu perubahan state di halaman yang sama (tidak berpindah halaman/URL, seperti tombol `Ubah`) belum menampilkan *highlight selected* yang jelas.
- **Perlu didiskusikan ulang (P2):** kriteria baku *selected state* untuk seluruh tombol aksi inline di aplikasi (gaya tombol aktif, penanda baris/kartu yang sedang dipilih, dan indikasi mode pada panel form).

### Q-22 — Pembuatan akun Admin & dukungan multi-Admin (P2)

- **Konteks (uji manual 2026-12-12):** skema database `Akun` sudah mendukung banyak Admin (`peran = ADMIN`) serta pencatatan verifikator per akun, namun 37 Use Case & Figma asli belum mendefinisikan siapa yang membuat akun Admin maupun UI manajemen multi-Admin.
- **Perlu pertimbangan (P2):**
  1. Siapa yang berwenang membuat akun Admin (tetap via CLI/provisioning server, atau menambah alur UI baru yang diotorisasi Pimpinan / peran baru).
  2. Apakah kebutuhan operasional cukup 1 akun Admin atau memerlukan halaman CRUD multi-Admin (mengubah cakupan Use Case/DFD/Figma jika disetujui).

## E. Keputusan yang Sudah Diambil

| ID | Keputusan | Tanggal | Catatan |
|---|---|---|---|
| D-01 | Opsi A: aplikasi + dokumentasi di dalam `my-app`; root dibersihkan | 2026-11-21 | Disetujui pemilik proyek |
| D-02 | Figma MCP sebagai utama; REST API sebagai fallback | 2026-11-21 | Sesuai MASTER_PROMPT |
| D-03 | Database: PostgreSQL + Prisma | 2026-11-21 | Menjawab Q-01 |
| D-04 | Autentikasi: iron-session + bcrypt | 2026-11-21 | Menjawab Q-02 |
| D-05 | File: lokal `uploads/` + route terautentikasi | 2026-11-21 | Menjawab Q-03 |
| D-06 | Akun: satu tabel `Akun` + `peran` | 2026-11-21 | Menjawab Q-04 |
| D-07 | Nama Peserta/Instruktur diambil dari `Akun.nama` | 2026-11-22 | Menjawab Q-05 |
| D-08 | `status_kelulusan` enum `LULUS`/`TIDAK_LULUS` | 2026-11-22 | Menjawab Q-06 |
| D-09 | Jadwal kelas: kolom `hari`, `jam_mulai`, `jam_selesai` | 2026-11-22 | Menjawab Q-07 |
| D-10 | `jumlah_pendaftar` disimpan, diperbarui transaksional | 2026-11-22 | Menjawab Q-09 |
| D-11 | Satu pendaftaran per peserta per kelas; tolak jika kuota penuh | 2026-11-22 | Menjawab Q-10 |
| D-12 | Cache Components (`cacheComponents`) dinonaktifkan | 2026-11-23 | Keputusan teknis; tidak mengubah requirement/desain |
| D-13 | Entitas `Pertemuan` tetap diimplementasikan sesuai ERD & Class Diagram | 2026-12-11 | Menjawab Q-08 |
| D-14 | Kartu peserta berukuran kartu ID CR80 (85,6 × 54 mm) | 2026-12-11 | Menjawab Q-11 (detail isi/foto/penandatangan/orientasi diusulkan sebelum F5) |
| D-15 | Sertifikat sementara tanpa QR/verifikasi | 2026-12-11 | Menjawab Q-12 (pola nomor/layout/penandatangan diusulkan sebelum F8) |
| D-16 | Laporan ekspor PDF + CSV; filter & kolom mengikuti frame laporan Figma | 2026-12-11 | Menjawab Q-13 (default diusulkan sebelum F9) |
| D-17 | Tanpa frame Figma tambahan; layar/state/responsif yang belum ada dibuat mandiri dan dicatat `project-defined` | 2026-12-11 | Menjawab Q-15 |
| D-18 | Unggah ulang bukti transfer membuat record `Pembayaran` baru; riwayat lama tetap tersimpan | 2026-12-11 | Menjawab Q-17 |
| D-19 | Reset sandi dipicu Admin via tautan/token email; izin memperbarui `.drawio`, DFD, use case, dan kode; mode dev outbox/console + `.env.example` | 2026-12-11 | Menjawab Q-18 (kebijakan sandi, lupa sandi mandiri, & provider produksi diusulkan sebelum F2b) |
| D-20 | Penyeragaman shell F1: sidebar 240px navy `#023859` (brand `"Kursus"`, tanpa footer user, tanpa `Profil Saya` di sidebar), header 92px (ikon chat + bell, dropdown profil nama saja), latar `#f3f9fb`, konten maks. 1200px, label `"Nilai & Kelulusan"`, `"Materi Kelas"` via detail kelas | 2026-12-11 | Koreksi desain sebelum F2; diterapkan & diverifikasi visual |
| D-21 | Detail Q-18: sandi min. 8 karakter huruf+angka; alur `/lupa-sandi` mandiri; tabel teknis `password_reset_token` (Opsi A, single-use 30 menit); `lib/email` dev console/outbox + adapter prod SMTP/Resend | 2026-12-11 | Disetujui pemilik proyek |
| D-22 | Detail Q-11: kartu peserta CR80 lanskap, tanpa upload foto wajib (kotak inisial/avatar), isi lengkap & pengesahan `Pengelola Kursus` | 2026-12-11 | Disetujui pemilik proyek |
| D-23 | Detail Q-12: sertifikat A4 lanskap palet Luna, nomor `CERT/YYYY/XXXX`, penandatangan nama Pimpinan penyetuju (`Pimpinan Lembaga Kursus`) | 2026-12-11 | Disetujui pemilik proyek |
| D-24 | Detail Q-13: laporan PDF+CSV, filter Bulan & Tahun (default bulan berjalan) + `Semua Periode` + rentang tanggal, kolom wajib per PM2–PM6 | 2026-12-11 | Disetujui pemilik proyek |
| D-25 | Detail Q-14 & Q-19: metrik dashboard sesuai Figma (grafik PM0 di F9); `prisma/seed.mjs` tetap di-commit untuk lokal | 2026-12-11 | Disetujui pemilik proyek |
| D-26 | Placeholder input kata sandi tidak memakai karakter titik (`••••••••`) agar titik masking hanya muncul saat pengguna mengetik; diganti teks biasa (`Password` / `Password lama`) | 2026-12-12 | Perbaikan hasil uji manual pemilik proyek (menyesuaikan mockup Figma `A1`/`AD9`) |

### D-12 — Cache Components dinonaktifkan

- **Konteks:** F1 awalnya mengaktifkan `cacheComponents` (PPR). Semua halaman aplikasi bergantung pada sesi pengguna.
- **Masalah:** iron-session memanggil `Date.now()` saat membuka cookie, sehingga prerender gagal dengan error "unstable value `Date.now()`". Setelah `connection()` ditambahkan, pembacaan sesi di dalam boundary Suspense tidak pernah selesai pada permintaan dokumen, sehingga halaman tertahan pada fallback `loading.tsx`.
- **Keputusan:** `cacheComponents: false`; semua rute dirender dinamis (server-rendered on demand). Export `instant` dihapus.
- **Dampak:** tidak ada perubahan pada fitur, data, atau desain. Build dan runtime lulus; halaman auth/dashboard berfungsi normal.

## F. Ringkasan Prioritas

| Prioritas | ID |
|---|---|
| P0 (wajib sebelum skema/arsitektur) | ✅ Selesai: Q-01, Q-02, Q-03, Q-04 |
| P1 (wajib sebelum modul terkait) | ✅ Selesai semua: Q-05..Q-13, Q-15, Q-17, Q-18 (D-07..D-24) |
| P2 (penyempurnaan) | ✅ Selesai: Q-14, Q-19 (D-25); Q-16 termitigasi via Figma MCP · Terbuka: Q-20 (target deployment), Q-21 (kriteria highlight selected state), Q-22 (pembuatan akun Admin & multi-Admin) |
