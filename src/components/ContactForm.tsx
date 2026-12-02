"use client";

import { useState } from "react";

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "ok"; text: string }
  | { kind: "err"; text: string };

export default function ContactForm() {
  const [contact, setContact] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmedContact = contact.trim();
    const trimmedMessage = message.trim();

    if (!trimmedContact) {
      setStatus({
        kind: "err",
        text: "Please enter how to contact you back.",
      });
      return;
    }
    if (!trimmedMessage) {
      setStatus({ kind: "err", text: "Please enter a message." });
      return;
    }

    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contact: trimmedContact,
          message: trimmedMessage,
          website: website.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data && data.ok) {
        setContact("");
        setMessage("");
        setWebsite("");
        setStatus({ kind: "ok", text: "Message sent." });
      } else {
        setStatus({
          kind: "err",
          text:
            typeof data.error === "string"
              ? data.error
              : "Could not send message. Please try again.",
        });
      }
    } catch {
      setStatus({
        kind: "err",
        text: "Network error. Please try again.",
      });
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      <div className="flex flex-col gap-2">
        <label
          htmlFor="contact-reply"
          className="font-mono text-[11px] uppercase tracking-widest text-[var(--ink3)]"
        >
          How to contact you back
        </label>
        <input
          id="contact-reply"
          name="contact"
          type="text"
          required
          maxLength={200}
          placeholder="Email, X, LinkedIn, or phone"
          autoComplete="email"
          value={contact}
          onChange={(e) => setContact(e.target.value)}
          className="w-full rounded-md border border-[var(--line)] bg-[var(--soft)] px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink3)] outline-none transition-colors focus:border-[var(--accent)]"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="contact-message"
          className="font-mono text-[11px] uppercase tracking-widest text-[var(--ink3)]"
        >
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={6}
          required
          maxLength={4000}
          placeholder="What would you like to talk about?"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full resize-y rounded-md border border-[var(--line)] bg-[var(--soft)] px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink3)] outline-none transition-colors focus:border-[var(--accent)]"
        />
      </div>

      {/* Honeypot field — hidden from humans */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          left: "-9999px",
          width: "1px",
          height: "1px",
          overflow: "hidden",
        }}
      >
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div className="flex flex-wrap items-center gap-4 pt-1">
        <button
          type="submit"
          disabled={status.kind === "sending"}
          className="cursor-pointer rounded-md border border-[var(--accent)] bg-[var(--accent-soft)] px-4 py-2 text-sm font-medium text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-white dark:hover:text-[#060A10] disabled:cursor-wait disabled:opacity-55"
        >
          {status.kind === "sending" ? "Sending..." : "Send message"}
        </button>
        <span
          role="status"
          aria-live="polite"
          className={
            status.kind === "ok"
              ? "text-sm text-[var(--accent)]"
              : status.kind === "err"
                ? "text-sm text-[var(--neg)]"
                : "text-sm text-[var(--ink2)]"
          }
        >
          {status.kind === "sending"
            ? "Sending..."
            : status.kind === "ok" || status.kind === "err"
              ? status.text
              : ""}
        </span>
      </div>
    </form>
  );
}
