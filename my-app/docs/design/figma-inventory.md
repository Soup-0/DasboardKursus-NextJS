# Inventaris Desain Figma

Sumber: Figma REST API (`GET /v1/files/{key}?depth=3`).
File: **tempatkursus** — key `KFnyU5JyO2XeNI6UU0RlX4`.
Terakhir dimodifikasi: `2026-11-21T14:21:08Z`.
Status: **Sebagian** — struktur sudah terinventarisasi; isi teks/gaya di dalam frame belum lengkap karena rate limit (lihat bagian 8).

## 1. Halaman

| Halaman | ID | Isi |
|---|---|---|
| Low-fi | `0:1` | Wireframe seluruh peran (27 frame utama) |
| IMK-Tempat kursus | `2:3086` | Desain hi-fi sebagian + palet warna + komponen |

## 2. Frame di Halaman Low-fi

Semua frame berukuran **1440 × 1024**.

### 2.1 Section 0 · Login & Registrasi (`2:3`)

| Frame | ID | Pemetaan |
|---|---|---|
| A1 · Login | `2:4` | UC-01 login |
| A2 · Registrasi Peserta | `2:21` | UC-07 |
| A3 · Konfirmasi Registrasi | `2:52` | UC-07 (hasil) |

### 2.2 Section 1 · Peserta (`108:6215`)

Section ini ada di dalam section 0 pada respons API dan **tidak memiliki frame anak**. Tidak ada wireframe peserta di halaman Low-fi.

### 2.3 Section 2 · Admin (`2:854`)

| Frame | ID | Pemetaan |
|---|---|---|
| AD0 · Dashboard Admin | `2:855` | UC-01 dashboard |
| AD1 · Data Program Kursus | `2:957` | UC-20 |
| AD2 · Data Instruktur dan Akun | `2:1059` | UC-21 (+ reset password, DFD 8.4) |
| AD3 · Data Kelas dan Jadwal | `2:1165` | UC-22 |
| AD4 · Data Peserta | `2:1279` | UC-23 |
| AD5 · Pendaftaran Masuk | `2:1375` | UC-24 / DFD 2.0 |
| AD6 · Verifikasi Transfer | `2:1485` | UC-25, UC-27 |
| AD7 · Catat Pembayaran Tunai | `2:1585` | UC-28 |
| AD8 · Pengajuan Sertifikat | `2:1674` | UC-29 / DFD 6.1 (manual) |
| AD9 · Profil Saya | `6:149` | UC-01 |

### 2.4 Section 3 · Instruktur (`2:1772`)

| Frame | ID | Pemetaan |
|---|---|---|
| IN0 · Dashboard Instruktur | `2:1773` | UC-01 dashboard |
| IN1 · Kelas Saya dan Jadwal Mengajar | `2:1835` | UC-02 |
| IN2 · Detail Kelas – Daftar Peserta | `2:1905` | UC-03 |
| IN3 · Detail Kelas – Kelola Materi | `2:1980` | UC-06 |
| IN4 · Detail Kelas – Input Nilai | `2:2070` | UC-04, UC-05 |
| IN5 · Profil Saya | `2:2170` | UC-01 |

### 2.5 Section 4 · Pimpinan (`2:2215`)

| Frame | ID | Pemetaan |
|---|---|---|
| PM0 · Dashboard Pimpinan | `2:2216` | UC-01 dashboard, DFD 7.6 |
| PM1 · Persetujuan Sertifikat | `2:2327` | UC-30, UC-31 |
| PM2 · Laporan Peserta | `2:2426` | UC-32, UC-37 |
| PM3 · Laporan Kelas dan Jadwal | `2:2533` | UC-33, UC-37 |
| PM4 · Laporan Pembayaran | `2:2672` | UC-34, UC-37 |
| PM5 · Laporan Nilai dan Kelulusan | `2:2822` | UC-35, UC-37 |
| PM6 · Laporan Sertifikat | `2:2956` | UC-36, UC-37 |
| PM7 · Profil Saya | `6:295` | UC-01 |

## 3. Frame di Halaman IMK-Tempat kursus

Semua frame berukuran **1280 × 832**.

| Frame | ID | Isi | Pemetaan |
|---|---|---|---|
| Dashboard | `2:3090` | Sidebar + konten dashboard peserta | UC-01 dashboard |
| Kelas Tersedia | `2:3269` | Daftar kelas | UC-09 |
| Kelas detail | `2:3444` | Detail kelas | UC-08 |
| Pendaftaran Saya | `2:3508` | Daftar pendaftaran | UC-10 |
| Login 1 | `2:3622` | Login varian 1 | UC-01 |
| Login 2 | `2:3642` | Login varian 2 | UC-01 |
| Login 3 | `2:3676` | Login varian 3 | UC-01 |
| Frame 4–8 | `2:3684`–`2:3688` | Palet warna | — |
| Frame 32 | `28:853` | Eksperimen warna | — |

## 4. Komponen

| Komponen | ID | Varian | Catatan |
|---|---|---|---|
| Header / Atas | `11:2` | — | Berisi `Judul Halaman`, `Spacer`, `Aksi kanan` |
| email login | `53:870` | 5 varian | Termasuk instance `53:912` |
| Dropdown Profil | `53:936` | 3 varian | Instance admin `53:949`, Pimpinan `65:1854` |
| Dropdown Profil | `108:7121` | 3 varian | Duplikasi komponen (set terpisah) |
| Logout | `2:3689` | 3 varian | Termasuk instance `2:3723` |
| Bulan | `2:3724` | 2 varian | Untuk filter laporan |
| Hari | `2:3729` | 2 varian | Untuk filter/jadwal |

## 5. Token Visual Teramati

### Warna

| Hex | Penggunaan teramati |
|---|---|
| `#ffffff` | Kartu, panel, background header |
| `#f3f9fb` | Background halaman (Low-fi) |
| `#f5f5f5` | Background halaman (IMK + frame Pimpinan) |
| `#011c40` | Teks judul, gradient login |
| `#023859` | Palet gelap |
| `#26658c` | Tombol/aksen, palet |
| `#54acbf` | Aksen, palet |
| `#a7ebf2` | Palet terang |
| `#d3e3ea` | Garis pemisah |

### Tipografi

Dari layer teks yang berhasil dimuat:

| Properti | Nilai |
|---|---|
| Font | Inter |
| Judul halaman | Inter 600, 24px |
| Warna judul | `#011c40` |

Font lain (isi tabel, label, tombol) belum dapat dipastikan karena layer teks lebih dalam belum termuat.

## 6. Dimensi & Layout

- Low-fi: frame **1440 × 1024**.
- IMK: frame **1280 × 832**; sidebar **240px**; area konten **1040px**; header **92px**.
- Komponen input: tinggi **41px**, lebar **346px**.
- Dropdown profil: **200 × 89** (dua item menu 37px + pemisah 1px).
- Header komponen: **1200 × 72**.
- Tidak ada frame mobile/tablet; belum ada spesifikasi responsif.

## 7. Interaksi & State

- Figma REST `depth=3` tidak memuat data prototipe/interaksi.
- Belum ada informasi terverifikasi mengenai: hover, focus, disabled, loading, empty state, error state, modal, konfirmasi, dan transisi.
- Perilaku interaksi akan dicatat sebagai **tidak tersedia** sampai bisa diambil dari Figma (MCP atau REST lebih dalam).

## 8. Kendala Pengambilan Data

| Kendala | Dampak | Status |
|---|---|---|
| Figma MCP terkena limit paket Starter | Tidak bisa memakai `get_design_context`/`get_metadata` | Terblokir |
| REST `depth=6` mengembalikan **429 Rate limit exceeded** | Isi teks, gaya per komponen, dan struktur detail belum lengkap | Sementara |
| REST tidak menyediakan data prototipe pada endpoint file dasar | Interaksi belum terinventarisasi | Belum tersedia |

**Tindakan:** ulangi pengambilan REST setelah rate limit pulih; simpan hasilnya ke `docs/design/` sebelum implementasi visual. Jangan mengarang nilai desain yang belum terambil.

## 9. Gap Desain terhadap Use Case

| Area | Frame tersedia? | Catatan |
|---|---|---|
| Login/Registrasi | ✅ | A1–A3 + Login 1–3 |
| Dashboard Admin/Instruktur/Pimpinan | ✅ | AD0, IN0, PM0 |
| Dashboard Peserta | ✅ | IMK `Dashboard` |
| Kelas tersedia/detail/pendaftaran | ✅ | IMK + AD5 |
| Kartu peserta (UC-14) | ❌ | Tidak ada frame |
| Sertifikat peserta (UC-16) | ❌ | Tidak ada frame |
| Nilai peserta (UC-17) | ❌ | Tidak ada frame |
| Materi peserta (UC-18) | ❌ | Hanya sisi Instruktur (IN3) |
| Status/riwayat pembayaran peserta (UC-11–13) | ❌ | Hanya sisi Admin (AD6–AD7) |
| Profil peserta | ❌ | Tidak ada frame |
| Laporan Pimpinan | ✅ | PM2–PM6 |
| Tentukan kelulusan terpisah | ⚠️ | Kemungkinan menyatu di IN4 |
| Reset kata sandi Admin | ⚠️ | Kemungkinan menyatu di AD2 |
| State error/empty/loading | ❌ | Tidak ada |

Lihat `Q-11`, `Q-12`, `Q-15` untuk keputusan yang diperlukan.
