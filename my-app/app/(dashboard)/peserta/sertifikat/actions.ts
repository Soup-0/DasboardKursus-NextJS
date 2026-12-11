"use server";

import { revalidatePath } from "next/cache";
import { submitCertificateRequest } from "@/lib/certificates";
import { requireRole } from "@/lib/session";
import { requestCertificateSchema } from "@/lib/validation/sertifikat";

export type PesertaCertificateActionState = {
  error?: string;
  success?: string;
};

export async function pesertaRequestCertificateAction(
  _prevState: PesertaCertificateActionState,
  formData: FormData,
): Promise<PesertaCertificateActionState> {
  const session = await requireRole("PESERTA");

  const parsed = requestCertificateSchema.safeParse({
    pendaftaranId: formData.get("pendaftaranId"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data tidak valid." };
  }

  const result = await submitCertificateRequest({
    pendaftaranId: parsed.data.pendaftaranId,
    actor: { akunId: session.akunId, peran: "PESERTA" },
  });

  if (!result.ok) {
    return { error: result.error };
  }

  revalidatePath("/peserta");
  revalidatePath("/peserta/sertifikat");
  revalidatePath("/admin");
  revalidatePath("/admin/sertifikat");
  revalidatePath("/pimpinan");
  revalidatePath("/pimpinan/sertifikat");
  revalidatePath("/instruktur/kelas");

  return {
    success: result.isResubmit
      ? `Pengajuan ulang sertifikat untuk "${result.namaKelas}" berhasil dikirim ke Pimpinan.`
      : `Pengajuan sertifikat untuk "${result.namaKelas}" berhasil dikirim dan menunggu persetujuan Pimpinan.`,
  };
}
