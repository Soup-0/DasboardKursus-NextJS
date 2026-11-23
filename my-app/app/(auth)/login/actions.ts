"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { verifyPassword } from "@/lib/auth";
import { getSession } from "@/lib/session";
import { sessionDataFromAkun } from "@/lib/auth";
import { ROLE_HOME } from "@/lib/permissions";
import { loginSchema, type AuthState } from "@/lib/validation/auth";

const DUMMY_HASH =
  "$2b$12$l8BipP.iFavvgedaLSStnOvIMk.FKSJYHL2qcsmZ4wyPKeE8X2.GW";

export async function loginAction(
  _prevState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const raw = {
    email: String(formData.get("email") ?? ""),
    kataSandi: String(formData.get("kataSandi") ?? ""),
  };

  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
      values: { email: raw.email },
    };
  }

  const akun = await prisma.akun.findUnique({
    where: { email: parsed.data.email },
    select: {
      id: true,
      nama: true,
      email: true,
      peran: true,
      kataSandi: true,
    },
  });

  const cocok = await verifyPassword(
    parsed.data.kataSandi,
    akun?.kataSandi ?? DUMMY_HASH,
  );

  if (!akun || !cocok) {
    return {
      error: "Email atau kata sandi salah.",
      values: { email: parsed.data.email },
    };
  }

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

  redirect(ROLE_HOME[akun.peran]);
}
