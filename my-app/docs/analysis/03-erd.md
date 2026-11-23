# Analisis ERD

Sumber: halaman **ERD** pada `docs/diagrams/DFD_Kelompok1_IMK_Revisi.drawio`.
Status: **Analyzed**.

## 1. Entitas & Atribut

Tipe data mengikuti ERD jika tertulis; jika tidak, tipe diusulkan dan ditandai *(usulan)*.

### 1.1 Akun (`n2`)

| Atribut | Tipe ERD | Keterangan |
|---|---|---|
| id_akun | — | PK |
| nama | — | Nama tampilan akun |
| email | — | Login |
| kata_sandi | — | Hash kata sandi (implementasi) |
| peran | — | Admin / Peserta / Instruktur / Pimpinan |

### 1.2 Peserta (`n3`)

| Atribut | Tipe ERD | Keterangan |
|---|---|---|
| id_peserta | — | PK |
| no_hp | — | |
| alamat | — | |

### 1.3 Instruktur (`n7`)

| Atribut | Tipe ERD | Keterangan |
|---|---|---|
| id_instruktur | — | PK |
| keahlian | — | |
| no_hp | — | |

### 1.4 Program Kursus (`n6`)

| Atribut | Tipe ERD | Keterangan |
|---|---|---|
| id_program | — | PK |
| nama_program | — | |
| deskripsi | — | |
| biaya | — | |
| nilai_minimal | — | Ambang kelulusan |

### 1.5 Kelas (`n5`)

| Atribut | Tipe ERD | Keterangan |
|---|---|---|
| id_kelas | — | PK |
| nama_kelas | — | |
| kuota | — | |
| jumlah_pendaftar | — | Terdapat relasi ke `jadwal` |
| jadwal | komposit | Memiliki `hari`, `jam_mulai`, `jam_selesai` |

ERD menggambarkan `jadwal` sebagai atribut komposit (bukan entitas terpisah) dengan tiga sub-atribut: **hari**, **jam_mulai**, **jam_selesai**.

### 1.6 Pendaftaran (`n4`)

| Atribut | Tipe ERD | Keterangan |
|---|---|---|
| id_pendaftaran | — | PK |
| tanggal_daftar | — | |
| total_tagihan | — | |
| status_pendaftaran | — | Enum |
| status_pembayaran | — | Enum |

### 1.7 Pembayaran (`n8`)

| Atribut | Tipe ERD | Keterangan |
|---|---|---|
| id_pembayaran | — | PK |
| tanggal_bayar | — | |
| jumlah_bayar | — | |
| metode_pembayaran | — | |
| bukti_transfer | — | Path/URL file |
| status_verifikasi | — | Enum |
| alasan_penolakan | — | **Ada di ERD** (`n106`) |
| tanggal_verifikasi | — | |

### 1.8 Nilai (`n9`)

| Atribut | Tipe ERD | Keterangan |
|---|---|---|
| id_nilai | — | PK |
| nilai_akhir | — | |
| status_kelulusan | — | Teks/enum (lihat Q-06) |

### 1.9 Sertifikat (`n10`)

| Atribut | Tipe ERD | Keterangan |
|---|---|---|
| id_sertifikat | — | PK |
| nomor_sertifikat | — | |
| tanggal_pengajuan | — | **Ada di ERD** (`n120`) |
| tanggal_terbit | — | |
| status_pengajuan | — | Enum |
| alasan_penolakan | — | **Ada di ERD** (`n126`) |

### 1.10 Pertemuan (`n11`)

| Atribut | Tipe ERD | Keterangan |
|---|---|---|
| id_pertemuan | — | PK |
| nomor_pertemuan | — | |
| judul_pertemuan | — | |

### 1.11 Materi (`n12`)

| Atribut | Tipe ERD | Keterangan |
|---|---|---|
| id_materi | — | PK |
| judul_materi | — | |
| jenis_materi | — | File / Tautan |
| lokasi_materi | — | Path/URL |
| tanggal_unggah | — | **Ada di ERD** (`n142`) |

## 2. Relasi & Kardinalitas

Kardinalitas diambil dari label pada ujung relasi ERD.

| Relasi | Entitas A | Entitas B | Kardinalitas | FK yang diimplikasikan |
|---|---|---|---|---|
| Memiliki Akun | Akun | Peserta | 1 : 1 | `Peserta.id_akun` (unik) |
| Memiliki Akun | Akun | Instruktur | 1 : 1 | `Instruktur.id_akun` (unik) |
| Menyediakan | Program Kursus | Kelas | 1 : N | `Kelas.id_program` |
| Mengajar | Instruktur | Kelas | 1 : N | `Kelas.id_instruktur` |
| Melakukan | Peserta | Pendaftaran | 1 : N | `Pendaftaran.id_peserta` |
| Memuat | Kelas | Pendaftaran | 1 : N | `Pendaftaran.id_kelas` |
| Memiliki | Pendaftaran | Pembayaran | 1 : N | `Pembayaran.id_pendaftaran` |
| Memperoleh | Pendaftaran | Nilai | 1 : 1 | `Nilai.id_pendaftaran` (unik) |
| Mendapatkan | Pendaftaran | Sertifikat | 1 : 1 | `Sertifikat.id_pendaftaran` (unik) |
| Terdiri dari | Kelas | Pertemuan | 1 : N | `Pertemuan.id_kelas` |
| Berisi | Pertemuan | Materi | 1 : N | `Materi.id_pertemuan` |
| Memverifikasi | Akun | Pembayaran | 1 : N | `Pembayaran.id_akun_verifikator` *(usulan)* |
| Menyetujui | Akun | Sertifikat | 1 : N | `Sertifikat.id_akun_penyetuju` *(usulan)* |

**Catatan:** ERD tidak menuliskan atribut FK secara eksplisit. Kolom FK di atas adalah konsekuensi logis dari relasi dan kardinalitas, bukan entitas/atribut baru. Nama kolom final perlu disetujui pada tahap perancangan skema.

## 3. Enum Status

Enum berasal dari **Class Diagram** karena ERD hanya mencantumkan nama atribut.

| Enum | Nilai | Dipakai pada |
|---|---|---|
| StatusPendaftaran | Menunggu, Aktif | `Pendaftaran.status_pendaftaran` |
| StatusPembayaran | BelumLunas, Lunas | `Pendaftaran.status_pembayaran` |
| StatusVerifikasi | Menunggu, Diterima, Ditolak | `Pembayaran.status_verifikasi` |
| StatusPengajuan | Diajukan, Disetujui, Ditolak | `Sertifikat.status_pengajuan` |
| JenisMateri | File, Tautan | `Materi.jenis_materi` |

## 4. Perbedaan ERD vs Class Diagram

| Topik | ERD | Class Diagram | Status |
|---|---|---|---|
| Admin & Pimpinan | Tidak ada entitas; hanya `Akun.peran` dan relasi verifikasi/persetujuan | Class `Admin`, `Pimpinan` dengan `idAdmin`/`idPimpinan` + `nama` | **Konflik** — Q-04 |
| Nama Peserta/Instruktur | Tidak ada atribut `nama`; nama ada di `Akun` | `Peserta.nama`, `Instruktur.nama` | **Konflik** — Q-05 |
| Kelas jadwal | Atribut komposit `jadwal(hari, jam_mulai, jam_selesai)` | Atribut terpisah `hari`, `jamMulai`, `jamSelesai` | Selaras secara makna — Q-07 |
| Jumlah pendaftar | Atribut `jumlah_pendaftar` | `-/jumlahPendaftar` (derived) | Perlu keputusan derived vs stored — Q-09 |
| Status kelulusan | `status_kelulusan` | `-/statusKelulusan: boolean` | **Konflik tipe** — Q-06 |
| Sertifikat tanggal pengajuan | Ada (`tanggal_pengajuan`) | Tidak ada | Class kurang lengkap — Q-12 |
| Materi | `jenis_materi`, `lokasi_materi`, `tanggal_unggah` | `jenis`, `tautanAtauFile` (tanpa tanggal) | Class kurang lengkap — Q-15 |
| Pertemuan judul | `judul_pertemuan` | `judul` | Penamaan saja |
| Program | `Program Kursus` | `Program` | Penamaan saja — Q-04 |
| Nilai | Relasi 1:1 dengan Pendaftaran | `Pendaftaran` tidak menyimpan `idNilai`; asosiasi ada | Selaras |

## 5. Usulan Constraint (menunggu persetujuan)

Constraint berikut **tidak mengubah model logis**, hanya menjaga integritas:

1. `Akun.email` unik.
2. `Peserta.id_akun` unik; `Instruktur.id_akun` unik.
3. `Pendaftaran.id_peserta` + `id_kelas` — keunikan **belum diputuskan** (Q-10).
4. `Nilai.id_pendaftaran` unik (1:1).
5. `Sertifikat.id_pendaftaran` unik (1:1).
6. `Sertifikat.nomor_sertifikat` unik.
7. `Kelas.jumlah_pendaftar >= 0` dan `<= kuota`.
8. `Pembayaran.jumlah_bayar >= 0`.
9. `Program Kursus.nilai_minimal` dalam rentang 0–100.

## 6. Temuan & Pertanyaan

| Temuan | Dampak | Rujukan |
|---|---|---|
| Admin/Pimpinan tidak ada di ERD sebagai tabel | Perlu keputusan: tetap `Akun.peran` atau tabel terpisah | Q-04 |
| Nama peserta/instruktur tidak ada di ERD | Perlu keputusan sumber nama tampilan | Q-05 |
| Tipe `status_kelulusan` tidak konsisten | Perlu keputusan boolean vs enum/teks | Q-06 |
| `jumlah_pendaftar` berpotensi duplikasi data | Perlu keputusan derived vs stored | Q-09 |
| Tidak ada atribut FK eksplisit | Nama kolom FK perlu disetujui | Q-07 |
| Tidak ada aturan kuota/duplikasi pendaftaran | Perlu keputusan validasi | Q-10 |
| `Pertemuan` tidak muncul di DFD | Model DB tetap mengikuti ERD | Q-08 |
| Tidak ada field untuk template/penandatangan sertifikat | Perlu keputusan format | Q-12 |
