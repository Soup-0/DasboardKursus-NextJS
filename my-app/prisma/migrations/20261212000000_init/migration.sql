-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Peran" AS ENUM ('ADMIN', 'PESERTA', 'INSTRUKTUR', 'PIMPINAN');

-- CreateEnum
CREATE TYPE "StatusPendaftaran" AS ENUM ('MENUNGGU', 'AKTIF');

-- CreateEnum
CREATE TYPE "StatusPembayaran" AS ENUM ('BELUM_LUNAS', 'LUNAS');

-- CreateEnum
CREATE TYPE "StatusVerifikasi" AS ENUM ('MENUNGGU', 'DITERIMA', 'DITOLAK');

-- CreateEnum
CREATE TYPE "StatusPengajuan" AS ENUM ('DIAJUKAN', 'DISETUJUI', 'DITOLAK');

-- CreateEnum
CREATE TYPE "JenisMateri" AS ENUM ('FILE', 'TAUTAN');

-- CreateEnum
CREATE TYPE "StatusKelulusan" AS ENUM ('LULUS', 'TIDAK_LULUS');

-- CreateTable
CREATE TABLE "akun" (
    "id" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "kata_sandi" TEXT NOT NULL,
    "peran" "Peran" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "akun_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "peserta" (
    "id" TEXT NOT NULL,
    "id_akun" TEXT NOT NULL,
    "no_hp" TEXT,
    "alamat" TEXT,

    CONSTRAINT "peserta_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "instruktur" (
    "id" TEXT NOT NULL,
    "id_akun" TEXT NOT NULL,
    "keahlian" TEXT,
    "no_hp" TEXT,

    CONSTRAINT "instruktur_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "program_kursus" (
    "id" TEXT NOT NULL,
    "nama_program" TEXT NOT NULL,
    "deskripsi" TEXT,
    "biaya" DECIMAL(12,2) NOT NULL,
    "nilai_minimal" DECIMAL(5,2) NOT NULL,

    CONSTRAINT "program_kursus_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kelas" (
    "id" TEXT NOT NULL,
    "id_program" TEXT NOT NULL,
    "id_instruktur" TEXT NOT NULL,
    "nama_kelas" TEXT NOT NULL,
    "kuota" INTEGER NOT NULL,
    "jumlah_pendaftar" INTEGER NOT NULL DEFAULT 0,
    "hari" TEXT NOT NULL,
    "jam_mulai" VARCHAR(5) NOT NULL,
    "jam_selesai" VARCHAR(5) NOT NULL,

    CONSTRAINT "kelas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pendaftaran" (
    "id" TEXT NOT NULL,
    "id_peserta" TEXT NOT NULL,
    "id_kelas" TEXT NOT NULL,
    "tanggal_daftar" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "total_tagihan" DECIMAL(12,2) NOT NULL,
    "status_pendaftaran" "StatusPendaftaran" NOT NULL DEFAULT 'MENUNGGU',
    "status_pembayaran" "StatusPembayaran" NOT NULL DEFAULT 'BELUM_LUNAS',

    CONSTRAINT "pendaftaran_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pembayaran" (
    "id" TEXT NOT NULL,
    "id_pendaftaran" TEXT NOT NULL,
    "id_akun_verifikator" TEXT,
    "tanggal_bayar" TIMESTAMP(3),
    "jumlah_bayar" DECIMAL(12,2) NOT NULL,
    "metode_pembayaran" TEXT NOT NULL,
    "bukti_transfer" TEXT,
    "status_verifikasi" "StatusVerifikasi" NOT NULL DEFAULT 'MENUNGGU',
    "alasan_penolakan" TEXT,
    "tanggal_verifikasi" TIMESTAMP(3),

    CONSTRAINT "pembayaran_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "nilai" (
    "id" TEXT NOT NULL,
    "id_pendaftaran" TEXT NOT NULL,
    "nilai_akhir" DECIMAL(5,2),
    "status_kelulusan" "StatusKelulusan",

    CONSTRAINT "nilai_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sertifikat" (
    "id" TEXT NOT NULL,
    "id_pendaftaran" TEXT NOT NULL,
    "id_akun_penyetuju" TEXT,
    "nomor_sertifikat" TEXT,
    "tanggal_pengajuan" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "tanggal_terbit" TIMESTAMP(3),
    "status_pengajuan" "StatusPengajuan" NOT NULL DEFAULT 'DIAJUKAN',
    "alasan_penolakan" TEXT,

    CONSTRAINT "sertifikat_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pertemuan" (
    "id" TEXT NOT NULL,
    "id_kelas" TEXT NOT NULL,
    "nomor_pertemuan" INTEGER NOT NULL,
    "judul_pertemuan" TEXT NOT NULL,

    CONSTRAINT "pertemuan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "materi" (
    "id" TEXT NOT NULL,
    "id_pertemuan" TEXT NOT NULL,
    "judul_materi" TEXT NOT NULL,
    "jenis_materi" "JenisMateri" NOT NULL,
    "lokasi_materi" TEXT NOT NULL,
    "tanggal_unggah" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "materi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "password_reset_token" (
    "id" TEXT NOT NULL,
    "id_akun" TEXT NOT NULL,
    "token_hash" TEXT NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "used_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "password_reset_token_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "akun_email_key" ON "akun"("email");

-- CreateIndex
CREATE UNIQUE INDEX "peserta_id_akun_key" ON "peserta"("id_akun");

-- CreateIndex
CREATE UNIQUE INDEX "instruktur_id_akun_key" ON "instruktur"("id_akun");

-- CreateIndex
CREATE UNIQUE INDEX "pendaftaran_id_peserta_id_kelas_key" ON "pendaftaran"("id_peserta", "id_kelas");

-- CreateIndex
CREATE UNIQUE INDEX "nilai_id_pendaftaran_key" ON "nilai"("id_pendaftaran");

-- CreateIndex
CREATE UNIQUE INDEX "sertifikat_id_pendaftaran_key" ON "sertifikat"("id_pendaftaran");

-- CreateIndex
CREATE UNIQUE INDEX "sertifikat_nomor_sertifikat_key" ON "sertifikat"("nomor_sertifikat");

-- CreateIndex
CREATE UNIQUE INDEX "pertemuan_id_kelas_nomor_pertemuan_key" ON "pertemuan"("id_kelas", "nomor_pertemuan");

-- CreateIndex
CREATE UNIQUE INDEX "password_reset_token_token_hash_key" ON "password_reset_token"("token_hash");

-- CreateIndex
CREATE INDEX "password_reset_token_id_akun_idx" ON "password_reset_token"("id_akun");

-- AddForeignKey
ALTER TABLE "peserta" ADD CONSTRAINT "peserta_id_akun_fkey" FOREIGN KEY ("id_akun") REFERENCES "akun"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "instruktur" ADD CONSTRAINT "instruktur_id_akun_fkey" FOREIGN KEY ("id_akun") REFERENCES "akun"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kelas" ADD CONSTRAINT "kelas_id_program_fkey" FOREIGN KEY ("id_program") REFERENCES "program_kursus"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kelas" ADD CONSTRAINT "kelas_id_instruktur_fkey" FOREIGN KEY ("id_instruktur") REFERENCES "instruktur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pendaftaran" ADD CONSTRAINT "pendaftaran_id_peserta_fkey" FOREIGN KEY ("id_peserta") REFERENCES "peserta"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pendaftaran" ADD CONSTRAINT "pendaftaran_id_kelas_fkey" FOREIGN KEY ("id_kelas") REFERENCES "kelas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pembayaran" ADD CONSTRAINT "pembayaran_id_pendaftaran_fkey" FOREIGN KEY ("id_pendaftaran") REFERENCES "pendaftaran"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pembayaran" ADD CONSTRAINT "pembayaran_id_akun_verifikator_fkey" FOREIGN KEY ("id_akun_verifikator") REFERENCES "akun"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nilai" ADD CONSTRAINT "nilai_id_pendaftaran_fkey" FOREIGN KEY ("id_pendaftaran") REFERENCES "pendaftaran"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sertifikat" ADD CONSTRAINT "sertifikat_id_pendaftaran_fkey" FOREIGN KEY ("id_pendaftaran") REFERENCES "pendaftaran"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sertifikat" ADD CONSTRAINT "sertifikat_id_akun_penyetuju_fkey" FOREIGN KEY ("id_akun_penyetuju") REFERENCES "akun"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pertemuan" ADD CONSTRAINT "pertemuan_id_kelas_fkey" FOREIGN KEY ("id_kelas") REFERENCES "kelas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "materi" ADD CONSTRAINT "materi_id_pertemuan_fkey" FOREIGN KEY ("id_pertemuan") REFERENCES "pertemuan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "password_reset_token" ADD CONSTRAINT "password_reset_token_id_akun_fkey" FOREIGN KEY ("id_akun") REFERENCES "akun"("id") ON DELETE CASCADE ON UPDATE CASCADE;

