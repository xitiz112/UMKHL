import "server-only";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ServiceError } from "@/lib/services/core";

/** Revalidate the whole public site and go back to `path` with a success flash. */
export function done(path: string, message = "Saved successfully"): never {
  revalidatePath("/", "layout");
  redirect(`${path}${path.includes("?") ? "&" : "?"}saved=${encodeURIComponent(message)}`);
}

/** Go back to `path` with an error flash. */
export function fail(path: string, message: string): never {
  redirect(`${path}${path.includes("?") ? "&" : "?"}error=${encodeURIComponent(message)}`);
}

export const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
export const num = (fd: FormData, k: string, d = 0) => {
  const n = Number(fd.get(k));
  return Number.isFinite(n) ? n : d;
};
export const bool = (fd: FormData, k: string) => fd.get(k) === "on" || fd.get(k) === "true";

/** Text fields of a form as a plain object (file fields are left out) for passing to a service. */
export function formInput(fd: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of fd.entries()) if (typeof v === "string" && !k.startsWith("$ACTION")) out[k] = v;
  return out;
}

/** Form data with listed checkboxes made explicit: an unticked checkbox isn't submitted, so it becomes "false". */
export function formWithChecks(fd: FormData, checkboxes: string[]): Record<string, string> {
  const out = formInput(fd);
  for (const k of checkboxes) out[k] = fd.get(k) === "on" || fd.get(k) === "true" ? "true" : "false";
  return out;
}

/**
 * Runs a service call; expected failures (ServiceError) go back to `back` as an error flash.
 * Call `done()` after this, not inside it, so its redirect isn't caught.
 */
export async function attempt<T>(back: string, fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof ServiceError) fail(back, e.message);
    throw e;
  }
}
