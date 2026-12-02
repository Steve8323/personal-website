import type { Metadata } from "next";
import Link from "next/link";
import WorkArticleShell from "@/components/work/WorkArticleShell";

export const metadata: Metadata = {
  title: "Blue Mountain Fund: 175% CAGR, 3.02 Sharpe Trading Crypto · Steve Hou",
  description:
    "Announcing the Blue Mountain Fund: 71-month walk-forward crypto trading simulation (+175.3% CAGR, 3.02 Sharpe) compared with Medallion Net, Millennium Management, and Situational Awareness LP.",
};

const TOC = [
  { id: "results", label: "Results" },
  { id: "significance", label: "Significance" },
  { id: "methods", label: "Methods" },
  { id: "stats", label: "Summary statistics" },
];

export default function BlueMountainFundPage() {
  return (
    <WorkArticleShell
      toc={TOC}
      trackLabel="Blue Mountain Fund · Quantitative Trading"
      backHref="/fund"
      backLabel="← Fund"
      theme="fund"
    >
      <h1>Blue Mountain Fund: 175% CAGR, 3.02 Sharpe Trading Crypto</h1>
      <p className="date">December 2026</p>

      <p>
        Today I am announcing the <b>Blue Mountain Fund</b>, an independent
        neural-network crypto trading strategy that is not open to the public
        yet; I am looking to partner with hedge funds. All results below come
        from a 71-month historical simulation constructed to eliminate
        hindsight. For every test month, the neural network is trained from
        scratch strictly on earlier market bars with future labels masked, and
        all input formatting and features use only algorithms discovered in 2021
        or earlier.
      </p>

      <section id="results">
        <h2 className="section-head">Results</h2>
        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/work/img/bf-hero-vs-funds.png"
            alt="Blue Mountain Track B compared with Situational Awareness LP, Medallion Net, and Millennium Management on log scale from November 2024 to September 2026."
            width={2928}
            height={1296}
          />
          <figcaption>
            Track B cumulative net growth compared with Situational Awareness
            LP, Medallion Net, and Millennium Management over the Situational
            Awareness LP launch window (Nov 2024 – Sep 2026), normalized to 1.0×
            at start. Click any figure to zoom.
          </figcaption>
        </figure>

        <h3>Track B, Track A (BTC + ETH), and Bitcoin</h3>
        <p>
          Because multi-asset universes carry selection risk, we always track
          Bitcoin and Ether alone alongside the liquid multi-asset portfolio.
          Both tracks compound cleanly across bull markets, the −77% crypto
          crash, and multi-year chop.
        </p>

        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/work/img/bf-log-nav.png"
            alt="Track B, Track A BTC+ETH Only, and Bitcoin Buy & Hold cumulative net growth from 2021 to 2026."
            width={2928}
            height={1296}
          />
          <figcaption>
            71-month cumulative net growth (Jan 2021 – Nov 2026, net of fees,
            real funding, and market impact): Track B (395.1×), zero-survivorship
            BTC + ETH Track A (54.9×), and Bitcoin Buy &amp; Hold (2.08×).
          </figcaption>
        </figure>

        <h3>Calendar-year and monthly consistency</h3>
        <p>
          Returns are not driven by one lucky bull cycle. Both Track B and Track
          A finished positive in all six calendar years, with Track B closing
          positive in 56 out of 71 months.
        </p>

        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/work/img/bf-sharpe-calendar.png"
            alt="Calendar-year Sharpe ratio and 71-month return heatmap from 2021 to 2026 showing 56 out of 71 positive months."
            width={2928}
            height={1536}
          />
          <figcaption>
            Annualized net Sharpe by calendar year (top) and monthly net returns
            for Track B (bottom; 56 out of 71 positive months).
          </figcaption>
        </figure>
      </section>

      <section id="significance">
        <h2 className="section-head">Significance</h2>
        <aside data-n="1">
          <Link href="/work/vs-medallion-and-aschenbrenner">
            Full benchmark comparison vs. Medallion Net, Millennium Management,
            and Situational Awareness LP →
          </Link>{" "}
          (6-year and Nov 2024 – Sep 2026 log-growth charts, Sharpe ratios, and
          drawdowns).
        </aside>
        <p>
          Over six years of hourly crypto markets, Track B compounds well ahead
          of Medallion Net and Millennium Management, and over the exact
          November 2024 – September 2026 window it matches Situational Awareness
          LP&apos;s net return at less than a third of the drawdown.<sup>1</sup>
        </p>

        <h3>Caveats</h3>
        <aside data-n="2">
          Live forward picks are timestamped at{" "}
          <a
            href="https://blackforest-signal.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
          >
            blackforest-signal.vercel.app
          </a>
          .
        </aside>
        <p>
          Track B&apos;s 26-asset US-legal universe reflects liquid survivors
          (including post-2022 listings and omitting 2022 collapses like LUNA
          and FTT), so even with causal ADV gating it carries universe selection
          bias; Track A (Bitcoin and Ether only) has zero survivorship bias and
          still delivers 2.28 Sharpe across all six years. Above all, a backtest
          is still hypothetical — live forward trading is the only test that
          cannot be overfit.<sup>2</sup>
        </p>
      </section>

      <section id="methods">
        <h2 className="section-head">Methods</h2>
        <h3>How it was tested</h3>
        <aside data-n="3">
          Track B trades liquid US-legal perpetuals (≤ 6.6 bp all-in fee plus
          half-spread and square-root market impact); Track A trades Bitcoin and
          Ether only (5.5 bp one-way plus real funding). Model design and
          liquidity gates were chosen on 2022–2025; 2026 (Jan – Nov) was locked
          out of that selection pass until the setup was frozen, and 2021 was
          evaluated separately strictly out-of-sample using only 2020 training
          history.
        </aside>
        <p>
          Every year from 2021 through 2026 is out-of-sample for the neural
          network&apos;s weights. We run a rolling monthly walk-forward backtest
          starting from February 2020 data: to trade any test month, the network
          is trained strictly on earlier market bars with every return label
          masked so no training target ever crosses into the test month. The
          weights trading any hour have never seen a future price, and every
          structured input primitive fed into the network was invented or live
          before 2022.<sup>3</sup>
        </p>

        <h3>Inputs and outputs</h3>
        <p>
          Forty-eight causal pre-2022 channels enter the neural network and exit
          directly as hourly portfolio weights, checked end-to-end by a
          future-perturbation causality audit.
        </p>

        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/work/img/bf-io-contract.png"
            alt="48 strictly causal pre-2022 inputs entering a neural network and exiting as Track A, Track B, and causality audit outputs."
            width={3360}
            height={1488}
          />
          <figcaption>
            48 strictly causal pre-2022 input channels entering the neural
            network and exiting as hourly portfolio weights.
          </figcaption>
        </figure>

        <h3 id="inputs">Pre-2022 input provenance</h3>
        <aside data-n="4">
          Every feature, volatility normalizer, market feed, and execution cost
          model predates Jan 1, 2022. Optimization uses Muon (2024) alongside
          AdamW (2017).
        </aside>
        <p>
          Every one of the 48 causal input channels comes from standard pre-2022
          quantitative primitives and market feeds:<sup>4</sup>
        </p>
        <div className="tablewrap">
          <table aria-label="Pre-2022 structured input primitives and invention years">
            <thead>
              <tr>
                <th>Input primitive (48 causal channels)</th>
                <th>Origin</th>
                <th>Invented / Live</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  Brownian √h horizon scaling &amp; multi-horizon returns
                  (1h–14d)
                </td>
                <td>Bachelier · RiskMetrics · Moskowitz</td>
                <td>1900 / 1994 / 2012</td>
              </tr>
              <tr>
                <td>Candle close-in-range &amp; high–low range (1h, 4h, 24h)</td>
                <td>Williams · Parkinson · Garman–Klass</td>
                <td>1973 / 1980</td>
              </tr>
              <tr>
                <td>Taker-buy order-flow imbalance (1h–72h)</td>
                <td>Kyle · Easley et al. (VPIN)</td>
                <td>1985 / 2012</td>
              </tr>
              <tr>
                <td>Cross-sectional demeaned returns &amp; 24h dispersion</td>
                <td>Lo–MacKinlay</td>
                <td>1990</td>
              </tr>
              <tr>
                <td>Rank IC &amp; square-root market-impact cost model</td>
                <td>Grinold–Kahn · Almgren–Chriss</td>
                <td>1999 / 2000</td>
              </tr>
              <tr>
                <td>Options variance risk premium (IV − RV)</td>
                <td>Carr–Wu</td>
                <td>2009</td>
              </tr>
              <tr>
                <td>Intra-hour 15m realized variance &amp; semivariance</td>
                <td>Barndorff-Nielsen et al.</td>
                <td>2010</td>
              </tr>
              <tr>
                <td>Lagged 8h settled perpetual funding rates</td>
                <td>BitMEX · Binance Perps</td>
                <td>2016 / 2019</td>
              </tr>
              <tr>
                <td>US cross-venue spot–perp basis (Coinbase / Binance.US)</td>
                <td>Public US exchange feeds</td>
                <td>Jan 2021</td>
              </tr>
              <tr>
                <td>Deribit DVOL options implied volatility</td>
                <td>Deribit DVOL Index</td>
                <td>Mar 31, 2021</td>
              </tr>
              <tr>
                <td>
                  Lagged 22:00 UTC US macro (NDX, VIX, TNX, UUP), volume EMAs,
                  UTC clock
                </td>
                <td>Public market feeds</td>
                <td>Pre-2022</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="stats">
        <h2 className="section-head">Summary statistics</h2>
        <div className="tablewrap">
          <table aria-label="71-month performance summary statistics for Blue Mountain Fund">
            <thead>
              <tr>
                <th>Metric (Jan 2021 – Nov 2026)</th>
                <th>Track B (Liquid)</th>
                <th>Track A (BTC + ETH)</th>
                <th>Bitcoin B&amp;H</th>
              </tr>
            </thead>
            <tbody>
              <tr className="hi">
                <td>Cumulative multiple</td>
                <td>395.1×</td>
                <td>54.9×</td>
                <td>2.08×</td>
              </tr>
              <tr>
                <td>Total net return</td>
                <td>+39,411%</td>
                <td>+5,390%</td>
                <td>+108.3%</td>
              </tr>
              <tr className="hi">
                <td>Annualized CAGR</td>
                <td>+175.3%</td>
                <td>+97.1%</td>
                <td>+13.2%</td>
              </tr>
              <tr className="hi">
                <td>Annualized net Sharpe</td>
                <td>3.02</td>
                <td>2.28</td>
                <td>0.50</td>
              </tr>
              <tr>
                <td>Sortino ratio</td>
                <td>3.41</td>
                <td>2.65</td>
                <td>0.74</td>
              </tr>
              <tr>
                <td>Calmar ratio (CAGR / MaxDD)</td>
                <td>6.75</td>
                <td>3.39</td>
                <td>0.17</td>
              </tr>
              <tr>
                <td>Maximum drawdown</td>
                <td>−26.0%</td>
                <td>−28.6%</td>
                <td className="neg">−77.2%</td>
              </tr>
              <tr>
                <td>Annualized volatility</td>
                <td>35.7%</td>
                <td>32.0%</td>
                <td>57.5%</td>
              </tr>
              <tr>
                <td>Positive months</td>
                <td>56 / 71</td>
                <td>47 / 71</td>
                <td>38 / 71</td>
              </tr>
              <tr>
                <td>Positive calendar years</td>
                <td>6 / 6</td>
                <td>6 / 6</td>
                <td>3 / 6</td>
              </tr>
              <tr>
                <td>Best / worst month</td>
                <td>+52.8% / −15.1%</td>
                <td>+38.9% / −17.5%</td>
                <td>+43.8% / −37.3%</td>
              </tr>
              <tr>
                <td>Daily turnover</td>
                <td>1.12×</td>
                <td>0.78×</td>
                <td>—</td>
              </tr>
              <tr>
                <td>Mean gross exposure</td>
                <td>0.61×</td>
                <td>0.45×</td>
                <td>1.00×</td>
              </tr>
              <tr>
                <td>Delay stress (+1h / +2h / +4h Sharpe)</td>
                <td>2.77 / 2.54 / 2.15</td>
                <td>1.99 / 1.82 / 1.55</td>
                <td>—</td>
              </tr>
              <tr>
                <td>Spot-only (zero funding) Sharpe</td>
                <td>3.05</td>
                <td>2.17</td>
                <td>—</td>
              </tr>
              <tr>
                <td>Fee stress (10 bp / 15 bp Sharpe)</td>
                <td>2.72 / 2.16</td>
                <td>—</td>
                <td>—</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="tablewrap">
          <table aria-label="Calendar-year return, Sharpe, and max drawdown breakdown from 2021 to 2026">
            <thead>
              <tr>
                <th>Year</th>
                <th>Track B Return</th>
                <th>Track B Sharpe</th>
                <th>Track B MaxDD</th>
                <th>Track A Return</th>
                <th>Track A Sharpe</th>
                <th>Track A MaxDD</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>2021</td>
                <td>+782.0%</td>
                <td>4.97</td>
                <td>−13.5%</td>
                <td>+146.1%</td>
                <td>2.42</td>
                <td>−25.7%</td>
              </tr>
              <tr>
                <td>2022</td>
                <td>+47.2%</td>
                <td>1.49</td>
                <td>−13.2%</td>
                <td>+31.0%</td>
                <td>1.13</td>
                <td>−12.7%</td>
              </tr>
              <tr>
                <td>2023</td>
                <td>+192.3%</td>
                <td>4.33</td>
                <td>−5.8%</td>
                <td>+137.1%</td>
                <td>3.45</td>
                <td>−10.7%</td>
              </tr>
              <tr>
                <td>2024</td>
                <td>+163.7%</td>
                <td>2.83</td>
                <td>−26.0%</td>
                <td>+118.9%</td>
                <td>2.95</td>
                <td>−9.1%</td>
              </tr>
              <tr>
                <td>2025</td>
                <td>+101.6%</td>
                <td>2.45</td>
                <td>−21.2%</td>
                <td>+50.5%</td>
                <td>1.66</td>
                <td>−16.6%</td>
              </tr>
              <tr>
                <td>2026 (Jan – Nov)</td>
                <td>+95.8%</td>
                <td>1.97</td>
                <td>−20.5%</td>
                <td>+118.1%</td>
                <td>2.34</td>
                <td>−21.9%</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="small">
          All figures net of fees, funding, and market impact.{" "}
          <Link href="/work/vs-medallion-and-aschenbrenner">
            Benchmark comparison →
          </Link>{" "}
          · <Link href="/contact">Get in touch</Link>
        </p>
      </section>
    </WorkArticleShell>
  );
}
