import { getIronSession, type SessionOptions } from "iron-session";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isPeran, ROLE_HOME, type Peran } from "@/lib/permissions";
import { SESSION_COOKIE_NAME } from "@/lib/constants";

export type SessionData = {
  akunId?: string;
  nama?: string;
  email?: string;
  peran?: Peran;
};

const COOKIE_NAME = SESSION_COOKIE_NAME;

function getSessionOptions(): SessionOptions {
  const password = process.env.SESSION_SECRET;
  if (!password || password.length < 32) {
    throw new Error(
      "SESSION_SECRET wajib diisi dan minimal 32 karakter. Periksa berkas .env.",
    );
  }

  return {
    password,
    cookieName: COOKIE_NAME,
    ttl: 60 * 60 * 8, // 8 jam
    cookieOptions: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    },
  };
}

export async function getSession() {
  return getIronSession<SessionData>(await cookies(), getSessionOptions());
}

export async function requireSession() {
  const session = await getSession();
  if (!session.akunId || !session.peran || !isPeran(session.peran)) {
    redirect("/login");
  }
  return session as SessionData & { akunId: string; peran: Peran };
}

export async function requireRole(...roles: Peran[]) {
  const session = await requireSession();
  if (!roles.includes(session.peran)) {
    redirect(ROLE_HOME[session.peran]);
  }
  return session;
}

export async function destroySession() {
  const session = await getSession();
  session.destroy();
}

export { COOKIE_NAME };
