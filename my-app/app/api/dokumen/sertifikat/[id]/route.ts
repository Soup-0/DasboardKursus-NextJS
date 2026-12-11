import { NextResponse } from "next/server";
import { getCertificateForDownload } from "@/lib/certificates";
import { generateSertifikatPdf } from "@/lib/pdf/sertifikat";
import { isPeran } from "@/lib/permissions";
import { getSession } from "@/lib/session";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getSession();
  if (!session.akunId || !session.peran || !isPeran(session.peran)) {
    return NextResponse.json(
      { error: "Autentikasi diperlukan." },
      { status: 401 },
    );
  }

  const { id } = await context.params;
  const check = await getCertificateForDownload(id, {
    akunId: session.akunId,
    peran: session.peran,
  });

  if (!check.ok) {
    return NextResponse.json(
      { error: check.error },
      { status: check.status },
    );
  }

  const pdfBytes = await generateSertifikatPdf(check.data);
  const url = new URL(request.url);
  const isDownload = url.searchParams.get("download") === "1";
  const safeNum = check.data.nomorSertifikat
    .replace(/[^a-zA-Z0-9-]/g, "-")
    .toLowerCase();
  const fileName = `sertifikat-${safeNum}.pdf`;

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${isDownload ? "attachment" : "inline"}; filename="${fileName}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
