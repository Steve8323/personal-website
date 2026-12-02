import Link from "next/link";
import type { Metadata } from "next";
import { getPostSummaries } from "@/lib/posts-store";

export const metadata: Metadata = {
  title: "Blog · Steve Hou",
};

export const revalidate = 60;

export default async function BlogIndex() {
  const posts = await getPostSummaries();

  return (
    <div className="site-container page-reveal">
      <h1 className="text-2xl font-semibold tracking-tight text-[var(--ink)]">
        Blog
      </h1>
      <p className="mt-2 text-sm text-[var(--ink2)]">
        My personal blog about a little bit of everything I&apos;m interested
        in!
      </p>

      {posts.length === 0 ? (
        <p className="mt-12 text-sm text-[var(--ink3)]">No posts yet.</p>
      ) : (
        <ul className="mt-10 divide-y divide-[var(--line)]">
          {posts.map((post) => (
            <li key={post.id} className="py-5">
              <Link
                href={`/blog/${post.slug}`}
                prefetch={true}
                className="group block"
              >
                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="font-medium text-[var(--ink)] transition-colors group-hover:text-[var(--accent)]">
                    {post.title}
                  </h2>
                  <span className="shrink-0 font-mono text-xs text-[var(--ink3)]">
                    {post.dateLabel}
                  </span>
                </div>
                {post.excerpt && (
                  <p className="mt-1 text-sm text-[var(--ink2)]">
                    {post.excerpt}
                  </p>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
