# Gap Review & Keputusan Terbuka

Status: **Sebagian resolved** — keputusan P0 sudah diambil; keputusan P1/P2 masih terbuka.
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
- **Implikasi:** sesi cookie terenkripsi; verifikasi sesi dan peran di setiap Server Action/route; pembacaan sesi mengikuti aturan `cacheComponents` (di belakang `<Suspense>` atau `use cache: private`).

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

### Q-08 — Pertemuan tidak ada di DFD (P1)

- **Kondisi:** ERD & Class Diagram punya `Pertemuan`; DFD hanya punya D10 Materi dan proses 9.1 "Kelola Pertemuan dan Materi".
- **Dampak:** modul materi/pertemuan, laporan.
- **Rekomendasi:** implementasikan tabel `Pertemuan` sesuai ERD; DFD dianggap tidak lengkap, bukan alasan menghapus entitas.
- **Perlu jawaban:** konfirmasi bahwa `Pertemuan` tetap diimplementasikan.

### Q-09 — `jumlah_pendaftar` disimpan atau dihitung (P1) — **RESOLVED**

- **Keputusan:** disimpan sebagai kolom dan diperbarui dalam transaksi pendaftaran (D-10), sesuai DFD 2.3.
- **Implikasi:** perlu rekonsiliasi berkala; semua perubahan pendaftaran wajib memperbarui kolom ini secara atomik.

### Q-10 — Duplikasi pendaftaran & kuota (P1) — **RESOLVED**

- **Keputusan:** satu peserta hanya boleh punya satu pendaftaran per kelas (`@@unique([idPeserta, idKelas])`); tolak pendaftaran baru jika `jumlah_pendaftar >= kuota` (D-11).
- **Implikasi:** pendaftaran ulang setelah penolakan mengikuti aturan status pendaftaran yang akan diputuskan pada modul pendaftaran (Q-10 lanjutan bila diperlukan).

## C. Output & Desain

### Q-11 — Format kartu peserta (P1)

- **Kondisi:** UC-14 ada; tidak ada frame Figma; DFD hanya menyebut "kartu peserta".
- **Dampak:** desain dan implementasi PDF.
- **Perlu jawaban:** ukuran (A4/kartu), isi (nama, kelas, program, foto?), penandatangan, unduh/print.

### Q-12 — Format & penomoran sertifikat (P1)

- **Kondisi:** `nomor_sertifikat`, `tanggal_terbit` ada; tidak ada aturan penomoran, template, atau penandatangan. Tidak ada frame Figma.
- **Dampak:** proses 6.3, validitas sertifikat.
- **Perlu jawaban:** pola nomor (contoh: `CERT/2026/0001`), penandatangan, layout, apakah ada QR/verifikasi.

### Q-13 — Format & periode laporan (P1)

- **Kondisi:** DFD menyebut "laporan siap cetak/PDF"; Figma punya 5 frame laporan; tidak ada spesifikasi kolom, filter, atau format ekspor.
- **Dampak:** modul laporan.
- **Opsi:** PDF saja; PDF + Excel; PDF + CSV.
- **Perlu jawaban:** format ekspor, filter periode (bulan/tahun/rentang), kolom wajib.

### Q-14 — Cakupan dashboard (P2)

- **Kondisi:** DFD 7.6 hanya untuk Pimpinan; Figma punya dashboard Admin, Instruktur, Peserta, Pimpinan; UC-01 menyebut dashboard untuk semua peran.
- **Dampak:** metrik yang ditampilkan per peran.
- **Rekomendasi:** implementasikan dashboard per peran sesuai Figma; metrik diturunkan dari data yang sudah ada, tanpa fitur baru.
- **Perlu jawaban:** metrik apa yang wajib di dashboard Admin/Instruktur/Peserta?

### Q-15 — State Figma yang belum tersedia & responsif (P1)

- **Kondisi:** belum ada frame Peserta untuk kartu, sertifikat, nilai, materi, pembayaran, profil. Belum ada state error/empty/loading. Tidak ada desain mobile/tablet.
- **Dampak:** fidelity visual dan cakupan UI.
- **Rekomendasi:** implementasikan desktop sesuai frame yang ada; untuk layar tanpa frame, gunakan pola visual yang sama dan tandai sebagai "belum diverifikasi terhadap Figma". Jangan mengklaim fidelity penuh.
- **Perlu jawaban:** apakah akan ada frame tambahan, atau boleh mengikuti pola yang ada?

### Q-16 — Pengambilan data Figma mendalam (P2, status)

- **Kondisi:** MCP terkena limit Starter; REST `depth=6` kena 429.
- **Dampak:** teks, gaya, dan interaksi detail belum lengkap.
- **Tindakan:** ulangi REST setelah limit pulih; jangan mengarang nilai. Bukan keputusan owner, tetapi perlu diketahui.

## D. Alur & Keamanan

### Q-17 — Alasan penolakan & unggah ulang (P1)

- **Kondisi:** `alasan_penolakan` ada di Pembayaran dan Sertifikat; UC-12 (unggah ulang) dan UC-27/UC-31 (tolak dengan alasan) ada. Form dan validasi belum dirancang.
- **Dampak:** alur pembayaran dan sertifikat.
- **Rekomendasi:** alasan wajib saat menolak; peserta dapat mengunggah ulang bukti selama status belum diterima; riwayat pembayaran tetap tersimpan.
- **Perlu jawaban:** apakah unggah ulang membuat record Pembayaran baru atau menimpa yang lama?

### Q-18 — Reset kata sandi & kebijakan sandi (P1)

- **Kondisi:** DFD 8.4 hanya "Admin reset kata sandi"; tidak ada use case atau frame khusus.
- **Dampak:** keamanan akun.
- **Opsi:** Admin menetapkan sandi sementara; atau sistem membuat sandi sementara; tanpa email (karena tidak ada aliran email di DFD).
- **Perlu jawaban:** mekanisme reset, panjang/kompleksitas sandi, apakah wajib ganti saat login pertama.

### Q-19 — Seed data & akun demo (P2)

- **Kondisi:** belum ada data awal.
- **Dampak:** pengujian dan demo.
- **Rekomendasi:** seed terpisah (`prisma/seed.ts`) dengan data fiktif; akun demo per peran; tidak menggunakan data pribadi nyata.
- **Perlu jawaban:** apakah seed boleh di-commit?

### Q-20 — Target deployment (P2)

- **Kondisi:** belum ditentukan.
- **Dampak:** pilihan database, storage, konfigurasi environment.
- **Perlu jawaban:** lokal/demo kampus/Vercel + database terkelola?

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

### D-12 — Cache Components dinonaktifkan

- **Konteks:** F1 awalnya mengaktifkan `cacheComponents` (PPR). Semua halaman
  aplikasi bergantung pada sesi pengguna.
- **Masalah:** iron-session memanggil `Date.now()` saat membuka cookie, sehingga
  prerender gagal dengan error "unstable value `Date.now()`". Setelah
  `connection()` ditambahkan, pembacaan sesi di dalam boundary Suspense tidak
  pernah selesai pada permintaan dokumen, sehingga halaman tertahan pada
  fallback `loading.tsx`.
- **Keputusan:** `cacheComponents: false`; semua rute dirender dinamis
  (server-rendered on demand). Export `instant` dihapus.
- **Dampak:** tidak ada perubahan pada fitur, data, atau desain. Build dan
  runtime lulus; halaman auth/dashboard berfungsi normal.
- **Catatan:** keputusan ini dapat ditinjau ulang bila ada kebutuhan caching
  publik di masa depan.

## F. Ringkasan Prioritas

| Prioritas | ID |
|---|---|
| P0 (wajib sebelum skema/arsitektur) | ✅ Selesai: Q-01, Q-02, Q-03, Q-04 |
| P1 (wajib sebelum modul terkait) | Q-08, Q-11–Q-13, Q-15, Q-17, Q-18 |
| P2 (penyempurnaan) | Q-14, Q-16, Q-19, Q-20 |
