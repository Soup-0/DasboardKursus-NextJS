"use server";

import { revalidatePath } from "next/cache";
import {
  cancelPendaftaranTransactional,
  createPendaftaranTransactional,
} from "@/lib/registrations";
import { requireRole } from "@/lib/session";
import {
  adminManualRegistrationSchema,
  cancelPendaftaranSchema,
  type PendaftaranActionState,
} from "@/lib/validation/pendaftaran";

export async function registerManualAction(
  _prevState: PendaftaranActionState,
  formData: FormData,
): Promise<PendaftaranActionState> {
  await requireRole("ADMIN");

  const parsed = adminManualRegistrationSchema.safeParse({
    idPeserta: formData.get("idPeserta"),
    idKelas: formData.get("idKelas"),
  });

  if (!parsed.success) {
    return {
      error: "Pilih peserta dan kelas terlebih dahulu.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const result = await createPendaftaranTransactional({
    idPeserta: parsed.data.idPeserta,
    idKelas: parsed.data.idKelas,
  });

  if (!result.ok) {
    return { error: result.error };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/pendaftaran");
  revalidatePath("/admin/kelas");
  revalidatePath("/peserta");
  revalidatePath("/peserta/kelas");
  revalidatePath("/peserta/pendaftaran");

  return {
    success: `Peserta "${result.pesertaNama}" berhasil didaftarkan ke kelas "${result.kelasNama}".`,
    resetKey: Date.now(),
  };
}

export async function cancelPendaftaranAction(
  _prevState: PendaftaranActionState,
  formData: FormData,
): Promise<PendaftaranActionState> {
  await requireRole("ADMIN");

  const parsed = cancelPendaftaranSchema.safeParse({
    id: formData.get("id"),
  });

  if (!parsed.success) {
    return { error: "ID pendaftaran tidak valid." };
  }

  const result = await cancelPendaftaranTransactional(parsed.data.id);
  if (!result.ok) {
    return { error: result.error };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/pendaftaran");
  revalidatePath("/admin/kelas");
  revalidatePath("/peserta");
  revalidatePath("/peserta/kelas");
  revalidatePath("/peserta/pendaftaran");

  return {
    success: `Pendaftaran ${result.label} berhasil dibatalkan.`,
    resetKey: Date.now(),
  };
}
