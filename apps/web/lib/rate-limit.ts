// Simple in-memory fixed-window rate limiter.
// Note: resets on server restart and is per-process.
interface RateLimitEntry {
  count: number;
  resetAt: number;
}

export interface RateLimiter {
  consume: (key: string, now?: number) => boolean;
}

export function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const firstIp = forwardedFor.split(",")[0]?.trim();
    if (firstIp) {
      return firstIp;
    }
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  return realIp || "unknown";
}

export function createRateLimiter(
  maxRequests: number,
  windowMs: number
): RateLimiter {
  const store = new Map<string, RateLimitEntry>();

  function pruneExpired(now: number): void {
    if (store.size < 1000) {
      return;
    }
    for (const [key, entry] of store.entries()) {
      if (now >= entry.resetAt) {
        store.delete(key);
      }
    }
  }

  return {
    consume(key: string, now = Date.now()): boolean {
      pruneExpired(now);
      const existing = store.get(key);
      if (!existing || now >= existing.resetAt) {
        store.set(key, { count: 1, resetAt: now + windowMs });
        return true;
      }
      if (existing.count >= maxRequests) {
        return false;
      }
      existing.count += 1;
      return true;
    },
  };
}
