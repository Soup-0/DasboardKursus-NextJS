# Analisis Data Flow Diagram (DFD)

Sumber: halaman DFD pada `docs/diagrams/DFD_Kelompok1_IMK_Revisi.drawio`:
`Diagram Konteks`, `DFD Level 0`, dan `DFD Level 1 - Proses 1.0` s.d. `9.0`.
Status: **Analyzed (direvisi 2026-12-11 sesuai D-19/D-21 untuk alur reset kata sandi via email pada Diagram Konteks, Level 0, dan Proses 8.4).**

## 1. Diagram Konteks

Sistem tunggal: **0 Sistem Informasi Kursus**.

| Entitas | Aliran masuk ke sistem | Aliran keluar dari sistem |
|---|---|---|
| Admin | data program kursus, data instruktur, data kelas, data perubahan peserta, data pendaftaran manual, hasil verifikasi transfer, data pembayaran tunai, permintaan pengajuan manual, data akun, permintaan reset kata sandi | daftar data master, daftar pendaftaran masuk, daftar transfer menunggu verifikasi, status persetujuan sertifikat, daftar pengajuan sertifikat, hasil login & data profil, status & tautan reset kata sandi (email) |
| Peserta | data registrasi, data akun, permintaan reset kata sandi, pilihan kelas, bukti transfer, permintaan kartu peserta, permintaan sertifikat, permintaan unduh sertifikat, permintaan materi kelas | konfirmasi registrasi, info kelas tersedia, info tagihan, status pembayaran, kartu peserta, hasil nilai, sertifikat, materi kelas, daftar pendaftaran saya, riwayat pembayaran, status pengajuan sertifikat, info status pendaftaran, hasil login & data profil, tautan reset kata sandi (email) |
| Instruktur | permintaan daftar peserta, nilai akhir peserta, data materi kelas, data akun, permintaan reset kata sandi | akun instruktur, jadwal mengajar, daftar peserta kelas, daftar materi kelas, status kelulusan, hasil login & data profil, tautan reset kata sandi (email) |
| Pimpinan | keputusan persetujuan sertifikat, periode laporan, permintaan dashboard, data akun, permintaan reset kata sandi | daftar pengajuan sertifikat, laporan, laporan siap cetak/PDF, ringkasan dashboard, hasil login & data profil, tautan reset kata sandi (email) |

## 2. Data Store

| Store | Nama | Entitas ERD terkait |
|---|---|---|
| D1 | Peserta | Peserta |
| D2 | Program Kursus | Program Kursus |
| D3 | Instruktur | Instruktur |
| D4 | Kelas | Kelas |
| D5 | Pendaftaran | Pendaftaran |
| D6 | Pembayaran | Pembayaran |
| D7 | Nilai | Nilai |
| D8 | Sertifikat | Sertifikat |
| D9 | Akun | Akun |
| D10 | Materi | Materi (+ Pertemuan) |

**Catatan:** **Pertemuan** adalah entitas pada ERD dan Class Diagram, tetapi tidak memiliki data store sendiri di DFD. DFD hanya memiliki **D10 Materi**. Ini gap yang dicatat pada `Q-08`.

## 3. DFD Level 0 — Proses Utama

| Proses | Nama | Input utama | Output utama | Store |
|---|---|---|---|---|
| 1.0 | Kelola Data Master | data program, instruktur, kelas, perubahan peserta (Admin) | daftar data master, akun instruktur, jadwal mengajar | D1, D2, D3, D4, D9 |
| 2.0 | Pendaftaran Peserta | data registrasi, pilihan kelas (Peserta); pendaftaran manual (Admin) | konfirmasi registrasi, info kelas tersedia, info tagihan, daftar pendaftaran | D1, D2, D4, D5, D9 |
| 3.0 | Pembayaran | bukti transfer (Peserta); verifikasi transfer, pembayaran tunai (Admin) | status pembayaran, riwayat pembayaran, daftar transfer menunggu verifikasi | D5, D6 |
| 4.0 | Pembuatan Kartu Peserta | permintaan kartu (Peserta) | kartu peserta, info status pendaftaran | D1, D2, D4, D5 |
| 5.0 | Pengolahan Nilai | permintaan daftar peserta, nilai akhir (Instruktur) | daftar peserta kelas, status kelulusan, hasil nilai (Peserta) | D1, D2, D4, D5, D7, D8 |
| 6.0 | Penerbitan Sertifikat | permintaan sertifikat/unduh (Peserta); pengajuan manual (Admin); keputusan (Pimpinan) | sertifikat, status pengajuan, daftar pengajuan | D1, D2, D5, D7, D8 |
| 7.0 | Pembuatan Laporan dan Dashboard | periode laporan, permintaan dashboard (Pimpinan) | laporan, laporan siap cetak/PDF, ringkasan dashboard | D1–D8 |
| 8.0 | Kelola Akun dan Autentikasi | data akun, permintaan reset kata sandi (Admin & lupa sandi mandiri) | hasil login & data profil, status & tautan reset kata sandi (email) | D1, D3, D9 (+ token reset) |
| 9.0 | Kelola Materi Kelas | data materi (Instruktur); permintaan materi (Peserta) | daftar materi, materi kelas | D4, D5, D10 |

## 4. DFD Level 1

### 4.1 Proses 1.0 — Kelola Data Master

Sub-proses: `1.1 Kelola Data Program Kursus`, `1.2 Kelola Data Instruktur`, `1.3 Kelola Data Kelas`, `1.4 Kelola Data Peserta`.

| Dari | Ke | Data |
|---|---|---|
| Admin | 1.1 | data program kursus |
| 1.1 | D2 | data program |
| Admin | 1.2 | data instruktur |
| 1.2 | D3 / D9 / Instruktur | data instruktur / akun instruktur / akun instruktur |
| Admin | 1.3 | data kelas |
| D2, D3 | 1.3 | data program, data instruktur |
| 1.3 | D4 / Instruktur | data kelas / jadwal mengajar |
| Admin | 1.4 | data perubahan peserta |
| 1.4 | D1 | data peserta |
| 1.1–1.4 | Admin | daftar data master |

### 4.2 Proses 2.0 — Pendaftaran Peserta

Sub-proses: `2.1 Registrasi Peserta`, `2.2 Tampilkan Kelas Tersedia`, `2.3 Catat Pendaftaran Kelas`, `2.4 Tampilkan Pendaftaran Saya`.

| Dari | Ke | Data |
|---|---|---|
| Peserta | 2.1 | data registrasi |
| 2.1 | Peserta / D1 / D9 | konfirmasi registrasi / data peserta / akun peserta |
| D9 | 2.1 | data akun |
| D4, D2, D5 | 2.2 | data kelas, data program, jumlah pendaftar |
| 2.2 | Peserta | info kelas tersedia |
| Peserta / Admin | 2.3 | pilihan kelas / data pendaftaran manual |
| D4, D2 | 2.3 | data kelas, data program |
| 2.3 | Peserta / D5 / D4 / Admin | info tagihan / data pendaftaran / jumlah pendaftar terbaru / daftar pendaftaran masuk |
| D5 | 2.4 | data pendaftaran |
| 2.4 | Peserta | daftar pendaftaran saya |

### 4.3 Proses 3.0 — Pembayaran

Sub-proses: `3.1 Terima Bukti Transfer`, `3.2 Verifikasi Transfer`, `3.3 Catat Pembayaran Tunai`, `3.4 Perbarui Status Pembayaran`.

| Dari | Ke | Data |
|---|---|---|
| Peserta | 3.1 | bukti transfer |
| 3.1 | D6 | data pembayaran |
| Admin / D6 | 3.2 | hasil verifikasi transfer / data pembayaran |
| 3.2 | Admin | daftar transfer menunggu verifikasi |
| Admin | 3.3 | data pembayaran tunai |
| 3.3 | D6 | data pembayaran |
| 3.2 / 3.3 | 3.4 | pembayaran terverifikasi / pembayaran tunai tercatat |
| D6 / D5 | 3.4 | riwayat pembayaran / total tagihan |
| 3.4 | D5 / Peserta | status pembayaran / status & riwayat pembayaran |

### 4.4 Proses 4.0 — Pembuatan Kartu Peserta

Sub-proses: `4.1 Periksa Status Pendaftaran`, `4.2 Buat Kartu Peserta`.

| Dari | Ke | Data |
|---|---|---|
| Peserta | 4.1 | permintaan kartu peserta |
| D5 | 4.1 | status pendaftaran |
| 4.1 | Peserta / 4.2 | info status pendaftaran / pendaftaran aktif |
| D1, D4, D2 | 4.2 | data peserta, data kelas, data program |
| 4.2 | Peserta | kartu peserta |

### 4.5 Proses 5.0 — Pengolahan Nilai

Sub-proses: `5.1 Tampilkan Daftar Peserta Kelas`, `5.2 Catat Nilai Akhir`, `5.3 Tentukan Kelulusan`.

| Dari | Ke | Data |
|---|---|---|
| Instruktur | 5.1 | permintaan daftar peserta |
| D4, D5, D1 | 5.1 | data kelas, data pendaftaran, data peserta |
| 5.1 | Instruktur | daftar peserta kelas |
| Instruktur | 5.2 | nilai akhir peserta |
| 5.2 | D7 | data nilai |
| D7 / D2 / D8 | 5.3 | nilai akhir / nilai minimal / status pengajuan sertifikat |
| 5.3 | D7 / Peserta / Instruktur | data nilai / hasil nilai / status kelulusan |

### 4.6 Proses 6.0 — Penerbitan Sertifikat

Sub-proses: `6.1 Buat Pengajuan Sertifikat`, `6.2 Proses Persetujuan Sertifikat`, `6.3 Terbitkan Sertifikat`.

| Dari | Ke | Data |
|---|---|---|
| Peserta / Admin | 6.1 | permintaan sertifikat / permintaan pengajuan manual |
| D7 / D5 | 6.1 | data kelulusan / status pembayaran |
| 6.1 | D8 / Peserta | pengajuan sertifikat / status pengajuan |
| 6.2 | D8 / Pimpinan / Admin | pengajuan sertifikat / daftar pengajuan / status persetujuan |
| Pimpinan | 6.2 | keputusan persetujuan |
| Peserta | 6.3 | permintaan unduh sertifikat |
| D8 / D1 / D2 | 6.3 | sertifikat disetujui / data peserta / data program |
| 6.3 | Peserta / D8 | sertifikat / data sertifikat terbit |

### 4.7 Proses 7.0 — Pembuatan Laporan dan Dashboard

Sub-proses: `7.1 Laporan Peserta`, `7.2 Laporan Kelas dan Jadwal`, `7.3 Laporan Pembayaran`, `7.4 Laporan Nilai dan Kelulusan`, `7.5 Laporan Sertifikat`, `7.6 Tampilkan Dashboard`.

- Semua laporan menerima **periode laporan** dari Pimpinan dan mengembalikan **laporan siap cetak/PDF**.
- Dashboard menerima **permintaan dashboard** dan mengembalikan **ringkasan dashboard**; membaca D1, D5, D6, D7.
- Tidak ada aliran dashboard untuk Admin/Instruktur/Peserta pada proses 7.0, meskipun Figma memiliki dashboard untuk Admin, Instruktur, dan Pimpinan.

### 4.8 Proses 8.0 — Kelola Akun dan Autentikasi

Sub-proses: `8.1 Login dan Logout`, `8.2 Kelola Profil`, `8.3 Ganti Kata Sandi`, `8.4 Reset Kata Sandi (via Email)`.

- 8.1–8.3 melayani Admin, Peserta, Instruktur, Pimpinan.
- 8.4 (direvisi sesuai D-19 & D-21):
  - Admin dapat memicu pengiriman tautan/token reset kata sandi untuk akun pengguna.
  - Seluruh peran (Admin, Peserta, Instruktur, Pimpinan) dapat mengajukan permintaan lupa kata sandi mandiri (`/lupa-sandi`) dan menetapkan kata sandi baru lewat tautan token sekali pakai (`/reset-sandi`).
  - Proses 8.4 membaca/menulis `D9 Akun` (dan tabel teknis `password_reset_token`) serta mengirim tautan bertoken ke entitas eksternal **Layanan Email** (mode dev: outbox/console, produksi: SMTP/Resend).
- 8.1 membaca D9, D1, D3.

### 4.9 Proses 9.0 — Kelola Materi Kelas

Sub-proses: `9.1 Kelola Pertemuan dan Materi`, `9.2 Periksa Akses Materi`, `9.3 Tampilkan Materi Kelas`.

| Dari | Ke | Data |
|---|---|---|
| Instruktur | 9.1 | data materi kelas |
| D4 | 9.1 | data kelas |
| 9.1 | Instruktur / D10 | daftar materi / data materi |
| Peserta | 9.2 | permintaan materi |
| D5 | 9.2 | status pendaftaran |
| 9.2 | 9.3 | akses valid |
| D10 | 9.3 | data materi |
| 9.3 | Peserta | materi kelas |

## 5. Ketergantungan Antarproses

1. **1.0 → 2.0**: program dan kelas harus ada sebelum pendaftaran.
2. **2.0 → 3.0**: pendaftaran menghasilkan tagihan.
3. **3.0 → 4.0**: status pembayaran/ pendaftaran menentukan kelayakan kartu.
4. **5.0 → 6.0**: kelulusan menjadi syarat pengajuan sertifikat.
5. **3.0 → 6.0**: status pembayaran menjadi syarat pengajuan sertifikat.
6. **6.0 → 7.0**: sertifikat menjadi sumber laporan.
7. **1.0/2.0/3.0/5.0/6.0 → 7.0**: seluruh data operasional menjadi sumber laporan & dashboard.
8. **9.0** bergantung pada 1.0 (kelas) dan 2.0 (status pendaftaran).

## 6. Temuan & Pertanyaan

| Temuan | Dampak | Rujukan |
|---|---|---|
| Pertemuan tidak memiliki data store di DFD | Implementasi tetap mengikuti ERD (tabel Pertemuan), tetapi aliran DFD tidak lengkap | Q-08 |
| Dashboard hanya didefinisikan untuk Pimpinan di 7.0 | Dashboard Admin/Instruktur/Peserta hanya didukung Figma + UC-01 | Q-14 |
| Format laporan "siap cetak/PDF" tidak dispesifikasikan | Perlu keputusan PDF/Excel/print dan periode | Q-13 |
| Tidak ada proses/atribut untuk nomor sertifikat, template, atau penandatangan | Perlu keputusan format sertifikat | Q-12 |
| Tidak ada aliran untuk unggah ulang bukti transfer yang ditolak | Use case UC-12 menyiratkan alur; DFD 3.1 menerima bukti | Q-17 |
| DFD tidak menyebut batas kuota kelas saat pendaftaran | `Kelas.kuota` ada di ERD; perlu aturan validasi | Q-10 |
| Aliran email reset kata sandi (revisi D-19 & D-21) | Sudah ditambahkan pada Diagram Konteks, Level 0, Proses 8.4 (`Layanan Email`), dan Use Case | D-19, D-21 |
