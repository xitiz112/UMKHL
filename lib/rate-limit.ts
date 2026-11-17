// Simple in-memory fixed-window rate limiter (per server instance).
// For multi-instance deployments swap for Redis/Upstash.
const buckets = new Map<string, { count: number; reset: number }>();

export function rateLimit(key: string, limit = 5, windowMs = 10 * 60 * 1000) {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return { ok: true };
  }
  if (bucket.count >= limit) return { ok: false, retryAfter: Math.ceil((bucket.reset - now) / 1000) };
  bucket.count += 1;
  return { ok: true };
}
