import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getAllPosts, getPostBySlug } from "@/lib/posts-store";

export const revalidate = 60;

export async function generateStaticParams() {
  const posts = await getAllPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata(
  props: PageProps<"/blog/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Not found" };
  return {
    title: `${post.title} · Steve Hou`,
    description: post.excerpt,
  };
}

export default async function BlogPostPage(props: PageProps<"/blog/[slug]">) {
  const { slug } = await props.params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  return (
    <div className="site-container page-reveal">
      <article>
        <Link
          href="/blog"
          prefetch={true}
          className="font-mono text-xs text-[var(--ink3)] transition-colors hover:text-[var(--accent)]"
        >
          ← all posts
        </Link>
        <header className="mt-6">
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl">
            {post.title}
          </h1>
          <p className="mt-2 font-mono text-xs text-[var(--ink3)]">
            {post.dateLabel}
          </p>
        </header>
        <div
          className="prose-content mt-8 text-base text-[var(--ink)]"
          dangerouslySetInnerHTML={{ __html: post.contentHtml }}
        />
      </article>
    </div>
  );
}
