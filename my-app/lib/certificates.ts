import {
  Prisma,
  type StatusKelulusan,
  type StatusPembayaran,
  type StatusPendaftaran,
  type StatusPengajuan,
} from "@prisma/client";
import { prisma } from "@/lib/db";
import type { Peran } from "@/lib/permissions";

export function isEligibleForCertificate(params: {
  statusPendaftaran: StatusPendaftaran;
  statusPembayaran: StatusPembayaran;
  statusKelulusan: StatusKelulusan | null | undefined;
}): boolean {
  return (
    params.statusPendaftaran === "AKTIF" &&
    params.statusPembayaran === "LUNAS" &&
    params.statusKelulusan === "LULUS"
  );
}

/**
 * Menghasilkan nomor sertifikat berurutan per tahun sesuai D-23: CERT/YYYY/XXXX.
 */
async function generateNextCertificateNumber(
  tx: Prisma.TransactionClient,
  year: number,
): Promise<string> {
  const prefix = `CERT/${year}/`;
  const existing = await tx.sertifikat.findMany({
    where: {
      nomorSertifikat: { startsWith: prefix },
    },
    select: { nomorSertifikat: true },
  });

  let maxSeq = 0;
  for (const row of existing) {
    if (!row.nomorSertifikat) continue;
    const suffix = row.nomorSertifikat.slice(prefix.length);
    const num = Number.parseInt(suffix, 10);
    if (Number.isFinite(num) && num > maxSeq) {
      maxSeq = num;
    }
  }

  const nextSeq = String(maxSeq + 1).padStart(4, "0");
  return `${prefix}${nextSeq}`;
}

export type AdminCertificateRow = {
  pendaftaranId: string;
  sertifikatId: string | null;
  namaPeserta: string;
  emailPeserta: string;
  namaKelas: string;
  namaProgram: string;
  nilaiAkhir: number;
  nilaiMinimal: number;
  statusPengajuan: StatusPengajuan | null;
  nomorSertifikat: string | null;
  tanggalPengajuan: Date | null;
  tanggalTerbit: Date | null;
  alasanPenolakan: string | null;
  namaPenyetuju: string | null;
};

/**
 * Daftar untuk Admin (AD8): seluruh pendaftaran yang memenuhi syarat sertifikat
 * (AKTIF + LUNAS + LULUS) atau sudah memiliki record sertifikat.
 */
export async function listCertificatesForAdmin(): Promise<
  AdminCertificateRow[]
> {
  const rows = await prisma.pendaftaran.findMany({
    where: {
      OR: [
        { sertifikat: { isNot: null } },
        {
          statusPendaftaran: "AKTIF",
          statusPembayaran: "LUNAS",
          nilai: { statusKelulusan: "LULUS" },
        },
      ],
    },
    orderBy: [{ tanggalDaftar: "desc" }],
    select: {
      id: true,
      peserta: { select: { akun: { select: { nama: true, email: true } } } },
      kelas: {
        select: {
          namaKelas: true,
          program: { select: { namaProgram: true, nilaiMinimal: true } },
        },
      },
      nilai: { select: { nilaiAkhir: true } },
      sertifikat: {
        select: {
          id: true,
          statusPengajuan: true,
          nomorSertifikat: true,
          tanggalPengajuan: true,
          tanggalTerbit: true,
          alasanPenolakan: true,
          penyetuju: { select: { nama: true } },
        },
      },
    },
  });

  // Urutkan: DIAJUKAN teratas, lalu Belum Diajukan, lalu DITOLAK, lalu DISETUJUI
  const orderRank = (status: StatusPengajuan | null) => {
    if (status === "DIAJUKAN") return 0;
    if (status === null) return 1;
    if (status === "DITOLAK") return 2;
    return 3;
  };

  return rows
    .map((reg) => ({
      pendaftaranId: reg.id,
      sertifikatId: reg.sertifikat?.id ?? null,
      namaPeserta: reg.peserta.akun.nama,
      emailPeserta: reg.peserta.akun.email,
      namaKelas: reg.kelas.namaKelas,
      namaProgram: reg.kelas.program.namaProgram,
      nilaiAkhir: reg.nilai?.nilaiAkhir ? Number(reg.nilai.nilaiAkhir) : 0,
      nilaiMinimal: Number(reg.kelas.program.nilaiMinimal),
      statusPengajuan: reg.sertifikat?.statusPengajuan ?? null,
      nomorSertifikat: reg.sertifikat?.nomorSertifikat ?? null,
      tanggalPengajuan: reg.sertifikat?.tanggalPengajuan ?? null,
      tanggalTerbit: reg.sertifikat?.tanggalTerbit ?? null,
      alasanPenolakan: reg.sertifikat?.alasanPenolakan ?? null,
      namaPenyetuju: reg.sertifikat?.penyetuju?.nama ?? null,
    }))
    .sort((a, b) => orderRank(a.statusPengajuan) - orderRank(b.statusPengajuan));
}

export type PimpinanCertificateItem = {
  sertifikatId: string;
  pendaftaranId: string;
  namaPeserta: string;
  emailPeserta: string;
  namaKelas: string;
  namaProgram: string;
  nilaiAkhir: number;
  nilaiMinimal: number;
  statusPengajuan: StatusPengajuan;
  nomorSertifikat: string | null;
  tanggalPengajuan: Date;
  tanggalTerbit: Date | null;
  alasanPenolakan: string | null;
  namaPenyetuju: string | null;
};

export async function getPimpinanCertificatesData(): Promise<{
  pending: PimpinanCertificateItem[];
  history: PimpinanCertificateItem[];
}> {
  const rows = await prisma.sertifikat.findMany({
    orderBy: [{ tanggalPengajuan: "desc" }],
    select: {
      id: true,
      idPendaftaran: true,
      statusPengajuan: true,
      nomorSertifikat: true,
      tanggalPengajuan: true,
      tanggalTerbit: true,
      alasanPenolakan: true,
      penyetuju: { select: { nama: true } },
      pendaftaran: {
        select: {
          peserta: {
            select: { akun: { select: { nama: true, email: true } } },
          },
          kelas: {
            select: {
              namaKelas: true,
              program: { select: { namaProgram: true, nilaiMinimal: true } },
            },
          },
          nilai: { select: { nilaiAkhir: true } },
        },
      },
    },
  });

  const mapped: PimpinanCertificateItem[] = rows.map((row) => ({
    sertifikatId: row.id,
    pendaftaranId: row.idPendaftaran,
    namaPeserta: row.pendaftaran.peserta.akun.nama,
    emailPeserta: row.pendaftaran.peserta.akun.email,
    namaKelas: row.pendaftaran.kelas.namaKelas,
    namaProgram: row.pendaftaran.kelas.program.namaProgram,
    nilaiAkhir: row.pendaftaran.nilai?.nilaiAkhir
      ? Number(row.pendaftaran.nilai.nilaiAkhir)
      : 0,
    nilaiMinimal: Number(row.pendaftaran.kelas.program.nilaiMinimal),
    statusPengajuan: row.statusPengajuan,
    nomorSertifikat: row.nomorSertifikat,
    tanggalPengajuan: row.tanggalPengajuan,
    tanggalTerbit: row.tanggalTerbit,
    alasanPenolakan: row.alasanPenolakan,
    namaPenyetuju: row.penyetuju?.nama ?? null,
  }));

  return {
    pending: mapped.filter((item) => item.statusPengajuan === "DIAJUKAN"),
    history: mapped.filter((item) => item.statusPengajuan !== "DIAJUKAN"),
  };
}

export type PesertaCertificateItem = {
  pendaftaranId: string;
  sertifikatId: string | null;
  namaKelas: string;
  namaProgram: string;
  namaInstruktur: string;
  jadwal: string;
  nilaiAkhir: number | null;
  nilaiMinimal: number;
  statusKelulusan: StatusKelulusan | null;
  eligible: boolean;
  statusPengajuan: StatusPengajuan | null;
  nomorSertifikat: string | null;
  tanggalPengajuan: Date | null;
  tanggalTerbit: Date | null;
  alasanPenolakan: string | null;
  namaPenyetuju: string | null;
};

export async function listCertificatesForPeserta(akunId: string): Promise<{
  terbitCount: number;
  menungguCount: number;
  siapAjukanCount: number;
  items: PesertaCertificateItem[];
}> {
  const rows = await prisma.pendaftaran.findMany({
    where: {
      peserta: { idAkun: akunId },
      statusPendaftaran: "AKTIF",
      statusPembayaran: "LUNAS",
    },
    orderBy: [{ tanggalDaftar: "desc" }],
    select: {
      id: true,
      statusPendaftaran: true,
      statusPembayaran: true,
      kelas: {
        select: {
          namaKelas: true,
          hari: true,
          jamMulai: true,
          jamSelesai: true,
          program: { select: { namaProgram: true, nilaiMinimal: true } },
          instruktur: { select: { akun: { select: { nama: true } } } },
        },
      },
      nilai: { select: { nilaiAkhir: true, statusKelulusan: true } },
      sertifikat: {
        select: {
          id: true,
          statusPengajuan: true,
          nomorSertifikat: true,
          tanggalPengajuan: true,
          tanggalTerbit: true,
          alasanPenolakan: true,
          penyetuju: { select: { nama: true } },
        },
      },
    },
  });

  const items: PesertaCertificateItem[] = rows.map((reg) => {
    const statusKelulusan = reg.nilai?.statusKelulusan ?? null;
    const eligible = isEligibleForCertificate({
      statusPendaftaran: reg.statusPendaftaran,
      statusPembayaran: reg.statusPembayaran,
      statusKelulusan,
    });
    return {
      pendaftaranId: reg.id,
      sertifikatId: reg.sertifikat?.id ?? null,
      namaKelas: reg.kelas.namaKelas,
      namaProgram: reg.kelas.program.namaProgram,
      namaInstruktur: reg.kelas.instruktur.akun.nama,
      jadwal: `${reg.kelas.hari}, ${reg.kelas.jamMulai}–${reg.kelas.jamSelesai}`,
      nilaiAkhir:
        reg.nilai?.nilaiAkhir !== null && reg.nilai?.nilaiAkhir !== undefined
          ? Number(reg.nilai.nilaiAkhir)
          : null,
      nilaiMinimal: Number(reg.kelas.program.nilaiMinimal),
      statusKelulusan,
      eligible,
      statusPengajuan: reg.sertifikat?.statusPengajuan ?? null,
      nomorSertifikat: reg.sertifikat?.nomorSertifikat ?? null,
      tanggalPengajuan: reg.sertifikat?.tanggalPengajuan ?? null,
      tanggalTerbit: reg.sertifikat?.tanggalTerbit ?? null,
      alasanPenolakan: reg.sertifikat?.alasanPenolakan ?? null,
      namaPenyetuju: reg.sertifikat?.penyetuju?.nama ?? null,
    };
  });

  return {
    terbitCount: items.filter((i) => i.statusPengajuan === "DISETUJUI").length,
    menungguCount: items.filter((i) => i.statusPengajuan === "DIAJUKAN").length,
    siapAjukanCount: items.filter(
      (i) =>
        i.eligible &&
        (i.statusPengajuan === null || i.statusPengajuan === "DITOLAK"),
    ).length,
    items,
  };
}

/**
 * DFD 6.1: Membuat atau mengajukan ulang sertifikat (dipicu Peserta pemilik atau Admin).
 */
export async function submitCertificateRequest(params: {
  pendaftaranId: string;
  actor: { akunId: string; peran: "ADMIN" | "PESERTA" };
}): Promise<{ ok: true; namaKelas: string; isResubmit: boolean } | { ok: false; error: string }> {
  const reg = await prisma.pendaftaran.findUnique({
    where: { id: params.pendaftaranId },
    select: {
      id: true,
      statusPendaftaran: true,
      statusPembayaran: true,
      peserta: { select: { idAkun: true } },
      kelas: { select: { namaKelas: true } },
      nilai: { select: { statusKelulusan: true } },
      sertifikat: { select: { id: true, statusPengajuan: true } },
    },
  });

  if (!reg) {
    return { ok: false, error: "Data pendaftaran tidak ditemukan." };
  }

  if (
    params.actor.peran === "PESERTA" &&
    reg.peserta.idAkun !== params.actor.akunId
  ) {
    return {
      ok: false,
      error: "Anda tidak memiliki izin mengajukan sertifikat untuk pendaftaran ini.",
    };
  }

  if (
    !isEligibleForCertificate({
      statusPendaftaran: reg.statusPendaftaran,
      statusPembayaran: reg.statusPembayaran,
      statusKelulusan: reg.nilai?.statusKelulusan,
    })
  ) {
    return {
      ok: false,
      error:
        "Sertifikat hanya dapat diajukan untuk peserta yang berstatus Aktif, pembayaran Lunas, dan dinyatakan Lulus.",
    };
  }

  if (reg.sertifikat?.statusPengajuan === "DIAJUKAN") {
    return {
      ok: false,
      error: "Pengajuan sertifikat untuk kelas ini sudah menunggu persetujuan Pimpinan.",
    };
  }

  if (reg.sertifikat?.statusPengajuan === "DISETUJUI") {
    return {
      ok: false,
      error: "Sertifikat untuk kelas ini sudah disetujui dan diterbitkan.",
    };
  }

  const isResubmit = reg.sertifikat?.statusPengajuan === "DITOLAK";

  if (reg.sertifikat) {
    await prisma.sertifikat.update({
      where: { id: reg.sertifikat.id },
      data: {
        statusPengajuan: "DIAJUKAN",
        tanggalPengajuan: new Date(),
        alasanPenolakan: null,
        idAkunPenyetuju: null,
        nomorSertifikat: null,
        tanggalTerbit: null,
      },
    });
  } else {
    await prisma.sertifikat.create({
      data: {
        idPendaftaran: reg.id,
        statusPengajuan: "DIAJUKAN",
        tanggalPengajuan: new Date(),
      },
    });
  }

  return { ok: true, namaKelas: reg.kelas.namaKelas, isResubmit };
}

/**
 * DFD 6.2 (UC-30): Pimpinan menyetujui sertifikat → terbit nomor unik CERT/YYYY/XXXX (D-23).
 */
export async function approveCertificateSubmission(params: {
  sertifikatId: string;
  pimpinanAkunId: string;
}): Promise<
  | { ok: true; nomorSertifikat: string; namaPeserta: string }
  | { ok: false; error: string }
> {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const result = await prisma.$transaction(async (tx) => {
        const cert = await tx.sertifikat.findUnique({
          where: { id: params.sertifikatId },
          select: {
            id: true,
            statusPengajuan: true,
            pendaftaran: {
              select: {
                statusPendaftaran: true,
                statusPembayaran: true,
                peserta: { select: { akun: { select: { nama: true } } } },
                nilai: { select: { statusKelulusan: true } },
              },
            },
          },
        });

        if (!cert) {
          return {
            ok: false as const,
            error: "Data pengajuan sertifikat tidak ditemukan.",
          };
        }

        if (cert.statusPengajuan !== "DIAJUKAN") {
          return {
            ok: false as const,
            error: "Pengajuan sertifikat ini sudah diproses sebelumnya.",
          };
        }

        if (
          !isEligibleForCertificate({
            statusPendaftaran: cert.pendaftaran.statusPendaftaran,
            statusPembayaran: cert.pendaftaran.statusPembayaran,
            statusKelulusan: cert.pendaftaran.nilai?.statusKelulusan,
          })
        ) {
          return {
            ok: false as const,
            error:
              "Pendaftaran tidak lagi memenuhi syarat kelulusan atau pembayaran lunas.",
          };
        }

        const now = new Date();
        const nomorSertifikat = await generateNextCertificateNumber(
          tx,
          now.getFullYear(),
        );

        await tx.sertifikat.update({
          where: { id: cert.id },
          data: {
            statusPengajuan: "DISETUJUI",
            idAkunPenyetuju: params.pimpinanAkunId,
            nomorSertifikat,
            tanggalTerbit: now,
            alasanPenolakan: null,
          },
        });

        return {
          ok: true as const,
          nomorSertifikat,
          namaPeserta: cert.pendaftaran.peserta.akun.nama,
        };
      });

      return result;
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === "P2002" &&
        attempt < 2
      ) {
        continue;
      }
      return {
        ok: false,
        error: "Gagal menyetujui sertifikat. Silakan coba lagi.",
      };
    }
  }

  return { ok: false, error: "Gagal menerbitkan nomor sertifikat unik." };
}

/**
 * DFD 6.2 (UC-31): Pimpinan menolak sertifikat dengan alasan wajib.
 */
export async function rejectCertificateSubmission(params: {
  sertifikatId: string;
  pimpinanAkunId: string;
  alasanPenolakan: string;
}): Promise<{ ok: true; namaPeserta: string } | { ok: false; error: string }> {
  const cert = await prisma.sertifikat.findUnique({
    where: { id: params.sertifikatId },
    select: {
      id: true,
      statusPengajuan: true,
      pendaftaran: {
        select: {
          peserta: { select: { akun: { select: { nama: true } } } },
        },
      },
    },
  });

  if (!cert) {
    return { ok: false, error: "Data pengajuan sertifikat tidak ditemukan." };
  }

  if (cert.statusPengajuan !== "DIAJUKAN") {
    return {
      ok: false,
      error: "Pengajuan sertifikat ini sudah diproses sebelumnya.",
    };
  }

  await prisma.sertifikat.update({
    where: { id: cert.id },
    data: {
      statusPengajuan: "DITOLAK",
      idAkunPenyetuju: params.pimpinanAkunId,
      alasanPenolakan: params.alasanPenolakan,
      nomorSertifikat: null,
      tanggalTerbit: null,
    },
  });

  return { ok: true, namaPeserta: cert.pendaftaran.peserta.akun.nama };
}

export type IssuedCertificatePdfData = {
  sertifikatId: string;
  nomorSertifikat: string;
  tanggalTerbit: Date;
  namaPeserta: string;
  namaProgram: string;
  namaKelas: string;
  namaInstruktur: string;
  nilaiAkhir: number;
  namaPenyetuju: string;
};

export async function getCertificateForDownload(
  sertifikatId: string,
  session: { akunId: string; peran: Peran },
): Promise<
  | { ok: true; data: IssuedCertificatePdfData }
  | { ok: false; status: 403 | 404; error: string }
> {
  const cert = await prisma.sertifikat.findUnique({
    where: { id: sertifikatId },
    select: {
      id: true,
      statusPengajuan: true,
      nomorSertifikat: true,
      tanggalTerbit: true,
      penyetuju: { select: { nama: true } },
      pendaftaran: {
        select: {
          peserta: {
            select: {
              idAkun: true,
              akun: { select: { nama: true } },
            },
          },
          kelas: {
            select: {
              namaKelas: true,
              program: { select: { namaProgram: true } },
              instruktur: { select: { akun: { select: { nama: true } } } },
            },
          },
          nilai: { select: { nilaiAkhir: true } },
        },
      },
    },
  });

  if (!cert) {
    return { ok: false, status: 404, error: "Sertifikat tidak ditemukan." };
  }

  if (session.peran === "PESERTA") {
    if (cert.pendaftaran.peserta.idAkun !== session.akunId) {
      return {
        ok: false,
        status: 403,
        error: "Anda tidak memiliki izin mengunduh sertifikat ini.",
      };
    }
  } else if (session.peran !== "ADMIN" && session.peran !== "PIMPINAN") {
    return {
      ok: false,
      status: 403,
      error: "Akses unduh sertifikat ditolak untuk peran ini.",
    };
  }

  // DFD 6.3: hanya boleh diunduh setelah disetujui & terbit
  if (
    cert.statusPengajuan !== "DISETUJUI" ||
    !cert.nomorSertifikat ||
    !cert.tanggalTerbit
  ) {
    return {
      ok: false,
      status: 403,
      error: "Sertifikat hanya dapat diunduh setelah disetujui oleh Pimpinan.",
    };
  }

  return {
    ok: true,
    data: {
      sertifikatId: cert.id,
      nomorSertifikat: cert.nomorSertifikat,
      tanggalTerbit: cert.tanggalTerbit,
      namaPeserta: cert.pendaftaran.peserta.akun.nama,
      namaProgram: cert.pendaftaran.kelas.program.namaProgram,
      namaKelas: cert.pendaftaran.kelas.namaKelas,
      namaInstruktur: cert.pendaftaran.kelas.instruktur.akun.nama,
      nilaiAkhir: cert.pendaftaran.nilai?.nilaiAkhir
        ? Number(cert.pendaftaran.nilai.nilaiAkhir)
        : 0,
      namaPenyetuju: cert.penyetuju?.nama ?? "Pimpinan Lembaga Kursus",
    },
  };
}
