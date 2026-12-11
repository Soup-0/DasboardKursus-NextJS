# Analisis Use Case

Sumber: `docs/diagrams/DFD_Kelompok1_IMK_Revisi.drawio` — halaman **Usecase Diagram**.
Status: **Analyzed (direvisi 2026-12-11 sesuai D-19/D-21 untuk alur reset kata sandi via email).**

## 1. Batas Sistem

Sistem: **Sistem Informasi Kursus**. Seluruh use case berada di dalam batas sistem; empat aktor berada di luar.

## 2. Aktor

| Aktor | ID diagram | Ringkasan tanggung jawab |
|---|---|---|
| Admin | `uc-n42` | Data master, pendaftaran manual, pembayaran, pengajuan sertifikat, akun |
| Peserta | `uc-n41` | Registrasi, pendaftaran kelas, pembayaran, kartu, nilai, sertifikat, materi |
| Instruktur | `uc-n40` | Jadwal, peserta kelas, nilai/kelulusan, pertemuan & materi |
| Pimpinan | `uc-n43` | Persetujuan sertifikat, laporan, dashboard |

## 3. Daftar Use Case

Kolom **Relasi** mengacu pada panah `«include»` / `«extend»` pada diagram.

| ID | Use Case | Aktor | ID diagram | Relasi |
|---|---|---|---|---|
| UC-01 | Kelola Akun Saya (login, logout, dashboard, profil, ganti & lupa kata sandi via email) | Semua | `uc-n3` | — |
| UC-02 | Lihat Jadwal Mengajar | Instruktur | `uc-n4` | — |
| UC-03 | Lihat Daftar Peserta Kelas | Instruktur | `uc-n5` | — |
| UC-04 | Input Nilai Akhir | Instruktur | `uc-n6` | include → UC-05 |
| UC-05 | Tentukan Kelulusan | Instruktur (via UC-04) | `uc-n7` | included by UC-04 |
| UC-06 | Kelola Pertemuan dan Materi | Instruktur | `uc-n8` | — |
| UC-07 | Registrasi Peserta | Peserta | `uc-n9` | — |
| UC-08 | Pilih dan Daftar Kelas | Peserta | `uc-n10` | include → UC-09 |
| UC-09 | Lihat Kelas Tersedia | Peserta (via UC-08) | `uc-n11` | included by UC-08 |
| UC-10 | Lihat Pendaftaran Saya | Peserta | `uc-n12` | — |
| UC-11 | Kirim Bukti Transfer | Peserta | `uc-n13` | extended by UC-12 |
| UC-12 | Unggah Ulang Bukti Transfer | Peserta | `uc-n14` | extend → UC-11 |
| UC-13 | Lihat Status Pembayaran | Peserta | `uc-n15` | — |
| UC-14 | Cetak Kartu Peserta | Peserta | `uc-n16` | include → UC-15 |
| UC-15 | Periksa Status Pendaftaran | Peserta (via UC-14) | `uc-n17` | included by UC-14 |
| UC-16 | Minta dan Unduh Sertifikat | Peserta | `uc-n18` | — |
| UC-17 | Lihat Hasil Nilai | Peserta | `uc-n19` | — |
| UC-18 | Buka Kelas dan Lihat Materi | Peserta | `uc-n20` | include → UC-19 |
| UC-19 | Periksa Akses Materi | Peserta (via UC-18) | `uc-n21` | included by UC-18 |
| UC-20 | Kelola Data Program Kursus | Admin | `uc-n22` | — |
| UC-21 | Kelola Data Instruktur dan Akun (termasuk kirim tautan reset sandi via email) | Admin | `uc-n23` | — |
| UC-22 | Kelola Data Kelas dan Jadwal | Admin | `uc-n24` | — |
| UC-23 | Kelola Data Peserta | Admin | `uc-n25` | — |
| UC-24 | Daftarkan Peserta Manual | Admin | `uc-n26` | — |
| UC-25 | Verifikasi Transfer | Admin | `uc-n27` | include → UC-26; extended by UC-27 |
| UC-26 | Perbarui Status Pembayaran | Admin (via UC-25/UC-28) | `uc-n29` | included by UC-25, UC-28 |
| UC-27 | Tolak Transfer dengan Alasan | Admin | `uc-n28` | extend → UC-25 |
| UC-28 | Catat Pembayaran Tunai | Admin | `uc-n30` | include → UC-26 |
| UC-29 | Buat Pengajuan Sertifikat | Admin | `uc-n31` | — |
| UC-30 | Proses Persetujuan Sertifikat | Pimpinan | `uc-n32` | extended by UC-31 |
| UC-31 | Tolak Sertifikat dengan Alasan | Pimpinan | `uc-n33` | extend → UC-30 |
| UC-32 | Buat Laporan Peserta | Pimpinan | `uc-n34` | extended by UC-37 |
| UC-33 | Buat Laporan Kelas dan Jadwal | Pimpinan | `uc-n35` | extended by UC-37 |
| UC-34 | Buat Laporan Pembayaran | Pimpinan | `uc-n36` | extended by UC-37 |
| UC-35 | Buat Laporan Nilai dan Kelulusan | Pimpinan | `uc-n37` | extended by UC-37 |
| UC-36 | Buat Laporan Sertifikat | Pimpinan | `uc-n38` | extended by UC-37 |
| UC-37 | Cetak dan Unduh Laporan | Pimpinan | `uc-n39` | extend → UC-32 s.d. UC-36 |

Jumlah: **37 use case**, **4 aktor**.

## 4. Relasi Include / Extend (sesuai diagram)

| Jenis | Dari | Ke | ID |
|---|---|---|---|
| include | UC-08 Pilih dan Daftar Kelas | UC-09 Lihat Kelas Tersedia | `uc-n75` |
| include | UC-14 Cetak Kartu Peserta | UC-15 Periksa Status Pendaftaran | `uc-n76` |
| include | UC-04 Input Nilai Akhir | UC-05 Tentukan Kelulusan | `uc-n77` |
| include | UC-25 Verifikasi Transfer | UC-26 Perbarui Status Pembayaran | `uc-n78` |
| include | UC-28 Catat Pembayaran Tunai | UC-26 Perbarui Status Pembayaran | `uc-n79` |
| include | UC-18 Buka Kelas dan Lihat Materi | UC-19 Periksa Akses Materi | `uc-n80` |
| extend | UC-12 Unggah Ulang Bukti Transfer | UC-11 Kirim Bukti Transfer | `uc-n81` |
| extend | UC-27 Tolak Transfer dengan Alasan | UC-25 Verifikasi Transfer | `uc-n82` |
| extend | UC-31 Tolak Sertifikat dengan Alasan | UC-30 Proses Persetujuan Sertifikat | `uc-n83` |
| extend | UC-37 Cetak dan Unduh Laporan | UC-32 Laporan Peserta | `uc-n84` |
| extend | UC-37 Cetak dan Unduh Laporan | UC-33 Laporan Kelas dan Jadwal | `uc-n85` |
| extend | UC-37 Cetak dan Unduh Laporan | UC-34 Laporan Pembayaran | `uc-n86` |
| extend | UC-37 Cetak dan Unduh Laporan | UC-35 Laporan Nilai dan Kelulusan | `uc-n87` |
| extend | UC-37 Cetak dan Unduh Laporan | UC-36 Laporan Sertifikat | `uc-n88` |

Catatan: panah `«extend»` UC-37 digambar dari use case turunan ke use case dasar. Arah ini konsisten dengan notasi extend (extension → base), meskipun secara naratif "Cetak dan Unduh" adalah langkah tambahan pada setiap laporan.

## 5. Matriks Hak Akses

| Kapabilitas | Admin | Peserta | Instruktur | Pimpinan |
|---|---|---|---|---|
| UC-01 Kelola Akun Saya | ✅ | ✅ | ✅ | ✅ |
| UC-02 Lihat Jadwal Mengajar | — | — | ✅ | — |
| UC-03 Lihat Daftar Peserta Kelas | — | — | ✅ | — |
| UC-04 Input Nilai Akhir | — | — | ✅ | — |
| UC-05 Tentukan Kelulusan | — | — | ✅ (include) | — |
| UC-06 Kelola Pertemuan dan Materi | — | — | ✅ | — |
| UC-07 Registrasi Peserta | — | ✅ | — | — |
| UC-08 Pilih dan Daftar Kelas | — | ✅ | — | — |
| UC-09 Lihat Kelas Tersedia | — | ✅ (include) | — | — |
| UC-10 Lihat Pendaftaran Saya | — | ✅ | — | — |
| UC-11 Kirim Bukti Transfer | — | ✅ | — | — |
| UC-12 Unggah Ulang Bukti Transfer | — | ✅ | — | — |
| UC-13 Lihat Status Pembayaran | — | ✅ | — | — |
| UC-14 Cetak Kartu Peserta | — | ✅ | — | — |
| UC-15 Periksa Status Pendaftaran | — | ✅ (include) | — | — |
| UC-16 Minta dan Unduh Sertifikat | — | ✅ | — | — |
| UC-17 Lihat Hasil Nilai | — | ✅ | — | — |
| UC-18 Buka Kelas dan Lihat Materi | — | ✅ | — | — |
| UC-19 Periksa Akses Materi | — | ✅ (include) | — | — |
| UC-20 s.d. UC-29 Data master & pembayaran | ✅ | — | — | — |
| UC-30 Proses Persetujuan Sertifikat | — | — | — | ✅ |
| UC-31 Tolak Sertifikat dengan Alasan | — | — | — | ✅ |
| UC-32 s.d. UC-37 Laporan & dashboard | — | — | — | ✅ |
| Dashboard per peran | ✅ | ✅ | ✅ | ✅ (UC-01) |

## 6. Aturan Bisnis yang Dapat Diturunkan dari Diagram

Aturan berikut **berasal dari alur DFD/use case**, bukan asumsi baru. Rinciannya ada di `02-dfd.md`.

1. Registrasi peserta membuat data **Akun** dan **Peserta** (DFD 2.1 → D9, D1).
2. Pendaftaran kelas membuat **Pendaftaran** dan memperbarui **jumlah pendaftar** kelas (DFD 2.3 → D5, D4).
3. Pembayaran diverifikasi admin; hasil verifikasi memperbarui **status pembayaran** pada Pendaftaran (DFD 3.2/3.4).
4. Kartu peserta hanya dibuat jika status pendaftaran memenuhi syarat (DFD 4.1 → 4.2).
5. Nilai akhir diinput instruktur; kelulusan ditentukan menggunakan **nilai minimal program** (DFD 5.2/5.3).
6. Pengajuan sertifikat memerlukan **data kelulusan** dan **status pembayaran** (DFD 6.1).
7. Sertifikat hanya dapat diunduh setelah **disetujui** (DFD 6.3).
8. Materi hanya dapat diakses jika **status pendaftaran** valid (DFD 9.2).
9. Login/logout, profil, ganti kata sandi, dan permintaan lupa kata sandi mandiri via email berlaku untuk keempat peran (DFD 8.1–8.4, D-19, D-21).
10. Admin dapat memicu pengiriman tautan/token reset kata sandi ke email akun (DFD 8.4, tercakup dalam UC-21, D-19, D-21).

## 7. Temuan & Pertanyaan

| Temuan | Dampak | Rujukan |
|---|---|---|
| UC-21 mencakup "Akun", tetapi reset kata sandi (DFD 8.4) tidak punya use case tersendiri | Perlu dipastikan apakah reset password bagian dari UC-21 atau use case terpisah | Q-04, Q-18 |
| Tidak ada use case "Lihat Riwayat Pembayaran"; DFD hanya mengalirkan output riwayat | Cakupan UC-13 perlu dipastikan | Q-13 |
| Tidak ada use case dashboard Admin/Instruktur/Peserta eksplisit; dashboard disebut di UC-01 | Dashboard dianggap bagian UC-01 | Q-14 |
| Use case Peserta untuk kartu, sertifikat, nilai, dan materi belum punya frame Figma | Implementasi visual menunggu referensi | Q-11, Q-12, Q-15 |
| Diagram tidak mendefinisikan kondisi awal/akhir, error state, atau aturan validasi rinci | Perlu keputusan saat perancangan modul | Q-10, Q-17 |

Semua item di atas dicatat di `docs/decisions/open-questions.md`.
