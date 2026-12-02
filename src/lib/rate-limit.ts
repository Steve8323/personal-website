import { Redis } from "@upstash/redis";

export type RateLimitResult = {
  ok: boolean;
  remaining: number;
  retryAfterSeconds: number;
};

type MemoryEntry = {
  count: number;
  resetAt: number;
};

// Bounded in-memory fallback for local dev or when Redis is unavailable.
const MEMORY_MAX_KEYS = 2000;
const memoryStore = new Map<string, MemoryEntry>();

function getRedis(): Redis | null {
  const url =
    process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token =
    process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

function memoryRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): RateLimitResult {
  const now = Date.now();
  const existing = memoryStore.get(key);
  if (!existing || existing.resetAt <= now) {
    if (memoryStore.size >= MEMORY_MAX_KEYS) {
      // Evict expired entries first, then oldest key.
      for (const [k, v] of memoryStore) {
        if (v.resetAt <= now) memoryStore.delete(k);
      }
      if (memoryStore.size >= MEMORY_MAX_KEYS) {
        const oldest = memoryStore.keys().next().value;
        if (oldest) memoryStore.delete(oldest);
      }
    }
    memoryStore.set(key, { count: 1, resetAt: now + windowMs });
    return {
      ok: true,
      remaining: Math.max(0, limit - 1),
      retryAfterSeconds: Math.ceil(windowMs / 1000),
    };
  }

  existing.count += 1;
  const retryAfterSeconds = Math.max(
    1,
    Math.ceil((existing.resetAt - now) / 1000),
  );
  if (existing.count > limit) {
    return { ok: false, remaining: 0, retryAfterSeconds };
  }
  return {
    ok: true,
    remaining: Math.max(0, limit - existing.count),
    retryAfterSeconds,
  };
}

/**
 * Fixed-window distributed rate limiter (Upstash Redis with in-memory fallback).
 */
export async function rateLimit(opts: {
  namespace: string;
  identifier: string;
  limit: number;
  windowMs: number;
}): Promise<RateLimitResult> {
  const bucket = Math.floor(Date.now() / opts.windowMs);
  const key = `rl:${opts.namespace}:${opts.identifier}:${bucket}`;
  const windowSec = Math.max(1, Math.ceil(opts.windowMs / 1000));

  const redis = getRedis();
  if (!redis) {
    return memoryRateLimit(key, opts.limit, opts.windowMs);
  }

  try {
    const count = await redis.incr(key);
    if (count === 1) {
      await redis.expire(key, windowSec + 5);
    }
    const elapsedMs = Date.now() % opts.windowMs;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((opts.windowMs - elapsedMs) / 1000),
    );
    if (count > opts.limit) {
      return { ok: false, remaining: 0, retryAfterSeconds };
    }
    return {
      ok: true,
      remaining: Math.max(0, opts.limit - count),
      retryAfterSeconds,
    };
  } catch (err) {
    console.error("Rate limit Redis error (falling back to memory):", err);
    return memoryRateLimit(key, opts.limit, opts.windowMs);
  }
}

export function rateLimitedResponse(retryAfterSeconds: number): Response {
  return Response.json(
    { error: "Too many requests. Please try again later." },
    {
      status: 429,
      headers: {
        "Retry-After": String(retryAfterSeconds),
        "Cache-Control": "no-store",
      },
    },
  );
}
