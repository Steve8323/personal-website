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
      <p className="date">
        December 2026 ·{" "}
        <a
          href="https://github.com/Steve8323/blue-mountain-controls"
          target="_blank"
          rel="noopener noreferrer"
        >
          Open-source LSTM/GRU controls, 48-ch inputs &amp; backtester (GitHub,
          MIT) →
        </a>
      </p>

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

        <h3>Market neutrality and low crypto correlation</h3>
        <p>
          Performance does not come from disguised long-crypto beta. Across the
          26-asset model outputs, <b>mean net exposure is −0.02</b> (−0.023 over
          2022–2026; −0.019 over 2021–2026) with just <b>+0.06 to +0.10
          correlation to equal-weight crypto</b> (+0.09 to +0.12 to Bitcoin).
          After applying the causal Track B liquidity gate and 35% volatility
          targeting, the traded 71-month Track B book remains near
          market-neutral at <b>+0.03 mean net exposure</b> (against 0.61× mean
          gross exposure), with <b>+0.16 daily correlation to equal-weight
          crypto</b> and <b>+0.19 to Bitcoin</b>.
        </p>

        <h3>4-hour execution delay and institutional capacity</h3>
        <p>
          To test whether the signal relies on fast fills or breaks down when
          executing larger capital in less liquid books, we impose a full{" "}
          <b>4-hour execution delay</b> (waiting four full hours after each
          hourly signal close before trading) and scale simulated AUM from $1M
          through $1B under Almgren–Chriss square-root market impact. Over the
          full 71 months at $1M, imposing a <b>+4h delay</b> retains{" "}
          <b>2.09 net Sharpe (+95.6% CAGR, 52.6× cumulative, −29.6% MaxDD)</b>{" "}
          on Track B at 35% vol-target (<b>2.15 Sharpe</b> at 1× unlevered) and{" "}
          <b>1.66 Sharpe (+61.9% CAGR, 17.2×)</b> on Track A. Over the locked
          59-month window (2022–2026), Track B with a 4-hour delay holds{" "}
          <b>1.94 Sharpe (+94.5% CAGR; +1.90 Sharpe / +110.9% CAGR in blind
          2026)</b>, rising to <b>2.19 Sharpe (+2.03 in blind 2026)</b> when
          slicing rebalances via a causal 4-hour TWAP.
        </p>
        <div className="tablewrap">
          <table aria-label="4-hour execution delay and AUM capacity scaling from $1M to $1B (Core-4, Jan 2022 – Nov 2026)">
            <thead>
              <tr>
                <th>4-Hour Delay Capacity (Core-4, 2022–2026)</th>
                <th>$1M Sh / CAGR</th>
                <th>$10M Sh / CAGR</th>
                <th>$100M Sh / CAGR</th>
                <th>$500M Sh / CAGR</th>
                <th>$1B Sh / CAGR</th>
                <th>p95 %ADV ($100M / $1B)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Track B · 35% vt · US-25% ADV (delay 4h)</td>
                <td>+1.94 / +94.5%</td>
                <td>+1.70 / +77.2%</td>
                <td>+0.92 / +32.0%</td>
                <td className="neg">−0.49 / −22.5%</td>
                <td className="neg">−1.53 / −48.0%</td>
                <td>10.9% / 108.5%</td>
              </tr>
              <tr>
                <td>Track B · 35% vt · Global ADV (delay 4h)</td>
                <td>+2.03 / +101.2%</td>
                <td>+1.91 / +92.0%</td>
                <td>+1.52 / +65.7%</td>
                <td>+0.82 / +27.0%</td>
                <td>+0.29 / +4.0%</td>
                <td>2.7% / 27.1%</td>
              </tr>
              <tr className="hi">
                <td>Track B · 1× raw · Global ADV (delay 4h)</td>
                <td>+2.07 / +27.1%</td>
                <td>+2.00 / +26.0%</td>
                <td>+1.78 / +22.8%</td>
                <td>+1.39 / +17.2%</td>
                <td>+1.09 / +13.1%</td>
                <td>0.9% / 8.6%</td>
              </tr>
              <tr className="hi">
                <td>Track A (BTC+ETH) · 35% vt · Global (delay 4h)</td>
                <td>+1.76 / +75.1%</td>
                <td>+1.72 / +72.3%</td>
                <td>+1.57 / +63.8%</td>
                <td>+1.31 / +49.3%</td>
                <td>+1.12 / +39.4%</td>
                <td>1.2% / 11.9%</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="small">
          All rows enforce a full 4-hour execution delay plus Almgren–Chriss
          square-root impact (Y = 0.5). US-25% models a conservative 25% US
          venue share of Binance perp ADV; Global models 100% Binance perp ADV.
          At 35% vol-target (~1.15×/day turnover), Track B saturates US-only
          order books past ~$100M (~11% p95 ADV); deploying $500M–$1B requires
          lower turnover (1× raw sizing) or concentrating into BTC+ETH across
          global liquidity where participation stays under 10% ADV. Above ~10%
          ADV, square-root impact models are approximations only.
        </p>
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
        <p>
          Track B&apos;s 26-asset US-legal universe reflects liquid survivors
          (including post-2022 listings and omitting 2022 collapses like LUNA
          and FTT), so even with causal ADV gating it carries universe selection
          bias; Track A (Bitcoin and Ether only) has zero survivorship bias and
          still delivers 2.28 Sharpe across all six years. Above all, a backtest
          is still hypothetical — live forward trading is the only test that
          cannot be overfit.
        </p>
      </section>

      <section id="methods">
        <h2 className="section-head">Methods</h2>
        <h3>How it was tested</h3>
        <aside data-n="2">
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
          before 2022.<sup>2</sup>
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
        <aside data-n="3">
          Every feature, volatility normalizer, market feed, and execution cost
          model predates Jan 1, 2022. Optimization uses Muon (2024) alongside
          AdamW (2017).
        </aside>
        <p>
          Every one of the 48 causal input channels comes from standard pre-2022
          quantitative primitives and market feeds:<sup>3</sup>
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

        <h3 id="architecture">Why standard architectures fail on these inputs</h3>
        <aside data-n="4">
          All seven Vanilla and Matched-Harness LSTM/GRU controls, the 48-channel
          tokenizer, the US all-in NAV backtester, the full training/readout
          harness, and locked 59-month logs (including <code>0.000e+00</code>{" "}
          causality proofs) are open-sourced at{" "}
          <a
            href="https://github.com/Steve8323/blue-mountain-controls"
            target="_blank"
            rel="noopener noreferrer"
          >
            github.com/Steve8323/blue-mountain-controls
          </a>
          . Only Blue Mountain&apos;s proprietary sequence encoder is withheld.
        </aside>
        <p>
          A natural question is whether the 48 pre-2022 input channels and
          training harness explain the entire result — whether you could drop in
          any off-the-shelf sequence architecture and achieve comparable returns.
          You cannot. To prove this directly, we evaluated seven standard PyTorch{" "}
          <code>LSTM</code> and <code>GRU</code> controls on the exact same
          48-channel strictly causal inputs and US all-in NAV backtester over the
          locked 59-month walk-forward (Jan 2022 – Nov 2026, including strictly
          blind 2026), across two tiers:<sup>4</sup>
        </p>
        <ul>
          <li>
            <b>Off-the-shelf PyTorch LSTM &amp; GRU fail net of costs and in blind
            2026:</b> The 606K Vanilla LSTM extracts real gross alpha (+100.64%
            CAGR / +1.72 Sharpe at 0 bp on All-26), confirming the 48 inputs
            carry genuine signal — yet its 2.08×/day turnover burns All-26 down
            to <b>−25.10% CAGR (−0.39 Sharpe)</b>, and even on the liquid Track B
            tier (+15.39% CAGR / +1.15 Sharpe overall) it turns negative in
            strictly blind 2026 (<b>−5.72% / −0.57 Sharpe</b>; −0.41 Sharpe on
            BTC+ETH). Scaling Vanilla LSTM to 8.4M collapses into 94.8% net-long
            buy-and-hold (<b>−4.44% CAGR / −0.21 Sharpe</b> on Track B), and
            Vanilla GRU loses or stalls at both 600K and 8.4M (−40.33% and
            −15.99% All-26; −1.67 and −0.39 blind 2026 Track B).
          </li>
          <li>
            <b>Even inside Blue Mountain&apos;s exact training, loss, readout,
            and continual-adaptation harness, LSTM &amp; GRU collapse:</b>{" "}
            Swapping <i>only</i> the sequence encoder inside our identical
            harness eliminates long-bias collapse, yet 610K Matched-Harness LSTM
            tops out at just <b>+17.24% CAGR (+0.84 Sharpe, −43.35% MaxDD)</b> on
            35% vol-targeted Track B, flips sharply negative in blind 2026 (
            <b>−11.74% CAGR / −0.84 Sharpe</b>), and delivers only{" "}
            <b>+5.83% CAGR (+0.51 Sharpe)</b> on BTC+ETH Track A. Scaling
            Matched-Harness LSTM or GRU to 8.4M causes severe signal attenuation
            (0.012 mean gross exposure and 0.5%–0.8% annualized volatility at
            1×), earning just <b>+2.85% CAGR</b> (LSTM) and <b>+2.00% CAGR</b>{" "}
            (GRU) even under 35% vol targeting.
          </li>
        </ul>
        <p>
          Over the exact same 59-month window, 48 inputs, and harness, Blue
          Mountain&apos;s proprietary architecture at the matched 8.4M scale
          delivers <b>+130.18% CAGR (+2.38 Sharpe)</b> on Track B and{" "}
          <b>+95.94% CAGR (+2.16 Sharpe)</b> on Track A, scaling with Core-4 to{" "}
          <b>+143.35% CAGR (+2.51 Sharpe; +117.69% / +1.98 Sharpe in blind
          2026)</b>. Swap out Blue Mountain&apos;s architecture for a standard
          LSTM or GRU and the strategy breaks down.
        </p>

        <div className="tablewrap">
          <table aria-label="59-month architecture control benchmarks on identical 48-channel inputs (Jan 2022 – Nov 2026)">
            <thead>
              <tr>
                <th>Architecture (Same 48 Inputs, 2022–2026)</th>
                <th>Params</th>
                <th>Track B CAGR / Sharpe</th>
                <th>Track B Blind 2026</th>
                <th>Track A (BTC+ETH) CAGR / Sharpe</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Vanilla LSTM 2L (1×, AdamW)</td>
                <td>606K</td>
                <td>+15.39% / +1.15</td>
                <td className="neg">−5.72% / −0.57</td>
                <td>+2.78% / +0.49</td>
              </tr>
              <tr>
                <td>Vanilla GRU 2L (1×, AdamW)</td>
                <td>593K</td>
                <td>+3.11% / +0.29</td>
                <td className="neg">−14.27% / −1.67</td>
                <td className="neg">−0.57% / −0.09</td>
              </tr>
              <tr>
                <td>Vanilla LSTM 4L (1×, AdamW)</td>
                <td>8.41M</td>
                <td className="neg">−4.44% / −0.21</td>
                <td className="neg">−6.93% / −0.65</td>
                <td>+0.22% / +0.07</td>
              </tr>
              <tr>
                <td>Vanilla GRU 4L (1×, AdamW)</td>
                <td>8.39M</td>
                <td>+0.22% / +0.07</td>
                <td className="neg">−1.93% / −0.39</td>
                <td className="neg">−1.23% / −0.33</td>
              </tr>
              <tr>
                <td>Matched-Harness LSTM 2L (35% vol-target)</td>
                <td>610K</td>
                <td>+17.24% / +0.84</td>
                <td className="neg">−11.74% / −0.84</td>
                <td>+5.83% / +0.51</td>
              </tr>
              <tr>
                <td>Matched-Harness LSTM 4L (35% vol-target)</td>
                <td>8.42M</td>
                <td>+2.85% / +0.98</td>
                <td>+0.48% / +1.19</td>
                <td>+2.72% / +1.19</td>
              </tr>
              <tr>
                <td>Matched-Harness GRU 4L (35% vol-target)</td>
                <td>8.40M</td>
                <td>+2.00% / +1.05</td>
                <td>+1.07% / +0.79</td>
                <td>+1.42% / +0.78</td>
              </tr>
              <tr className="hi">
                <td>Blue Mountain 8.4M (matched size, 35% vt)</td>
                <td>8.44M</td>
                <td>+130.18% / +2.38</td>
                <td>+68.56% / +1.44</td>
                <td>+95.94% / +2.16</td>
              </tr>
              <tr className="hi">
                <td>Blue Mountain Core-4 (59mo, 35% vt)</td>
                <td>120.4M</td>
                <td>+143.35% / +2.51</td>
                <td>+117.69% / +1.98</td>
                <td>+105.71% / +2.25</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="small">
          All controls evaluated net of fees, real funding, and Almgren–Chriss
          impact on Jan 2022 – Nov 2026 (at 1× raw sizing, Matched-Harness LSTM
          2L / 4L and GRU 4L earn +5.28% / +0.86% / +0.54% CAGR on Track B vs.
          +32.74% for Blue Mountain 8.4M and +35.24% for Core-4).{" "}
          <a
            href="https://github.com/Steve8323/blue-mountain-controls"
            target="_blank"
            rel="noopener noreferrer"
          >
            Inspect &amp; reproduce the open-source control suite on GitHub →
          </a>
        </p>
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
                <td>Mean net exposure (raw 26-coin / traded)</td>
                <td>−0.02 / +0.03</td>
                <td>+0.10</td>
                <td>+1.00</td>
              </tr>
              <tr>
                <td>Correlation to EW crypto / Bitcoin (raw 26-coin)</td>
                <td>+0.06–0.10 / +0.09–0.12</td>
                <td>—</td>
                <td>—</td>
              </tr>
              <tr>
                <td>Daily correlation to EW crypto / Bitcoin (traded)</td>
                <td>+0.16 / +0.19</td>
                <td>+0.26 / +0.32</td>
                <td>+0.83 / 1.00</td>
              </tr>
              <tr>
                <td>4-hour delay (35% vt Sharpe / CAGR / multiple)</td>
                <td>2.09 / +95.6% / 52.6×</td>
                <td>1.66 / +61.9% / 17.2×</td>
                <td>—</td>
              </tr>
              <tr>
                <td>Delay stress (+1h / +2h / +4h Sharpe, 1× raw)</td>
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
