import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Research · Steve Hou",
  description: "Leaf Labs AI Research — systems, inference, and training.",
};

export default function WorkPage() {
  return (
    <div className="page-reveal mt-12 flex flex-col gap-12">
      <section>
        <h2 className="font-mono text-xs uppercase tracking-widest text-[var(--ink3)]">
          Leaf Labs · AI Research
        </h2>

        <ul className="mt-4 divide-y divide-[var(--line)]">
          <li className="py-5">
            <Link href="/work/live-trades" prefetch={true} className="group block">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-lg font-medium text-[var(--ink)] transition-colors group-hover:text-[var(--accent)]">
                  Black Forest: Live Trades
                </h3>
                <span className="shrink-0 font-mono text-xs text-[var(--ink3)]">
                  Live
                </span>
              </div>
              <p className="mt-1.5 text-sm leading-6 text-[var(--ink2)]">
                A neural net trading Bitcoin, Ether, Solana and XRP every hour.
                Every trade posted the moment it&apos;s made, hash-chained and
                timestamped on Bitcoin.
              </p>
            </Link>
          </li>
          <li className="py-5">
            <Link
              href="/work/llm-designed-layers"
              prefetch={true}
              className="group block"
            >
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-lg font-medium text-[var(--ink)] transition-colors group-hover:text-[var(--accent)]">
                  An LLM Designed a Neural Network Layer from Raw Math
                </h3>
                <span className="shrink-0 font-mono text-xs text-[var(--ink3)]">
                  Dec 2026
                </span>
              </div>
              <p className="mt-1.5 text-sm leading-6 text-[var(--ink2)]">
                Given multiply, add, exp, relu, argmax and shift, an LLM beat
                standard attention on its third try. 48 tries beat 960 of
                reinforcement learning and random search, and its design kept
                under half the loss of attention at 10M parameters.
              </p>
            </Link>
            <a
              href="https://github.com/Steve8323/llm-designed-layers"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-block font-mono text-xs text-[var(--ink3)] underline decoration-[var(--line)] underline-offset-4 transition-colors hover:text-[var(--accent)] hover:decoration-[var(--accent)]"
            >
              Open-source code, prompts &amp; results (GitHub, MIT) →
            </a>
          </li>

          <li className="py-5">
            <Link
              href="/work/nanogpt-speedrun"
              prefetch={true}
              className="group block"
            >
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-lg font-medium text-[var(--ink)] transition-colors group-hover:text-[var(--accent)]">
                  The NanoGPT Record
                </h3>
                <span className="shrink-0 font-mono text-xs text-[var(--ink3)]">
                  Dec 2026
                </span>
              </div>
              <p className="mt-1.5 text-sm leading-6 text-[var(--ink2)]">
                Training GPT-2 to target accuracy in 29.46 seconds on 8 H100
                GPUs (PR #416), roughly half a second faster than the previous
                record by speeding up the final word-prediction steps, cooling
                the learning rate at the end, and cutting out redundant GPU
                work.
              </p>
            </Link>
            <div className="mt-2 flex flex-wrap gap-4">
              <a
                href="https://github.com/KellerJordan/modded-nanogpt/pull/416"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block font-mono text-xs text-[var(--ink3)] underline decoration-[var(--line)] underline-offset-4 transition-colors hover:text-[var(--accent)] hover:decoration-[var(--accent)]"
              >
                PR #416 on KellerJordan/modded-nanogpt →
              </a>
              <a
                href="https://github.com/Steve8323/modded-nanogpt-sota"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block font-mono text-xs text-[var(--ink3)] underline decoration-[var(--line)] underline-offset-4 transition-colors hover:text-[var(--accent)] hover:decoration-[var(--accent)]"
              >
                Standalone repo &amp; ablations (MIT) →
              </a>
            </div>
          </li>

          <li className="py-5">
            <Link
              href="/work/fastest-inference"
              prefetch={true}
              className="group block"
            >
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
                WSE-3 on ~1/29th the silicon area), including poetry benchmarks,
                loop blocking, TVP vs. KL, and why 10× faster tokens matter.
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
            <Link
              href="/work/pareto-benchmark"
              prefetch={true}
              className="group block"
            >
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-lg font-medium text-[var(--ink)] transition-colors group-hover:text-[var(--accent)]">
                  The Llama 8B Inference Pareto Benchmark
                </h3>
                <span className="shrink-0 font-mono text-xs text-[var(--ink3)]">
                  Dec 2026
                </span>
              </div>
              <p className="mt-1.5 text-sm leading-6 text-[var(--ink2)]">
                Full 1× NVIDIA B300 baselines across concurrency (1 to 2,048 live
                users, 61,212 tok/s peak at 512u), BF16 teacher-scored
                perplexity, and context length (1K to 128K). Push beyond the
                interpolation of any curve to claim a new SOTA entry on GitHub.
              </p>
            </Link>
          </li>
        </ul>
      </section>
    </div>
  );
}
