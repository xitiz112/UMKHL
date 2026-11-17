import "server-only";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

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
