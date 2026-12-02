import { Resend } from "resend";
import {
  cleanHeaderValue,
  constantTimeHashEqual,
  getClientIp,
} from "@/lib/security";
import { rateLimit, rateLimitedResponse } from "@/lib/rate-limit";

const MAX_BODY_BYTES = 96 * 1024; // 96 KB

// Reuses the same Resend setup as the lunch form. Falls back to Resend's
// shared test sender, which can only deliver to the account's verified address.
const FROM_EMAIL =
  process.env.LUNCH_FROM_EMAIL || "Steve Hou <onboarding@resend.dev>";

// Where notifications go. Defaults to the personal address; override via env.
const TO_EMAIL = process.env.NOTIFY_TO_EMAIL || "st.hou@proton.me";

function jsonNoStore(body: unknown, status = 200): Response {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

// Simple authenticated relay: an authorized caller POSTs a subject + body and
// this sends it (always to TO_EMAIL — the recipient is fixed server-side, so a
// leaked token can at worst email the owner, never an arbitrary address).
export async function POST(request: Request) {
  const rl = await rateLimit({
    namespace: "notify",
    identifier: getClientIp(request),
    limit: 30,
    windowMs: 60 * 1000,
  });
  if (!rl.ok) {
    return rateLimitedResponse(rl.retryAfterSeconds);
  }

  const token = process.env.NOTIFY_TOKEN;
  if (!token || !process.env.RESEND_API_KEY) {
    return jsonNoStore({ error: "Notify isn't configured." }, 503);
  }

  const provided = request.headers.get("x-notify-token") || "";
  // Additional tokens let other sites (Fast 8B demo, Leaf Labs) use this relay
  // without sharing the primary token.
  const candidates = [
    token,
    process.env.NOTIFY_TOKEN_2 || "",
    process.env.NOTIFY_TOKEN_3 || "",
  ].filter(Boolean);

  let authorized = false;
  for (const candidate of candidates) {
    if (await constantTimeHashEqual(provided, candidate, "notify-token-v1")) {
      authorized = true;
    }
  }
  if (!authorized) {
    return jsonNoStore({ error: "Unauthorized" }, 401);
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
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return jsonNoStore({ error: "Invalid request" }, 400);
  }

  const { subject, text, html } = body as Record<string, unknown>;
  const cleanSubject = cleanHeaderValue(subject, 301);

  if (!cleanSubject || cleanSubject.length > 300) {
    return jsonNoStore(
      { error: "subject is required (1–300 chars)." },
      400,
    );
  }
  if (typeof text !== "string" || text.length === 0 || text.length > 20000) {
    return jsonNoStore(
      { error: "text is required (1–20000 chars)." },
      400,
    );
  }
  const htmlBody =
    typeof html === "string" && html.length > 0 && html.length <= 50000
      ? html
      : undefined;

  const resend = new Resend(process.env.RESEND_API_KEY);
  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: TO_EMAIL,
      subject: cleanSubject,
      text,
      ...(htmlBody ? { html: htmlBody } : {}),
    });
    if (error) {
      console.error("Notify send rejected by Resend:", error);
      return jsonNoStore({ error: "send_failed" }, 502);
    }
    return jsonNoStore({ ok: true, id: data?.id ?? null });
  } catch (err) {
    console.error("Notify send threw:", err);
    return jsonNoStore({ error: "send_threw" }, 500);
  }
}
