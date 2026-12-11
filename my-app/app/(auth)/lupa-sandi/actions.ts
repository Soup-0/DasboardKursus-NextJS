"use server";

import { prisma } from "@/lib/db";
import { sendPasswordResetEmail } from "@/lib/password-reset";
import { lupaKataSandiSchema, type AuthState } from "@/lib/validation/auth";

const NEUTRAL_SUCCESS_MESSAGE =
  "Jika email terdaftar, tautan reset kata sandi telah dikirim. Periksa kotak masuk Anda (berlaku 30 menit).";

export async function lupaKataSandiAction(
  _prevState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const rawEmail = String(formData.get("email") ?? "");
  const parsed = lupaKataSandiSchema.safeParse({ email: rawEmail });

  if (!parsed.success) {
    return {
      fieldErrors: parsed.error.flatten().fieldErrors,
      values: { email: rawEmail },
    };
  }

  try {
    const akun = await prisma.akun.findUnique({
      where: { email: parsed.data.email },
      select: { id: true, nama: true, email: true },
    });

    if (akun) {
      await sendPasswordResetEmail({
        akunId: akun.id,
        nama: akun.nama,
        email: akun.email,
        triggeredBy: "SELF",
      });
    }

    // Respons selalu netral agar tidak membocorkan apakah email terdaftar (D-21).
    return {
      success: NEUTRAL_SUCCESS_MESSAGE,
    };
  } catch {
    return {
      error: "Terjadi kesalahan saat memproses permintaan. Coba lagi nanti.",
      values: { email: rawEmail },
    };
  }
}
