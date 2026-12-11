"use server";

import { revalidatePath } from "next/cache";
import {
  approveCertificateSubmission,
  rejectCertificateSubmission,
} from "@/lib/certificates";
import { requireRole } from "@/lib/session";
import {
  approveCertificateSchema,
  rejectCertificateSchema,
} from "@/lib/validation/sertifikat";

export type PimpinanCertificateActionState = {
  error?: string;
  success?: string;
};

function revalidateCertificateRoutes() {
  revalidatePath("/pimpinan");
  revalidatePath("/pimpinan/sertifikat");
  revalidatePath("/admin");
  revalidatePath("/admin/sertifikat");
  revalidatePath("/peserta");
  revalidatePath("/peserta/sertifikat");
  revalidatePath("/instruktur/kelas");
}

export async function approveCertificateAction(
  _prevState: PimpinanCertificateActionState,
  formData: FormData,
): Promise<PimpinanCertificateActionState> {
  const session = await requireRole("PIMPINAN");

  const parsed = approveCertificateSchema.safeParse({
    sertifikatId: formData.get("sertifikatId"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data tidak valid." };
  }

  const result = await approveCertificateSubmission({
    sertifikatId: parsed.data.sertifikatId,
    pimpinanAkunId: session.akunId,
  });

  if (!result.ok) {
    return { error: result.error };
  }

  revalidateCertificateRoutes();
  return {
    success: `Sertifikat untuk ${result.namaPeserta} disetujui dan diterbitkan dengan nomor ${result.nomorSertifikat}.`,
  };
}

export async function rejectCertificateAction(
  _prevState: PimpinanCertificateActionState,
  formData: FormData,
): Promise<PimpinanCertificateActionState> {
  const session = await requireRole("PIMPINAN");

  const parsed = rejectCertificateSchema.safeParse({
    sertifikatId: formData.get("sertifikatId"),
    alasanPenolakan: formData.get("alasanPenolakan"),
  });

  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ??
        "Alasan penolakan wajib diisi minimal 5 karakter.",
    };
  }

  const result = await rejectCertificateSubmission({
    sertifikatId: parsed.data.sertifikatId,
    pimpinanAkunId: session.akunId,
    alasanPenolakan: parsed.data.alasanPenolakan,
  });

  if (!result.ok) {
    return { error: result.error };
  }

  revalidateCertificateRoutes();
  return {
    success: `Pengajuan sertifikat ${result.namaPeserta} ditolak dengan alasan tercatat.`,
  };
}
