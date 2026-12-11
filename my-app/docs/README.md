# Dokumentasi Proyek — Course Center Management System

Status: **Selesai (F1 s.d. F10) — seluruh 67/67 requirement (37 Use Case, 9 DFD, 11 entitas ERD, 10 Non-Functional) berstatus `Tested`, migrasi Prisma formal sinkron, dan 26 test otomatis Vitest lulus.** Menunggu peninjauan akhir pemilik proyek untuk status `Approved` dan keputusan deployment (`Q-20`).

## Sumber Kebenaran

| Jenis | Lokasi |
|---|---|
| Aturan proyek | `AGENTS.md` |
| Master prompt | `MASTER_PROMPT.md` |
| Diagram sistem | `docs/diagrams/DFD_Kelompok1_IMK_Revisi.drawio` (14 halaman) |
| Desain Figma | File `tempatkursus`, key `KFnyU5JyO2XeNI6UU0RlX4` |

## Indeks Dokumen

| Dokumen | Isi |
|---|---|
| `analysis/01-use-case.md` | Aktor, use case, relasi include/extend, permission |
| `analysis/02-dfd.md` | Konteks, Level 0, Level 1, data store, aliran data |
| `analysis/03-erd.md` | Entitas, atribut, relasi, kardinalitas, implikasi FK |
| `analysis/04-class-diagram.md` | Class, atribut, method, enum, relasi, perbandingan dengan ERD |
| `design/figma-inventory.md` | Halaman, frame, komponen, token visual, kendala |
| `traceability/requirements-matrix.md` | Matriks requirement → diagram → desain → modul → test |
| `decisions/open-questions.md` | Gap, konflik, dan keputusan yang menunggu pemilik proyek |
| `architecture/technical-plan.md` | Usulan arsitektur, stack, skema DB, auth, testing |
| `implementation/f1-foundation.md` | Status implementasi fondasi, koreksi desain, dan bukti verifikasi visual |
| `implementation/f2a-master-program-kelas.md` | Implementasi & hasil uji Program Kursus, Kelas & Jadwal, Kelas Saya |
| `implementation/f2b-instruktur-reset-sandi.md` | Implementasi & hasil uji Instruktur, kebijakan sandi, dan reset via email |
| `implementation/f3-peserta-pendaftaran.md` | Implementasi & hasil uji Data Peserta, Kelas Tersedia, dan Pendaftaran |
| `implementation/f4-pembayaran.md` | Implementasi & hasil uji Pembayaran Transfer, Unggah Ulang, Verifikasi & Tunai |
| `implementation/f5-kartu-peserta.md` | Implementasi & hasil uji Kartu Peserta CR80 (pratinjau, PDF, & syarat status) |
| `implementation/f6-nilai-kelulusan.md` | Implementasi & hasil uji Daftar Peserta Kelas, Input Nilai, & Kelulusan |
| `implementation/f7-pertemuan-materi.md` | Implementasi & hasil uji Pertemuan, Unggah/Tautan Materi, & Kontrol Akses |
| `implementation/f8-sertifikat.md` | Implementasi & hasil uji Pengajuan, Persetujuan, & PDF Sertifikat A4 |
| `implementation/f9-laporan-dashboard.md` | Implementasi & hasil uji 5 Laporan Pimpinan (PDF+CSV) & Grafik Dashboard |
| `implementation/f10-finalisasi.md` | Migrasi Prisma formal, test suite Vitest, & audit responsif/integrasi akhir |
| `implementation/database-setup.md` | Panduan pemula membuat database + user aplikasi dan menguji koneksi |

## Aturan Status

- `Analyzed` — sudah dibaca dari sumber.
- `Waiting for Clarification` — ada konflik/gap yang belum diputuskan.
- `Planned` — sudah masuk rencana teknis.
- `In Progress` — kode sudah ada, tetapi belum teruji penuh.
- `Tested` — sudah diuji terhadap database/HTTP nyata; verifikasi visual bisa
  masih terpisah.
- `Implemented` / `Approved` — belum ada pada tahap ini.

## Ringkasan Analisis

| Item | Jumlah |
|---|---|
| Aktor | 4 |
| Use case | 37 |
| Proses DFD Level 0 | 9 |
| Sub-proses DFD Level 1 | 33 |
| Data store | 10 (D1–D10) |
| Entitas ERD | 11 |
| Class diagram | 13 |
| Frame Figma utama | 27 (Low-fi) + 7 (IMK) |
| Requirement `Analyzed` | 0 |
| Requirement `Waiting for Clarification` | 0 |
| Requirement `Planned` | 0 |
| Requirement `In Progress` | 0 |
| Requirement `Tested` | 67 |

## Catatan

- Diagram `.drawio` telah direvisi atas izin pemilik (D-19, D-21) khusus untuk alur email reset kata sandi (Diagram Konteks, DFD Level 0, DFD 8.4, Use Case). Entitas ERD & peran tetap dijaga sesuai keputusan pemilik.
- Figma MCP aktif (paket Starter/View) dan dipakai terarah per fase. Layar tanpa frame Figma dicatat sebagai `project-defined` (D-17).
- Semua keputusan yang mengubah fungsi, data, atau desain harus disetujui pemilik proyek.
