# F6 — Nilai & Kelulusan

Tanggal: 2026-12-12
Status: **Implemented, diuji end-to-end (daftar peserta aktif, validasi rentang nilai 0–100, kalkulasi kelulusan otomatis D-08, proteksi penguncian nilai saat sertifikat diajukan/disetujui, otorisasi lintas peran, dan verifikasi visual terhadap Figma `IN2` & `IN4`).**

## Ruang Lingkup

F6 menyelesaikan seluruh modul Pengolahan Nilai (`DFD 5.1–5.3`, `ERD Nilai`, `UC-03`, `UC-04`, `UC-05`, `UC-17`, keputusan **D-08** & **D-17**):

1. **UC-03 · Daftar Peserta Kelas (`/instruktur/kelas/[id]` — Figma `IN2 2:1905`)**:
   - Menampilkan tautan kembali `← Kembali ke Kelas Saya`, nama kelas, program & jadwal, serta 3 tab (`Daftar Peserta`, `Materi` [menunggu F7], `Input Nilai`).
   - Hanya menampilkan peserta berstatus **`AKTIF`** dengan pembayaran **`LUNAS`** (sesuai catatan `IN2`); peserta belum lunas tidak ditampilkan.
   - Anti-IDOR: hanya Instruktur pengampu kelas (`kelas.instruktur.idAkun === session.akunId`) yang dapat mengakses detail kelas; akses ke kelas milik instruktur lain mengembalikan `404`.
2. **UC-04 & UC-05 · Input Nilai Akhir & Penentuan Kelulusan (`/instruktur/kelas/[id]/nilai` — Figma `IN4 2:2070`)**:
   - Tabel batch input nilai 5 kolom (`Peserta`, `Nilai Akhir (0–100)`, `Nilai Minimal`, `Status Kelulusan`, `Keterangan`) + tombol `"Simpan Nilai"`.
   - **Validasi server**: menerima angka `0` s.d. `100` (maksimal 2 desimal sesuai `Decimal(5, 2)`), menolak nilai negatif atau `> 100` dengan pesan error per baris tanpa menimpa input pengguna.
   - **Kalkulasi kelulusan otomatis (DFD 5.3 / D-08)**: `nilaiAkhir >= program.nilaiMinimal` → `LULUS`, selainnya → `TIDAK_LULUS`. Pratinjau status tampil seketika di UI dan dihitung ulang secara otoritatif di server saat transaksi simpan.
   - **Penguncian nilai (DFD 5.3 / `IN4`)**: jika peserta sudah memiliki pengajuan sertifikat berstatus `DIAJUKAN` atau `DISETUJUI`, input dikunci (`Terkunci - sertifikat diajukan`) baik di UI maupun di server action.
   - Metrik dashboard `/instruktur` (`Kelas Belum Dinilai`) otomatis berkurang secara real-time setelah seluruh peserta aktif kelas selesai dinilai.
3. **UC-17 · Nilai & Kelulusan Peserta (`/peserta/nilai` — `project-defined` D-17)**:
   - Menampilkan 3 kartu ringkasan (`Kelas Aktif`, `Sudah Dinilai`, `Lulus`) dan tabel nilai akhir per kelas aktif milik peserta yang login (anti-IDOR), menampilkan `Nilai Akhir`, `Nilai Minimal`, `Status Kelulusan` (`Lulus`, `Tidak Lulus`, `Belum Dinilai`), dan keterangan ketercapaian nilai minimal.

## Berkas Utama

| Area | Berkas |
|---|---|
| Validasi & kalkulasi kelulusan | `lib/validation/nilai.ts` |
| Data Access Layer | `lib/grades.ts` |
| Detail kelas Instruktur (`IN2`) | `components/instruktur/class-detail-header.tsx`, `app/(dashboard)/instruktur/kelas/[id]/page.tsx` |
| Input nilai Instruktur (`IN4`) | `app/(dashboard)/instruktur/kelas/[id]/nilai/{page.tsx,actions.ts}`, `components/instruktur/grade-input-table.tsx` |
| Nilai & Kelulusan Peserta | `app/(dashboard)/peserta/nilai/page.tsx` |
| Navigasi & tautan aktif | `lib/permissions.ts`, `app/(dashboard)/instruktur/page.tsx`, `app/(dashboard)/instruktur/kelas/page.tsx` |

## Keputusan yang Diterapkan

- **D-08**: `Nilai.status_kelulusan` menggunakan enum `LULUS` / `TIDAK_LULUS`, dihitung otomatis terhadap `Program.nilai_minimal`.
- **D-17**: Halaman `/peserta/nilai` dicatat sebagai **`project-defined`** memakai sistem desain Luna karena tidak memiliki frame khusus di Figma.

## Verifikasi yang Sudah Dijalankan (2026-12-12)

### Statis & build

- `npm run typecheck` — Lulus (0 error).
- `npm run lint` — Lulus (0 error, 0 warning).
- `npm run build` — Lulus tanpa warning (Next.js 16.4.6 Turbopack; rute `/instruktur/kelas/[id]`, `/instruktur/kelas/[id]/nilai`, dan `/peserta/nilai` aktif dinamis).

### End-to-end, Validasi & Otorisasi (Browser 1440×900 terhadap PostgreSQL lokal)

| Test | Skenario | Hasil |
|---|---|---|
| Otorisasi lintas peran | Admin ke `/peserta/nilai` & `/instruktur/kelas` → `/admin`; Instruktur ke `/peserta/nilai` → `/instruktur`; Peserta ke `/instruktur/kelas` → `/peserta` | **Lulus** |
| TC-GRADE-01 (`IN2`) | Kelas dengan peserta belum bayar menampilkan empty state jujur; kelas aktif menampilkan `"Peserta Contoh"` beserta email, no HP, dan tanggal daftar | **Lulus** |
| TC-GRADE-02 & TC-GRADE-03 (`IN4`) | Nilai `120` ditolak validasi rentang `0–100`; nilai `88` (min `75`) tersimpan sebagai `Lulus`; nilai `62` (min `75`) tersimpan sebagai `Tidak Lulus`; dashboard `/instruktur` memperbarui `Kelas Belum Dinilai` dari `2` menjadi `0` | **Lulus** |
| TC-GRADE-04 (`UC-17`) | `/peserta/nilai` menampilkan kartu ringkasan jujur (`Sudah Dinilai = 2`, `Lulus = 1`), tabel nilai dengan badge `Lulus` / `Tidak Lulus` / `Belum Dinilai`, dan tidak menampilkan kelas belum bayar | **Lulus** |
| Pembersihan uji | Seluruh data sementara `"Uji Program F6"` (2 nilai, 2 pembayaran, 3 pendaftaran, 3 kelas, 1 program) dibersihkan tanpa menyentuh data pemilik maupun akun seed | **Lulus** |

### Verifikasi Visual terhadap Figma

- `/instruktur/kelas/[id]` selaras dengan `IN2 2:1905` (`← Kembali ke Kelas Saya`, 3 tab, tabel 4 kolom, catatan peserta aktif).
- `/instruktur/kelas/[id]/nilai` selaras dengan `IN4 2:2070` (tabel 5 kolom, input nilai `0–100`, nilai minimal, badge kelulusan & keterangan, tombol `Simpan Nilai`, catatan perhitungan & penguncian).
- `/peserta/nilai` konsisten dengan pola Luna (`project-defined`, D-17) pada viewport `1440×900`.
