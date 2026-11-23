# Dokumentasi Proyek — Course Center Management System

Status: **Phase 5 — F1 fondasi selesai dan teruji end-to-end.** Analisis dan
rencana teknis selesai; keputusan P0 dan Q-05..Q-10 sudah disetujui. Database
PostgreSQL lokal sudah terpasang, skema dan seed diterapkan, serta alur
login/registrasi/profil/ganti sandi sudah diuji. Verifikasi visual Figma masih
tertunda (lihat `implementation/f1-foundation.md`).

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
| `implementation/f1-foundation.md` | Status implementasi fondasi, hasil verifikasi, hal yang belum diuji |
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
| Requirement `Analyzed` | 34 |
| Requirement `Waiting for Clarification` | 25 |
| Requirement `Planned` | 1 |
| Requirement `In Progress` | 1 |
| Requirement `Tested` | 6 |

## Catatan

- Diagram asli **tidak diubah**.
- Nama file dan isi diagram dipertahankan.
- Figma MCP terkena limit paket Starter; Figma REST API dipakai sebagai fallback.
- Inventaris Figma baru struktur (depth 3); detail teks/gaya tertunda karena rate limit.
- Semua keputusan yang mengubah fungsi, data, atau desain harus disetujui pemilik proyek.
