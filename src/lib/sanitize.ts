// Anti-XSS / script injection guard & lightweight sliding-window rate limiter

const SCRIPT_INJECTION_RE =
  /<\s*\/?\s*(script|iframe|object|embed|svg|img|style|link|meta)\b|on[a-z]+\s*=|javascript\s*:|vbscript\s*:|data\s*:\s*text\/html/i;

export function containsScriptInjection(value: string): boolean {
  return SCRIPT_INJECTION_RE.test(value);
}

export function assertSafeText(value: string, fieldLabel: string): string | null {
  if (containsScriptInjection(value)) {
    return `Input ${fieldLabel} mengandung karakter atau tag HTML/script yang tidak diizinkan.`;
  }
  return null;
}

export function getClientIp(req: Request): string {
  // Prioritaskan header yang disuntikkan platform tepercaya (Vercel/reverse proxy) agar tidak mudah dipalsukan klien
  const vercelIp = req.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim();
  if (vercelIp) return vercelIp;
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) {
    const parts = fwd.split(",").map((s) => s.trim()).filter(Boolean);
    return parts[parts.length - 1] || "unknown";
  }
  return "unknown";
}

const buckets = new Map<string, number[]>();

/**
 * Simple in-memory sliding window rate limiter.
 * shortcut: per-instance memory; pair with DB checks for cross-instance daily limits.
 */
export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const cutoff = now - windowMs;
  const timestamps = (buckets.get(key) || []).filter((t) => t > cutoff);

  if (timestamps.length >= limit) {
    const oldest = timestamps[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    buckets.set(key, timestamps);
    return { allowed: false, retryAfterSec };
  }

  timestamps.push(now);
  buckets.set(key, timestamps);

  if (buckets.size > 2000) {
    for (const [k, list] of buckets.entries()) {
      if (list.every((t) => t <= cutoff)) buckets.delete(k);
    }
  }

  return { allowed: true, retryAfterSec: 0 };
}
