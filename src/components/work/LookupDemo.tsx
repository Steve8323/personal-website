"use client";

import { useMemo, useState } from "react";

// Toy lookup with hand-set weights: tokens are one-hot, a query matches a key only
// when the tokens are identical, values are the tokens themselves. Standard
// attention keys a position by its own token; the LLM's design keys it by the
// token before it.

const START: [string, string][] = [["a", "7"], ["c", "2"], ["f", "9"], ["b", "4"], ["e", "1"], ["d", "6"]];
const BETA = 8;

function attend(tokens: string[], query: string, shifted: boolean) {
  const keys = tokens.map((_, j) => (shifted ? (j > 0 ? tokens[j - 1] : "") : tokens[j]));
  const s = keys.map((k) => (k === query ? BETA : 0));
  const m = Math.max(...s);
  const e = s.map((v) => Math.exp(v - m));
  const z = e.reduce((a, b) => a + b, 0);
  const w = e.map((v) => v / z);
  const votes = new Map<string, number>();
  tokens.forEach((t, j) => votes.set(t, (votes.get(t) ?? 0) + w[j]));
  const out = [...votes.entries()].sort((a, b) => b[1] - a[1])[0][0];
  return { w, keys, out };
}

function shuffle<T>(a: T[]) {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

export default function LookupDemo() {
  const [pairs, setPairs] = useState(START);
  const [query, setQuery] = useState("c");
  const tokens = useMemo(() => [...pairs.flat(), query], [pairs, query]);
  const answer = pairs.find(([k]) => k === query)?.[1] ?? "";

  const rows = [
    { title: "Standard attention", sub: "key = the token itself", shifted: false },
    { title: "What the LLM built", sub: "key = the token before it", shifted: true },
  ];

  const reshuffle = () => {
    const letters = shuffle("abcdefgh".split("")).slice(0, 6);
    const digits = shuffle("123456789".split("")).slice(0, 6);
    const next = letters.map((l, i) => [l, digits[i]] as [string, string]);
    setPairs(next);
    setQuery(next[Math.floor(Math.random() * next.length)][0]);
  };

  return (
    <div className="llm-demo">
      <div className="llm-demo-controls">
        <span className="lbl">Look up</span>
        {pairs.map(([k]) => (
          <button
            key={k}
            type="button"
            aria-pressed={k === query}
            className={k === query ? "on" : undefined}
            onClick={() => setQuery(k)}
          >
            {k}
          </button>
        ))}
        <button type="button" className="ghost" onClick={reshuffle}>
          New pairs
        </button>
      </div>
      {rows.map((r) => {
        const { w, out } = attend(tokens, query, r.shifted);
        const ok = out === answer;
        return (
          <div key={r.title} className="llm-demo-row">
            <div className="llm-demo-head">
              <b>{r.title}</b> <span>{r.sub}</span>
            </div>
            <div className="llm-demo-seq">
              {tokens.map((t, j) => (
                <span
                  key={j}
                  className={`chip${j === tokens.length - 1 ? " q" : ""}${j % 2 === 1 && j < tokens.length - 1 ? " v" : ""}${w[j] > 0.35 ? " hot" : ""}`}
                  style={{ ["--w" as string]: `${Math.round(w[j] * 100)}%` }}
                  title={`attention ${(w[j] * 100).toFixed(0)}%`}
                >
                  {t}
                </span>
              ))}
              <span className={`out ${ok ? "ok" : "bad"}`}>
                → {out} {ok ? "✓" : "✗"}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
