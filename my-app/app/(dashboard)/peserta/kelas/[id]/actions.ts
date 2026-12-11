"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { createPendaftaranTransactional } from "@/lib/registrations";
import { requireRole } from "@/lib/session";
import {
  pesertaEnrollSchema,
  type PendaftaranActionState,
} from "@/lib/validation/pendaftaran";

export async function daftarKelasAction(
  _prevState: PendaftaranActionState,
  formData: FormData,
): Promise<PendaftaranActionState> {
  const session = await requireRole("PESERTA");

  const parsed = pesertaEnrollSchema.safeParse({
    idKelas: formData.get("idKelas"),
  });

  if (!parsed.success) {
    return { error: "Kelas tidak valid." };
  }

  const peserta = await prisma.peserta.findUnique({
    where: { idAkun: session.akunId },
    select: { id: true },
  });

  if (!peserta) {
    return { error: "Profil peserta tidak ditemukan." };
  }

  const result = await createPendaftaranTransactional({
    idPeserta: peserta.id,
    idKelas: parsed.data.idKelas,
  });

  if (!result.ok) {
    return { error: result.error };
  }

  revalidatePath("/peserta");
  revalidatePath("/peserta/kelas");
  revalidatePath(`/peserta/kelas/${parsed.data.idKelas}`);
  revalidatePath("/peserta/pendaftaran");
  revalidatePath("/admin");
  revalidatePath("/admin/pendaftaran");
  revalidatePath("/admin/kelas");

  redirect("/peserta/pendaftaran?baru=1");
}
