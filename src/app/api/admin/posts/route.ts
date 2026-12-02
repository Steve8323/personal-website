import { revalidatePath } from "next/cache";
import { guardAdminApi } from "@/lib/auth";
import {
  deletePost,
  getAllPosts,
  isPostsStoreConfigured,
  upsertPost,
} from "@/lib/posts-store";

export async function GET(request: Request) {
  const denied = await guardAdminApi(request);
  if (denied) return denied;

  const posts = await getAllPosts(true);
  return Response.json(
    {
      posts,
      storeConfigured: isPostsStoreConfigured(),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  const denied = await guardAdminApi(request);
  if (denied) return denied;

  if (!isPostsStoreConfigured()) {
    return Response.json(
      { error: "Storage isn't configured." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return Response.json({ error: "Invalid body" }, { status: 400 });
  }

  const { id, slug, title, date, excerpt, content } = body as Record<
    string,
    unknown
  >;

  if (typeof title !== "string" || title.trim().length === 0) {
    return Response.json({ error: "Title is required." }, { status: 400 });
  }
  if (typeof date !== "string") {
    return Response.json({ error: "Date is required." }, { status: 400 });
  }
  if (typeof content !== "string") {
    return Response.json({ error: "Content is required." }, { status: 400 });
  }

  const result = await upsertPost({
    id: typeof id === "string" && id ? id : undefined,
    slug: typeof slug === "string" && slug ? slug.slice(0, 120) : undefined,
    title,
    date,
    excerpt: typeof excerpt === "string" ? excerpt : undefined,
    content,
  });

  if (!result.ok) {
    return Response.json({ error: result.error }, { status: 400 });
  }
  revalidatePath("/writing");
  revalidatePath("/blog");
  revalidatePath(`/blog/${result.post.slug}`);
  return Response.json(
    { ok: true, post: result.post },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function DELETE(request: Request) {
  const denied = await guardAdminApi(request);
  if (denied) return denied;

  if (!isPostsStoreConfigured()) {
    return Response.json(
      { error: "Storage isn't configured." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  if (!id || id.length > 128) {
    return Response.json({ error: "Missing id" }, { status: 400 });
  }
  const ok = await deletePost(id);
  if (!ok) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }
  revalidatePath("/writing");
  revalidatePath("/blog");
  return Response.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } },
  );
}
