import { cache } from "react";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { getSession, type SessionData } from "@/lib/session";
import type { Peran } from "@/lib/permissions";

const SALT_ROUNDS = 12;

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, SALT_ROUNDS);
}

export async function verifyPassword(
  plain: string,
  hash: string,
): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export type CurrentAkun = {
  id: string;
  nama: string;
  email: string;
  peran: Peran;
};

export const getCurrentAkun = cache(async (): Promise<CurrentAkun | null> => {
  const session = await getSession();
  if (!session.akunId) return null;

  const akun = await prisma.akun.findUnique({
    where: { id: session.akunId },
    select: { id: true, nama: true, email: true, peran: true },
  });

  return akun;
});

export function sessionDataFromAkun(akun: CurrentAkun): SessionData {
  return {
    akunId: akun.id,
    nama: akun.nama,
    email: akun.email,
    peran: akun.peran,
  };
}
