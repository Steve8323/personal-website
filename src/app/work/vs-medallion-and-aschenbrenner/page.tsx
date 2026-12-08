import type { Metadata } from "next";
import Link from "next/link";
import WorkArticleShell from "@/components/work/WorkArticleShell";

export const metadata: Metadata = {
  title: "Benchmark Comparison · Steve Hou",
  description:
    "Log-growth and drawdown comparison of Blue Mountain Fund against Medallion Net, Millennium Management, and Situational Awareness LP.",
};

export default function VsMedallionAndAschenbrennerPage() {
  return (
    <WorkArticleShell
      trackLabel="Blue Mountain Fund · Quantitative Trading"
      backHref="/fund"
      backLabel="← Fund"
      theme="fund"
    >
      <h1>Vs. Medallion, Millennium &amp; Situational Awareness LP</h1>
      <p className="date">
        December 2026 ·{" "}
        <Link href="/work/blue-mountain-fund">Back to Blue Mountain Fund</Link>
      </p>

      <figure>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/work/img/bf-vs-funds-full.png"
          alt="Log-scale cumulative net growth comparing Blue Mountain Track B against Medallion Net, Millennium Management (2021–2026), and Situational Awareness LP (Nov 2024–Sep 2026)."
          width={3360}
          height={1392}
        />
        <figcaption>
          Left: full 6-year window (Jan 2021 – Nov 2026). Right: exact
          Situational Awareness LP operating window (Nov 2024 – Sep 2026), all
          normalized to 1.0× at start. Click any figure to zoom.
        </figcaption>
      </figure>

      <figure>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/work/img/bf-benchmarks.png"
          alt="Annualized net return, Sharpe, and tail-risk comparison versus Medallion Net, Millennium Management, and Situational Awareness LP"
          width={3072}
          height={1248}
        />
        <figcaption>
          Annualized net return, Sharpe ratio, and worst drawdown or worst
          calendar year across funds.
        </figcaption>
      </figure>

      <h2>Scale and sources</h2>
      <aside data-n="1">
        Medallion Net is estimated from Zuckerman&apos;s reported 1988–2018
        average (~39.1% net after 5%/44% fees, including its 1989 net loss;
        Renaissance does not publish 2021–2026 figures). Millennium Management
        (2021–Oct 2026) and Situational Awareness LP (Letter 5 quarterly net
        series, Nov 2024–Sep 2026, plus the −67% July 2026 trough) are
        calculated directly from publicly reported net returns.
      </aside>
      <p>
        Blue Mountain figures are walk-forward backtests at fund-realistic size,
        set next to live multi-billion-dollar funds. Crypto order-book depth
        sets a lower capacity ceiling than US equities.<sup>1</sup>{" "}
        <Link href="/work/blue-mountain-fund">Back to Blue Mountain Fund →</Link>
      </p>
    </WorkArticleShell>
  );
}
