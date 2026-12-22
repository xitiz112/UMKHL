import "server-only";
import { mkdir, writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { del, put } from "@vercel/blob";

/**
 * Uploaded files (images, documents).
 *
 * - With BLOB_READ_WRITE_TOKEN set (production on Vercel): files go to Vercel Blob as public blobs,
 *   and the stored URL is the blob's https URL.
 * - Without it (local development): files go to storage/uploads/ and are served from /uploads/...
 *
 * Both kinds of URL can live in the database side by side; deleteUpload handles either.
 */

export const UPLOAD_ROOT = path.join(process.cwd(), "storage", "uploads");

const useBlob = () => !!process.env.BLOB_READ_WRITE_TOKEN;

/** Vercel Blob public URLs look like https://<store>.public.blob.vercel-storage.com/... */
export function isBlobUrl(url: string) {
  try {
    return new URL(url).hostname.endsWith(".public.blob.vercel-storage.com");
  } catch {
    return false;
  }
}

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

/** Validates and stores an uploaded file. Returns its URL, size and type. */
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
  const dir = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}`;
  const filename = `${crypto.randomBytes(12).toString("hex")}.${ext}`;

  if (useBlob()) {
    try {
      const blob = await put(`uploads/${dir}/${filename}`, file, {
        access: "public",
        contentType: file.type,
        addRandomSuffix: false, // the filename is already random
        cacheControlMaxAge: 60 * 60 * 24 * 365, // names never change, so cache for a year
      });
      return { url: blob.url, size: file.size, mimeType: file.type };
    } catch (e) {
      console.error("Blob upload failed:", e);
      throw new UploadError("The file couldn't be stored. Please try again.");
    }
  }

  await mkdir(path.join(UPLOAD_ROOT, dir), { recursive: true });
  await writeFile(path.join(UPLOAD_ROOT, dir, filename), Buffer.from(await file.arrayBuffer()));
  return { url: `/uploads/${dir}/${filename}`, size: file.size, mimeType: file.type };
}

/** Optional helper: returns the uploaded File from FormData or null when empty. */
export function fileFrom(form: FormData, field: string): File | null {
  const f = form.get(field);
  return f instanceof File && f.size > 0 ? f : null;
}

/**
 * Deletes a previously uploaded file. Ignores URLs it doesn't own (e.g. /images/... in public/, YouTube links)
 * and never throws, so a missing file can't block deleting the record that pointed to it.
 */
export async function deleteUpload(url: string | null | undefined) {
  if (!url) return;
  if (isBlobUrl(url)) {
    if (!useBlob()) return; // can't delete without a token (e.g. local dev pointing at production data)
    await del(url).catch((e) => console.error("Blob delete failed:", url, e));
    return;
  }
  if (!url.startsWith("/uploads/")) return;
  const target = path.normalize(path.join(UPLOAD_ROOT, url.replace(/^\/uploads\//, "")));
  if (!target.startsWith(UPLOAD_ROOT)) return;
  await unlink(target).catch(() => {});
}
