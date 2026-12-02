import { cookies } from "next/headers";
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE_SECONDS,
  checkPassword,
  createSessionValue,
} from "@/lib/auth";
import { getClientIp, verifySameOrigin } from "@/lib/security";
import { rateLimit, rateLimitedResponse } from "@/lib/rate-limit";

const MAX_BODY_BYTES = 4096;

function jsonNoStore(body: unknown, status = 200): Response {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return jsonNoStore({ error: "Cross-origin request blocked." }, 403);
  }

  const rl = await rateLimit({
    namespace: "admin-login",
    identifier: getClientIp(request),
    limit: 8,
    windowMs: 15 * 60 * 1000,
  });
  if (!rl.ok) {
    return rateLimitedResponse(rl.retryAfterSeconds);
  }

  if (!process.env.ADMIN_PASSWORD) {
    return jsonNoStore({ error: "Admin login is not configured." }, 503);
  }

  const contentLength = Number(request.headers.get("content-length") || "0");
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return jsonNoStore({ error: "Payload too large." }, 413);
  }

  let body: unknown;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) {
      return jsonNoStore({ error: "Payload too large." }, 413);
    }
    body = JSON.parse(raw);
  } catch {
    return jsonNoStore({ error: "Invalid JSON" }, 400);
  }

  const password =
    body && typeof body === "object" && "password" in body
      ? (body as { password: unknown }).password
      : null;

  if (
    typeof password !== "string" ||
    password.length === 0 ||
    password.length > 512
  ) {
    return jsonNoStore({ error: "Password required" }, 400);
  }

  const valid = await checkPassword(password);
  if (!valid) {
    // Small uniform delay to slow online guessing.
    await new Promise((r) => setTimeout(r, 250));
    return jsonNoStore({ error: "Wrong password" }, 401);
  }

  const sessionValue = await createSessionValue();
  if (!sessionValue) {
    return jsonNoStore({ error: "Could not create session" }, 500);
  }

  const jar = await cookies();
  jar.set(SESSION_COOKIE, sessionValue, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });

  return jsonNoStore({ ok: true });
}
