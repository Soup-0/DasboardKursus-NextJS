import fs from "node:fs/promises";
import path from "node:path";

export type EmailProvider = "dev" | "resend" | "smtp";

export type SendEmailInput = {
  to: string;
  subject: string;
  text: string;
  html: string;
};

export type SendEmailResult = {
  provider: EmailProvider;
  outboxFile?: string;
};

export function getEmailProvider(): EmailProvider {
  const raw = (process.env.EMAIL_PROVIDER ?? "dev").trim().toLowerCase();
  if (raw === "resend" || raw === "smtp") {
    return raw;
  }
  return "dev";
}

export function getAppBaseUrl(): string {
  const raw = (process.env.APP_URL ?? "http://localhost:3000").trim();
  return raw.replace(/\/+$/, "");
}

function getEmailFrom(): string {
  return (
    process.env.EMAIL_FROM?.trim() || "Kursus <no-reply@kursus.local>"
  );
}

async function sendViaDevOutbox(input: SendEmailInput): Promise<SendEmailResult> {
  const outboxDir = path.join(process.cwd(), "outbox");
  await fs.mkdir(outboxDir, { recursive: true });

  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const safeRecipient = input.to.replace(/[^a-zA-Z0-9._-]/g, "_");
  const fileName = `${stamp}_${safeRecipient}.json`;
  const filePath = path.join(outboxDir, fileName);

  const payload = {
    provider: "dev",
    from: getEmailFrom(),
    to: input.to,
    subject: input.subject,
    text: input.text,
    html: input.html,
    sentAt: new Date().toISOString(),
  };

  await fs.writeFile(filePath, JSON.stringify(payload, null, 2), "utf8");

  console.info(
    `[EMAIL:DEV] Terkirim ke ${input.to} | Subjek: "${input.subject}" | Outbox: outbox/${fileName}`,
  );

  return {
    provider: "dev",
    outboxFile: `outbox/${fileName}`,
  };
}

async function sendViaResend(input: SendEmailInput): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("RESEND_API_KEY belum dikonfigurasi.");
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: getEmailFrom(),
      to: [input.to],
      subject: input.subject,
      text: input.text,
      html: input.html,
    }),
  });

  if (!response.ok) {
    throw new Error(`Pengiriman email Resend gagal (HTTP ${response.status}).`);
  }

  return { provider: "resend" };
}

export async function sendEmail(
  input: SendEmailInput,
): Promise<SendEmailResult> {
  const provider = getEmailProvider();

  if (provider === "dev") {
    return sendViaDevOutbox(input);
  }

  if (provider === "resend") {
    return sendViaResend(input);
  }

  // Adapter SMTP untuk produksi (memerlukan paket SMTP seperti nodemailer + kredensial SMTP_* pada .env produksi)
  if (!process.env.SMTP_HOST?.trim()) {
    throw new Error(
      "Konfigurasi SMTP belum lengkap (SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS).",
    );
  }

  throw new Error(
    "Transport SMTP produksi memerlukan instalasi adapter nodemailer sebelum mengaktifkan EMAIL_PROVIDER=smtp.",
  );
}
