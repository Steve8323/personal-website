import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionValue } from "@/lib/auth-core";
import { sanitizeAdminRedirect } from "@/lib/security";

const PUBLIC_PATHS = new Set([
  "/admin/login",
  "/api/admin/login",
  "/api/admin/logout",
]);

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (PUBLIC_PATHS.has(pathname)) {
    const res = NextResponse.next();
    res.headers.set("Cache-Control", "no-store, private");
    return res;
  }

  const cookie = request.cookies.get(SESSION_COOKIE)?.value;
  const ok = await verifySessionValue(cookie);
  if (ok) {
    const res = NextResponse.next();
    res.headers.set("Cache-Control", "no-store, private");
    return res;
  }

  if (pathname.startsWith("/api/")) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store, private" } },
    );
  }
  const loginUrl = new URL("/admin/login", request.url);
  if (pathname !== "/admin") {
    loginUrl.searchParams.set("from", sanitizeAdminRedirect(pathname));
  }
  const redirectRes = NextResponse.redirect(loginUrl);
  redirectRes.headers.set("Cache-Control", "no-store, private");
  return redirectRes;
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
