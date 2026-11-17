import "server-only";
import { mkdir, writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

export const UPLOAD_ROOT = path.join(process.cwd(), "storage", "uploads");

const KINDS = {
  image: {
    maxBytes: 8 * 1024 * 1024,
    types: { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" } as Record<string, string>,
  },
  document: {
    maxBytes: 20 * 1024 * 1024,
    types: {
      "application/pdf": "pdf",
      "application/msword": "doc",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
      "application/vnd.ms-excel": "xls",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
    } as Record<string, string>,
  },
};

export type UploadKind = keyof typeof KINDS;

export class UploadError extends Error {}

/** Validates and stores an uploaded file outside /public. Returns its public URL (/uploads/...). */
export async function saveUpload(file: File, kind: UploadKind) {
  const rules = KINDS[kind];
  const ext = rules.types[file.type];
  if (!ext) throw new UploadError(`Unsupported file type: ${file.type || "unknown"}`);
  const nameExt = path.extname(file.name).slice(1).toLowerCase();
  if (nameExt && nameExt !== ext && !(ext === "jpg" && nameExt === "jpeg")) {
    throw new UploadError("File extension does not match its type.");
  }
  if (file.size > rules.maxBytes) throw new UploadError(`File too large (max ${rules.maxBytes / 1024 / 1024} MB).`);

  const now = new Date();
  const dir = path.join(String(now.getFullYear()), String(now.getMonth() + 1).padStart(2, "0"));
  const filename = `${crypto.randomBytes(12).toString("hex")}.${ext}`;
  await mkdir(path.join(UPLOAD_ROOT, dir), { recursive: true });
  await writeFile(path.join(UPLOAD_ROOT, dir, filename), Buffer.from(await file.arrayBuffer()));
  return { url: `/uploads/${dir}/${filename}`.replace(/\\/g, "/"), size: file.size, mimeType: file.type };
}

/** Optional helper: returns the uploaded File from FormData or null when empty. */
export function fileFrom(form: FormData, field: string): File | null {
  const f = form.get(field);
  return f instanceof File && f.size > 0 ? f : null;
}

export async function deleteUpload(url: string | null | undefined) {
  if (!url || !url.startsWith("/uploads/")) return;
  const target = path.normalize(path.join(UPLOAD_ROOT, url.replace(/^\/uploads\//, "")));
  if (!target.startsWith(UPLOAD_ROOT)) return;
  await unlink(target).catch(() => {});
}
