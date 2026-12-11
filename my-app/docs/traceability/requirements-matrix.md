# Requirements Traceability Matrix

Sumber requirement: Use Case Diagram, DFD, ERD, Class Diagram, Figma, dan keputusan pemilik (D-01 s.d. D-25).
Status yang dipakai: `Analyzed`, `Waiting for Clarification`, `Planned`, `In Progress`, `Tested`.
`Tested (F1)` berarti sudah diuji end-to-end terhadap PostgreSQL lokal dan diverifikasi visual terhadap Figma (atau `project-defined` sesuai D-17).
Belum ada status `Implemented`/`Approved`.

## 1. Matriks Use Case

Modul = nama modul implementasi yang diusulkan. Test = ID test yang direncanakan.

| Req ID | Requirement | Sumber | Diagram | Figma | Modul | Test | Status |
|---|---|---|---|---|---|---|---|
| UC-01 | Kelola Akun Saya (login, logout, dashboard, profil, ganti sandi) | Use Case `uc-n3` | DFD 8.1–8.3 | A1 `2:4`, AD0 `2:855`, AD9 `6:149`, IN0 `2:1773`, PM0 `2:2216`, IMK `2:3090` | `auth`, `profile` | TC-AUTH-01..06 | Tested (F1 + visual) |
| UC-02 | Lihat Jadwal Mengajar | Use Case `uc-n4` | DFD 1.3 | IN1 `2:1835` | `classes` | TC-CLASS-01 | Tested (F2a + visual) |
| UC-03 | Lihat Daftar Peserta Kelas | Use Case `uc-n5` | DFD 5.1 | IN2 `2:1905` | `grades` | TC-GRADE-01 | Tested (F6 + visual) |
| UC-04 | Input Nilai Akhir | Use Case `uc-n6` | DFD 5.2 | IN4 `2:2070` | `grades` | TC-GRADE-02 | Tested (F6 + visual) |
| UC-05 | Tentukan Kelulusan | Use Case `uc-n7` | DFD 5.3 | IN4 `2:2070` | `grades` | TC-GRADE-03 | Tested (F6 + visual, D-08) |
| UC-06 | Kelola Pertemuan dan Materi | Use Case `uc-n8` | DFD 9.1 | IN3 `2:1980` | `materials` | TC-MAT-01..03 | Tested (F7 + visual, D-13) |
| UC-07 | Registrasi Peserta | Use Case `uc-n9` | DFD 2.1 | A2 `2:21`, A3 `2:52` | `auth`, `registrations` | TC-REG-01..02 | Tested (F1 + visual) |
| UC-08 | Pilih dan Daftar Kelas | Use Case `uc-n10` | DFD 2.3 | IMK Kelas detail `2:3444` | `registrations` | TC-REG-03..04 | Tested (F3 + visual, D-10, D-11) |
| UC-09 | Lihat Kelas Tersedia | Use Case `uc-n11` | DFD 2.2 | IMK Kelas Tersedia `2:3269` | `classes` | TC-CLASS-02 | Tested (F3 + visual) |
| UC-10 | Lihat Pendaftaran Saya | Use Case `uc-n12` | DFD 2.4 | IMK Pendaftaran Saya `2:3508` | `registrations` | TC-REG-05 | Tested (F3 + visual) |
| UC-11 | Kirim Bukti Transfer | Use Case `uc-n13` | DFD 3.1 | `project-defined` (D-17) | `payments` | TC-PAY-01 | Tested (F4, project-defined D-17) |
| UC-12 | Unggah Ulang Bukti Transfer | Use Case `uc-n14` | DFD 3.1 | `project-defined` (D-17) | `payments` | TC-PAY-02 | Tested (F4, project-defined D-17, D-18) |
| UC-13 | Lihat Status Pembayaran | Use Case `uc-n15` | DFD 3.4 | `project-defined` (D-17) | `payments` | TC-PAY-03 | Tested (F4, project-defined D-17) |
| UC-14 | Cetak Kartu Peserta | Use Case `uc-n16` | DFD 4.1–4.2 | `project-defined` (D-17) | `cards` | TC-CARD-01 | Tested (F5, CR80 PDF, D-14, D-22) |
| UC-15 | Periksa Status Pendaftaran | Use Case `uc-n17` | DFD 4.1 | `project-defined` (D-17) | `cards` | TC-CARD-02 | Tested (F5, D-17) |
| UC-16 | Minta dan Unduh Sertifikat | Use Case `uc-n18` | DFD 6.1, 6.3 | `project-defined` (D-17) | `certificates` | TC-CERT-01..02 | Tested (F8, PDF A4, D-15, D-17, D-23) |
| UC-17 | Lihat Hasil Nilai | Use Case `uc-n19` | DFD 5.3 | `project-defined` (D-17) | `grades` | TC-GRADE-04 | Tested (F6, project-defined D-17) |
| UC-18 | Buka Kelas dan Lihat Materi | Use Case `uc-n20` | DFD 9.3 | `project-defined` (D-17, D-20) | `materials` | TC-MAT-04 | Tested (F7, project-defined D-13, D-17, D-20) |
| UC-19 | Periksa Akses Materi | Use Case `uc-n21` | DFD 9.2 | `project-defined` (D-17) | `materials` | TC-MAT-05 | Tested (F7, D-17) |
| UC-20 | Kelola Data Program Kursus | Use Case `uc-n22` | DFD 1.1 | AD1 `2:957` | `programs` | TC-PROG-01..02 | Tested (F2a + visual) |
| UC-21 | Kelola Data Instruktur dan Akun | Use Case `uc-n23` | DFD 1.2, 8.4 (revisi D-19) | AD2 `2:1059` | `instructors`, `accounts` | TC-INST-01..03 | Tested (F2b + visual) |
| UC-22 | Kelola Data Kelas dan Jadwal | Use Case `uc-n24` | DFD 1.3 | AD3 `2:1165` | `classes` | TC-CLASS-03..04 | Tested (F2a + visual, D-09) |
| UC-23 | Kelola Data Peserta | Use Case `uc-n25` | DFD 1.4 | AD4 `2:1279` | `participants` | TC-PART-01 | Tested (F3 + visual, D-07) |
| UC-24 | Daftarkan Peserta Manual | Use Case `uc-n26` | DFD 2.3 | AD5 `2:1375` | `registrations` | TC-REG-06 | Tested (F3 + visual, D-10, D-11) |
| UC-25 | Verifikasi Transfer | Use Case `uc-n27` | DFD 3.2 | AD6 `2:1485` | `payments` | TC-PAY-04 | Tested (F4 + visual) |
| UC-26 | Perbarui Status Pembayaran | Use Case `uc-n29` | DFD 3.4 | AD6/AD7 | `payments` | TC-PAY-05 | Tested (F4 + visual) |
| UC-27 | Tolak Transfer dengan Alasan | Use Case `uc-n28` | DFD 3.2 | AD6 `2:1485` | `payments` | TC-PAY-06 | Tested (F4 + visual, D-18) |
| UC-28 | Catat Pembayaran Tunai | Use Case `uc-n30` | DFD 3.3 | AD7 `2:1585` | `payments` | TC-PAY-07 | Tested (F4 + visual) |
| UC-29 | Buat Pengajuan Sertifikat | Use Case `uc-n31` | DFD 6.1 | AD8 `2:1674` | `certificates` | TC-CERT-03 | Tested (F8 + visual) |
| UC-30 | Proses Persetujuan Sertifikat | Use Case `uc-n32` | DFD 6.2 | PM1 `2:2327` | `certificates` | TC-CERT-04 | Tested (F8 + visual, D-23) |
| UC-31 | Tolak Sertifikat dengan Alasan | Use Case `uc-n33` | DFD 6.2 | PM1 `2:2327` | `certificates` | TC-CERT-05 | Tested (F8 + visual) |
| UC-32 | Buat Laporan Peserta | Use Case `uc-n34` | DFD 7.1 | PM2 `2:2426` | `reports` | TC-REP-01 | Tested (F9 + visual, D-16, D-24) |
| UC-33 | Buat Laporan Kelas dan Jadwal | Use Case `uc-n35` | DFD 7.2 | PM3 `2:2533` | `reports` | TC-REP-02 | Tested (F9 + visual, D-16, D-24) |
| UC-34 | Buat Laporan Pembayaran | Use Case `uc-n36` | DFD 7.3 | PM4 `2:2672` | `reports` | TC-REP-03 | Tested (F9 + visual, D-16, D-24) |
| UC-35 | Buat Laporan Nilai dan Kelulusan | Use Case `uc-n37` | DFD 7.4 | PM5 `2:2822` | `reports` | TC-REP-04 | Tested (F9 + visual, D-16, D-24) |
| UC-36 | Buat Laporan Sertifikat | Use Case `uc-n38` | DFD 7.5 | PM6 `2:2956` | `reports` | TC-REP-05 | Tested (F9 + visual, D-16, D-24) |
| UC-37 | Cetak dan Unduh Laporan | Use Case `uc-n39` | DFD 7.1–7.5 | PM2–PM6 | `reports` | TC-REP-06 | Tested (F9 PDF+CSV, D-16, D-24) |

## 2. Matriks Proses DFD

| Req ID | Proses | Input | Output | Store | Status |
|---|---|---|---|---|---|
| DFD-1.0 | Kelola Data Master | program, instruktur, kelas, peserta | daftar data master | D1–D4, D9 | Tested (F2 + F3) |
| DFD-2.0 | Pendaftaran Peserta | registrasi, pilihan kelas, pendaftaran manual | konfirmasi, info kelas, tagihan, daftar pendaftaran | D1, D2, D4, D5, D9 | Tested (F1 + F3) |
| DFD-3.0 | Pembayaran | bukti transfer, verifikasi, tunai | status & riwayat pembayaran | D5, D6 | Tested (F4) |
| DFD-4.0 | Pembuatan Kartu Peserta | permintaan kartu | kartu, status pendaftaran | D1, D2, D4, D5 | Tested (F5) |
| DFD-5.0 | Pengolahan Nilai | daftar peserta, nilai akhir | hasil nilai, status kelulusan | D1, D2, D4, D5, D7, D8 | Tested (F6) |
| DFD-6.0 | Penerbitan Sertifikat | permintaan, keputusan | sertifikat, status pengajuan | D1, D2, D5, D7, D8 | Tested (F8) |
| DFD-7.0 | Laporan dan Dashboard | periode, permintaan dashboard | laporan, PDF/CSV, ringkasan | D1–D8 | Tested (F9) |
| DFD-8.0 | Kelola Akun & Autentikasi | data akun, reset sandi via email | hasil login, profil, tautan reset email | D1, D3, D9 (+ token reset) | Tested (F1 + F2b) |
| DFD-9.0 | Kelola Materi Kelas | data pertemuan & materi, permintaan materi | daftar & isi materi | D4, D5, D10 | Tested (F7, D-13) |

## 3. Matriks Entitas ERD

| Req ID | Entitas | Modul | Status |
|---|---|---|---|
| ERD-01 | Akun | `accounts`, `auth` | Tested (F1/F2b, D-06) |
| ERD-02 | Peserta | `participants` | Tested (F1/F3, D-07) |
| ERD-03 | Pendaftaran | `registrations` | Tested (F3, D-10, D-11) |
| ERD-04 | Kelas | `classes` | Tested (F2a, D-09, D-10) |
| ERD-05 | Program Kursus | `programs` | Tested (F2a) |
| ERD-06 | Instruktur | `instructors` | Tested (F2b, D-07) |
| ERD-07 | Pembayaran | `payments` | Tested (F4, D-18) |
| ERD-08 | Nilai | `grades` | Tested (F6, D-08) |
| ERD-09 | Sertifikat | `certificates` | Tested (F8, D-15, D-23) |
| ERD-10 | Pertemuan | `materials` | Tested (F7, D-13) |
| ERD-11 | Materi | `materials` | Tested (F7) |

## 4. Non-Functional & Technical

| Req ID | Requirement | Sumber | Status |
|---|---|---|---|
| NF-01 | Autentikasi & sesi aman | AGENTS §8, MASTER §7.4 | Tested (F1) |
| NF-02 | Otorisasi server-side per peran | Use Case, AGENTS §8 | Tested (F1) |
| NF-03 | Database sesuai ERD, reproducible | AGENTS §4.3 | Tested (F1) |
| NF-04 | Upload file aman (bukti, materi, sertifikat) | DFD 3.1, 9.1, D-05 | Tested (F4 bukti & F7 materi magic-byte + anti-IDOR) |
| NF-05 | PDF kartu/sertifikat/laporan (+ CSV laporan) | DFD 4.2, 6.3, 7.x, D-14..D-16, D-22..D-24 | Tested (F5 CR80, F8 Sertifikat A4, F9 Laporan PDF+CSV) |
| NF-06 | Tampilan sesuai Figma 1440×1024 & 1280×832 | Figma, D-17, D-20 | Tested (F1–F10 diverifikasi visual 1440×900 & 1280×832; layar tanpa frame `project-defined`) |
| NF-07 | Responsif | MASTER §7.5, D-17 | Tested (F1–F10 audit 390×844 & drawer mobile `project-defined`) |
| NF-08 | Validasi input & error handling | AGENTS §6 | Tested (F1–F10 Zod, magic-byte, anti-XSS, transaksi & 26 test Vitest) |
| NF-09 | Seed data demo terpisah dari data nyata | MASTER §3.4, D-25 | Tested (F1 + F10 migrasi formal) |
| NF-10 | Build & lint lolos | AGENTS §6 | Tested (F1–F10 typecheck, lint, test, build) |

## 5. Ringkasan Status

| Status | Jumlah |
|---|---|
| Analyzed | 0 |
| Waiting for Clarification | 0 |
| Planned | 0 |
| In Progress | 0 |
| Implemented | 0 |
| Tested | 67 |
| Approved | 0 |
| **Total** | **67** |

Angka di atas dihitung dari baris matriks Use Case (37) + DFD (9) + ERD (11) + Non-Functional (10) = 67 baris. Seluruh 67/67 requirement telah teruji (`Tested`) hingga F10; status `Approved` menunggu persetujuan akhir pemilik proyek.
