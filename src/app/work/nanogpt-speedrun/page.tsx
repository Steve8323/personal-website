import type { Metadata } from "next";
import WorkArticleShell, { type TocItem } from "@/components/work/WorkArticleShell";

const REPO_URL = "https://github.com/Steve8323/modded-nanogpt-sota";
const PR_URL = "https://github.com/KellerJordan/modded-nanogpt/pull/416";

export const metadata: Metadata = {
  title: "The NanoGPT Record · Steve Hou",
  description:
    "Beating live Modded-NanoGPT Track-1 Short (PR #414) by 414.5 ms and 1.14 mnats on strict 8×H100 with zero P-inverse — stratified 256-LUT CPLM with exact dense dW, Stage-4 LR cooldown, six zero-loss H100 kernels, and full systems overlap.",
};

const TOC: TocItem[] = [
  { id: "results", label: "The Record" },
  { id: "stratified-cplm", label: "Stratified 256-LUT CPLM" },
  { id: "cooldown", label: "Stage-4 Cooldown" },
  { id: "kernels", label: "Six Zero-Loss Kernels" },
  { id: "systems", label: "Systems & Overlap" },
  { id: "reproduce", label: "Reproduce & Logs" },
];

const PHASE1_RUNS = [
  { seed: 100, loss: "3.27769" },
  { seed: 101, loss: "3.27605" },
  { seed: 102, loss: "3.27851" },
  { seed: 103, loss: "3.27572" },
  { seed: 104, loss: "3.27611" },
  { seed: 105, loss: "3.27680" },
  { seed: 106, loss: "3.27745" },
  { seed: 107, loss: "3.27872" },
  { seed: 108, loss: "3.27623" },
  { seed: 109, loss: "3.27804" },
  { seed: 110, loss: "3.27871" },
  { seed: 111, loss: "3.27826" },
];

export default function NanoGptSpeedrunPage() {
  return (
    <WorkArticleShell toc={TOC} trackLabel="Leaf Labs · AI Research">
      <h1>The NanoGPT Record</h1>
      <p className="sub">
        Beating live Modded-NanoGPT Track-1 Short (PR #414) by 415 ms and 1.14
        mnats on 8×H100 — with zero P-inverse
      </p>
      <p className="date">
        December 2026 ·{" "}
        <a href={PR_URL} target="_blank" rel="noopener noreferrer">
          Official PR #416 on KellerJordan/modded-nanogpt →
        </a>{" "}
        ·{" "}
        <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
          Open-source code, patch &amp; certified logs on GitHub (MIT) →
        </a>
      </p>

      <section id="results">
        <aside data-n="1">
          Certified on strict Modal <code>8× NVIDIA H100 80GB HBM3</code> (
          <code>gpu=&quot;H100!:8&quot;</code>, driver <code>620.70.06</code>,{" "}
          <code>1980 MHz</code>, zero H200) under App{" "}
          <code>ap-2O6Z8TDPBSmifpyGnuVUnU</code>. Strictly zero P-inverse (
          <code>grep -ri &quot;pinv|p_inv|p-inv&quot;</code> returns nothing),
          and every optimization is baked in as the bare default with zero
          environment flags.
        </aside>
        <p>
          In{" "}
          <a
            href="https://github.com/KellerJordan/modded-nanogpt"
            target="_blank"
            rel="noopener noreferrer"
          >
            Modded-NanoGPT Track-1 Short
          </a>
          , you train a 124M GPT-2 variant on FineWeb across{" "}
          <code>8× H100 80GB HBM3</code> until validation loss drops below{" "}
          <b>3.2800</b>. Once the entire run is squeezed into 1,049 steps, there
          is almost no fat left anywhere — every extra kernel launch, HBM
          transpose, host-device sync, or noisy gradient estimator costs real
          milliseconds or forces extra training steps to stay safely under the
          3.28 gate.
        </p>
        <p>
          Starting from the live record (<code>PR #414</code>, which combined
          CPLM, ANVIL, and centered mask-aware SSMax), we pushed the record{" "}
          <b>414.5 ms faster</b> in interleaved standalone pairs run back to
          back on the exact same <code>8× H100</code> node (Pair 0: −429 ms,
          Pair 1: −400 ms; Welch <i>t</i> = −5.505, <i>p</i> = 0.0366) — roughly{" "}
          <b>660 ms faster</b> than <code>PR #407</code>.<sup>1</sup> It is not
          just faster; validation loss drops by <b>1.14 mnats</b> at the same
          time. Across <b>14 / 14 fresh held-out seeds</b> (12 Phase-1 seeds{" "}
          <code>100..111</code> plus 2 standalone runs), every single run clears
          3.28 at <b>3.27748 ± 0.00108</b> (worst seed <code>3.27872</code>,
          one-sided <i>t</i> = −8.733, <i>p</i> = 4.23 × 10
          <sup className="m">−7</sup>). Including the 6 development seeds (
          <code>0..5</code>) of the exact same final code, all 20 independent
          runs average <b>3.27755 ± 0.00137</b> (<i>p</i> = 8.97 × 10
          <sup className="m">−8</sup>) against <code>PR #414</code>&apos;s{" "}
          <code>3.27869 ± 0.00144</code> (<i>n</i> = 16). The full codebase, a
          clean 27-file unified patch on top of <code>PR #414</code>, and every
          JSON log are open-sourced on{" "}
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
            GitHub (MIT)
          </a>
          .
        </p>

        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/work/img/nanogpt-cert-summary.png"
            alt="Certified 8xH100 interleaved standalone speed delta (-414.5 ms vs live PR #414) and 14/14 fresh held-out seed validation losses below 3.28 (mean 3.27748, p = 4.23e-7)."
            width={2992}
            height={1188}
          />
          <figcaption>
            Left: interleaved standalone A/B speed deltas on the exact same
            8×H100 node against untouched PR #414. Right: all 14 fresh held-out
            seeds landing comfortably below the 3.2800 gate and 1.2 mnats below
            PR #414&apos;s reference mean. Click any figure to zoom.
          </figcaption>
        </figure>

        <aside data-n="2">
          Running 12 training jobs back-to-back inside one <code>torchrun</code>{" "}
          session heats up the node by ~200 ms between the first and last run,
          so raw consecutive times mix thermal throttling with code speed.
          Pairing standalone runs of untouched <code>PR #414</code> and our
          branch back-to-back on the same node isolates the real wall-clock
          gain cleanly.
        </aside>
        <div className="tablewrap">
          <table>
            <thead>
              <tr>
                <th>Sample</th>
                <th>n</th>
                <th>Speed vs. PR #414</th>
                <th>Val Loss (Mean ± Std)</th>
                <th>One-Sided p (&lt; 3.28)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Live SOTA (PR #414 reference)</td>
                <td>16</td>
                <td>baseline</td>
                <td>3.27869 ± 0.00144</td>
                <td>1.22 × 10<sup className="m">−3</sup></td>
              </tr>
              <tr className="hi">
                <td>Interleaved Standalone Pairs (same node)</td>
                <td>2</td>
                <td>−414.5 ms (Welch p = 0.0366)</td>
                <td>3.27820 (−0.65 mnats vs pair base)</td>
                <td>2 / 2 &lt; 3.28</td>
              </tr>
              <tr className="hi">
                <td>Phase 1 Fresh Held-Out Seeds (100..111)</td>
                <td>12</td>
                <td>—</td>
                <td>3.27736 ± 0.00113</td>
                <td>2.80 × 10<sup className="m">−6</sup></td>
              </tr>
              <tr className="hi">
                <td>All Fresh Held-Out (14 / 14 &lt; 3.28)</td>
                <td>14</td>
                <td>—</td>
                <td>3.27748 ± 0.00108</td>
                <td>4.23 × 10<sup className="m">−7</sup></td>
              </tr>
              <tr className="hi">
                <td>All Independent Runs (14 cert + 6 dev)</td>
                <td>20</td>
                <td>—</td>
                <td>3.27755 ± 0.00137 (−1.14 mnats)</td>
                <td>8.97 × 10<sup className="m">−8</sup></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="small">
          Machine-readable logs live in{" "}
          <a
            href={`${REPO_URL}/blob/main/results/cert_final_certified.json`}
            target="_blank"
            rel="noopener noreferrer"
          >
            cert_final_certified.json
          </a>{" "}
          and{" "}
          <a
            href={`${REPO_URL}/blob/main/results/ablations/s12k_20261202-041940.json`}
            target="_blank"
            rel="noopener noreferrer"
          >
            s12k_20261202-041940.json
          </a>
          .<sup>2</sup>
        </p>
      </section>

      <section id="stratified-cplm">
        <h2 className="section-head">
          1. Stratified 256-LUT CPLM and Exact Dense dW
        </h2>
        <aside data-n="3">
          Stage 2 trains at batch 24 × 2,048 = 49,152 tokens per rank. Its
          candidate width ramps 14,336 → 14,336 → 24,576 in equal thirds before
          Stage 3 switches to the full 50,304-class softmax. Our stratified
          replacement runs strictly on that final third (125 steps, steps
          ~850–975).
        </aside>
        <p>
          The biggest win comes from fixing how the final third of Stage 2
          computes the language modeling head. In stock <code>PR #414</code>,
          those 125 steps run an unweighted sampled softmax over{" "}
          <code>P = 24,576</code> shared candidates across all{" "}
          <code>T = 49,152</code> rows on each rank.<sup>3</sup> Doing it that
          way hurts you twice. First, the partition function sums{" "}
          <code>exp(z)</code> over fewer than half the 50,304-token vocabulary
          with weight 1, so the model spends its last 125 sampled steps fitting a
          biased normalizer right before Stage 3 flips to exact full-vocab
          softmax. Second, because <code>49,152 ≥ MIN_ROWS (32,768)</code>, the{" "}
          <code>lm_head</code> backward pass drops out of dense FP8 GEMMs and
          falls back to <code>sampled_head.py</code>&apos;s 1-in-4 row-sampled{" "}
          <code>dW</code> estimator (picking 12,288 rows at weight 4 for the
          positive gradient mass), injecting gradient noise right as the head is
          converging.
        </p>
        <p>
          Importance-weighted stratified softmax (<code>PR #403</code>,{" "}
          <code>x4ahmed</code>) fixes the normalizer bias by keeping common
          tokens exact and weighting a uniform sample of the tail by its inverse
          inclusion probability. The snag on H100 is that Modded-NanoGPT&apos;s
          fused CUDA cross-entropy kernel gets its throughput from a{" "}
          <b>256-entry FP8 E4M3 lookup table (LUT)</b> in shared memory. Because
          every incoming logit is a single 8-bit E4M3 byte, each row only needs
          to evaluate <code>exp(A · σ(s) − A)</code> on the 256 possible byte
          values once, park them in shared memory, and turn the entire
          vocabulary sweep into table lookups. If you attach an arbitrary
          per-column weight <code>col_logw[j]</code> to every candidate, every
          column needs its own offset, breaking the 256-entry table and adding
          another HBM read on every logit.
        </p>
        <p>
          The trick in{" "}
          <a
            href={`${REPO_URL}/blob/main/track_1_short/stratified_softmax.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            stratified_softmax.py
          </a>{" "}
          and{" "}
          <a
            href={`${REPO_URL}/blob/main/track_1_short/perf/kernels/cplm.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            perf/kernels/cplm.py
          </a>{" "}
          is to lay out every chunk&apos;s candidates in two contiguous,
          8-aligned bands across <b>2 chunks of 24,576 rows at width P = 12,288</b>
          . Every exact class sits in columns <code>[0 .. num_exact − 1]</code>,
          and every uniform-without-replacement tail class sits in{" "}
          <code>[num_exact .. 12,287]</code>. On the host prep thread — already
          overlapped behind the GPU&apos;s previous step — we track running
          token frequencies and select the top <code>WIDTH = 12,288</code>{" "}
          tokens in <code>O(V)</code> time with <code>np.argpartition</code>{" "}
          (about 5× faster than a full <code>argsort</code>). For each chunk, we
          mark every target in that chunk plus the CPLM <code>&lt;copy&gt;</code>{" "}
          gate token (<code>50257</code>), round <code>num_exact</code> up to a
          multiple of 8 (default <code>6,144</code>), pad any remaining exact
          slots from the top-frequency list, and draw <code>6,144</code> tail
          classes uniformly without replacement from the complement. Every tail
          column shares one Horvitz–Thompson scalar weight:{" "}
          <code>tail_w = (50304 − 6144) / 6144 = 7.1875</code>.
        </p>

        <figure>
          <svg
            className="diag"
            viewBox="0 0 860 305"
            role="img"
            aria-label="Contiguous 8-aligned stratified candidate layout feeding dual 256-entry FP8 LUT CUDA cross-entropy kernel and exact dense dW with fused sampled_densify2"
          >
            <text x="20" y="26" className="ok">
              Stage-2c Microbatch (T = 49,152 rows) → 2 × 24,576-row chunks @ P = 12,288
            </text>
            <text x="20" y="45" className="m">
              Zero per-column HBM weight reads · Only 2 scalar floats per chunk: (num_exact, tail_w = 7.1875)
            </text>

            <rect x="20" y="64" width="405" height="50" rx="5" fill="#0F261B" stroke="#3FAE74" strokeWidth="1.5" />
            <text x="34" y="85" className="ok">
              Exact Columns [0 .. num_exact − 1]  (6,144, % 8 == 0)
            </text>
            <text x="34" y="103" className="m">
              All chunk targets + &lt;copy&gt; (50257) + O(V) argpartition top-freq · weight = 1.0
            </text>

            <rect x="430" y="64" width="410" height="50" rx="5" fill="#181833" stroke="#8C87F0" strokeWidth="1.5" />
            <text x="444" y="85" fill="#B6B2FF" fontWeight="600">
              Tail Columns [num_exact .. 12,287]  (6,144 uniform w/o repl.)
            </text>
            <text x="444" y="103" className="m">
              Horvitz–Thompson scalar tail_w = (50304 − 6144) / 6144 = 7.1875
            </text>

            <line x1="220" y1="114" x2="220" y2="142" stroke="#3FAE74" strokeWidth="1.5" />
            <line x1="635" y1="114" x2="635" y2="142" stroke="#8C87F0" strokeWidth="1.5" />

            <rect x="20" y="142" width="820" height="72" rx="6" fill="#0C141E" stroke="#2A3C4E" strokeWidth="1.3" />
            <text x="34" y="164" className="ok">
              stratified_cplm_ce_fwd_bwd_lut_kernel (every 8-byte uint2 load is 100% exact OR 100% tail)
            </text>
            <text x="34" y="184">
              Pass 1 (Z):   thread_sum += (idx &lt; num_exact) ? csum : (csum * tail_w)      [1 branch / 8 logits]
            </text>
            <text x="34" y="203">
              Pass 2 (dZ):  gl = (idx &lt; num_exact) ? lut_g_lane : lut_gt_lane             [2 × 256-entry E5M2 SMEM LUTs]
            </text>

            <line x1="430" y1="214" x2="430" y2="238" stroke="#E5B85B" strokeWidth="1.5" />

            <rect x="20" y="238" width="430" height="50" rx="5" fill="#1C190F" stroke="#E5B85B" strokeWidth="1.3" />
            <text x="34" y="259" fill="#E5B85B" fontWeight="600">
              Chunk rows = 24,576 &lt; MIN_ROWS (32,768) → Exact Dense dW
            </text>
            <text x="34" y="277" className="m">
              Two 2× narrower [24576, 12288] FP8 GEMMs; zero 1-in-4 dW sampling noise
            </text>

            <line x1="450" y1="263" x2="478" y2="263" stroke="#3FAE74" strokeWidth="1.5" />

            <rect x="478" y="238" width="362" height="50" rx="5" fill="#0F261B" stroke="#3FAE74" strokeWidth="1.3" />
            <text x="492" y="259" className="ok">
              Fused sampled_densify2 (BLOCK_R=64, V=128, nw=8)
            </text>
            <text x="492" y="277" className="m">
              Scatter-adds chunk0 + chunk1 straight into [D, 50304] bf16
            </text>
          </svg>
          <figcaption>
            Because <code>num_exact</code> is rounded up to a multiple of 8,
            every 8-byte vectorized load in the LUT CUDA kernel stays 100% exact
            or 100% tail. Splitting 49,152 rows into two 24,576-row chunks keeps
            backward below <code>MIN_ROWS = 32,768</code> for exact dense{" "}
            <code>dW</code>.
          </figcaption>
        </figure>

        <p>
          That 8-alignment turns the CUDA kernel change into almost nothing. The
          LUT kernel loads logits in 8-byte <code>uint2</code> chunks (
          <code>VEC_WIDTH = 8</code>), so with <code>num_exact % 8 == 0</code>,
          no load ever crosses the exact/tail boundary. In Pass 1, each thread
          sums 8 lookups from the existing shared-memory table{" "}
          <code>lut_e</code> into <code>csum</code> and executes a single
          scalar select: <code>(idx &lt; num_exact) ? csum : csum * tail_w</code>
          . In Pass 2, each row populates two 256-entry FP8 E5M2 gradient tables
          in shared memory — <code>lut_g4</code> holding{" "}
          <code>e5m2(gx)</code> for exact columns and <code>lut_gt4</code>{" "}
          holding <code>e5m2(gx * tail_w)</code> for tail columns — and picks
          the pointer once per 8-byte store (
          <code>gl = (idx &lt; num_exact) ? lut_g_lane : lut_gt_lane</code>).
          Total extra HBM traffic per chunk is two 32-bit floats: 8 bytes.
        </p>
        <p>
          Chunking the 49,152-row microbatch into <code>2 × 24,576</code> rows
          unlocks the second half of the gain automatically. Each chunk has{" "}
          <code>24,576 &lt; 32,768</code> rows, so <code>lm_head</code> backward
          stays on <b>exact dense FP8 GEMMs</b> across all 49,152 tokens instead
          of 1-in-4 sampled <code>dW</code>, while cutting the Stage-2c logit
          projection width in half (<code>24,576 → 12,288</code>). Both chunks
          output <code>[D, 12288]</code> gradients that scatter-add directly
          into the full <code>[D, 50304]</code> BF16 gradient buffer in one
          fused Triton pass via <code>sampled_densify2</code> (
          <code>BLOCK_R=64, BLOCK_V=128, num_warps=8</code>), avoiding any
          intermediate full-vocab scratch allocation.
        </p>
        <p>
          Choosing <code>2 × 24,576 @ P = 12,288</code> (<code>exact = 6,144</code>
          , <code>tail_w = 7.1875</code>) over narrower{" "}
          <code>3 × 16,384 @ P = 8,192</code> (<code>exact = 5,120</code>,{" "}
          <code>tail_w = 14.71</code>) matters enormously for loss. Both keep
          exact dense <code>dW</code>, but doubling the tail sample cuts the
          Horvitz–Thompson multiplier in half and shrinks estimator variance
          proportionally. Across 6 paired seeds (<code>0..5</code>),{" "}
          <code>2 × 24,576 @ P = 12,288</code> beat{" "}
          <code>3 × 16,384 @ P = 8,192</code> on <b>6 / 6 seeds</b> by a paired
          mean of <b>−1.29 mnats</b> (<code>3.27902 → 3.27773</code>, paired{" "}
          <i>t</i> = −5.38, <i>p</i> = 0.0014) while still saving nearly 200 ms
          in Stage 2c relative to stock <code>PR #414</code>.
        </p>

        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/work/img/nanogpt-chunking-win.png"
            alt="Paired 6-seed comparison showing 2x24,576 @ P=12,288 beating 3x16,384 @ P=8,192 on 6/6 seeds by -1.29 mnats (t = -5.38, p = 0.0014)."
            width={2596}
            height={1122}
          />
          <figcaption>
            Paired 6-seed sweep across Stage 2c. Moving from{" "}
            <code>3 × 16,384 @ P = 8,192</code> (<code>tail_w = 14.71</code>) to{" "}
            <code>2 × 24,576 @ P = 12,288</code> (<code>tail_w = 7.19</code>)
            cuts loss on every single seed by −0.62 to −2.11 mnats while keeping
            exact dense <code>dW</code>.
          </figcaption>
        </figure>
      </section>

      <section id="cooldown">
        <h2 className="section-head">
          2. Stage-4-Only Linear LR Cooldown (0.30 → 0.18)
        </h2>
        <p>
          In stock <code>PR #414</code>, the learning rate decays linearly down
          to <code>LR_FLOOR = 0.30</code> at the end of Stage 3 (step 1,029) and
          then stays flat at <code>0.30</code> through all 20 steps of Stage 4.
          Stage 4 is a different optimization regime from Stage 3: the{" "}
          <code>embed</code> and <code>lm_head</code> weights untie right at the
          Stage-4 boundary and the batch size drops from 20 down to 8, raising
          per-step gradient noise right before evaluation.
        </p>
        <p>
          In{" "}
          <a
            href={`${REPO_URL}/blob/main/track_1_short/schedule.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            schedule.py
          </a>
          , we leave <code>LR_FLOOR = 0.30</code> completely untouched through
          Stage 3 — where the model still needs full step size to absorb exact
          50,304-class softmax gradients — and add a clean linear decay from{" "}
          <code>0.30</code> down to <code>0.18</code> strictly over the 20
          Stage-4 extension steps. That gives the untied head and backbone a
          smoother landing into the basin, worth <b>−0.48 mnats</b> (
          <code>3.27785 → 3.27737</code> paired on seed 0) at literally{" "}
          <b>0 ms</b> of compute cost.
        </p>
      </section>

      <section id="kernels">
        <h2 className="section-head">
          3. Six Zero-Loss H100 Kernel Speedups
        </h2>
        <aside data-n="4">
          Every kernel change was isolated in CUDA-graphed <code>1× H100</code>{" "}
          microbenchmarks and checked for bit-exact or FP8-equivalent parity
          before entering the 8-GPU training loop.
        </aside>
        <p>
          To stack pure speed on top of the algorithmic gains without paying a
          single mnat of validation loss, we profiled the Stage 0–4 CUDA graphs
          kernel by kernel on H100 and eliminated six separate bandwidth, launch,
          and occupancy bottlenecks.<sup>4</sup>
        </p>

        <h3>3.1 Fused transpose-densify (sampled_densify_t)</h3>
        <p>
          Across the 565 sampled-head steps in Stages 0, 1, and 2a–b,{" "}
          <code>sampled_head_wg</code> accumulates the sampled weight gradient
          in <code>[P, D]</code> FP32 layout. Stock <code>PR #414</code> wrote
          that buffer out, launched <code>transpose_copy</code> to materialize a{" "}
          <code>[D, P]</code> BF16 intermediate, and then ran{" "}
          <code>sampled_densify</code> to scatter those <code>P</code> columns
          into the dense <code>[D, 50304]</code> BF16 gradient tensor.
        </p>
        <p>
          Our fused{" "}
          <a
            href={`${REPO_URL}/blob/main/track_1_short/perf/kernels/sampled_cross_entropy.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            sampled_densify_t
          </a>{" "}
          kernel (<code>BLOCK_R=64, BLOCK_V=128, num_warps=8, num_stages=3</code>
          ) folds both passes into one. Each CTA loads <code>pos[offs_v]</code>,
          gathers only active candidate rows coalesced along <code>D</code> (256
          bytes per kept row in FP32), casts to BF16 and transposes inside
          registers with <code>tl.trans</code>, and stores straight into{" "}
          <code>[D, V]</code> coalesced along <code>V</code>. Wired through{" "}
          <code>sampled_head_wg_densify</code>, it deletes both the intermediate{" "}
          <code>[D, P]</code> buffer and the <code>transpose_copy</code> launch
          on all 565 steps.
        </p>

        <h3>
          3.2 Fused negative + &lt;copy&gt; accumulation + counter advance
        </h3>
        <p>
          After the positive 1-in-4 sampled GEMM in{" "}
          <a
            href={`${REPO_URL}/blob/main/track_1_short/perf/kernels/sampled_head.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            sampled_head.py
          </a>
          , stock <code>PR #414</code> launched three separate Triton kernels:
          <code>_negative_add</code> to apply exact negative target gradients
          (reading the entire activation matrix <code>X</code>),{" "}
          <code>_copy_add</code> to accumulate the exact{" "}
          <code>&lt;copy&gt;</code> column (reading all of <code>X</code> a
          second time from HBM), and a 1-CTA <code>_advance[(1,)]</code> kernel
          just to increment the sampling counter.
        </p>
        <p>
          On Stages 2 and 3, <code>_negative_copy_add</code> (
          <code>BT=32, BD=128, num_warps=2</code>) merges all three into a
          single pass. Each CTA reads its tile of <code>X</code> once into
          registers, accumulates the exact <code>&lt;copy&gt;</code> column via{" "}
          <code>tl.atomic_add</code>, loops over the active MTP targets using
          the same register-resident <code>X</code>, checks a uniform CTA
          predicate (<code>if tl.load(PW) &gt; 0.0</code>) to skip all random{" "}
          <code>PPOS/G</code> prefix loads whenever <code>prefix_weight == 0</code>
          , and lets CTA <code>(0, 0)</code> increment <code>COUNTER</code> in
          place. On Stage 1 (where multi-token and prefix prediction both stay
          active), keeping <code>_negative_add</code> separate preserves low
          register pressure while <code>_copy_add_advance</code> still absorbs
          the counter advance launch.
        </p>

        <h3>3.3 Asymmetric copy-pointer attention tiles (cplm_copy)</h3>
        <p>
          In{" "}
          <a
            href={`${REPO_URL}/blob/main/track_1_short/perf/kernels/cplm.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            perf/kernels/cplm.py
          </a>
          , the banded copy-pointer attention kernels previously used one fixed
          tile shape — <code>(BM=64, BN=64, num_warps=4, num_stages=3)</code> —
          for forward, <code>dQ</code> backward, and <code>dK</code> backward.
          Those three kernels do not share the same bottleneck. Forward and{" "}
          <code>dQ</code> parallelize across query tiles and iterate across key
          blocks inside the loop, so widening the inner key tile to{" "}
          <code>(BM=64, BN=128, num_warps=4, num_stages=2)</code> cuts inner
          loop iterations in half and improves tensor-core utilization. The{" "}
          <code>dK</code> kernel parallelizes across key tiles instead, so
          keeping <code>(BM=64, BN=64, num_warps=4, num_stages=3)</code> avoids
          cutting its grid in half and keeps H100 SMs saturated.
        </p>

        <h3>3.4 MoE dispatch block size and warp tuning</h3>
        <p>
          Across all five MoE layers in{" "}
          <a
            href={`${REPO_URL}/blob/main/track_1_short/perf/kernels/moe_mlp.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            perf/kernels/moe_mlp.py
          </a>
          , token-to-expert routing runs an on-device stable counting sort in
          two Triton launches. Shrinking <code>DISPATCH_BLOCK</code> from{" "}
          <code>1024</code> to <code>256</code> (guarded by a power-of-2
          fallback so <code>num_blocks</code> never exceeds 512) exposes 4× more
          CTAs to H100&apos;s 132 SMs during dispatch. On the paired backward
          gather and combine kernels (<code>_grad_gather_quant_kernel</code> and{" "}
          <code>_dx_combine_kernel</code>), raising <code>num_warps</code> from{" "}
          <code>4</code> to <code>8</code> hides scattered HBM read/write
          latency with bit-exact outputs.
        </p>

        <h3>3.5 Wide sequential QKV-RoPE backward (qk_dim = 128)</h3>
        <p>
          Layers 3 and 10 use wider <code>qk_dim = 128</code> heads. In stock{" "}
          <a
            href={`${REPO_URL}/blob/main/track_1_short/perf/kernels/qkv_rope.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            perf/kernels/qkv_rope.py
          </a>
          , the fused backward kernel held Q, K, and V activations, gradients,
          and rotary factors live in registers simultaneously, forcing an 8-warp
          launch that spilled to local memory on wide heads.
        </p>
        <p>
          We added <code>_qkv_norm_rope_pack_fp8_backward_wide_kernel</code>{" "}
          specifically for <code>qk_dim &gt; 64</code>: it loads the shared
          rotary factors <code>f1</code> and <code>f2_flip</code> once, then
          runs Q, K, and V sequentially in three clean phases inside each{" "}
          <code>BLOCK_T = 32</code> tile — writing both row-major{" "}
          <code>grad_row</code> and transposed <code>grad_transposed</code> FP8
          E4M3 outputs as each phase finishes before loading the next. Live
          registers drop by roughly half, 4 warps run cleanly with higher SM
          occupancy and zero spills, and the FP8 outputs stay bit-identical.
        </p>

        <h3>3.6 ANVIL moe_bank fused persistent TMA path</h3>
        <p>
          ANVIL&apos;s polar whitening cascade in{" "}
          <a
            href={`${REPO_URL}/blob/main/track_1_short/optim/anvil.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            optim/anvil.py
          </a>{" "}
          uses a <code>split_baddbmm</code> flag to decide how each tall weight
          bank executes <code>a · X + X @ B</code> across its four
          Newton–Schulz iterations. When <code>split_baddbmm</code> is{" "}
          <code>True</code> (as on <code>mlp_bank</code>, 2816 rows),{" "}
          <code>anvil_opt.polar</code> skips copying <code>X</code> into{" "}
          <code>C</code> (<code>gn</code> instead of <code>gn_dup</code>,{" "}
          <code>gram_tall(..., copy=None)</code>) and runs a fused persistent
          TMA Triton kernel <code>gemm_xb_add(X, B, C, a)</code>. When it is{" "}
          <code>False</code>, it falls back to cuBLAS <code>baddbmm</code> and
          has to maintain defensive copies of <code>X</code> on every iteration.
        </p>
        <p>
          Because <code>SPLIT_BADDBMM_MIN_ROWS = 1024</code> was checked with
          strict <code>&gt;</code>, the <code>1024 × 768</code>{" "}
          <code>moe_bank</code> missed the threshold by one row and landed on
          the slower cuBLAS copy path. Changing <code>&gt;</code> to{" "}
          <code>&gt;=</code> turns on <code>split_baddbmm = True</code> for{" "}
          <code>moe_bank</code>, eliminating the defensive copies and running
          all four MoE whitening iterations through fused persistent TMA{" "}
          <code>gemm_xb_add</code> (~20 ms saved per run).
        </p>
      </section>

      <section id="systems">
        <h2 className="section-head">
          4. Systems and Overlap Stack (PR #415 &amp; PR #383)
        </h2>
        <aside data-n="5">
          Credit where it belongs: these six systems optimizations build
          directly on <code>PR #415</code> (<code>unnir</code>) and{" "}
          <code>PR #383</code> (<code>rndm-jpg</code>), integrated with the
          stratified CPLM chunks and verified under sealed CUDA graphs.
        </aside>
        <p>
          Rounding out the stack are six systems-level overlaps from{" "}
          <code>PR #415</code> and <code>PR #383</code> that strip out the
          remaining host syncs, duplicate transposes, and end-of-run
          serialization bubbles.<sup>5</sup>
        </p>
        <p>
          Every sampled step (and both stratified chunks in Stage 2c) uses{" "}
          <code>_gather_dual_fp8_kernel</code> in{" "}
          <a
            href={`${REPO_URL}/blob/main/track_1_short/sampled_softmax.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            sampled_softmax.py
          </a>{" "}
          (<code>BLOCK_P=128, BLOCK_D=128, num_warps=8</code>) to gather
          candidate rows out of the FP8 E4M3 <code>lm_head</code> cache and emit
          both the <code>(P, D)</code> forward view and the transposed{" "}
          <code>(D, P)</code> backward view in a single HBM pass instead of{" "}
          <code>index_select</code> followed by <code>transpose_copy</code>. On
          attention-window transitions, <code>FAST_YARN</code> (
          <a
            href={`${REPO_URL}/blob/main/track_1_short/model/attention.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            model/attention.py
          </a>
          ) rebuilds rotary cosine/sine tables inside a single Triton kernel (
          <code>_yarn_build_rows_kernel</code>), while <code>ASYNC_SSMAX</code>{" "}
          (
          <a
            href={`${REPO_URL}/blob/main/track_1_short/model/gpt.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            model/gpt.py
          </a>
          ) streams updated SSMax window caps into address-stable CUDA-graph
          buffers from a 16-slot pinned host ring buffer with zero host sync.
        </p>
        <p>
          At the end of training, three pieces overlap cleanly to shave ~50 ms
          off the post-step window before validation starts. First,{" "}
          <a
            href={`${REPO_URL}/blob/main/track_1_short/canonical_mask_build.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            canonical_mask_build.py
          </a>{" "}
          and{" "}
          <a
            href={`${REPO_URL}/blob/main/track_1_short/canonical_mask.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            canonical_mask.py
          </a>{" "}
          accumulate the BPE canonical token mask directly into bit-packed{" "}
          <code>uint8</code> (removing the 2.53 GB dense bool array) on rank 0
          only and broadcast it asynchronously to ranks 1–7. Second,{" "}
          <code>SHARDED_TAIL_SHIP</code> and <code>POST_OVERLAP</code> (
          <a
            href={`${REPO_URL}/blob/main/track_1_short/tail_average.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            tail_average.py
          </a>{" "}
          and{" "}
          <a
            href={`${REPO_URL}/blob/main/train_gpt.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            train_gpt.py
          </a>
          ) compute pre- and post-average squared weight norms on each rank&apos;s
          1/8 shard, sum that tiny 2×N tensor with one <code>all_reduce</code>,
          rescale each 1/8 shard right on the GPU without calling{" "}
          <code>.tolist()</code>, and fire every{" "}
          <code>all_gather_into_tensor</code> asynchronously overlapped with the
          canonical mask collect.
        </p>

        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/work/img/nanogpt-stage-timing.png"
            alt="Same-node 8xH100 stage-by-stage timing breakdown versus live PR #414 showing cumulative savings across warmup, Stage 0, Stage 1, Stage 1-2 transition, Stage 2c Stratified CPLM, and Post-Step."
            width={2970}
            height={1122}
          />
          <figcaption>
            Same-node paired stage breakdown against untouched{" "}
            <code>PR #414</code>. The zero-loss kernel stack and overlap fixes
            shave 148 ms through step 600, Stratified CPLM delivers the biggest
            single block saving in Stage 2c (steps 850→975), and sharded
            overlapped post-step shipping removes another 50 ms after step
            1,049.
          </figcaption>
        </figure>
      </section>

      <section id="reproduce">
        <h2 className="section-head">5. Reproduce and Certified Logs</h2>
        <p>
          Everything is wired as the default in{" "}
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
            Steve8323/modded-nanogpt-sota
          </a>{" "}
          — no environment flags needed on <code>8× H100 80GB HBM3</code>:
        </p>
        <pre>{`git clone https://github.com/Steve8323/modded-nanogpt-sota.git
cd modded-nanogpt-sota
python3 data/cached_fineweb10B.py 8
torchrun --standalone --nproc_per_node=8 train_gpt.py`}</pre>
        <p>
          You can also apply{" "}
          <a
            href={`${REPO_URL}/blob/main/sota_record.patch`}
            target="_blank"
            rel="noopener noreferrer"
          >
            sota_record.patch
          </a>{" "}
          cleanly onto upstream <code>KellerJordan/modded-nanogpt</code> (
          <code>PR #414</code> base, 27 files, verified with{" "}
          <code>patch --dry-run -p1</code>).
        </p>

        <h3>Interleaved Standalone Pairs (Identical 8×H100 Node)</h3>
        <div className="tablewrap">
          <table>
            <thead>
              <tr>
                <th>Pair</th>
                <th>Speed Delta vs. PR #414</th>
                <th>PR #414 Loss</th>
                <th>This Record Loss</th>
                <th>Loss Delta</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Pair 0</td>
                <td className="ok">−429 ms</td>
                <td>3.2791</td>
                <td className="ok">3.2781</td>
                <td className="ok">−1.00 mnats</td>
              </tr>
              <tr>
                <td>Pair 1</td>
                <td className="ok">−400 ms</td>
                <td>3.2786</td>
                <td className="ok">3.2783</td>
                <td className="ok">−0.30 mnats</td>
              </tr>
              <tr className="hi">
                <td>Mean (Welch p = 0.0366)</td>
                <td>−414.5 ms</td>
                <td>3.27885</td>
                <td>3.27820</td>
                <td>−0.65 mnats</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3>Phase 1 — 12 Fresh Held-Out Seeds (100..111, 12/12 &lt; 3.28)</h3>
        <div className="tablewrap">
          <table>
            <thead>
              <tr>
                <th>Seed</th>
                <th>val_loss</th>
                <th>Margin Below 3.28</th>
                <th>Seed</th>
                <th>val_loss</th>
                <th>Margin Below 3.28</th>
              </tr>
            </thead>
            <tbody>
              {PHASE1_RUNS.slice(0, 6).map((left, idx) => {
                const right = PHASE1_RUNS[idx + 6];
                const lm = ((3.28 - Number(left.loss)) * 1000).toFixed(2);
                const rm = ((3.28 - Number(right.loss)) * 1000).toFixed(2);
                return (
                  <tr key={left.seed}>
                    <td>{left.seed}</td>
                    <td className="ok">{left.loss}</td>
                    <td>−{lm} mnats</td>
                    <td>{right.seed}</td>
                    <td className="ok">{right.loss}</td>
                    <td>−{rm} mnats</td>
                  </tr>
                );
              })}
              <tr className="hi">
                <td>Mean (n = 12)</td>
                <td>3.27736 ± 0.00113</td>
                <td>−2.64 mnats</td>
                <td>Worst Seed</td>
                <td>3.27872</td>
                <td>−1.28 mnats</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </WorkArticleShell>
  );
}
