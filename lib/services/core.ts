import "server-only";
import { z } from "zod";
import { audit } from "@/lib/auth";
import { deleteUpload, saveUpload, UploadError, type UploadKind } from "@/lib/storage";
import { slugify } from "@/lib/utils";

/* ───────── Errors ───────── */

export type ServiceErrorCode = "VALIDATION" | "NOT_FOUND" | "CONFLICT";

/** An expected failure the caller should show to the user (bad input, missing record, duplicate slug…). */
export class ServiceError extends Error {
  constructor(
    public code: ServiceErrorCode,
    message: string,
    public fieldErrors: Record<string, string> = {},
  ) {
    super(message);
    this.name = "ServiceError";
  }
}

export const notFound = (entity: string) => new ServiceError("NOT_FOUND", `${entity} not found.`);

/** Validates `input` against `schema`, throwing a VALIDATION ServiceError whose message is the first problem. */
export function validate<S extends z.ZodTypeAny>(schema: S, input: unknown): z.output<S> {
  const result = schema.safeParse(input);
  if (result.success) return result.data;
  const fieldErrors: Record<string, string> = {};
  for (const issue of result.error.issues) fieldErrors[String(issue.path[0] ?? "_")] ??= issue.message;
  throw new ServiceError("VALIDATION", result.error.issues[0]?.message ?? "Invalid input.", fieldErrors);
}

/** Unvalidated input (e.g. form fields): services check every field at runtime, so any object is accepted. */
export type RawInput = Record<string, unknown>;

/* ───────── Who is acting ───────── */

/** The signed-in user performing a write; recorded in the audit log. */
export type Actor = { id: string };

export function record(actor: Actor, action: string, entity: string, entityId?: string) {
  return audit(actor.id, action, entity, entityId);
}

/* ───────── Zod field helpers ─────────
   Inputs usually come from forms, so values arrive as strings: these trim, treat "" as "not given",
   and coerce numbers and checkboxes. */

const blankToUndefined = (v: unknown) => (typeof v === "string" && v.trim() === "" ? undefined : v);

/** Required, trimmed text. */
export const text = (label: string, { min = 1, max = 300 }: { min?: number; max?: number } = {}) =>
  z
    .string({ required_error: `${label} is required.`, invalid_type_error: `${label} must be text.` })
    .trim()
    .min(min, min <= 1 ? `${label} is required.` : `${label} must be at least ${min} characters.`)
    .max(max, `${label} must be at most ${max} characters.`);

/** Optional trimmed text that is stored as "" when missing. */
export const textOrEmpty = (max = 2000) => z.preprocess((v) => (v == null ? "" : v), z.string().trim().max(max));

/** Optional trimmed text that is stored as null when missing or blank. */
export const textOrNull = (max = 20000) =>
  z.preprocess((v) => blankToUndefined(v) ?? null, z.string().trim().max(max).nullable());

/** Display order; when omitted the service appends the item to the end. */
export const order = z.preprocess(blankToUndefined, z.coerce.number({ invalid_type_error: "Order must be a number." }).int().min(0).max(100000).optional());

/** Checkbox-friendly boolean: accepts true/false, "on", "true", "false", "off". */
export const flag = (defaultValue: boolean) =>
  z.preprocess((v) => {
    if (v === true || v === "on" || v === "true") return true;
    if (v === false || v === "off" || v === "false") return false;
    return v;
  }, z.boolean()).default(defaultValue);

/** Optional date (Date or parsable string), null when blank. */
export const dateOrNull = z.preprocess((v) => {
  const b = blankToUndefined(v);
  return b === undefined || b === null ? null : b instanceof Date ? b : new Date(String(b));
}, z.date({ invalid_type_error: "Please enter a valid date." }).nullable());

/** Optional http(s) URL, null when blank. */
export const urlOrNull = (label: string) =>
  z.preprocess(
    (v) => blankToUndefined(v) ?? null,
    z.string().trim().regex(/^https?:\/\//, `${label} must start with http:// or https://`).max(500).nullable(),
  );

export const oneOf = <const T extends readonly [string, ...string[]]>(values: T, fallback: T[number]) =>
  z.preprocess(blankToUndefined, z.enum(values as unknown as [T[number], ...T[number][]], { message: `Must be one of: ${values.join(", ")}` }).default(fallback));

/* ───────── Slugs & ordering ───────── */

/** Returns `base` slugified, suffixed with -2, -3… until `isTaken` says it is free. */
export async function uniqueSlug(base: string, fallback: string, isTaken: (slug: string) => Promise<boolean>) {
  const root = slugify(base) || fallback;
  let slug = root;
  for (let i = 2; await isTaken(slug); i++) slug = `${root}-${i}`;
  return slug;
}

/** Next display order after the current highest (for appending new items). */
export async function nextOrder(maxOrder: PromiseLike<{ _max?: { order?: number | null } }>) {
  const { _max } = await maxOrder;
  return (_max?.order ?? -1) + 1;
}

/* ───────── Files ───────── */

/** What to do with an attached file field on save. */
export type FileChange = { file?: File | null; remove?: boolean };

/**
 * Applies a file change to an existing stored URL: uploads a replacement (deleting the old file),
 * removes it, or keeps it. Upload problems become VALIDATION errors.
 */
export async function applyFileChange(current: string | null, change: FileChange | undefined, kind: UploadKind) {
  try {
    if (change?.file && change.file.size > 0) {
      const uploaded = await saveUpload(change.file, kind);
      await deleteUpload(current);
      return uploaded;
    }
    if (change?.remove) {
      await deleteUpload(current);
      return null;
    }
    return undefined; // unchanged
  } catch (e) {
    if (e instanceof UploadError) throw new ServiceError("VALIDATION", e.message, { file: e.message });
    throw e;
  }
}

/** Runs `fn`, mapping Prisma "record not found" errors to a NOT_FOUND ServiceError. */
export async function orNotFound<T>(entity: string, fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (e) {
    if (typeof e === "object" && e && "code" in e && (e as { code: string }).code === "P2025") throw notFound(entity);
    throw e;
  }
}
