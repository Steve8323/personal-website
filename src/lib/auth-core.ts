import { constantTimeHashEqual } from "./security";

export const SESSION_COOKIE = "admin-session";
export const SESSION_MAX_AGE_SECONDS = 7 * 24 * 60 * 60; // 7 days
const FUTURE_SKEW_MS = 60 * 1000;

function getSecret(): string | null {
  return process.env.ADMIN_PASSWORD || null;
}

async function hmacHex(secret: string, data: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(data));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Derive a domain-separated signing key from ADMIN_PASSWORD so the raw
 * password is never reused directly as a session signing key.
 */
async function getSessionSigningKey(secret: string): Promise<string> {
  return hmacHex(secret, "stevehou:admin-session-signing-key:v1");
}

function randomHex(bytes = 16): string {
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  return Array.from(buf)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function checkPassword(password: string): Promise<boolean> {
  const secret = getSecret();
  if (!secret || !password) return false;
  return constantTimeHashEqual(password, secret, "admin-password-v1");
}

export async function createSessionValue(): Promise<string | null> {
  const secret = getSecret();
  if (!secret) return null;
  const signingKey = await getSessionSigningKey(secret);
  const payload = `v1.${Date.now()}.${randomHex(16)}`;
  const sig = await hmacHex(signingKey, payload);
  return `${payload}.${sig}`;
}

export async function verifySessionValue(
  value: string | undefined | null,
): Promise<boolean> {
  if (!value || value.length > 256) return false;
  const secret = getSecret();
  if (!secret) return false;

  const parts = value.split(".");
  if (parts.length !== 4 || parts[0] !== "v1") return false;

  const [version, tsStr, nonce, sig] = parts;
  if (
    !/^\d+$/.test(tsStr) ||
    !/^[0-9a-f]{32}$/.test(nonce) ||
    !/^[0-9a-f]{64}$/.test(sig)
  ) {
    return false;
  }

  const ts = Number(tsStr);
  const now = Date.now();
  if (!Number.isFinite(ts)) return false;
  if (ts > now + FUTURE_SKEW_MS) return false;
  if (now - ts > SESSION_MAX_AGE_SECONDS * 1000) return false;

  const signingKey = await getSessionSigningKey(secret);
  const payload = `${version}.${tsStr}.${nonce}`;
  const expected = await hmacHex(signingKey, payload);
  return constantTimeHashEqual(sig, expected, "admin-session-sig-v1");
}
