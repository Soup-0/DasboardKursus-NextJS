"use server";

import { z } from "zod";
import { prisma } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/auth";
import { requireSession } from "@/lib/session";
import {
  gantiKataSandiSchema,
  type AuthState,
} from "@/lib/validation/auth";

export async function gantiKataSandiAction(
  _prevState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const session = await requireSession();

  const raw = {
    kataSandiLama: String(formData.get("kataSandiLama") ?? ""),
    kataSandiBaru: String(formData.get("kataSandiBaru") ?? ""),
    konfirmasiKataSandi: String(formData.get("konfirmasiKataSandi") ?? ""),
  };

  const parsed = gantiKataSandiSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  const akun = await prisma.akun.findUnique({
    where: { id: session.akunId },
    select: { kataSandi: true },
  });

  if (!akun) {
    return { error: "Akun tidak ditemukan. Silakan login ulang." };
  }

  const cocok = await verifyPassword(parsed.data.kataSandiLama, akun.kataSandi);
  if (!cocok) {
    return {
      fieldErrors: { kataSandiLama: ["Kata sandi lama tidak cocok."] },
    };
  }

  const kataSandi = await hashPassword(parsed.data.kataSandiBaru);
  await prisma.akun.update({
    where: { id: session.akunId },
    data: { kataSandi },
  });

  return { success: "Kata sandi berhasil diubah." };
}
