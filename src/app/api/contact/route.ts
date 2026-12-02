import { Resend } from "resend";
import {
  cleanHeaderValue,
  escapeHtml,
  getClientIp,
  isValidEmail,
  verifySameOrigin,
} from "@/lib/security";
import { rateLimit, rateLimitedResponse } from "@/lib/rate-limit";

const MAX_BODY_BYTES = 16 * 1024; // 16 KB

const FROM_EMAIL =
  process.env.CONTACT_FROM_EMAIL ||
  process.env.LUNCH_FROM_EMAIL ||
  "Steve Hou <onboarding@resend.dev>";

const TO_EMAIL = process.env.CONTACT_TO_EMAIL || "contact.levu@proton.me";

function jsonNoStore(body: unknown, status = 200): Response {
  return Response.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return jsonNoStore({ error: "Cross-origin request blocked." }, 403);
  }

  const rl = await rateLimit({
    namespace: "contact",
    identifier: getClientIp(request),
    limit: 5,
    windowMs: 15 * 60 * 1000,
  });
  if (!rl.ok) {
    return rateLimitedResponse(rl.retryAfterSeconds);
  }

  const contentLength = Number(request.headers.get("content-length") || "0");
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return jsonNoStore({ error: "Payload too large." }, 413);
  }

  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    return jsonNoStore({ error: "Invalid request body." }, 400);
  }
  if (rawText.length > MAX_BODY_BYTES) {
    return jsonNoStore({ error: "Payload too large." }, 413);
  }

  let body: Record<string, unknown>;
  try {
    const parsed = JSON.parse(rawText);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return jsonNoStore({ error: "Invalid JSON body." }, 400);
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return jsonNoStore({ error: "Invalid JSON body." }, 400);
  }

  // Honeypot trap — silently succeed for bots.
  const honeypot = typeof body.website === "string" ? body.website.trim() : "";
  if (honeypot) {
    return jsonNoStore({ ok: true }, 200);
  }

  const contact = cleanHeaderValue(body.contact, 201);
  const message =
    typeof body.message === "string"
      ? body.message.replace(/\0/g, "").trim()
      : "";

  if (!contact || contact.length > 200) {
    return jsonNoStore(
      { error: "Please include how to contact you back (max 200 characters)." },
      400,
    );
  }
  if (!message || message.length > 4000) {
    return jsonNoStore(
      { error: "Please include a message (max 4,000 characters)." },
      400,
    );
  }

  const hasResend = Boolean(process.env.RESEND_API_KEY);
  const hasRelay = Boolean(
    process.env.NOTIFY_RELAY_URL && process.env.NOTIFY_RELAY_TOKEN,
  );

  if (!hasResend && !hasRelay) {
    return jsonNoStore(
      { error: "Contact delivery is not configured yet." },
      503,
    );
  }

  const replyTo = isValidEmail(contact) ? contact : undefined;
  const textBody = `How to contact them back:\n${contact}\n\nMessage:\n${message}\n`;

  try {
    if (hasResend) {
      const resend = new Resend(process.env.RESEND_API_KEY);
      const { error } = await resend.emails.send({
        from: FROM_EMAIL,
        to: [TO_EMAIL],
        subject: "New message · stevehou.com",
        ...(replyTo ? { replyTo } : {}),
        text: textBody,
        html: `
<div style="font-family:-apple-system,system-ui,sans-serif;font-size:14px;line-height:1.6;color:#18181b;max-width:560px;">
  <p style="margin:0 0 8px;font-size:12px;color:#71717a;text-transform:uppercase;letter-spacing:.08em;">New contact message</p>
  <p style="margin:0 0 16px;"><strong>${escapeHtml(contact)}</strong></p>
  <hr style="border:0;border-top:1px solid #e4e4e7;margin:16px 0;" />
  <div style="white-space:pre-wrap;">${escapeHtml(message)}</div>
</div>
        `.trim(),
      });
      if (error) {
        console.error("Contact email rejected by Resend:", error);
        return jsonNoStore(
          { error: "Unable to send message right now. Please try again later." },
          502,
        );
      }
    } else if (hasRelay) {
      const relayRes = await fetch(process.env.NOTIFY_RELAY_URL!, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-notify-token": process.env.NOTIFY_RELAY_TOKEN!,
        },
        body: JSON.stringify({
          subject: "New message · stevehou.com",
          text: textBody,
        }),
      });
      if (!relayRes.ok) {
        return jsonNoStore(
          { error: "Unable to send message right now. Please try again later." },
          502,
        );
      }
    }

    return jsonNoStore({ ok: true }, 200);
  } catch (err) {
    console.error("Contact send failed:", err);
    return jsonNoStore(
      { error: "Unable to send message right now. Please try again later." },
      502,
    );
  }
}
