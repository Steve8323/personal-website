/**
 * Hash both strings with SHA-256 + a fixed domain prefix, then compare the
 * fixed 32-byte digests in constant time. Works in both Edge and Node runtimes
 * and never leaks whether two secrets differ in length.
 */
export async function constantTimeHashEqual(
  a: string,
  b: string,
  domain = "secret-compare-v1",
): Promise<boolean> {
  const enc = new TextEncoder();
  const [da, db] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(`${domain}:${a}`)),
    crypto.subtle.digest("SHA-256", enc.encode(`${domain}:${b}`)),
  ]);
  const ba = new Uint8Array(da);
  const bb = new Uint8Array(db);
  let diff = ba.length ^ bb.length;
  for (let i = 0; i < ba.length; i++) {
    diff |= ba[i] ^ bb[i];
  }
  return diff === 0;
}

/**
 * Strip CR/LF and control characters from values placed into email subjects
 * or HTTP headers to prevent header injection.
 */
export function cleanHeaderValue(value: unknown, maxLen = 300): string {
  return String(value ?? "")
    .replace(/[\r\n\0]+/g, " ")
    .trim()
    .slice(0, maxLen);
}

/**
 * Allow only http: and https: URLs so javascript:, data:, or vbscript: links
 * can never be stored or rendered in <a href>.
 */
export function safeExternalUrl(
  value: string | undefined | null,
): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 500) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return undefined;
    }
    return parsed.toString();
  } catch {
    return undefined;
  }
}

/**
 * Strict allowlist for post-login redirects under /admin.
 * Blocks protocol-relative URLs (//evil.com), backslashes, and control chars.
 */
export function sanitizeAdminRedirect(
  value: string | undefined | null,
  fallback = "/admin/posts",
): string {
  if (!value || typeof value !== "string") return fallback;
  if (/^\/admin(\/[a-zA-Z0-9._-]+)*$/.test(value)) {
    return value;
  }
  return fallback;
}

/**
 * Extract the best-available client IP from Vercel/proxy headers.
 */
export function getClientIp(request: Request): string {
  const vercelIp = request.headers.get("x-vercel-forwarded-for");
  if (vercelIp) {
    const first = vercelIp.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) {
    const first = fwd.split(",")[0]?.trim();
    if (first) return first;
  }
  return "unknown";
}

/**
 * Build a trusted canonical origin for links inside outbound emails.
 * Never trusts raw attacker-controlled X-Forwarded-Host headers.
 */
export function getTrustedSiteOrigin(request: Request): string {
  const configured = process.env.SITE_URL?.trim();
  if (configured) {
    try {
      const u = new URL(configured);
      if (u.protocol === "https:" || u.protocol === "http:") {
        return u.origin;
      }
    } catch {
      // fall through
    }
  }
  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd && /^[a-zA-Z0-9.-]+$/.test(vercelProd)) {
    return `https://${vercelProd}`;
  }
  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl && /^[a-zA-Z0-9.-]+$/.test(vercelUrl)) {
    return `https://${vercelUrl}`;
  }
  try {
    return new URL(request.url).origin;
  } catch {
    return "https://stevehou.com";
  }
}

/**
 * CSRF protection for browser-facing state-changing requests (POST/PUT/DELETE).
 * Verifies Origin (or Referer / Sec-Fetch-Site) matches the request host or
 * configured site origin.
 */
export function verifySameOrigin(request: Request): boolean {
  const secFetchSite = request.headers.get("sec-fetch-site");
  if (secFetchSite === "cross-site") {
    return false;
  }

  const allowedHosts = new Set<string>();
  try {
    allowedHosts.add(new URL(request.url).host.toLowerCase());
  } catch {
    // ignore
  }
  const hostHeader = request.headers.get("host")?.trim().toLowerCase();
  if (hostHeader) allowedHosts.add(hostHeader);

  const siteUrl = process.env.SITE_URL?.trim();
  if (siteUrl) {
    try {
      allowedHosts.add(new URL(siteUrl).host.toLowerCase());
    } catch {
      // ignore
    }
  }
  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim().toLowerCase();
  if (vercelProd) allowedHosts.add(vercelProd);
  const vercelUrl = process.env.VERCEL_URL?.trim().toLowerCase();
  if (vercelUrl) allowedHosts.add(vercelUrl);

  const origin = request.headers.get("origin");
  if (origin) {
    if (origin === "null") return false;
    try {
      const originHost = new URL(origin).host.toLowerCase();
      return allowedHosts.has(originHost);
    } catch {
      return false;
    }
  }

  const referer = request.headers.get("referer");
  if (referer) {
    try {
      const refHost = new URL(referer).host.toLowerCase();
      return allowedHosts.has(refHost);
    } catch {
      return false;
    }
  }

  if (secFetchSite && secFetchSite !== "same-origin" && secFetchSite !== "none") {
    return false;
  }
  return true;
}

export const STRICT_EMAIL_RE =
  /^[^\s@<>()[\]\\,;:"']+@[^\s@<>()[\]\\,;:"']+\.[^\s@<>()[\]\\,;:"']{2,}$/;

export function isValidEmail(value: string): boolean {
  return value.length <= 200 && STRICT_EMAIL_RE.test(value);
}

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
