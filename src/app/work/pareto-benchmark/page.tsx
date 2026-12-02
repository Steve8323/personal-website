import type { Metadata } from "next";
import Link from "next/link";
import WorkArticleShell from "@/components/work/WorkArticleShell";
import {
  ConcurrencyParetoChart,
  ContextParetoChart,
  FidelityParetoChart,
  ThreeLeverExporter,
} from "@/components/work/ParetoCurves";
import { REPO_URL } from "@/lib/pareto-data";

export const metadata: Metadata = {
  title: "The Llama 8B Inference Pareto Benchmark · Steve Hou",
  description:
    "Full 3-lever Pareto baselines for Llama 3.1 8B on 1× NVIDIA B300 — Concurrency (1 to 2,048 users, 61,212 tok/s peak), Perplexity (BF16 PPL), and Context Length (1K to 128K). Beat the interpolation of any curve to claim a new SOTA entry on GitHub.",
};

export default function ParetoBenchmarkPage() {
  return (
    <WorkArticleShell trackLabel="Leaf Labs · AI Research">
      <h1>The Llama 8B Inference Pareto Benchmark</h1>
      <p className="sub">
        Full 1× NVIDIA B300 baselines across the three main inference levers —
        concurrency, perplexity, and context length
      </p>
      <p className="date">
        December 2026 ·{" "}
        <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
          Frontiers, checker, exporter &amp; submissions on GitHub (MIT) →
        </a>
      </p>

      <aside data-n="1">
        Modded-NanoGPT works cleanly as a scalar speedrun because pretraining
        has one target (FineWeb validation loss ≤ 3.28) and one cost (wall-clock
        seconds on 8× H100). Inference has three primary physical levers —
        concurrent users, per-token perplexity, and context length — and every
        production engine operates at a different point on that 3D surface.
      </aside>
      <p>
        Single-number inference leaderboards collapse orthogonal hardware
        tradeoffs into one metric and reward whoever quietly relaxes the
        unmeasured axis. A batch-1 speculative engine hitting 2,621 tok/s, a
        512-user speculative batch pushing 61,212 tok/s aggregate, and a 64K
        long-context stream holding 1,338 tok/s solve completely different
        bottlenecks; a 4-bit relaxed drafter and an unmodified BF16 pass are not
        even sampling the exact same token distribution.<sup>1</sup>
      </p>
      <p>
        We are setting full measured baselines across all three main levers for{" "}
        <code>meta-llama/Llama-3.1-8B-Instruct</code> on one NVIDIA B300 (267.7
        GB HBM3e, 148 SMs) inside{" "}
        <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
          Steve8323/fastest-gpu-inference
        </a>
        . Rather than requiring one fixed operating point, any submission that
        passes quality gates (<code>rep4 ≤ 0.13</code>, plus{" "}
        <code>nuc90 ≥ 0.95</code> on perplexity tracks) and{" "}
        <b>strictly pushes beyond the piecewise-linear interpolation</b> of any
        curve — linear in <i>x</i> for concurrency and perplexity, linear in log
        <sub>2</sub>(<i>x</i>) for context length — claims a new state-of-the-art
        entry on the frontier. Following Modded-NanoGPT&apos;s cadence, a PR
        with inspectable source code, raw 1× B300 JSONL logs, and a passing{" "}
        <code>scripts/check_pareto.py</code> check is placed onto the frontier
        immediately as <code>UNVERIFIED SOTA</code> and promotes to{" "}
        <code>VERIFIED SOTA</code> once independently reproduced on 1× B300.
        Every dominated run, failed quality gate, and GPU OOM wall stays logged
        alongside the frontier so the entire feasible and infeasible boundary is
        exportable.
      </p>

      <h2>1. Concurrency: 1 User to 2,048+ Live Streams</h2>
      <aside data-n="2">
        Removing two subtle bottlenecks in{" "}
        <a
          href={`${REPO_URL}/blob/main/serving/fast.py`}
          target="_blank"
          rel="noopener noreferrer"
        >
          serving/fast.py
        </a>{" "}
        tripled our peak multi-user throughput: fixing a 64-entry state-copy
        cap in <code>k_featcopy</code> (which had frozen speculative acceptance
        past 21 users) and promoting KV cache strides to <code>int64</code>{" "}
        (eliminating <code>INT32_MAX</code> overflow above 2.09M total KV
        slots).
      </aside>
      <p>
        Batch-1 decode exhausts HBM weight bandwidth while leaving Blackwell
        tensor cores idle. Stacking <i>U</i> independent users onto the same
        static CUDA-graph replay amortizes every weight sweep across <i>U</i>{" "}
        streams. Scaling our NVFP4-GPTQ + <code>ftl1</code> EAGLE-3 engine with
        FP8 KV caches and Blackwell native <code>trtllm-gen</code> hybrid tree
        verification maps the full concurrency envelope on one B300: 2,621 tok/s
        at <i>U</i> = 1 (8.4 GB VRAM), 9,036 agg at <i>U</i> = 4 (2,259/u),
        20,898 agg at <i>U</i> = 16 (1,306/u), 28,908 agg at <i>U</i> = 32
        (903/u), 38,413 agg at <i>U</i> = 64 (600/u, 14.5 GB), 47,245 agg at{" "}
        <i>U</i> = 128 (369/u, 20.6 GB), 55,892 agg at <i>U</i> = 256 (218/u,
        32.5 GB), peaking at <b>61,212 tok/s aggregate</b> at <i>U</i> = 512
        (119.6 tok/s/user, 57.4 GB VRAM, <code>rep4 = 0.047</code>).<sup>2</sup>
      </p>
      <p>
        Beyond 512 speculative users, shrinking to a 2-node draft tree at{" "}
        <i>U</i> = 1,024 reaches 49,621 agg (48.5/u, 106.1 GB), while plain
        batched NVFP4 decode scales cleanly to <i>U</i> = 1,536 (27,697 agg,
        142.5 GB) and <b>2,048 concurrent live users</b> (28,077 agg, 13.7/u,
        187.2 GB) before hitting the physical 267.7 GB HBM OOM wall at{" "}
        <i>U</i> = 2,560 (220.2 GiB contiguous FP8 KV requested). Any system
        that pushes above the shaded interpolation envelope — whether raising{" "}
        <i>U</i> = 1 past 2,621, breaking 61,212 tok/s at <i>U</i> = 512–1,024,
        or compressing KV below FP8 to fit 2,560+ users — takes the frontier.
      </p>

      <ConcurrencyParetoChart />

      <h2>2. Per-Token Perplexity vs. Decode Speed</h2>
      <aside data-n="3">
        Raw greedy speculative decoding on 12 unseen formal poems hits 2,446
        tok/s at 1.80 BF16 PPL only because stanza loops drive{" "}
        <code>rep4 = 0.44</code>. Enforcing <code>rep4 ≤ 0.13</code> and{" "}
        <code>nuc90 ≥ 0.95</code> marks those runs in red as disqualified and
        keeps fake loop speed off the frontier.
      </aside>
      <p>
        Deviating from bitwise BF16 arithmetic is the second major lever, and
        every baseline is teacher-scored directly by unmodified BF16{" "}
        <code>Llama-3.1-8B-Instruct</code> rather than relying on hand-waved
        lossless claims. On four 1K-token prompts (all{" "}
        <code>rep4 ≤ 0.057</code>, <code>nuc90 ≥ 0.960</code>), the curve traces
        eight monotonic operating points: unmodified BF16 at 285.0 tok/s (BF16
        PPL 1.226, 99.37% self top-1), plain NVFP4-GPTQ at 523.0 tok/s (PPL
        1.275, 92.06% top-1), zero-margin strict speculative decode at 1,879.4
        tok/s (PPL 1.310, 91.50% top-1, <code>nuc90 = 0.999</code>), logit
        margins 0.5 and 1.0 at 2,138.3 and 2,178.8 tok/s (PPL 1.334 and 1.356),
        the cumulative path rule at 2,414.0 tok/s (PPL 1.508,{" "}
        <code>nuc90 = 0.993</code>), margin 2.0 at 2,559.3 tok/s (PPL 1.551),
        and aggressive margin 3.5 at 2,794.9 tok/s (PPL 1.757, 80.27% top-1).
        <sup>3</sup>
      </p>
      <p>
        On high-entropy unseen formal verse (12 strict poems), the same tradeoff
        shifts right because token entropy climbs to ~0.94–1.09 nats/tok: BF16
        anchors 298.9 tok/s at PPL 1.67, PARD-2 and DFlash strict hit 1,231.8
        and 1,337.8 tok/s at PPL 2.00–2.02 (dominating plain NVFP4 at 610.9
        tok/s), DFlash Min-p climbs to 1,805.8 tok/s at PPL 2.32, and Cascade{" "}
        <i>M</i> = 64 caps clean speed at 1,815.7 tok/s (PPL 2.63) before{" "}
        <i>M</i> = 128 falls off Blackwell&apos;s 64-row MMA wave cliff to
        1,370.5 tok/s. Any better quantizer, LM-head shortlist, or
        target-aligned drafter that lifts speed above the interpolated PPL curve
        claims a new SOTA spot.
      </p>

      <FidelityParetoChart />

      <h2>3. Context Length: 1K to 128K Tokens</h2>
      <p>
        Once committed context grows past a few thousand tokens, streaming KV
        caches off HBM overtakes the ~4 GB weight read, and short-trained draft
        heads collapse (full-attention draft top-1 drops from 0.58 at 1K–2K down
        to 0.05 past 8K). Pairing a 2,048-token sliding draft window fine-tuned
        on long contexts (<code>ftl1</code>), FP8 (<code>e4m3</code>) committed
        KV caches, and hybrid Blackwell native-decode attention holds speed
        high across two orders of magnitude of context length.
      </p>
      <p>
        For 1 user, verified decode holds 2,469 tok/s at 1K, 1,922 at 4K, 1,455
        at 8K, 1,375 at 32K, and <b>1,338 tok/s at 64K</b> (4.84 ms/round, 13.7
        GB VRAM); our first 128K single-user pass ran 959 tok/s in 18.0 GB VRAM
        but tripped <code>rep4 = 0.164 &gt; 0.13</code>, leaving clean 1u @ 128K
        (and clean 1u @ 16K) open. Across 16 concurrent users, every length from
        1K through <b>128K passes cleanly</b> (<code>rep4 ≤ 0.070</code>): 1,329
        tok/s/u at 1K, 1,029/u at 8K, 657/u at 16K, 555/u at 32K, 327/u at 64K,
        and <b>190 tok/s/u at 128K</b> (3,033 agg across 2.05M active KV tokens
        in 147.8 GB VRAM). At 64 concurrent users, decode tracks 600/u at 1K,
        438/u at 4K, 220/u at 16K, and 129/u at 32K (149.0 GB) before hitting
        the exact B300 HBM OOM boundary at <b>64u × 64K</b> (257.5 GiB FP8 KV
        requested). Sub-byte KV compression or lossless eviction that pushes
        past <code>64u @ 64K</code> or beats the log<sub>2</sub>-interpolated
        curves takes new frontier ground.
      </p>

      <ContextParetoChart />

      <h2>4. Inspect &amp; Export All Three Dimensions</h2>
      <p>
        Every measured run — verified SOTA frontier entries, reached-but-beaten
        dominated configurations, disqualified loop-gate runs, and exact OOM
        walls — is structured identically so researchers can filter, plot, and
        export the entire 3-lever operating surface. On GitHub,{" "}
        <code>python3 scripts/export_pareto.py --format all</code> regenerates
        the full 83-record CSV, JSONL, JSON, Markdown audit report, and adaptive
        Light/Dark 3D + 2D figures; the interactive matrix below filters and
        exports the three primary levers directly from the browser.
      </p>

      <ThreeLeverExporter />

      <h2>5. Submitting to the Frontier on GitHub</h2>
      <p>
        The canonical ledger (<code>benchmarks/frontiers.json</code>),
        reproducible 1× B300 Modal sweep (<code>benchmarks/sweep_b300.py</code>
        ), piecewise-linear and log<sub>2</sub> interpolation checker (
        <code>scripts/check_pareto.py</code>), multi-format exporter (
        <code>scripts/export_pareto.py</code>), strict rules (
        <code>RULES.md</code>), raw JSONL logs, and PR template live in{" "}
        <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
          Steve8323/fastest-gpu-inference
        </a>
        . Fork the repository, run on 1× NVIDIA B300 against unmodified{" "}
        <code>Llama-3.1-8B-Instruct</code>, confirm your coordinates strictly
        beat the interpolated curve via <code>check_pareto.py</code>, add your
        entry under <code>unverified</code>, and open a pull request. Qualifying
        PRs go live immediately as <code>UNVERIFIED SOTA</code> and promote to{" "}
        <code>VERIFIED SOTA</code> upon independent B300 reproduction. For the
        low-level kernel
        and quantization breakdown behind our initial points, read{" "}
        <Link href="/work/fastest-inference">
          Fastest GPU Inference in the World
        </Link>
        .
      </p>

      <a
        className="impact-link"
        href={REPO_URL}
        target="_blank"
        rel="noopener noreferrer"
      >
        <span>
          <b>Llama 8B Inference Pareto Benchmark on GitHub:</b> 3D + 2D adaptive
          charts, <code>frontiers.json</code>, <code>check_pareto.py</code>,{" "}
          <code>export_pareto.py</code>, CSV/JSON exports, and SOTA submissions.
        </span>
        <span className="arrow">→</span>
      </a>
    </WorkArticleShell>
  );
}
