import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "same-origin" },
  {
    key: "Permissions-Policy",
    value:
      "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async rewrites() {
    // Live trades page reads the Black Forest record same-origin (CSP connect-src 'self').
    return [
      {
        source: "/api/live/record",
        destination: "https://blackforest-signal.vercel.app/api/v2/record",
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
      {
        source: "/admin/:path*",
        headers: [
          { key: "Cache-Control", value: "no-store, private" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
      {
        source: "/api/:path*",
        headers: [
          { key: "Cache-Control", value: "no-store, private" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.stevehou.com" }],
        destination: "https://stevehou.com/:path*",
        permanent: true,
      },
      {
        source: "/essay/beyond-the-wafer",
        destination: "/work/fastest-inference",
        permanent: true,
      },
      {
        source: "/blog/beyond-the-wafer",
        destination: "/work/fastest-inference",
        permanent: true,
      },
      {
        source: "/blog/fastest-inference",
        destination: "/work/fastest-inference",
        permanent: true,
      },
      {
        source: "/essay/pre-2022-inputs",
        destination: "/work/blue-mountain-fund",
        permanent: true,
      },
      {
        source: "/blog/pre-2022-inputs",
        destination: "/work/blue-mountain-fund",
        permanent: true,
      },
      {
        source: "/blog/black-forest-fund",
        destination: "/work/blue-mountain-fund",
        permanent: true,
      },
      {
        source: "/work/black-forest-fund",
        destination: "/work/blue-mountain-fund",
        permanent: true,
      },
      {
        source: "/blog/magnitude-of-impact",
        destination: "/work/fastest-inference#impact",
        permanent: true,
      },
      {
        source: "/work/magnitude-of-impact",
        destination: "/work/fastest-inference#impact",
        permanent: true,
      },
      {
        source: "/blog/poetry-and-tvp",
        destination: "/work/fastest-inference#poetry-and-tvp",
        permanent: true,
      },
      {
        source: "/work/poetry-and-tvp",
        destination: "/work/fastest-inference#poetry-and-tvp",
        permanent: true,
      },
      {
        source: "/blog/vs-medallion-and-aschenbrenner",
        destination: "/work/vs-medallion-and-aschenbrenner",
        permanent: true,
      },
      {
        source: "/essay/:slug",
        destination: "/work/:slug",
        permanent: true,
      },
      {
        source: "/work/inference-speedrun",
        destination: "/work/pareto-benchmark",
        permanent: true,
      },
      {
        source: "/team",
        destination: "/work",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
