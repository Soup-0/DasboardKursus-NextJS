# Analisis Class Diagram

Sumber: halaman **Class Diagram** pada `docs/diagrams/DFD_Kelompok1_IMK_Revisi.drawio`.
Status: **Analyzed**.

## 1. Daftar Class

| Class | ID | Peran |
|---|---|---|
| Akun | `cd-n2` | Induk/akun autentikasi semua peran |
| Peserta | `cd-n11` | Turunan Akun |
| Admin | `cd-n23` | Turunan Akun |
| Pimpinan | `cd-n36` | Turunan Akun |
| Instruktur | `cd-n43` | Turunan Akun |
| Pendaftaran | `cd-n53` | Transaksi pendaftaran kelas |
| Pembayaran | `cd-n62` | Transaksi pembayaran |
| Sertifikat | `cd-n74` | Pengajuan & penerbitan sertifikat |
| Kelas | `cd-n84` | Kelas yang diselenggarakan |
| Program | `cd-n96` | Program kursus |
| Nilai | `cd-n106` | Nilai & kelulusan |
| Pertemuan | `cd-n113` | Pertemuan kelas |
| Materi | `cd-n121` | Materi pembelajaran |

## 2. Atribut & Method per Class

### Akun (`cd-n2`)

| Anggota | Tipe | Visibility |
|---|---|---|
| idAkun | String | private |
| email | String | private |
| kataSandi | String | private |
| peran | String | private |
| login() | void | public |
| logout() | void | public |
| gantiKataSandi() | void | public |

### Peserta (`cd-n11`)

| Anggota | Tipe | Visibility |
|---|---|---|
| idPeserta | String | private |
| nama | String | private |
| noTelepon | String | private |
| alamat | String | private |
| registrasi() | void | public |
| pilihKelas() | void | public |
| unggahBukti() | void | public |
| lihatNilai() | void | public |
| cetakKartuPeserta() | void | public |
| mintaSertifikat() | void | public |

### Admin (`cd-n23`)

| Anggota | Tipe | Visibility |
|---|---|---|
| idAdmin | String | private |
| nama | String | private |
| kelolaProgram() | void | public |
| kelolaInstruktur() | void | public |
| kelolaKelas() | void | public |
| kelolaPeserta() | void | public |
| daftarkanPesertaManual() | void | public |
| verifikasiTransfer() | void | public |
| catatPembayaranTunai() | void | public |
| resetKataSandi() | void | public |
| buatPengajuanSertifikat() | void | public |

### Pimpinan (`cd-n36`)

| Anggota | Tipe | Visibility |
|---|---|---|
| idPimpinan | String | private |
| nama | String | private |
| setujuiSertifikat() | void | public |
| buatLaporan() | void | public |
| lihatDashboard() | void | public |

### Instruktur (`cd-n43`)

| Anggota | Tipe | Visibility |
|---|---|---|
| idInstruktur | String | private |
| nama | String | private |
| noTelepon | String | private |
| keahlian | String | private |
| lihatJadwal() | void | public |
| lihatDaftarPeserta() | void | public |
| inputNilai() | void | public |
| kelolaMateri() | void | public |

### Pendaftaran (`cd-n53`)

| Anggota | Tipe | Visibility |
|---|---|---|
| idPendaftaran | String | private |
| tanggalDaftar | Date | private |
| totalTagihan | double | private |
| statusPendaftaran | StatusPendaftaran | private |
| statusPembayaran | StatusPembayaran | private |
| buatPendaftaran() | void | public |
| perbaruiStatusPembayaran() | void | public |

### Pembayaran (`cd-n62`)

| Anggota | Tipe | Visibility |
|---|---|---|
| idPembayaran | String | private |
| tanggalBayar | Date | private |
| jumlahBayar | double | private |
| metodePembayaran | String | private |
| buktiTransfer | String | private |
| statusVerifikasi | StatusVerifikasi | private |
| alasanPenolakan | String | private |
| unggahBukti() | void | public |
| verifikasi() | void | public |
| catatTunai() | void | public |

### Sertifikat (`cd-n74`)

| Anggota | Tipe | Visibility |
|---|---|---|
| idSertifikat | String | private |
| nomorSertifikat | String | private |
| tanggalTerbit | Date | private |
| statusPengajuan | StatusPengajuan | private |
| alasanPenolakan | String | private |
| mengajukan() | void | public |
| prosesPersetujuan() | void | public |
| terbitkan() | void | public |

### Kelas (`cd-n84`)

| Anggota | Tipe | Visibility |
|---|---|---|
| idKelas | String | private |
| namaKelas | String | private |
| hari | List&lt;String&gt; | private |
| jamMulai | Time | private |
| jamSelesai | Time | private |
| kuota | int | private |
| /jumlahPendaftar | int | private (derived) |
| tambahKelas() | void | public |
| ubahKelas() | void | public |
| cekKuota() | boolean | public |

### Program (`cd-n96`)

| Anggota | Tipe | Visibility |
|---|---|---|
| idProgram | String | private |
| namaProgram | String | private |
| deskripsi | String | private |
| biaya | double | private |
| nilaiMinimal | double | private |
| tambahProgram() | void | public |
| ubahProgram() | void | public |
| getDetailProgram() | String | public |

### Nilai (`cd-n106`)

| Anggota | Tipe | Visibility |
|---|---|---|
| idNilai | String | private |
| nilaiAkhir | double | private |
| /statusKelulusan | boolean | private (derived) |
| catatNilai() | void | public |
| hitungKelulusan() | boolean | public |

### Pertemuan (`cd-n113`)

| Anggota | Tipe | Visibility |
|---|---|---|
| idPertemuan | String | private |
| nomorPertemuan | int | private |
| judul | String | private |
| tambahPertemuan() | void | public |
| ubahJudul() | void | public |
| hapusPertemuan() | void | public |

### Materi (`cd-n121`)

| Anggota | Tipe | Visibility |
|---|---|---|
| idMateri | String | private |
| judul | String | private |
| jenis | JenisMateri | private |
| tautanAtauFile | String | private |
| unggah() | void | public |
| ubah() | void | public |
| hapus() | void | public |
| periksaAkses() | boolean | public |

## 3. Enumerasi

| Enum | Nilai |
|---|---|
| StatusPendaftaran | Menunggu, Aktif |
| StatusPembayaran | BelumLunas, Lunas |
| StatusVerifikasi | Menunggu, Diterima, Ditolak |
| StatusPengajuan | Diajukan, Disetujui, Ditolak |
| JenisMateri | File, Tautan |

## 4. Relasi & Multiplicity

| Relasi | Dari | Ke | Multiplicity | Jenis |
|---|---|---|---|---|
| Generalization | Peserta, Admin, Pimpinan, Instruktur | Akun | — | Pewarisan (hollow triangle) |
| melakukan | Peserta | Pendaftaran | 1 → 0..* | Asosiasi |
| memverifikasi | Admin | Pembayaran | 1 → 0..* | Asosiasi |
| menyetujui | Pimpinan | Sertifikat | 1 → 0..* | Asosiasi |
| mengajar | Instruktur | Kelas | 1 → 0..* | Asosiasi |
| menyediakan | Program | Kelas | 1 → 0..* | Asosiasi |
| memiliki | Pendaftaran | Pembayaran | 1 → 0..* | Asosiasi |
| mendaftar di | Pendaftaran | Kelas | 0..* → 1 | Asosiasi |
| mendapatkan | Pendaftaran | Sertifikat | 1 → 0..1 | Asosiasi |
| memperoleh | Pendaftaran | Nilai | 1 → 0..1 | Asosiasi |
| memiliki | Kelas | Pertemuan | 1 → 1..* | Komposisi/agregasi |
| memuat | Pertemuan | Materi | 1 → 0..* | Komposisi/agregasi |

## 5. Perbandingan dengan ERD

| Topik | ERD | Class Diagram | Rekomendasi |
|---|---|---|---|
| Akun–peran | `Akun.peran` + relasi Peserta/Instruktur | Generalization 4 class ke Akun | Ikuti ERD untuk tabel; class dapat dipetakan ke objek peran (Q-04) |
| Admin/Pimpinan | Tanpa entitas | Class dengan id + nama | Perlu keputusan |

> Untuk daftar konflik lengkap lihat `03-erd.md` bagian 4 dan `docs/decisions/open-questions.md`.

## 6. Pemetaan Method ke Proses DFD

| Method | Proses DFD |
|---|---|
| `Akun.login/logout/gantiKataSandi` | 8.1, 8.3 |
| `Admin.resetKataSandi` | 8.4 |
| `Admin.kelolaProgram/Instruktur/Kelas/Peserta` | 1.1–1.4 |
| `Peserta.registrasi` | 2.1 |
| `Peserta.pilihKelas` | 2.3 |
| `Pendaftaran.buatPendaftaran` | 2.3 |
| `Peserta.unggahBukti`, `Pembayaran.unggahBukti` | 3.1 |
| `Pembayaran.verifikasi`, `Admin.verifikasiTransfer` | 3.2 |
| `Pembayaran.catatTunai`, `Admin.catatPembayaranTunai` | 3.3 |
| `Pendaftaran.perbaruiStatusPembayaran` | 3.4 |
| `Peserta.cetakKartuPeserta` | 4.1–4.2 |
| `Instruktur.lihatDaftarPeserta` | 5.1 |
| `Instruktur.inputNilai`, `Nilai.catatNilai` | 5.2 |
| `Nilai.hitungKelulusan` | 5.3 |
| `Peserta.mintaSertifikat`, `Sertifikat.mengajukan` | 6.1 |
| `Pimpinan.setujuiSertifikat`, `Sertifikat.prosesPersetujuan` | 6.2 |
| `Sertifikat.terbitkan` | 6.3 |
| `Pimpinan.buatLaporan/lihatDashboard` | 7.1–7.6 |
| `Instruktur.kelolaMateri`, `Materi.unggah/ubah/hapus` | 9.1 |
| `Materi.periksaAkses` | 9.2 |
| `Peserta.lihatNilai` | 5.3 |

## 7. Temuan

| Temuan | Dampak | Rujukan |
|---|---|---|
| Class diagram memakai inheritance, ERD memakai peran | Perlu strategi pemetaan | Q-04 |
| Class `Sertifikat` tidak memuat `tanggalPengajuan` | Tambahkan saat implementasi agar sesuai ERD | Q-12 |
| Class `Materi` tidak memuat `tanggalUnggah`/`lokasi` | Tambahkan agar sesuai ERD | Q-15 |
| `statusKelulusan` boolean vs `status_kelulusan` ERD | Perlu keputusan tipe | Q-06 |
| `Kelas.jumlahPendaftar` ditandai derived | Perlu keputusan penyimpanan | Q-09 |
| Tidak ada method untuk laporan per jenis | Nama method generik `buatLaporan()` | Q-13 |
| Tidak ada method untuk unggah ulang bukti | Use case UC-12 ada | Q-17 |
