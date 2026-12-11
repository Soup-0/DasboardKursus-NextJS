"use server";

import { revalidatePath } from "next/cache";
import { submitCertificateRequest } from "@/lib/certificates";
import { requireRole } from "@/lib/session";
import { requestCertificateSchema } from "@/lib/validation/sertifikat";

export type CertificateActionState = {
  error?: string;
  success?: string;
};

export async function adminCreateCertificateRequestAction(
  _prevState: CertificateActionState,
  formData: FormData,
): Promise<CertificateActionState> {
  const session = await requireRole("ADMIN");

  const parsed = requestCertificateSchema.safeParse({
    pendaftaranId: formData.get("pendaftaranId"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data tidak valid." };
  }

  const result = await submitCertificateRequest({
    pendaftaranId: parsed.data.pendaftaranId,
    actor: { akunId: session.akunId, peran: "ADMIN" },
  });

  if (!result.ok) {
    return { error: result.error };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/sertifikat");
  revalidatePath("/pimpinan");
  revalidatePath("/pimpinan/sertifikat");
  revalidatePath("/peserta");
  revalidatePath("/peserta/sertifikat");
  revalidatePath("/instruktur/kelas");

  return {
    success: result.isResubmit
      ? `Pengajuan ulang sertifikat untuk kelas "${result.namaKelas}" berhasil dikirim ke Pimpinan.`
      : `Pengajuan sertifikat manual untuk kelas "${result.namaKelas}" berhasil dikirim ke Pimpinan.`,
  };
}
