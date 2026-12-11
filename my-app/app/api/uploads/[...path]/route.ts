import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/session";
import { readUploadedFile } from "@/lib/storage";

export async function GET(
  _request: Request,
  context: { params: Promise<{ path: string[] }> },
) {
  const session = await getSession();
  if (!session.akunId || !session.peran) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }

  const { path: segments } = await context.params;
  if (!Array.isArray(segments) || segments.length < 3) {
    return NextResponse.json({ error: "Path berkas tidak valid." }, { status: 400 });
  }

  const relativePath = segments.join("/");
  const category = segments[0];

  if (category === "pembayaran") {
    const payment = await prisma.pembayaran.findFirst({
      where: { buktiTransfer: relativePath },
      select: {
        id: true,
        pendaftaran: {
          select: {
            peserta: { select: { idAkun: true } },
          },
        },
      },
    });

    if (!payment) {
      return NextResponse.json({ error: "Berkas tidak ditemukan." }, { status: 404 });
    }

    const allowed =
      session.peran === "ADMIN" ||
      session.peran === "PIMPINAN" ||
      (session.peran === "PESERTA" &&
        payment.pendaftaran.peserta.idAkun === session.akunId);

    if (!allowed) {
      return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
    }
  } else if (category === "materi") {
    const materi = await prisma.materi.findFirst({
      where: { lokasiMateri: relativePath, jenisMateri: "FILE" },
      select: {
        id: true,
        pertemuan: {
          select: {
            idKelas: true,
            kelas: {
              select: {
                instruktur: { select: { idAkun: true } },
              },
            },
          },
        },
      },
    });

    if (!materi) {
      return NextResponse.json({ error: "Berkas tidak ditemukan." }, { status: 404 });
    }

    let allowed = session.peran === "ADMIN" || session.peran === "PIMPINAN";

    if (
      session.peran === "INSTRUKTUR" &&
      materi.pertemuan.kelas.instruktur.idAkun === session.akunId
    ) {
      allowed = true;
    }

    if (session.peran === "PESERTA") {
      const aktif = await prisma.pendaftaran.findFirst({
        where: {
          idKelas: materi.pertemuan.idKelas,
          peserta: { idAkun: session.akunId },
          statusPendaftaran: "AKTIF",
          statusPembayaran: "LUNAS",
        },
        select: { id: true },
      });
      if (aktif) allowed = true;
    }

    if (!allowed) {
      return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
    }
  } else {
    return NextResponse.json({ error: "Kategori berkas tidak dikenali." }, { status: 403 });
  }

  const file = await readUploadedFile(relativePath);
  if (!file) {
    return NextResponse.json({ error: "Berkas tidak ditemukan." }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(file.buffer), {
    status: 200,
    headers: {
      "Content-Type": file.mime,
      "Content-Disposition": `inline; filename="${file.fileName}"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
