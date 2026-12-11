"use server";

import { consumePasswordResetToken } from "@/lib/password-reset";
import { resetKataSandiSchema, type AuthState } from "@/lib/validation/auth";

export async function resetKataSandiAction(
  _prevState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = resetKataSandiSchema.safeParse({
    token: formData.get("token"),
    kataSandiBaru: formData.get("kataSandiBaru"),
    konfirmasiKataSandi: formData.get("konfirmasiKataSandi"),
  });

  if (!parsed.success) {
    return {
      error: "Periksa kembali kata sandi baru yang dimasukkan.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const result = await consumePasswordResetToken(
      parsed.data.token,
      parsed.data.kataSandiBaru,
    );

    if (!result.ok) {
      return { error: result.error };
    }

    return {
      success:
        "Kata sandi berhasil diperbarui. Silakan masuk menggunakan kata sandi baru Anda.",
    };
  } catch {
    return {
      error: "Terjadi kesalahan saat menyimpan kata sandi baru.",
    };
  }
}
