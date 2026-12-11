# F8 — Pengajuan, Persetujuan & Penerbitan Sertifikat (PDF A4 Lanskap)

Tanggal: 2026-12-12
Status: **Implemented, diuji end-to-end (pengajuan Peserta & manual Admin, kunci nilai F6, penolakan Pimpinan dengan alasan wajib, persetujuan Pimpinan dengan nomor berurutan `CERT/YYYY/XXXX`, generator PDF A4 lanskap tanpa QR, ajukan ulang, otorisasi lintas peran, anti-IDOR, dan verifikasi visual terhadap Figma `AD8` & `PM1`).**

## Ruang Lingkup

F8 menyelesaikan seluruh modul Penerbitan Sertifikat (`DFD 6.1–6.3`, `ERD Sertifikat`, `UC-16`, `UC-29`, `UC-30`, `UC-31`, keputusan **D-15**, **D-17**, **D-23**):

1. **DFD 6.1 · Pengajuan Sertifikat (Peserta `UC-16` & Manual Admin `UC-29`)**:
   - Syarat ketat di server: hanya pendaftaran berstatus **`AKTIF`**, pembayaran **`LUNAS`**, dan nilai **`LULUS`** yang boleh diajukan.
   - Peserta mengajukan langsung melalui `/peserta/sertifikat` (`project-defined`, D-17); Admin memantau seluruh pengajuan serta membuat pengajuan manual untuk peserta yang lulus melalui `/admin/sertifikat` (**Figma `AD8 2:1674`**) tanpa tombol persetujuan.
   - Integrasi **F6**: begitu status sertifikat menjadi `DIAJUKAN` atau `DISETUJUI`, nilai peserta otomatis terkunci (`Terkunci - sertifikat diajukan`) di `/instruktur/kelas/[id]/nilai`.
   - Pengajuan yang ditolak Pimpinan (`DITOLAK`) menampilkan alasan penolakan di akun Peserta dan Admin, dan dapat diajukan ulang (`Ajukan Ulang`) menggunakan record `Sertifikat` `1:1` yang sama.
2. **DFD 6.2 · Persetujuan & Penolakan Pimpinan (`UC-30`, `UC-31` — `/pimpinan/sertifikat`, Figma `PM1 2:2327`)**:
   - Hanya peran **`PIMPINAN`** yang dapat menyetujui atau menolak pengajuan.
   - **Setujui (`UC-30`)**: secara transaksional menghasilkan nomor sertifikat unik berurutan per tahun berpola **`CERT/YYYY/XXXX`** (**D-23**), menyimpan `id_akun_penyetuju` & `tanggal_terbit`, dan otomatis membuka akses unduh PDF di akun Peserta.
   - **Tolak (`UC-31`)**: mewajibkan `alasan_penolakan` minimal 5 karakter dan memindahkan entri ke riwayat persetujuan.
3. **DFD 6.3 · Generator PDF A4 Lanskap & Route Unduh Terautentikasi (`/api/dokumen/sertifikat/[id]`)**:
   - Menggunakan `pdf-lib` (`lib/pdf/sertifikat.ts`) untuk menghasilkan sertifikat **A4 lanskap (`841,89 × 595,28 pt`)** berpalet Luna tanpa QR (**D-15**), menampilkan nomor `CERT/YYYY/XXXX`, nama peserta, program, kelas, instruktur, nilai akhir, tanggal terbit, dan blok penandatangan nama **Pimpinan penyetuju** dengan jabatan **`Pimpinan Lembaga Kursus`** (**D-23**).
   - Route `/api/dokumen/sertifikat/[id]` memeriksa sesi (`401`), otorisasi & anti-IDOR (`PESERTA` hanya miliknya, `ADMIN`/`PIMPINAN` diizinkan, `INSTRUKTUR` ditolak `403`), serta memastikan sertifikat sudah berstatus `DISETUJUI` (`403` jika belum terbit).

## Berkas Utama

| Area | Berkas |
|---|---|
| Validasi & DAL Sertifikat | `lib/validation/sertifikat.ts`, `lib/certificates.ts` |
| Generator PDF A4 Lanskap | `lib/pdf/sertifikat.ts` |
| Route Handler PDF terautentikasi | `app/api/dokumen/sertifikat/[id]/route.ts` |
| Admin Pengajuan (`AD8`) | `app/(dashboard)/admin/sertifikat/{page.tsx,actions.ts}`, `components/admin/admin-certificate-manager.tsx` |
| Pimpinan Persetujuan (`PM1`) | `app/(dashboard)/pimpinan/sertifikat/{page.tsx,actions.ts}`, `components/pimpinan/pimpinan-certificate-manager.tsx` |
| Peserta Sertifikat (`UC-16`) | `app/(dashboard)/peserta/sertifikat/{page.tsx,actions.ts}`, `components/peserta/peserta-certificate-manager.tsx` |
| Navigasi & dashboard aktif | `lib/permissions.ts`, `app/(dashboard)/admin/page.tsx`, `app/(dashboard)/pimpinan/page.tsx` |

## Keputusan yang Diterapkan

- **D-15**: Sertifikat diterbitkan tanpa QR/verifikasi publik untuk tahap ini.
- **D-17**: Halaman `/peserta/sertifikat` dan tabel riwayat tambahan pada `PM1` dicatat sebagai **`project-defined`** memakai sistem desain Luna.
- **D-23**: Tata letak A4 lanskap palet Luna, pola nomor `CERT/YYYY/XXXX`, penandatangan nama Pimpinan penyetuju (`Pimpinan Lembaga Kursus`).

## Verifikasi yang Sudah Dijalankan (2026-12-12)

### Statis & build

- `npm run typecheck` — Lulus (0 error).
- `npm run lint` — Lulus (0 error, 0 warning).
- `npm run build` — Lulus tanpa warning (Next.js 16.4.6 Turbopack; rute `/admin/sertifikat`, `/pimpinan/sertifikat`, `/peserta/sertifikat`, dan `/api/dokumen/sertifikat/[id]` aktif dinamis).

### End-to-end, Kunci Nilai, PDF A4 & Anti-IDOR (Browser 1440×900 terhadap PostgreSQL lokal)

| Test | Skenario | Hasil |
|---|---|---|
| Otorisasi lintas peran | Admin ↔ Pimpinan ↔ Peserta saling diblokir pada rute sertifikat peran lain; Admin tidak memiliki tombol `Setujui` | **Lulus** |
| TC-CERT-01 + kunci nilai F6 | Peserta mengajukan sertifikat `"Uji Kelas Sertifikat A F8"` → status `Menunggu Persetujuan Pimpinan`; di tab `Input Nilai` Instruktur, nilai peserta otomatis `disabled` (`Terkunci - sertifikat diajukan`) | **Lulus** |
| TC-CERT-03 (`AD8` / UC-29) | Admin membuat pengajuan manual untuk `"Uji Kelas Sertifikat B F8"` via `"Buat Pengajuan"` → masuk antrean Pimpinan | **Lulus** |
| TC-CERT-05 (`PM1` / UC-31) | Pimpinan klik `"Tolak"` dengan alasan kosong ditolak validasi; menolak dengan alasan tersimpan & tampil di Peserta dan Admin | **Lulus** |
| TC-CERT-04 & TC-CERT-02 (`PM1` / UC-30 / UC-16) | Pimpinan menyetujui `"Uji Kelas Sertifikat B F8"` → terbit nomor `CERT/2026/0001`; Peserta mengunduh PDF A4 lanskap valid (`2.357 bytes`, seluruh teks & penandatangan `Pimpinan Kursus` / `Pimpinan Lembaga Kursus` terverifikasi); Peserta berhasil `"Ajukan Ulang Sertifikat"` pada pengajuan yang ditolak | **Lulus** |
| Anti-IDOR & autentikasi | Instruktur mengakses `/api/dokumen/sertifikat/[id]` → HTTP `403`; tanpa sesi → HTTP `401` | **Lulus** |
| Pembersihan uji | Seluruh data sementara `"Uji Program F8"` (2 sertifikat, 2 nilai, 2 pembayaran, 2 pendaftaran, 2 kelas, 1 program) dibersihkan tanpa menyentuh data pemilik maupun akun seed | **Lulus** |

### Verifikasi Visual terhadap Figma

- `/admin/sertifikat` selaras dengan `AD8 2:1674` (tabel 5 kolom, badge status, tombol `"Buat Pengajuan"` & `"Lihat"`, catatan peran Admin tidak dapat menyetujui).
- `/pimpinan/sertifikat` selaras dengan `PM1 2:2327` (2 kolom tabel antrean `Tinjau` + panel kanan `340px` `"Detail Pengajuan"` dengan alasan penolakan & tombol `"Setujui"` / `"Tolak"`, ditambah riwayat persetujuan).
- `/peserta/sertifikat` (`project-defined`, D-17) dan dokumen PDF A4 lanskap `sertifikat-cert-2026-0001.pdf` telah diperiksa langsung dan bebas tumpang tindih.
