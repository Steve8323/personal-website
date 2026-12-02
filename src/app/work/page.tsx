import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Work · Steve Hou",
  description:
    "Leaf Labs AI Research and Blue Mountain Fund Quantitative Trading.",
};

export default function WorkPage() {
  return (
    <div className="site-container">
      <h1 className="text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl">
        Work
      </h1>

      <div className="mt-12 flex flex-col gap-12">
        <section>
          <h2 className="font-mono text-xs uppercase tracking-widest text-[var(--ink3)]">
            Leaf Labs · AI Research
          </h2>

          <ul className="mt-4 divide-y divide-[var(--line)]">
            <li className="py-5">
              <Link href="/work/fastest-inference" className="group block">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="text-lg font-medium text-[var(--ink)] transition-colors group-hover:text-[var(--accent)]">
                    Fastest GPU Inference in the World
                  </h3>
                  <span className="shrink-0 font-mono text-xs text-[var(--ink3)]">
                    Dec 2026
                  </span>
                </div>
                <p className="mt-1.5 text-sm leading-6 text-[var(--ink2)]">
                  Synthesizing a 9.3× speedup on Llama 3.1 8B — 283 to 2,621
                  tokens per second on one NVIDIA B300 (35% faster than Cerebras
                  WSE-3 on ~1/29th the silicon area), including poetry
                  benchmarks, loop blocking, TVP vs. KL, and why 10× faster
                  tokens matter.
                </p>
              </Link>
              <a
                href="https://github.com/Steve8323/fastest-gpu-inference"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-block font-mono text-xs text-[var(--ink3)] underline decoration-[var(--line)] underline-offset-4 transition-colors hover:text-[var(--accent)] hover:decoration-[var(--accent)]"
              >
                Open-source code &amp; docs (GitHub, MIT) →
              </a>
            </li>
            <li className="py-5">
              <Link href="/work/pareto-benchmark" className="group block">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="text-base font-medium text-[var(--ink)] transition-colors group-hover:text-[var(--accent)]">
                    The Llama 8B Inference Pareto Benchmark
                  </h3>
                  <span className="shrink-0 font-mono text-xs text-[var(--ink3)]">
                    Dec 2026
                  </span>
                </div>
                <p className="mt-1 text-sm leading-6 text-[var(--ink2)]">
                  Multi-frontier competition for Llama 3.1 8B on 1× B300 across
                  concurrency (1–64 users), per-token fidelity, context length
                  (1K–64K), entropy, TTFT, and VRAM — push any curve to earn an
                  entry on GitHub.
                </p>
              </Link>
            </li>
          </ul>
        </section>

        <section>
          <h2 className="font-mono text-xs uppercase tracking-widest text-[var(--ink3)]">
            Blue Mountain Fund · Quantitative Trading
          </h2>

          <ul className="mt-4 divide-y divide-[var(--line)]">
            <li className="py-5">
              <Link href="/work/blue-mountain-fund" className="group block">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="text-lg font-medium text-[var(--ink)] transition-colors group-hover:text-[var(--accent)]">
                    Blue Mountain Fund: 175% CAGR, 3.02 Sharpe Trading Crypto
                  </h3>
                  <span className="shrink-0 font-mono text-xs text-[var(--ink3)]">
                    Dec 2026
                  </span>
                </div>
                <p className="mt-1.5 text-sm leading-6 text-[var(--ink2)]">
                  71-month strictly causal walk-forward crypto trading
                  simulation built exclusively on 48 pre-2022 input primitives
                  (395.1× cumulative Track B, 54.9× zero-survivorship BTC+ETH
                  Track A).
                </p>
              </Link>
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}
