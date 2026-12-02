import type { Metadata } from "next";
import Link from "next/link";
import { getPostSummaries } from "@/lib/posts-store";
import {
  computeScores,
  getState,
  groupReadings,
  personalReadings,
} from "@/lib/readings-store";
import { safeExternalUrl } from "@/lib/security";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Writing · Steve Hou",
  description:
    "Writing, recommended reading, and personal list of Steve Hou.",
};

export default async function WritingPage() {
  const [posts, readingsState] = await Promise.all([
    getPostSummaries(),
    getState(),
  ]);
  const groups = groupReadings(readingsState);
  const personal = personalReadings(readingsState);
  const scores = computeScores(readingsState.readings);

  return (
    <div className="page-reveal mt-12 flex flex-col gap-12">
      {posts.length > 0 && (
        <section>
          <div className="flex items-baseline justify-between">
            <h2 className="font-mono text-xs uppercase tracking-widest text-[var(--ink3)]">
              Writing
            </h2>
            <Link
              href="/blog"
              prefetch={true}
              className="text-sm text-[var(--ink3)] transition-colors hover:text-[var(--accent)]"
            >
              all →
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-[var(--line)]">
            {posts.map((post) => (
              <li key={post.id} className="py-5">
                <Link
                  href={`/blog/${post.slug}`}
                  prefetch={true}
                  className="group block"
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="font-medium text-[var(--ink)] transition-colors group-hover:text-[var(--accent)]">
                      {post.title}
                    </h3>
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
        </section>
      )}

      <section>
        <div className="flex items-baseline justify-between">
          <h2 className="font-mono text-xs uppercase tracking-widest text-[var(--ink3)]">
            Recommended reading
          </h2>
          <Link
            href="/readings"
            prefetch={true}
            className="text-sm text-[var(--ink3)] transition-colors hover:text-[var(--accent)]"
          >
            all →
          </Link>
        </div>
        <div className="mt-6 flex flex-col gap-8">
          {groups.map((g) => (
            <div key={g.name}>
              <h3 className="text-xs font-medium uppercase tracking-wider text-[var(--ink2)]">
                {g.name}
              </h3>
              <ul className="mt-2 flex flex-col gap-1.5">
                {g.items.map((r) => (
                  <ReadingLine key={r.id} r={r} score={scores.get(r.id)} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {personal.length > 0 && (
        <section>
          <h2 className="font-mono text-xs uppercase tracking-widest text-[var(--ink3)]">
            Personal list
          </h2>
          <ul className="mt-6 flex flex-col gap-1.5">
            {personal.map((r) => (
              <ReadingLine key={r.id} r={r} score={scores.get(r.id)} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function ReadingLine({
  r,
  score,
}: {
  r: {
    id: string;
    title?: string;
    author?: string;
    link?: string;
    note?: string;
  };
  score?: number;
}) {
  const head = r.title || r.author || r.note || r.link || "";
  const tail = r.title && r.author ? ` — ${r.author}` : "";
  const href = safeExternalUrl(r.link);
  return (
    <li className="text-sm leading-6">
      {typeof score === "number" && (
        <span className="mr-2 inline-block min-w-[2.25rem] rounded border border-[var(--line)] bg-[var(--soft)] px-1.5 py-0.5 text-center font-mono text-[11px] text-[var(--accent)]">
          {score.toFixed(1)}
        </span>
      )}
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[var(--ink)] transition-colors hover:text-[var(--accent)] hover:underline hover:decoration-[var(--accent)] underline-offset-4"
        >
          {head}
        </a>
      ) : (
        <span className="text-[var(--ink)]">{head}</span>
      )}
      {tail && <span className="text-[var(--ink3)]">{tail}</span>}
    </li>
  );
}
