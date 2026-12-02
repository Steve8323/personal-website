import type { Metadata } from "next";
import {
  computeScores,
  getState,
  groupReadings,
  personalReadings,
  type Reading,
} from "@/lib/readings-store";
import { safeExternalUrl } from "@/lib/security";

export const metadata: Metadata = {
  title: "Readings · Steve Hou",
};

export const revalidate = 60;

export default async function ReadingsPage() {
  const state = await getState();
  const groups = groupReadings(state);
  const personal = personalReadings(state);
  const scores = computeScores(state.readings);

  return (
    <div className="site-container page-reveal">
      <h1 className="text-2xl font-semibold tracking-tight text-[var(--ink)]">
        Readings
      </h1>
      <p className="mt-2 max-w-xl text-sm text-[var(--ink2)]">
        Things I&apos;ve read and would recommend, grouped by what they&apos;re
        about.
      </p>

      <div className="mt-12 flex flex-col gap-14">
        {groups.length === 0 && personal.length === 0 && (
          <p className="text-sm text-[var(--ink3)]">Nothing here yet.</p>
        )}
        {groups.map((g) => (
          <section key={g.name}>
            <h2 className="font-mono text-xs uppercase tracking-widest text-[var(--ink3)]">
              {g.name}
            </h2>
            <ul className="mt-4 divide-y divide-[var(--line)]">
              {g.items.map((r) => (
                <li key={r.id} className="py-5">
                  <ReadingDetail r={r} score={scores.get(r.id)} />
                </li>
              ))}
            </ul>
          </section>
        ))}
        {personal.length > 0 && (
          <section>
            <h2 className="font-mono text-xs uppercase tracking-widest text-[var(--ink3)]">
              Personal list
            </h2>
            <ul className="mt-4 divide-y divide-[var(--line)]">
              {personal.map((r) => (
                <li key={r.id} className="py-5">
                  <ReadingDetail r={r} score={scores.get(r.id)} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

function ReadingDetail({ r, score }: { r: Reading; score?: number }) {
  const head = r.title || r.author || r.note || r.link || "";
  const href = safeExternalUrl(r.link);
  const headIsLink = !r.title && !r.author && !r.note && !!href;
  const noteIsHead = !r.title && !r.author && !!r.note;
  const showAuthor = !!r.author && !!r.title;
  const showNote = !!r.note && !noteIsHead;

  return (
    <>
      <h3 className="font-medium text-[var(--ink)]">
        {typeof score === "number" && (
          <span className="mr-2 inline-block min-w-[2.5rem] rounded border border-[var(--line)] bg-[var(--soft)] px-2 py-0.5 text-center font-mono text-xs align-middle text-[var(--accent)]">
            {score.toFixed(1)}
          </span>
        )}
        {href && !headIsLink ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-[var(--accent)] hover:underline underline-offset-4"
          >
            {head}
          </a>
        ) : headIsLink && href ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-sm transition-colors hover:text-[var(--accent)] hover:underline underline-offset-4"
          >
            {href}
          </a>
        ) : (
          head
        )}
      </h3>
      {showAuthor && (
        <p className="mt-1 text-sm text-[var(--ink2)]">{r.author}</p>
      )}
      {showNote && <p className="mt-2 text-sm text-[var(--ink2)]">{r.note}</p>}
    </>
  );
}
