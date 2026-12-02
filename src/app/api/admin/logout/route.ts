import { cookies } from "next/headers";
import { SESSION_COOKIE } from "@/lib/auth";
import { verifySameOrigin } from "@/lib/security";

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return Response.json(
      { error: "Cross-origin request blocked." },
      { status: 403, headers: { "Cache-Control": "no-store" } },
    );
  }

  const jar = await cookies();
  jar.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });

  const accept = request.headers.get("accept") || "";
  if (accept.includes("text/html") && !accept.includes("application/json")) {
    return new Response(null, {
      status: 303,
      headers: {
        Location: "/admin/login",
        "Cache-Control": "no-store",
      },
    });
  }

  return Response.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } },
  );
}
