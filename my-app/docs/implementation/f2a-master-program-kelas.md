# F2a — Data Master: Program Kursus & Kelas / Jadwal

Tanggal: 2026-12-11
Status: **Implemented, diuji end-to-end (CRUD, validasi, otorisasi peran, integritas relasi), dan diverifikasi visual terhadap Figma (`AD1`, `AD3`, `IN1`).**

## Ruang Lingkup

F2a mencakup tiga modul utama sesuai DFD 1.1, DFD 1.3, ERD (`Program`, `Kelas`), dan Figma (`AD1 2:957`, `AD3 2:1165`, `IN1 2:1835`):

1. **UC-20 · Data Program Kursus (`/admin/program`)** — Admin dapat melihat daftar program (beserta jumlah kelas terkait), menambah program baru, mengubah program, dan menghapus program yang belum memiliki kelas terkait.
2. **UC-22 · Data Kelas dan Jadwal (`/admin/kelas`)** — Admin dapat melihat daftar kelas (kelas, program, instruktur dari `Akun.nama` sesuai D-07, jadwal datar `hari`/`jam_mulai`/`jam_selesai` sesuai D-09, kuota `jumlah_pendaftar/kuota` sesuai D-10), menambah kelas, mengubah kelas (dengan validasi `kuota >= jumlah_pendaftar` dan `jamSelesai > jamMulai`), serta menghapus kelas yang belum memiliki pendaftaran maupun pertemuan.
3. **UC-02 · Kelas Saya (`/instruktur/kelas`)** — Instruktur dapat melihat daftar kelas yang diampunya beserta jadwal dan ringkasan `Peserta Aktif / Kuota`. Tombol `Buka Kelas` tetap dinonaktifkan dengan keterangan jujur hingga modul F6–F7 (daftar peserta, materi, nilai) tersedia.

## Berkas Utama

| Area | Berkas |
|---|---|
| Validasi Zod | `lib/validation/program.ts`, `lib/validation/kelas.ts` |
| Data Access Layer | `lib/programs.ts`, `lib/classes.ts` |
| Komponen UI | `components/ui/select.tsx`, `components/admin/program-manager.tsx`, `components/admin/kelas-manager.tsx` |
| Rute & Server Actions Admin | `app/(dashboard)/admin/program/page.tsx`, `app/(dashboard)/admin/program/actions.ts`, `app/(dashboard)/admin/kelas/page.tsx`, `app/(dashboard)/admin/kelas/actions.ts` |
| Rute Instruktur | `app/(dashboard)/instruktur/kelas/page.tsx` |
| Navigasi & Judul Halaman | `lib/permissions.ts` |

## Keputusan yang Diterapkan

- **D-07**: Nama instruktur ditampilkan melalui relasi `Instruktur -> Akun.nama`.
- **D-09**: Jadwal kelas memakai kolom datar `hari`, `jam_mulai`, `jam_selesai` (validasi `jamSelesai > jamMulai`).
- **D-10**: Kuota ditampilkan sebagai `{jumlah_pendaftar}/{kuota}` dan edit kuota menolak angka lebih kecil dari `jumlah_pendaftar`.
- **D-17**: Konfirmasi hapus inline, empty state tabel, dan peringatan ketergantungan (belum ada program/instruktur) dicatat sebagai **`project-defined`**.

## Verifikasi yang Sudah Dijalankan (2026-12-11)

### Statis & build

- `npm run typecheck` — Lulus (0 error).
- `npm run lint` — Lulus (0 error, 0 warning).
- `npm run build` — Lulus (Next.js 16.4.6 Turbopack; rute `/admin/program`, `/admin/kelas`, `/instruktur/kelas` seluruhnya dinamis).

### End-to-end & Otorisasi (Browser 1440×900 terhadap PostgreSQL lokal)

| Test | Skenario | Hasil |
|---|---|---|
| Otorisasi lintas peran | Pimpinan mengakses `/admin/program`, `/admin/kelas`, `/instruktur/kelas` → dialihkan ke `/pimpinan`; Peserta mengakses `/admin/program`, `/instruktur/kelas` → dialihkan ke `/peserta` | **Lulus** |
| TC-PROG-01 | Validasi form program (nama kosong, `nilaiMinimal = 150`) menampilkan pesan error per field | **Lulus** |
| TC-PROG-02 | Tambah program → ubah biaya → cek integritas relasi (hapus diblokir saat memiliki kelas terkait) → hapus setelah kelas dihapus | **Lulus** |
| TC-CLASS-03 | Validasi form kelas (`jamSelesai <= jamMulai`) menolak input dengan pesan yang jelas | **Lulus** |
| TC-CLASS-04 | Tambah kelas → ubah hari & kuota → hapus kelas kembali ke empty state | **Lulus** |
| TC-CLASS-01 | Instruktur melihat kelas yang ditugaskan pada `/instruktur` (`Kelas Diampu = 1`) dan `/instruktur/kelas` (`Rabu, 19:00–21:00`, `0 / 30`) | **Lulus** |

### Verifikasi Visual terhadap Figma

- `/admin/program` selaras dengan `AD1 2:957` (layout dua kolom: tabel 5 kolom + panel kanan `340px` `"Tambah / Ubah Program"`, tombol outline `"Ubah"`, header `"Data Program Kursus"`).
- `/admin/kelas` selaras dengan `AD3 2:1165` (layout dua kolom: tabel 6 kolom + panel kanan `340px` `"Tambah / Ubah Kelas"`, format kuota `0/30`, input jadwal datar sesuai D-09, header `"Data Kelas dan Jadwal"`).
- `/instruktur/kelas` selaras dengan `IN1 2:1835` (tabel 5 kolom, caption bawah `"Jadwal dan data kelas diatur oleh Admin. Anda hanya dapat melihatnya."`, header `"Kelas Saya"`).
- Data uji sementara (`Uji Pemrograman Web`, `Uji Web Batch 1`) sudah dihapus kembali melalui UI agar database lokal tetap bersih.
