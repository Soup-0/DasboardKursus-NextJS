"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { hashPassword, sessionDataFromAkun } from "@/lib/auth";
import { getSession } from "@/lib/session";
import { registerSchema, type AuthState } from "@/lib/validation/auth";

export async function registerAction(
  _prevState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const raw = {
    nama: String(formData.get("nama") ?? ""),
    email: String(formData.get("email") ?? ""),
    noHp: String(formData.get("noHp") ?? ""),
    alamat: String(formData.get("alamat") ?? ""),
    kataSandi: String(formData.get("kataSandi") ?? ""),
    konfirmasiKataSandi: String(formData.get("konfirmasiKataSandi") ?? ""),
  };

  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
      values: {
        nama: raw.nama,
        email: raw.email,
        noHp: raw.noHp,
        alamat: raw.alamat,
      },
    };
  }

  const existing = await prisma.akun.findUnique({
    where: { email: parsed.data.email },
    select: { id: true },
  });

  if (existing) {
    return {
      fieldErrors: { email: ["Email sudah terdaftar."] },
      values: {
        nama: parsed.data.nama,
        email: parsed.data.email,
        noHp: parsed.data.noHp ?? "",
        alamat: parsed.data.alamat ?? "",
      },
    };
  }

  const kataSandi = await hashPassword(parsed.data.kataSandi);

  const akun = await prisma.akun.create({
    data: {
      nama: parsed.data.nama,
      email: parsed.data.email,
      kataSandi,
      peran: "PESERTA",
      peserta: {
        create: {
          noHp: parsed.data.noHp || null,
          alamat: parsed.data.alamat || null,
        },
      },
    },
    select: { id: true, nama: true, email: true, peran: true },
  });

  const session = await getSession();
  Object.assign(
    session,
    sessionDataFromAkun({
      id: akun.id,
      nama: akun.nama,
      email: akun.email,
      peran: akun.peran,
    }),
  );
  await session.save();

  redirect("/peserta");
}
