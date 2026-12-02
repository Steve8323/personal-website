# stevehou.com

Personal site — home, blog, readings, a dedicated work section (AI systems research & quantitative trading), and a private contact form. Supports both light and dark themes.

Built with Next.js 16 (App Router), TypeScript, Tailwind CSS v4, Upstash Redis / Vercel KV, Vercel Blob, and Resend.

## Local development

```bash
npm install
cp .env.local.example .env.local   # fill in env vars as needed
npm run dev
```

Site runs at [http://localhost:3000](http://localhost:3000).

## Sections

- **Home (`/`)** — personal intro, writing, recommended reading (sorted by ranking), and personal list.
- **Blog (`/blog`)** — personal Markdown posts (with `^[sidenote]` margin notes) managed via `/admin/posts` or seeded from `content/blog/*.md`.
- **Readings (`/readings`)** — categorized reading list and personal list sorted top-to-bottom by Beli-style ratings, managed via `/admin/readings`.
- **Work (`/work`)** — separate section featuring AI systems research (`fastest-inference`, including poetry & TVP benchmarks and the interactive decode latency calculator; `pareto-benchmark`, the multi-frontier Llama 8B inference benchmark with interactive SVG Pareto curves) and Blue Mountain Fund (`blue-mountain-fund`, with benchmark comparison side-linked to `vs-medallion-and-aschenbrenner`).
- **Contact (`/contact`)** — honeypot- and rate-limit-protected contact form backed by `/api/contact` via Resend (no personal email exposed client-side).

## Security

- Next.js `16.4.6` with strict HTTP security headers (`Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `COOP`, `CORP`, `poweredByHeader: false`).
- Defense-in-depth admin authentication (both `src/proxy.ts` and server-side checks inside every `/admin/*` page and `/api/admin/*` route), domain-separated versioned HMAC sessions with random nonces, SHA-256 constant-time secret comparison, and same-origin CSRF enforcement.
- Distributed rate limiting (Upstash Redis with in-memory fallback) on `/api/admin/login`, `/api/contact`, and `/api/notify`.
- Sanitized Markdown rendering (`remark-html` with `{ sanitize: true }`), strict `http:`/`https:` URL filtering, and server-side raster image magic-byte validation (SVG uploads disallowed).
