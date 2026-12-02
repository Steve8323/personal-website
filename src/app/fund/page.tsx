import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Fund · Steve Hou",
  description: "Blue Mountain Fund — Quantitative Trading.",
};

export default function FundPage() {
  return (
    <div className="theme-fund page-reveal mt-12 flex flex-col gap-12">
      <section>
        <h2 className="font-mono text-xs uppercase tracking-widest text-[var(--ink3)]">
          <span className="text-[var(--accent)]">Blue Mountain Fund</span> ·
          Quantitative Trading
        </h2>

        <ul className="mt-4 divide-y divide-[var(--line)]">
          <li className="py-5">
            <Link
              href="/work/blue-mountain-fund"
              prefetch={true}
              className="group block"
            >
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-lg font-medium text-[var(--ink)] transition-colors group-hover:text-[var(--accent)]">
                  Blue Mountain Fund: 175% CAGR, 3.02 Sharpe Trading Crypto
                </h3>
                <span className="shrink-0 font-mono text-xs text-[var(--ink3)]">
                  Dec 2026
                </span>
              </div>
              <p className="mt-1.5 text-sm leading-6 text-[var(--ink2)]">
                71-month strictly causal walk-forward crypto trading simulation
                built exclusively on 48 pre-2022 input primitives (395.1×
                cumulative Track B, 54.9× zero-survivorship BTC+ETH Track A).
              </p>
            </Link>
            <a
              href="https://github.com/Steve8323/blue-mountain-controls"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-block font-mono text-xs text-[var(--ink3)] underline decoration-[var(--line)] underline-offset-4 transition-colors hover:text-[var(--accent)] hover:decoration-[var(--accent)]"
            >
              Open-source LSTM/GRU controls, 48-ch inputs &amp; backtester
              (GitHub, MIT) →
            </a>
          </li>

          <li className="py-5">
            <Link
              href="/work/vs-medallion-and-aschenbrenner"
              prefetch={true}
              className="group block"
            >
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-lg font-medium text-[var(--ink)] transition-colors group-hover:text-[var(--accent)]">
                  Vs. Medallion, Millennium &amp; Situational Awareness LP
                </h3>
                <span className="shrink-0 font-mono text-xs text-[var(--ink3)]">
                  Dec 2026
                </span>
              </div>
              <p className="mt-1.5 text-sm leading-6 text-[var(--ink2)]">
                Log-scale cumulative net growth, Sharpe, and drawdown comparison
                against Medallion Net, Millennium Management, and Situational
                Awareness LP across the full 6-year and 2024–2026 windows.
              </p>
            </Link>
          </li>
        </ul>
      </section>
    </div>
  );
}
