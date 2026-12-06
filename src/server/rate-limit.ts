interface Bucket {
  timestamps: number[];
  lastSeen: number;
}

const buckets = new Map<string, Bucket>();
const MAX_BUCKETS = 5000;

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * Extracts client IP preferring Netlify's trusted edge header before proxy chains.
 * Uses the rightmost hop of X-Forwarded-For (appended by proxies) rather than spoofable leftmost entries.
 */
export function getClientIp(req: Request): string {
  const nfIp = req.headers.get("x-nf-client-connection-ip")?.trim();
  if (nfIp) return nfIp;

  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) {
    const hops = fwd
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    if (hops.length > 0) {
      return hops[hops.length - 1]!;
    }
  }

  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

function pruneBuckets(now: number, maxWindowMs: number) {
  if (buckets.size <= 1000) return;
  const staleCutoff = now - Math.max(maxWindowMs, 15 * 60 * 1000);
  for (const [k, b] of buckets.entries()) {
    if (b.lastSeen < staleCutoff || b.timestamps.every((t) => t <= staleCutoff)) {
      buckets.delete(k);
    }
  }
  while (buckets.size >= MAX_BUCKETS) {
    const oldestKey = buckets.keys().next().value;
    if (oldestKey === undefined) break;
    buckets.delete(oldestKey);
  }
}

export function checkRateLimit(
  key: string,
  options: { maxRequests?: number; windowMs?: number } = {}
): RateLimitResult {
  const maxRequests = options.maxRequests ?? 8;
  const windowMs = options.windowMs ?? 10 * 60 * 1000;
  const now = Date.now();
  const cutoff = now - windowMs;

  pruneBuckets(now, windowMs);

  const existing = buckets.get(key) ?? { timestamps: [], lastSeen: now };
  existing.timestamps = existing.timestamps.filter((t) => t > cutoff);
  existing.lastSeen = now;

  if (existing.timestamps.length >= maxRequests) {
    const oldest = existing.timestamps[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    buckets.set(key, existing);
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  existing.timestamps.push(now);
  // Refresh insertion order for bounded LRU eviction
  buckets.delete(key);
  buckets.set(key, existing);
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - existing.timestamps.length),
    retryAfterSeconds: 0,
  };
}

export function resetRateLimiterForTests() {
  buckets.clear();
}
