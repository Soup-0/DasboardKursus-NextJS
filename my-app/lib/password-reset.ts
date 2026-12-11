import crypto from "node:crypto";
import { hashPassword } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getAppBaseUrl, getEmailProvider, sendEmail } from "@/lib/email";

export const RESET_TOKEN_TTL_MINUTES = 30;

function hashResetToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export async function createPasswordResetToken(akunId: string) {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashResetToken(rawToken);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + RESET_TOKEN_TTL_MINUTES * 60_000);

  await prisma.$transaction([
    prisma.passwordResetToken.updateMany({
      where: {
        idAkun: akunId,
        usedAt: null,
      },
      data: {
        usedAt: now,
      },
    }),
    prisma.passwordResetToken.create({
      data: {
        idAkun: akunId,
        tokenHash,
        expiresAt,
      },
    }),
  ]);

  return { rawToken, expiresAt };
}

export async function sendPasswordResetEmail(params: {
  akunId: string;
  nama: string;
  email: string;
  triggeredBy: "ADMIN" | "SELF";
}) {
  const { rawToken } = await createPasswordResetToken(params.akunId);
  const resetUrl = `${getAppBaseUrl()}/reset-sandi?token=${encodeURIComponent(rawToken)}`;

  const intro =
    params.triggeredBy === "ADMIN"
      ? "Admin Sistem Informasi Kursus mengirimkan tautan untuk mengatur ulang kata sandi akun Anda."
      : "Kami menerima permintaan untuk mengatur ulang kata sandi akun Anda.";

  const text = [
    `Halo ${params.nama},`,
    "",
    intro,
    "",
    `Buka tautan berikut untuk membuat kata sandi baru (berlaku ${RESET_TOKEN_TTL_MINUTES} menit, hanya dapat digunakan satu kali):`,
    resetUrl,
    "",
    "Jika Anda tidak meminta perubahan ini, abaikan email ini.",
  ].join("\n");

  const safeNama = escapeHtml(params.nama);
  const safeIntro = escapeHtml(intro);
  const safeUrl = escapeHtml(resetUrl);

  const html = `
    <div style="font-family: Inter, Arial, sans-serif; color: #010e21; line-height: 1.6;">
      <p>Halo <strong>${safeNama}</strong>,</p>
      <p>${safeIntro}</p>
      <p>Klik tautan berikut untuk membuat kata sandi baru (berlaku <strong>${RESET_TOKEN_TTL_MINUTES} menit</strong>, sekali pakai):</p>
      <p><a href="${safeUrl}" style="display:inline-block;padding:10px 18px;background:#26658c;color:#ffffff;text-decoration:none;border-radius:6px;font-weight:600;">Atur Ulang Kata Sandi</a></p>
      <p style="font-size:12px;color:#4a6478;">Atau salin tautan: ${safeUrl}</p>
      <p style="font-size:12px;color:#4a6478;">Jika Anda tidak meminta perubahan ini, abaikan email ini.</p>
    </div>
  `.trim();

  const delivery = await sendEmail({
    to: params.email,
    subject: "Tautan Reset Kata Sandi — Sistem Informasi Kursus",
    text,
    html,
  });

  const isDevMode =
    getEmailProvider() === "dev" && process.env.NODE_ENV !== "production";

  return {
    provider: delivery.provider,
    outboxFile: isDevMode ? delivery.outboxFile : undefined,
    devResetUrl: isDevMode ? resetUrl : undefined,
  };
}

export async function validateResetToken(rawToken: string) {
  const trimmed = rawToken.trim();
  if (!trimmed || trimmed.length < 32) {
    return { valid: false as const, reason: "Tautan reset tidak valid." };
  }

  const tokenHash = hashResetToken(trimmed);
  const record = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
    select: {
      id: true,
      expiresAt: true,
      usedAt: true,
      akun: {
        select: {
          id: true,
          nama: true,
          email: true,
        },
      },
    },
  });

  if (!record) {
    return {
      valid: false as const,
      reason: "Tautan reset kata sandi tidak ditemukan atau tidak valid.",
    };
  }

  if (record.usedAt) {
    return {
      valid: false as const,
      reason: "Tautan reset kata sandi ini sudah pernah digunakan.",
    };
  }

  if (record.expiresAt.getTime() <= Date.now()) {
    return {
      valid: false as const,
      reason: "Tautan reset kata sandi sudah kedaluwarsa. Minta tautan baru.",
    };
  }

  return {
    valid: true as const,
    tokenId: record.id,
    akun: record.akun,
  };
}

export async function consumePasswordResetToken(
  rawToken: string,
  kataSandiBaru: string,
) {
  const trimmed = rawToken.trim();
  if (!trimmed || trimmed.length < 32) {
    return { ok: false as const, error: "Tautan reset tidak valid." };
  }

  const tokenHash = hashResetToken(trimmed);
  const now = new Date();
  const hash = await hashPassword(kataSandiBaru);

  return prisma.$transaction(async (tx) => {
    const record = await tx.passwordResetToken.findUnique({
      where: { tokenHash },
      select: {
        id: true,
        idAkun: true,
        expiresAt: true,
        usedAt: true,
      },
    });

    if (!record) {
      return {
        ok: false as const,
        error: "Tautan reset kata sandi tidak ditemukan atau tidak valid.",
      };
    }

    if (record.usedAt) {
      return {
        ok: false as const,
        error: "Tautan reset kata sandi ini sudah pernah digunakan.",
      };
    }

    if (record.expiresAt.getTime() <= now.getTime()) {
      return {
        ok: false as const,
        error: "Tautan reset kata sandi sudah kedaluwarsa. Minta tautan baru.",
      };
    }

    await tx.akun.update({
      where: { id: record.idAkun },
      data: { kataSandi: hash },
    });

    await tx.passwordResetToken.updateMany({
      where: {
        idAkun: record.idAkun,
        usedAt: null,
      },
      data: { usedAt: now },
    });

    return { ok: true as const };
  });
}
