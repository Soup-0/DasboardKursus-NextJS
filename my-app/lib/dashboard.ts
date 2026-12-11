import { prisma } from "@/lib/db";

export async function getPesertaDashboardData(akunId: string) {
  const peserta = await prisma.peserta.findUnique({
    where: { idAkun: akunId },
    select: { id: true },
  });

  if (!peserta) {
    return {
      kelasAktif: 0,
      menungguPembayaran: 0,
      sertifikatTerbit: 0,
      pendaftaran: [],
    };
  }

  const [kelasAktif, menungguPembayaran, sertifikatTerbit, pendaftaran] =
    await Promise.all([
      prisma.pendaftaran.count({
        where: { idPeserta: peserta.id, statusPendaftaran: "AKTIF" },
      }),
      prisma.pendaftaran.count({
        where: { idPeserta: peserta.id, statusPembayaran: "BELUM_LUNAS" },
      }),
      prisma.sertifikat.count({
        where: {
          pendaftaran: { idPeserta: peserta.id },
          statusPengajuan: "DISETUJUI",
          tanggalTerbit: { not: null },
        },
      }),
      prisma.pendaftaran.findMany({
        where: { idPeserta: peserta.id },
        orderBy: { tanggalDaftar: "desc" },
        take: 10,
        select: {
          id: true,
          statusPendaftaran: true,
          statusPembayaran: true,
          kelas: {
            select: {
              id: true,
              namaKelas: true,
            },
          },
        },
      }),
    ]);

  return {
    kelasAktif,
    menungguPembayaran,
    sertifikatTerbit,
    pendaftaran,
  };
}

export async function getAdminDashboardData() {
  const [
    pendaftarBaru,
    transferMenungguCount,
    pengajuanSertifikatCount,
    transferMenunggu,
    pengajuanTerbaru,
  ] = await Promise.all([
    prisma.pendaftaran.count({
      where: { statusPendaftaran: "MENUNGGU" },
    }),
    prisma.pembayaran.count({
      where: { statusVerifikasi: "MENUNGGU" },
    }),
    prisma.sertifikat.count({
      where: { statusPengajuan: "DIAJUKAN" },
    }),
    prisma.pembayaran.findMany({
      where: { statusVerifikasi: "MENUNGGU" },
      orderBy: { tanggalBayar: "desc" },
      take: 5,
      select: {
        id: true,
        tanggalBayar: true,
        jumlahBayar: true,
        pendaftaran: {
          select: {
            peserta: { select: { akun: { select: { nama: true } } } },
            kelas: { select: { namaKelas: true } },
          },
        },
      },
    }),
    prisma.sertifikat.findMany({
      orderBy: { tanggalPengajuan: "desc" },
      take: 5,
      select: {
        id: true,
        statusPengajuan: true,
        pendaftaran: {
          select: {
            peserta: { select: { akun: { select: { nama: true } } } },
            kelas: { select: { namaKelas: true } },
          },
        },
      },
    }),
  ]);

  return {
    pendaftarBaru,
    transferMenungguCount,
    pengajuanSertifikatCount,
    transferMenunggu: transferMenunggu.map((item) => ({
      id: item.id,
      peserta: item.pendaftaran.peserta.akun.nama,
      kelas: item.pendaftaran.kelas.namaKelas,
      tanggal: item.tanggalBayar,
      jumlah: Number(item.jumlahBayar),
    })),
    pengajuanTerbaru: pengajuanTerbaru.map((item) => ({
      id: item.id,
      peserta: item.pendaftaran.peserta.akun.nama,
      kelas: item.pendaftaran.kelas.namaKelas,
      status: item.statusPengajuan,
    })),
  };
}

export async function getInstrukturDashboardData(akunId: string) {
  const instruktur = await prisma.instruktur.findUnique({
    where: { idAkun: akunId },
    select: { id: true },
  });

  if (!instruktur) {
    return {
      kelasDiampu: 0,
      pesertaAktif: 0,
      kelasBelumDinilai: 0,
      jadwalMengajar: [],
    };
  }

  const [kelasDiampu, pesertaAktif, kelasBelumDinilai, kelasList] =
    await Promise.all([
      prisma.kelas.count({
        where: { idInstruktur: instruktur.id },
      }),
      prisma.pendaftaran.count({
        where: {
          kelas: { idInstruktur: instruktur.id },
          statusPendaftaran: "AKTIF",
        },
      }),
      prisma.kelas.count({
        where: {
          idInstruktur: instruktur.id,
          pendaftaran: {
            some: {
              statusPendaftaran: "AKTIF",
              nilai: { is: null },
            },
          },
        },
      }),
      prisma.kelas.findMany({
        where: { idInstruktur: instruktur.id },
        orderBy: { namaKelas: "asc" },
        take: 10,
        select: {
          id: true,
          namaKelas: true,
          hari: true,
          jamMulai: true,
          jamSelesai: true,
          _count: {
            select: {
              pendaftaran: { where: { statusPendaftaran: "AKTIF" } },
            },
          },
        },
      }),
    ]);

  return {
    kelasDiampu,
    pesertaAktif,
    kelasBelumDinilai,
    jadwalMengajar: kelasList.map((kelas) => ({
      id: kelas.id,
      namaKelas: kelas.namaKelas,
      jadwal: `${kelas.hari}, ${kelas.jamMulai}–${kelas.jamSelesai}`,
      pesertaAktif: kelas._count.pendaftaran,
    })),
  };
}

export async function getPimpinanDashboardData() {
  const now = new Date();
  const awalBulan = new Date(now.getFullYear(), now.getMonth(), 1);
  const awalBulanDepan = new Date(now.getFullYear(), now.getMonth() + 1, 1);

  const [
    pengajuanMenungguCount,
    pesertaAktif,
    pembayaranBulanIniAgg,
    sertifikatTerbit,
    pengajuanMenunggu,
    totalPendaftaran,
    totalPembayaranDiterima,
  ] = await Promise.all([
    prisma.sertifikat.count({
      where: { statusPengajuan: "DIAJUKAN" },
    }),
    prisma.pendaftaran.count({
      where: { statusPendaftaran: "AKTIF" },
    }),
    prisma.pembayaran.aggregate({
      where: {
        statusVerifikasi: "DITERIMA",
        tanggalVerifikasi: { gte: awalBulan, lt: awalBulanDepan },
      },
      _sum: { jumlahBayar: true },
    }),
    prisma.sertifikat.count({
      where: {
        statusPengajuan: "DISETUJUI",
        tanggalTerbit: { not: null },
      },
    }),
    prisma.sertifikat.findMany({
      where: { statusPengajuan: "DIAJUKAN" },
      orderBy: { tanggalPengajuan: "desc" },
      take: 5,
      select: {
        id: true,
        tanggalPengajuan: true,
        pendaftaran: {
          select: {
            peserta: { select: { akun: { select: { nama: true } } } },
            kelas: { select: { namaKelas: true } },
          },
        },
      },
    }),
    prisma.pendaftaran.count(),
    prisma.pembayaran.count({ where: { statusVerifikasi: "DITERIMA" } }),
  ]);

  return {
    pengajuanMenungguCount,
    pesertaAktif,
    pembayaranBulanIni: Number(pembayaranBulanIniAgg._sum.jumlahBayar ?? 0),
    sertifikatTerbit,
    hasPendaftarChartData: totalPendaftaran > 0,
    hasPembayaranChartData: totalPembayaranDiterima > 0,
    pengajuanMenunggu: pengajuanMenunggu.map((item) => ({
      id: item.id,
      peserta: item.pendaftaran.peserta.akun.nama,
      kelas: item.pendaftaran.kelas.namaKelas,
      tanggalPengajuan: item.tanggalPengajuan,
    })),
  };
}
