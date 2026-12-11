# F7 — Pertemuan & Materi Kelas

Tanggal: 2026-12-12
Status: **Implemented, diuji end-to-end (CRUD Pertemuan & Materi file/tautan, validasi magic-byte & anti-XSS URL, konfirmasi hapus inline, kontrol akses materi DFD 9.2 / UC-19 di UI & API upload, dan verifikasi visual terhadap Figma `IN3`).**

## Ruang Lingkup

F7 menyelesaikan seluruh modul Materi Kelas (`DFD 9.1–9.3`, `ERD Pertemuan` & `Materi`, `UC-06`, `UC-18`, `UC-19`, keputusan **D-05**, **D-13**, **D-17**, **D-20**):

1. **UC-06 · Kelola Pertemuan & Materi (`/instruktur/kelas/[id]/materi` — Figma `IN3 2:1980`, D-13)**:
   - Mengaktifkan tab `"Materi"` pada detail kelas Instruktur (anti-IDOR: hanya Instruktur pengampu kelas yang dapat mengelola).
   - **CRUD Pertemuan**: tambah pertemuan dengan validasi unik `(id_kelas, nomor_pertemuan)`, ubah judul inline (`Ubah Judul`), dan hapus pertemuan dengan konfirmasi inline (termasuk pembersihan berkas lokal terkait).
   - **CRUD Materi (`FILE` & `TAUTAN`)**:
     - Jenis `FILE`: unggahan disimpan ke `uploads/materi/{idPertemuan}/` di luar `public/` (**D-05**), batas 5 MB, dengan validasi **magic bytes** pada server untuk **PDF, PPTX, DOCX, JPG, atau PNG**.
     - Jenis `TAUTAN`: validasi protokol ketat hanya `https://` atau `http://` (menolak `javascript:`, `data:`, dll. untuk mencegah XSS).
     - Mendukung ubah materi (termasuk pembersihan berkas lama jika file diganti atau beralih ke tautan) serta penghapusan dengan **konfirmasi inline** sesuai catatan `IN3`.
2. **UC-18 & UC-19 · Buka Kelas, Periksa Akses & Lihat Materi (`/peserta/kelas/[id]#materi` — `project-defined` D-17, D-20)**:
   - Sesuai **D-20**, materi kelas diakses melalui detail kelas (tidak ada menu terpisah di sidebar), dengan tombol `"Buka Kelas"` aktif dari `/peserta` dan `/peserta/pendaftaran`.
   - **DFD 9.2 / UC-19 (`Periksa Akses Materi`)**: server hanya memuat daftar pertemuan & materi jika peserta memiliki pendaftaran berstatus **`AKTIF`** dan pembayaran **`LUNAS`**. Peserta yang belum mendaftar atau belum lunas melihat blok `"Materi Kelas Belum Dapat Diakses"` (tanpa pernah menerima data materi di respons).
   - Endpoint berkas `/api/uploads/materi/...` turut memeriksa status `AKTIF` + `LUNAS` di server (peserta belum bayar yang mengakses URL langsung ditolak dengan HTTP `403`).

## Berkas Utama

| Area | Berkas |
|---|---|
| Penyimpanan & route aman | `lib/storage.ts`, `app/api/uploads/[...path]/route.ts` |
| Validasi & DAL materi | `lib/validation/materi.ts`, `lib/materials.ts` |
| Instruktur Kelola Materi (`IN3`) | `app/(dashboard)/instruktur/kelas/[id]/materi/{page.tsx,actions.ts}`, `components/instruktur/materi-manager.tsx`, `components/instruktur/class-detail-header.tsx` |
| Peserta Detail Kelas & Materi | `components/peserta/class-materials-section.tsx`, `app/(dashboard)/peserta/kelas/[id]/page.tsx`, `app/(dashboard)/peserta/page.tsx`, `app/(dashboard)/peserta/pendaftaran/page.tsx` |

## Keputusan yang Diterapkan

- **D-05**: Berkas materi disimpan di `uploads/materi/` (di luar `public/`) dan disajikan melalui `/api/uploads/[...path]` terautentikasi.
- **D-13**: Entitas `Pertemuan` diimplementasikan penuh sesuai ERD & Class Diagram (`1:N` ke `Materi`).
- **D-17 & D-20**: Bagian materi pada detail kelas Peserta dicatat sebagai **`project-defined`** dalam sistem desain Luna, diakses melalui detail kelas (`Buka Kelas`) tanpa menu sidebar terpisah.

## Verifikasi yang Sudah Dijalankan (2026-12-12)

### Statis & build

- `npm run typecheck` — Lulus (0 error).
- `npm run lint` — Lulus (0 error, 0 warning).
- `npm run build` — Lulus tanpa warning (Next.js 16.4.6 Turbopack; rute `/instruktur/kelas/[id]/materi` aktif dinamis).

### End-to-end, Keamanan Unggahan & Kontrol Akses (Browser 1440×900 terhadap PostgreSQL lokal)

| Test | Skenario | Hasil |
|---|---|---|
| TC-MAT-01..03 (`IN3` / UC-06) | Tambah 2 pertemuan, ubah judul Pertemuan 2, tolak unggahan `.txt` via magic-byte, unggah `materi-uji.pdf` (`PDF`), tolak URL `javascript:alert(1)` (anti-XSS), simpan `https://example.com/video-f7` (`Tautan`), hapus materi dengan konfirmasi inline `"Ya, Hapus"` | **Lulus** |
| TC-MAT-04 (`UC-18`) | Tombol `"Buka Kelas"` di `/peserta/pendaftaran` membuka `/peserta/kelas/[id]#materi`; badge `Akses Terbuka`, daftar pertemuan & materi tampil, akses `/api/uploads/materi/...` mengembalikan HTTP `200` (`application/pdf`) | **Lulus** |
| TC-MAT-05 (`UC-19` / DFD 9.2) | Pada kelas yang belum dibayar (`"Uji Kelas Materi Terkunci F7"`), UI menampilkan badge `Terkunci` tanpa membocorkan nama/isi materi, dan akses langsung ke `/api/uploads/materi/...` mengembalikan HTTP `403` (`Akses ditolak.`) | **Lulus** |
| Pembersihan uji | Seluruh data sementara `"Uji Program F7"` (1 pembayaran, 2 pendaftaran, 2 kelas, 3 pertemuan, 2 berkas PDF upload) dibersihkan tanpa menyentuh data pemilik maupun akun seed | **Lulus** |

### Verifikasi Visual terhadap Figma

- `/instruktur/kelas/[id]/materi` selaras dengan `IN3 2:1980` (tata letak 2 kolom, kartu pertemuan dengan `"Ubah Judul"`, baris materi `#f3f9fb` dengan badge tipe + tanggal + `"Ubah"`/`"Hapus"`, konfirmasi hapus inline, `"+ Tambah Pertemuan"`, panel kanan `340px` `"Tambah Materi"`, dan catatan kaki).
- `/peserta/kelas/[id]#materi` konsisten dengan pola visual Luna (`project-defined`, D-17 & D-20) pada viewport `1440×900`.
