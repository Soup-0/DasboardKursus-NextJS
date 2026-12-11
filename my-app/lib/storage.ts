import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB (D-05, Q-03)

export type AllowedUploadType = {
  ext: "pdf" | "jpg" | "png" | "pptx" | "docx";
  mime:
    | "application/pdf"
    | "image/jpeg"
    | "image/png"
    | "application/vnd.openxmlformats-officedocument.presentationml.presentation"
    | "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
};

const UPLOADS_ROOT = path.resolve(process.cwd(), "uploads");

function detectFileTypeByMagicBytes(
  buffer: Buffer,
  fileName: string,
  allowOfficeDocs: boolean,
): AllowedUploadType | null {
  if (buffer.length >= 5) {
    // %PDF-
    if (
      buffer[0] === 0x25 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x44 &&
      buffer[3] === 0x46 &&
      buffer[4] === 0x2d
    ) {
      return { ext: "pdf", mime: "application/pdf" };
    }
  }

  if (buffer.length >= 8) {
    // PNG signature
    if (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    ) {
      return { ext: "png", mime: "image/png" };
    }
  }

  if (buffer.length >= 3) {
    // JPEG signature
    if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
      return { ext: "jpg", mime: "image/jpeg" };
    }
  }

  if (allowOfficeDocs && buffer.length >= 4) {
    // Office Open XML (PPTX / DOCX) ZIP magic signature: PK\x03\x04
    const isZip =
      buffer[0] === 0x50 &&
      buffer[1] === 0x4b &&
      buffer[2] === 0x03 &&
      buffer[3] === 0x04;
    if (isZip) {
      const ext = path.extname(fileName).toLowerCase();
      if (ext === ".pptx") {
        return {
          ext: "pptx",
          mime: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        };
      }
      if (ext === ".docx") {
        return {
          ext: "docx",
          mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        };
      }
    }
  }

  return null;
}

export function mimeFromRelativePath(relativePath: string): string {
  const ext = path.extname(relativePath).toLowerCase();
  if (ext === ".pdf") return "application/pdf";
  if (ext === ".png") return "image/png";
  if (ext === ".jpg" || ext === ".jpeg") return "image/jpeg";
  if (ext === ".pptx") {
    return "application/vnd.openxmlformats-officedocument.presentationml.presentation";
  }
  if (ext === ".docx") {
    return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  }
  return "application/octet-stream";
}

export function isImagePath(relativePath: string | null | undefined): boolean {
  if (!relativePath) return false;
  const ext = path.extname(relativePath).toLowerCase();
  return ext === ".png" || ext === ".jpg" || ext === ".jpeg";
}

export function sanitizePathSegment(value: string): string {
  return value.replace(/[^a-zA-Z0-9_-]/g, "");
}

export type SaveUploadResult =
  | { ok: true; relativePath: string; mime: string; size: number }
  | { ok: false; error: string };

/**
 * Menyimpan berkas unggahan ke folder lokal `uploads/` di luar `public/` (D-05).
 * Validasi ukuran (maks. 5 MB) dan magic bytes (PDF/JPG/PNG) dilakukan di server.
 */
export async function saveUploadedFile(params: {
  file: File;
  category: "pembayaran" | "materi";
  ownerId: string;
}): Promise<SaveUploadResult> {
  const { file, category, ownerId } = params;

  if (!file || typeof file.arrayBuffer !== "function" || file.size === 0) {
    return { ok: false, error: "Berkas wajib diunggah dan tidak boleh kosong." };
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return {
      ok: false,
      error: "Ukuran berkas melebihi batas maksimal 5 MB.",
    };
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const allowOfficeDocs = category === "materi";
  const detected = detectFileTypeByMagicBytes(
    buffer,
    file.name ?? "",
    allowOfficeDocs,
  );

  if (!detected) {
    return {
      ok: false,
      error: allowOfficeDocs
        ? "Format berkas materi harus berupa PDF, PPTX, DOCX, JPG, atau PNG yang valid."
        : "Format berkas harus berupa PDF, JPG, atau PNG yang valid.",
    };
  }

  const safeOwner = sanitizePathSegment(ownerId);
  if (!safeOwner) {
    return { ok: false, error: "Referensi data tidak valid." };
  }

  const fileName = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}.${detected.ext}`;
  const relativePath = `${category}/${safeOwner}/${fileName}`;
  const absolutePath = resolveSafeUploadPath(relativePath);

  if (!absolutePath) {
    return { ok: false, error: "Lokasi penyimpanan tidak valid." };
  }

  await fs.mkdir(path.dirname(absolutePath), { recursive: true });
  await fs.writeFile(absolutePath, buffer);

  return {
    ok: true,
    relativePath,
    mime: detected.mime,
    size: buffer.length,
  };
}

export function resolveSafeUploadPath(relativePath: string): string | null {
  if (!relativePath || relativePath.includes("\0")) {
    return null;
  }

  const normalized = relativePath.replace(/\\/g, "/").replace(/^\/+/, "");
  const segments = normalized.split("/");

  if (
    segments.length < 3 ||
    segments.some(
      (segment) =>
        !segment ||
        segment === "." ||
        segment === ".." ||
        /[^a-zA-Z0-9._-]/.test(segment),
    )
  ) {
    return null;
  }

  const resolved = path.resolve(UPLOADS_ROOT, ...segments);
  const rootPrefix = UPLOADS_ROOT.endsWith(path.sep)
    ? UPLOADS_ROOT
    : `${UPLOADS_ROOT}${path.sep}`;

  if (!resolved.startsWith(rootPrefix)) {
    return null;
  }

  return resolved;
}

export async function readUploadedFile(
  relativePath: string,
): Promise<{ buffer: Buffer; mime: string; fileName: string } | null> {
  const absolutePath = resolveSafeUploadPath(relativePath);
  if (!absolutePath) return null;

  try {
    const buffer = await fs.readFile(/*turbopackIgnore: true*/ absolutePath);
    return {
      buffer,
      mime: mimeFromRelativePath(relativePath),
      fileName: path.basename(absolutePath),
    };
  } catch {
    return null;
  }
}

export async function deleteUploadedFile(relativePath: string): Promise<void> {
  const absolutePath = resolveSafeUploadPath(relativePath);
  if (!absolutePath) return;
  try {
    await fs.unlink(absolutePath);
  } catch {
    // Abaikan bila berkas sudah tidak ada
  }
}
