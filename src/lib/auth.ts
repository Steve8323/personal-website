import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, verifySessionValue } from "./auth-core";
import { verifySameOrigin } from "./security";

export {
  SESSION_COOKIE,
  SESSION_MAX_AGE_SECONDS,
  checkPassword,
  createSessionValue,
  verifySessionValue,
} from "./auth-core";

/**
 * Defense-in-depth session verification for Server Components and Route Handlers.
 * Never rely solely on src/proxy.ts for authorization.
 */
export async function isAdminAuthenticated(): Promise<boolean> {
  const jar = await cookies();
  const value = jar.get(SESSION_COOKIE)?.value;
  return verifySessionValue(value);
}

/**
 * Redirect unauthenticated visitors to /admin/login inside Server Components.
 */
export async function requireAdminPage(currentPath?: string): Promise<void> {
  const ok = await isAdminAuthenticated();
  if (!ok) {
    const target =
      currentPath && currentPath.startsWith("/admin")
        ? `/admin/login?from=${encodeURIComponent(currentPath)}`
        : "/admin/login";
    redirect(target);
  }
}

/**
 * Enforce both admin session authentication AND same-origin CSRF validation
 * (on state-changing methods) inside /api/admin/* route handlers.
 * Returns null if authorized, or a 401/403 Response if rejected.
 */
export async function guardAdminApi(request: Request): Promise<Response | null> {
  const method = request.method.toUpperCase();
  if (method !== "GET" && method !== "HEAD" && method !== "OPTIONS") {
    if (!verifySameOrigin(request)) {
      return Response.json(
        { error: "Cross-origin request blocked." },
        { status: 403, headers: { "Cache-Control": "no-store" } },
      );
    }
  }
  const ok = await isAdminAuthenticated();
  if (!ok) {
    return Response.json(
      { error: "Unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }
  return null;
}
