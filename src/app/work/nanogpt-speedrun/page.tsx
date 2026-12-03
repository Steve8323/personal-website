import type { Metadata } from "next";
import WorkArticleShell, { type TocItem } from "@/components/work/WorkArticleShell";

const PR_URL = "https://github.com/KellerJordan/modded-nanogpt/pull/416";
const REPO_URL = "https://github.com/Steve8323/modded-nanogpt-sota";
const FORK_COMMIT_URL =
  "https://github.com/Steve8323/modded-nanogpt/blob/92b9ad6";

export const metadata: Metadata = {
  title: "The NanoGPT Record · Steve Hou",
  description:
    "Taking Modded-NanoGPT Track-1 Short down to 29.46 seconds on 8×H100 (PR #416, n=21, val_loss 3.27819, p=0.00116) with stratified 256-LUT CPLM, Stage-4 cooldown, and H100 kernel and overlap fixes.",
};

const TOC: TocItem[] = [
  { id: "results", label: "The Record" },
  { id: "stratified-cplm", label: "Stratified 256-LUT CPLM" },
  { id: "cooldown", label: "Stage-4 Cooldown" },
  { id: "kernels", label: "Six Kernel Fixes" },
  { id: "systems", label: "Overlap & Systems" },
  { id: "reproduce", label: "Reproduce & Logs" },
];

const OFFICIAL_RUNS = [
  { run: "r1_cand0 (C2)", time: "29.463", loss: "3.2763" },
  { run: "r1_cand1 (C2)", time: "29.399", loss: "3.2778" },
  { run: "r1_cand2 (C2)", time: "29.414", loss: "3.2841" },
  { run: "r2_cand0 (C2)", time: "29.558", loss: "3.2822" },
  { run: "r2_cand1 (C2)", time: "29.490", loss: "3.2782" },
  { run: "r2_cand2 (C2)", time: "29.457", loss: "3.2758" },
  { run: "r3_cand0 (C2)", time: "29.999", loss: "3.2756" },
  { run: "r3_cand1 (C2)", time: "29.530", loss: "3.2771" },
  { run: "r3_cand2 (C2)", time: "29.472", loss: "3.2787" },
  { run: "r4_cand0 (C2)", time: "29.536", loss: "3.2790" },
  { run: "r4_cand1 (C2)", time: "29.491", loss: "3.2781" },
  { run: "r4_cand2 (C2)", time: "29.382", loss: "3.2821" },
  { run: "w1_r1 (C3)", time: "29.430", loss: "3.2773" },
  { run: "w1_r2 (C3)", time: "29.387", loss: "3.2779" },
  { run: "w1_r3 (C3)", time: "29.354", loss: "3.2752" },
  { run: "w1_r4 (C3)", time: "29.354", loss: "3.2791" },
  { run: "w1_r5 (C3)", time: "29.343", loss: "3.2778" },
  { run: "w1_r6 (C3)", time: "29.353", loss: "3.2794" },
  { run: "w1_r7 (C3)", time: "29.341", loss: "3.2750" },
  { run: "w1_r8 (C3)", time: "29.364", loss: "3.2760" },
  { run: "r1_cand0 (C1)", time: "29.612", loss: "3.2793" },
];

export default function NanoGptSpeedrunPage() {
  return (
    <WorkArticleShell toc={TOC} trackLabel="Leaf Labs · AI Research">
      <h1>The NanoGPT Record</h1>
      <p className="sub">
        Taking Modded-NanoGPT Track-1 Short down to 29.46 seconds on 8×H100 (PR
        #416)
      </p>
      <p className="date">
        December 2026 ·{" "}
        <a href={PR_URL} target="_blank" rel="noopener noreferrer">
          PR #416 on KellerJordan/modded-nanogpt →
        </a>{" "}
        ·{" "}
        <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
          Standalone repo &amp; ablations (MIT) →
        </a>
      </p>

      <section id="results">
        <aside data-n="1">
          All runs are on <code>8× NVIDIA H100 80GB HBM3</code> (driver{" "}
          <code>620.70.06</code>, <code>1980 MHz</code>) on Modal, PyTorch{" "}
          <code>2.10.0+cu128</code>, Triton <code>3.6.0</code>. Everything runs
          with bare defaults (no env flags, no extra <code>torch.compile</code>{" "}
          or inductor flags, and zero dropped runs).
        </aside>
        <p>
          <a
            href="https://github.com/KellerJordan/modded-nanogpt"
            target="_blank"
            rel="noopener noreferrer"
          >
            Modded-NanoGPT Track-1 Short
          </a>{" "}
          is a pretty brutal benchmark at this point. You have to train a 124M
          GPT-2 model on FineWeb across <code>8× H100</code> until validation
          loss lands statistically below <b>3.2800</b> (<code>p &lt; 0.01</code>
          ). After ~400 PRs, the whole run is already down to 1,049 steps and
          under 30 seconds. There is no obvious low-hanging fruit left. Every
          extra transpose, host sync, or sloppy gradient estimator either costs
          tens of milliseconds on the stopwatch or eats into your margin below
          3.28.
        </p>
        <p>
          Starting from <code>PR #414</code> (which ran <code>29.858 s</code>{" "}
          with CPLM, ANVIL, and fused centered SSMax), I put together{" "}
          <a href={PR_URL} target="_blank" rel="noopener noreferrer">
            PR #416
          </a>{" "}
          (20 files, <code>+975 / −151</code> lines on top of <code>#414</code>
          ). Across <b>21 unseeded 8×H100 runs</b> (zero runs dropped across
          three containers), it averages <b>29.463 s</b> (median{" "}
          <code>29.430 s</code>, fastest <code>29.341 s</code>) with mean
          validation loss <b>3.27819 ± 0.00238</b> (18/21 under 3.28, one-sided{" "}
          <i>t</i> = −3.488, <b>p = 0.00116</b>, Wilcoxon <b>p = 0.00335</b>)
          and 1,280 MiB less peak reserved memory than <code>#414</code>.
          <sup>1</sup>
        </p>
        <p>
          In the same-node interleaved comparison (4 rounds of 1 ×{" "}
          <code>#414</code> followed by 3 × our commit <code>92b9ad6</code> on
          one box), our branch came in <b>587 ms faster</b> overall (
          <code>29.516 s</code> vs <code>30.103 s</code>, median delta{" "}
          <code>−440 ms</code>) and <b>365 ms faster</b> on warm rounds 2–4
          (Welch <code>p = 0.00021</code>). On a follow-up container of 8
          consecutive unseeded runs, every single run cleared 3.28 (
          <code>3.27721 ± 0.00167</code>, <code>p = 0.00109</code>) at{" "}
          <b>29.366 s</b> average. Earlier, before cleaning the branch down for
          upstream, the same math also beat <code>#414</code> by{" "}
          <b>414.5 ms</b> in two back-to-back pairs while clearing 3.28 on{" "}
          <b>14 / 14 held-out seeds</b> (<code>3.27748 ± 0.00108</code>,{" "}
          <code>p = 4.23 × 10</code>
          <sup className="m">−7</sup>), which is what the first chart below
          shows.
        </p>

        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/work/img/nanogpt-cert-summary.png"
            alt="Earlier paired 8xH100 certification showing -414.5 ms speed delta vs PR #414 and 14/14 held-out seeds below 3.28 (mean 3.27748)."
            width={2992}
            height={1188}
          />
          <figcaption>
            From our earlier paired certification of the same forward/backward
            math before pruning the PR diff down to 20 files. Left: two
            back-to-back standalone pairs against PR #414 on the same 8×H100
            node (−429 ms and −400 ms). Right: 14 held-out seeds all landing
            under 3.28 (mean 3.27748). The official PR #416 unseeded runs
            (n = 21) are listed in the table below. Click any figure to zoom.
          </figcaption>
        </figure>

        <aside data-n="2">
          Hardware variance on cloud H100s is easy to get fooled by. Round 1 on
          a cold container can bounce around by several hundred milliseconds in
          steps 1–25, and running a dozen jobs back-to-back heats the node up by
          ~150–200 ms. Interleaving untouched <code>PR #414</code> and our
          branch on the exact same node is the only way to trust the delta.
        </aside>
        <div className="tablewrap">
          <table>
            <thead>
              <tr>
                <th>Run Set</th>
                <th>n</th>
                <th>Train Time (Mean ± SD)</th>
                <th>Val Loss (Mean ± SD)</th>
                <th>One-Sided p (&lt; 3.28)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>PR #414 reference (upstream record)</td>
                <td>16</td>
                <td>29.858 ± 0.015 s</td>
                <td>3.27869 ± 0.00144</td>
                <td>0.00122 (13/16)</td>
              </tr>
              <tr>
                <td>PR #414 interleaved on our node (C2)</td>
                <td>4</td>
                <td>30.103 ± 0.385 s</td>
                <td>3.27725 ± 0.00108</td>
                <td>0.00729 (4/4)</td>
              </tr>
              <tr className="hi">
                <td>PR #416 — all unseeded runs (C1 + C2 + C3)</td>
                <td>21</td>
                <td>29.463 ± 0.146 s</td>
                <td>3.27819 ± 0.00238</td>
                <td>0.00116 (18/21)</td>
              </tr>
              <tr>
                <td>PR #416 — same-node interleaved (C2)</td>
                <td>12</td>
                <td>29.516 ± 0.162 s</td>
                <td>3.27875 ± 0.00271</td>
                <td>0.0692 (9/12)</td>
              </tr>
              <tr className="hi">
                <td>PR #416 — appended container (C3)</td>
                <td>8</td>
                <td>29.366 ± 0.030 s</td>
                <td>3.27721 ± 0.00167</td>
                <td>0.00109 (8/8)</td>
              </tr>
              <tr>
                <td>Earlier held-out sweep (same math)</td>
                <td>14</td>
                <td>−414.5 ms (2 pairs)</td>
                <td>3.27748 ± 0.00108</td>
                <td>4.23 × 10<sup className="m">−7</sup> (14/14)</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="small">
          Every raw UUID log from the official PR (all 26 files: 21 for our
          branch and 5 for <code>#414</code>) is checked into{" "}
          <a href={PR_URL} target="_blank" rel="noopener noreferrer">
            PR #416
          </a>{" "}
          under{" "}
          <code>records/track_1_short/2026-12-02_StratifiedCPLM/</code>.
          <sup>2</sup>
        </p>
      </section>

      <section id="stratified-cplm">
        <h2 className="section-head">
          1. Stratified 256-LUT CPLM and Exact Dense dW
        </h2>
        <aside data-n="3">
          Stage 2 uses batch 24 × 2,048 = 49,152 tokens per rank. Its candidate
          width ramps 14,336 → 14,336 → 24,576 across three thirds before Stage
          3 turns on the full 50,304-token vocab. This change only touches that
          last third (steps 845–969, 125 steps).
        </aside>
        <p>
          The single biggest gain came from looking closely at the last third of
          Stage 2. In <code>PR #414</code>, those 125 steps run an unweighted
          sampled softmax over <code>P = 24,576</code> candidates across all{" "}
          <code>T = 49,152</code> tokens on each rank.<sup>3</sup> Two things go
          wrong there at the same time. First, you are summing{" "}
          <code>exp(z)</code> over less than half the 50,304-token vocabulary
          with weight 1, so the model spends 125 steps fitting a biased
          normalizer right before Stage 3 flips to exact full-vocab softmax.
          Second, because <code>49,152 &gt;= 32,768</code> (<code>MIN_ROWS</code>
          ), the <code>lm_head</code> backward pass bails out of dense FP8 GEMMs
          and uses <code>sampled_head.py</code>&apos;s 1-in-4 row-sampled{" "}
          <code>dW</code> estimator (12,288 rows weighted by 4), which adds
          gradient noise right when the head should be settling down.
        </p>
        <p>
          Importance-weighted stratified softmax (<code>PR #403</code> by{" "}
          <code>x4ahmed</code>) already fixes the bias: keep frequent tokens
          exact at weight 1, sample the tail uniformly, and multiply the tail by
          its inverse sampling probability. The problem on H100 is that
          Modded-NanoGPT&apos;s cross-entropy kernel is only fast because of a{" "}
          <b>256-entry FP8 E4M3 lookup table</b> in shared memory. Since every
          incoming logit is a single 8-bit E4M3 byte, each row evaluates{" "}
          <code>exp(A · σ(s) − A)</code> on the 256 possible byte values once,
          keeps them in shared memory, and turns the whole vocab loop into table
          lookups. If you give every column its own <code>col_logw[j]</code>{" "}
          weight, you break the 256-entry table and add another HBM load on
          every logit.
        </p>
        <p>
          The fix in{" "}
          <a
            href={`${FORK_COMMIT_URL}/track_1_short/stratified_softmax.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            stratified_softmax.py
          </a>{" "}
          and{" "}
          <a
            href={`${FORK_COMMIT_URL}/track_1_short/perf/kernels/cplm.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            perf/kernels/cplm.py
          </a>{" "}
          is simple: split the microbatch into{" "}
          <b>2 chunks of 24,576 rows at width P = 12,288</b>, and pack each
          chunk&apos;s candidates into two contiguous, 8-aligned halves. Columns{" "}
          <code>[0 .. num_exact − 1]</code> are exact (weight 1.0), and columns{" "}
          <code>[num_exact .. 12,287]</code> are a uniform without-replacement
          tail sample. On the host prep thread (already hidden behind the
          previous GPU step), we track token counts and pull the top{" "}
          <code>12,288</code> tokens in <code>O(V)</code> using{" "}
          <code>np.argpartition</code> (~5× faster than a full{" "}
          <code>argsort</code>). For each chunk, we put in every target from
          that chunk plus the CPLM <code>&lt;copy&gt;</code> token (
          <code>50257</code>), round <code>num_exact</code> up to a multiple of
          8 (default <code>6,144</code>), fill any remaining exact slots from
          the top-frequency list, and draw <code>6,144</code> tail tokens
          uniformly from the rest. Every tail column then shares one scalar
          weight: <code>tail_w = (50304 − 6144) / 6144 = 7.1875</code>.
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
            Rounding <code>num_exact</code> up to a multiple of 8 means every
            8-byte vectorized load in the LUT CUDA kernel stays either all-exact
            or all-tail. Splitting 49,152 rows into two 24,576-row chunks keeps
            backward below <code>MIN_ROWS = 32,768</code>, so we stay on exact
            dense <code>dW</code>.
          </figcaption>
        </figure>

        <p>
          Because <code>num_exact % 8 == 0</code> matches the kernel&apos;s
          8-byte <code>uint2</code> loads (<code>VEC_WIDTH = 8</code>), no load
          ever straddles the exact/tail boundary. In Pass 1, each thread sums 8
          lookups from <code>lut_e</code> into <code>csum</code> and runs one
          select: <code>(idx &lt; num_exact) ? csum : csum * tail_w</code>. In
          Pass 2, each row builds two 256-entry E5M2 gradient tables in shared
          memory (<code>lut_g4</code> for exact columns and <code>lut_gt4</code>{" "}
          pre-multiplied by <code>tail_w</code> for tail columns) and picks the
          pointer once per 8-byte store. The extra HBM traffic per chunk is
          two floats (8 bytes).
        </p>
        <p>
          Splitting into two <code>24,576</code>-row chunks also gives us exact
          dense <code>dW</code> for free. Since <code>24,576 &lt; 32,768</code>,
          the head backward stays on dense FP8 GEMMs across all 49,152 tokens
          instead of 1-in-4 row sampling, while cutting the logit GEMM width in
          half (<code>24,576 → 12,288</code>). Both chunks produce{" "}
          <code>[D, 12288]</code> gradients, and one Triton pass (
          <code>sampled_densify2</code>,{" "}
          <code>BLOCK_R=64, BLOCK_V=128, num_warps=8</code>) scatter-adds both
          chunks directly into the dense <code>[D, 50304]</code> BF16 buffer
          without allocating a scratch copy.
        </p>
        <p>
          I also tested going narrower (<code>3 × 16,384 @ P = 8,192</code>,
          with <code>exact = 5,120</code> and <code>tail_w = 14.71</code>),
          which is slightly faster in Stage 2c, but the larger tail weight hurt
          variance too much. Cutting <code>tail_w</code> in half with{" "}
          <code>2 × 24,576 @ P = 12,288</code> won <b>6 / 6 paired seeds</b> by{" "}
          <b>−1.29 mnats</b> (<code>3.27902 → 3.27773</code>, paired{" "}
          <i>t</i> = −5.38, <i>p</i> = 0.0014) while still shaving nearly 200 ms
          off Stage 2c compared to <code>#414</code>.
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
            Six paired seeds comparing Stage 2c chunk shapes. Going from{" "}
            <code>3 × 16,384 @ P = 8,192</code> (<code>tail_w = 14.71</code>) to{" "}
            <code>2 × 24,576 @ P = 12,288</code> (<code>tail_w = 7.19</code>)
            improved loss on all 6 seeds (−0.62 to −2.11 mnats).
          </figcaption>
        </figure>
      </section>

      <section id="cooldown">
        <h2 className="section-head">
          2. Stage-4-Only Linear LR Cooldown (0.30 → 0.18)
        </h2>
        <p>
          In <code>PR #414</code>, the learning rate decays down to{" "}
          <code>LR_FLOOR = 0.30</code> at step 1,029 (the end of Stage 3) and
          sits flat at <code>0.30</code> through all 20 steps of Stage 4. That
          always looked a bit abrupt to me: right at step 1,029,{" "}
          <code>embed</code> and <code>lm_head</code> untie and the batch size
          drops from 20 to 8, so per-step gradient noise jumps right before
          final eval.
        </p>
        <p>
          In{" "}
          <a
            href={`${FORK_COMMIT_URL}/track_1_short/schedule.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            schedule.py
          </a>
          , I kept <code>LR_FLOOR = 0.30</code> untouched during Stage 3 (where
          the model still needs full step size to adapt to exact 50,304-class
          softmax) and linearly cooled from <code>0.30</code> down to{" "}
          <code>0.18</code> strictly over the 20 Stage-4 steps. That gave{" "}
          <b>−0.48 mnats</b> on seed 0 (<code>3.27785 → 3.27737</code>) for zero
          extra compute.
        </p>
      </section>

      <section id="kernels">
        <h2 className="section-head">3. Six Zero-Loss H100 Kernel Fixes</h2>
        <aside data-n="4">
          Each kernel change was benchmarked standalone inside CUDA graphs on a
          single H100 and checked for bit-exact (or FP8-equivalent) parity
          before going into the 8-GPU run.
        </aside>
        <p>
          Once Stage 2c and the schedule were settled, I walked through the
          Stage 0–4 CUDA graphs kernel by kernel on H100 looking for wasted HBM
          passes, extra launches, and register spills that could be fixed
          without changing the math at all.<sup>4</sup> Six of them stuck.
        </p>

        <h3>3.1 Fused transpose-densify (sampled_densify_t)</h3>
        <p>
          On all 565 sampled-head steps in Stages 0, 1, and 2a–b,{" "}
          <code>sampled_head_wg</code> accumulates the sampled weight gradient
          in <code>[P, D]</code> FP32. Stock <code>PR #414</code> wrote that out
          to HBM, launched <code>transpose_copy</code> to make a{" "}
          <code>[D, P]</code> BF16 intermediate, and then ran{" "}
          <code>sampled_densify</code> to scatter those <code>P</code> columns
          into <code>[D, 50304]</code> BF16.
        </p>
        <p>
          <a
            href={`${FORK_COMMIT_URL}/track_1_short/perf/kernels/sampled_cross_entropy.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            sampled_densify_t
          </a>{" "}
          (<code>BLOCK_R=64, BLOCK_V=128, num_warps=8, num_stages=3</code>) does
          both in one launch. Each CTA loads <code>pos[offs_v]</code>, gathers
          active candidate rows coalesced along <code>D</code>, casts to BF16
          and transposes in registers with <code>tl.trans</code>, and stores
          straight into <code>[D, V]</code> coalesced along <code>V</code>.
          Wired through <code>sampled_head_wg_densify</code>, it gets rid of the{" "}
          <code>[D, P]</code> scratch buffer and the <code>transpose_copy</code>{" "}
          kernel on every sampled-head step.
        </p>

        <h3>
          3.2 Fused negative + &lt;copy&gt; accumulation + counter advance
        </h3>
        <p>
          After the positive 1-in-4 sampled GEMM in{" "}
          <a
            href={`${FORK_COMMIT_URL}/track_1_short/perf/kernels/sampled_head.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            sampled_head.py
          </a>
          , <code>PR #414</code> ran three separate Triton launches:
          <code>_negative_add</code> for the exact negative targets (reading all
          of <code>X</code>), <code>_copy_add</code> for the exact{" "}
          <code>&lt;copy&gt;</code> column (reading all of <code>X</code> a
          second time), and a tiny 1-CTA <code>_advance[(1,)]</code> kernel just
          to bump the sampling counter.
        </p>
        <p>
          On Stages 2 and 3, <code>_negative_copy_add</code> (
          <code>BT=32, BD=128, num_warps=2</code>) merges all three. Each CTA
          loads its tile of <code>X</code> once, updates the{" "}
          <code>&lt;copy&gt;</code> column, loops over the active MTP targets
          from registers, skips the random <code>PPOS/G</code> prefix loads
          whenever <code>prefix_weight == 0</code> (using a uniform{" "}
          <code>if tl.load(PW) &gt; 0.0</code> check), and lets CTA{" "}
          <code>(0, 0)</code> increment <code>COUNTER</code>. On Stage 1, where
          both multi-token and prefix targets are active, keeping{" "}
          <code>_negative_add</code> separate avoids blowing up register
          pressure while <code>_copy_add_advance</code> still folds in the
          counter bump.
        </p>

        <h3>3.3 Asymmetric copy-pointer attention tiles (cplm_copy)</h3>
        <p>
          In{" "}
          <a
            href={`${FORK_COMMIT_URL}/track_1_short/perf/kernels/cplm.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            perf/kernels/cplm.py
          </a>
          , the copy-pointer attention kernels used the same tile shape (
          <code>BM=64, BN=64, num_warps=4, num_stages=3</code>) for forward,{" "}
          <code>dQ</code>, and <code>dK</code>. Those three have different grid
          axes. Forward and <code>dQ</code> parallelize over queries and loop
          over keys, so widening the inner key tile to{" "}
          <code>(BM=64, BN=128, num_warps=4, num_stages=2)</code> halves the
          inner loop iterations and feeds the tensor cores better.{" "}
          <code>dK</code> parallelizes over keys instead, so leaving it at{" "}
          <code>(BM=64, BN=64, num_warps=4, num_stages=3)</code> keeps its CTA
          grid wide enough to fill the SMs.
        </p>

        <h3>3.4 MoE dispatch block size and warp tuning</h3>
        <p>
          In{" "}
          <a
            href={`${FORK_COMMIT_URL}/track_1_short/perf/kernels/moe_mlp.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            perf/kernels/moe_mlp.py
          </a>
          , token-to-expert routing runs an on-device counting sort in two
          Triton kernels. Dropping <code>DISPATCH_BLOCK</code> from{" "}
          <code>1024</code> to <code>256</code> (with a power-of-2 fallback so{" "}
          <code>num_blocks</code> stays ≤ 512) gives H100&apos;s 132 SMs 4× more
          CTAs to work with. On the backward gather and combine kernels (
          <code>_grad_gather_quant_kernel</code> and{" "}
          <code>_dx_combine_kernel</code>), bumping <code>num_warps</code> from
          4 to 8 hides scattered HBM latency with bit-exact outputs. We also
          skip the unused column-cache write (<code>write_col=False</code>) in
          local MoE FP8 refresh.
        </p>

        <h3>3.5 Wide sequential QKV-RoPE backward (qk_dim = 128)</h3>
        <p>
          Layers 3 and 10 have wider <code>qk_dim = 128</code> heads. In stock{" "}
          <a
            href={`${FORK_COMMIT_URL}/track_1_short/perf/kernels/qkv_rope.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            perf/kernels/qkv_rope.py
          </a>
          , the fused backward kernel kept Q, K, and V activations, gradients,
          and rotary factors live in registers all at once, forcing an 8-warp
          launch that spilled to local memory on wide heads.
        </p>
        <p>
          <code>_qkv_norm_rope_pack_fp8_backward_wide_kernel</code> handles{" "}
          <code>qk_dim &gt; 64</code> by loading the shared rotary factors{" "}
          <code>f1</code> and <code>f2_flip</code> once and then stepping
          through Q, K, and V sequentially inside each <code>BLOCK_T = 32</code>{" "}
          tile. Each phase writes both its row-major and transposed FP8 E4M3
          outputs before moving to the next. That cuts live registers roughly in
          half, lets 4 warps run at higher occupancy with zero spills, and
          produces bit-identical FP8 outputs.
        </p>

        <h3>3.6 ANVIL moe_bank persistent TMA path</h3>
        <p>
          ANVIL&apos;s polar whitening cascade in{" "}
          <a
            href={`${FORK_COMMIT_URL}/track_1_short/optim/anvil.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            optim/anvil.py
          </a>{" "}
          uses a <code>split_baddbmm</code> flag to pick between two ways of
          computing <code>a · X + X @ B</code> across its four Newton–Schulz
          steps. When <code>split_baddbmm</code> is <code>True</code> (like on{" "}
          <code>mlp_bank</code>, 2,816 rows), <code>anvil_opt.polar</code>{" "}
          skips copying <code>X</code> into <code>C</code> and runs a fused
          persistent TMA kernel (<code>gemm_xb_add</code>). When it is{" "}
          <code>False</code>, it falls back to cuBLAS <code>baddbmm</code> and
          has to copy <code>X</code> defensively on every iteration.
        </p>
        <p>
          Because <code>SPLIT_BADDBMM_MIN_ROWS = 1024</code> was checked with
          strict <code>&gt;</code>, the <code>1024 × 768</code>{" "}
          <code>moe_bank</code> missed by one row and hit the slower cuBLAS copy
          path. Changing <code>&gt;</code> to <code>&gt;=</code> puts all four
          MoE whitening steps on persistent TMA <code>gemm_xb_add</code> (~20 ms
          saved per run, one-character diff).
        </p>
      </section>

      <section id="systems">
        <h2 className="section-head">
          4. Systems and Overlap (PR #415 &amp; PR #383)
        </h2>
        <aside data-n="5">
          These overlap pieces come from <code>PR #415</code> (
          <code>@unnir</code>) and <code>PR #383</code> (
          <code>@rndm-jpg</code>), adapted here to work cleanly with the
          stratified CPLM chunks and sealed CUDA graphs.
        </aside>
        <p>
          The remaining ~50–80 ms comes from pulling in the best systems fixes
          from open PRs <code>#415</code> and <code>#383</code> so host syncs,
          extra transposes, and end-of-run collectives stop stalling the clock.
          <sup>5</sup>
        </p>
        <p>
          On every sampled step (including both Stage-2c stratified chunks),{" "}
          <code>_gather_dual_fp8_kernel</code> in{" "}
          <a
            href={`${FORK_COMMIT_URL}/track_1_short/sampled_softmax.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            sampled_softmax.py
          </a>{" "}
          gathers candidate rows from the FP8 E4M3 <code>lm_head</code> cache
          and writes both the <code>(P, D)</code> forward view and the{" "}
          <code>(D, P)</code> backward view in one HBM pass instead of{" "}
          <code>index_select</code> + <code>transpose_copy</code>. At
          attention-window transitions, <code>_yarn_build_rows_kernel</code> (
          <a
            href={`${FORK_COMMIT_URL}/track_1_short/model/attention.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            model/attention.py
          </a>
          ) rebuilds the rotary cosine/sine tables in one Triton launch, and a
          16-slot pinned host ring buffer in{" "}
          <a
            href={`${FORK_COMMIT_URL}/track_1_short/model/gpt.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            model/gpt.py
          </a>{" "}
          copies updated SSMax window caps into address-stable graph buffers
          asynchronously with no host sync.
        </p>
        <p>
          Right after step 1,049 (before final validation begins), three things
          now overlap instead of running back-to-back. First,{" "}
          <a
            href={`${FORK_COMMIT_URL}/track_1_short/canonical_mask_build.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            canonical_mask_build.py
          </a>{" "}
          and{" "}
          <a
            href={`${FORK_COMMIT_URL}/track_1_short/canonical_mask.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            canonical_mask.py
          </a>{" "}
          build the BPE canonical token mask directly into bit-packed{" "}
          <code>uint8</code> (dropping the 2.53 GB dense bool array) on rank 0
          only and broadcast it asynchronously to ranks 1–7. Second,{" "}
          <a
            href={`${FORK_COMMIT_URL}/track_1_short/tail_average.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            tail_average.py
          </a>{" "}
          and{" "}
          <a
            href={`${FORK_COMMIT_URL}/train_gpt.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            train_gpt.py
          </a>{" "}
          compute pre- and post-average squared weight norms on each rank&apos;s
          1/8 shard, sum them in one tiny <code>all_reduce</code>, rescale right
          on the GPU without calling <code>.tolist()</code>, and fire every{" "}
          <code>all_gather_into_tensor</code> asynchronously while the canonical
          mask broadcast finishes. Third, <code>ngram_table.py</code> runs{" "}
          <code>eval_pulls</code> asynchronously on its own communicator group.
        </p>

        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/work/img/nanogpt-stage-timing.png"
            alt="Same-node 8xH100 stage-by-stage timing breakdown versus PR #414 showing savings across warmup, Stage 0, Stage 1, Stage 1-2 transition, Stage 2c Stratified CPLM, and Post-Step."
            width={2970}
            height={1122}
          />
          <figcaption>
            Same-node stage breakdown against untouched <code>PR #414</code>.
            The kernel fixes and overlaps save 148 ms through step 600,
            Stratified CPLM takes the biggest single bite out of Stage 2c (steps
            850→975), and overlapped post-step shipping removes another 50 ms
            after step 1,049.
          </figcaption>
        </figure>
      </section>

      <section id="reproduce">
        <h2 className="section-head">5. Reproduce and Official PR Logs</h2>
        <p>
          The clean submission is{" "}
          <a href={PR_URL} target="_blank" rel="noopener noreferrer">
            PR #416 on KellerJordan/modded-nanogpt
          </a>{" "}
          (commit <code>92b9ad6</code>, stacked on <code>#414</code>). No
          environment variables are required on <code>8× H100 80GB HBM3</code>:
        </p>
        <pre>{`git clone https://github.com/Steve8323/modded-nanogpt.git
cd modded-nanogpt
git checkout 92b9ad6
python3 data/cached_fineweb10B.py 8
torchrun --standalone --nproc_per_node=8 train_gpt.py`}</pre>
        <p>
          All 26 verbatim <code>logs/&lt;uuid&gt;.txt</code> files from the PR
          certification (21 unseeded runs of <code>92b9ad6</code> plus 5
          interleaved runs of <code>#414</code>) live in{" "}
          <code>records/track_1_short/2026-12-02_StratifiedCPLM/</code> on{" "}
          <a href={PR_URL} target="_blank" rel="noopener noreferrer">
            PR #416
          </a>
          . The earlier ablation scripts and JSON dumps are archived in{" "}
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
            Steve8323/modded-nanogpt-sota
          </a>
          .
        </p>

        <h3>All 21 Unseeded Official PR Runs (Commit 92b9ad6, Zero Dropped)</h3>
        <div className="tablewrap">
          <table>
            <thead>
              <tr>
                <th>Run</th>
                <th>Train Time</th>
                <th>val_loss</th>
                <th>Run</th>
                <th>Train Time</th>
                <th>val_loss</th>
              </tr>
            </thead>
            <tbody>
              {OFFICIAL_RUNS.slice(0, 11).map((left, idx) => {
                const right = OFFICIAL_RUNS[idx + 11];
                return (
                  <tr key={left.run}>
                    <td>{left.run}</td>
                    <td>{left.time} s</td>
                    <td className={Number(left.loss) < 3.28 ? "ok" : ""}>
                      {left.loss}
                    </td>
                    <td>{right ? right.run : "—"}</td>
                    <td>{right ? `${right.time} s` : "—"}</td>
                    <td
                      className={
                        right && Number(right.loss) < 3.28 ? "ok" : ""
                      }
                    >
                      {right ? right.loss : "—"}
                    </td>
                  </tr>
                );
              })}
              <tr className="hi">
                <td>Mean (n = 21)</td>
                <td>29.463 ± 0.146 s</td>
                <td>3.27819 ± 0.00238</td>
                <td>Rule 2 (18/21 &lt; 3.28)</td>
                <td>t = −3.488</td>
                <td>p = 0.00116</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="small">
          Note on containers: C1 was preempted by Modal after 2 runs (1 ×{" "}
          <code>#414</code> at <code>29.941 s / 3.2775</code>, 1 ×{" "}
          <code>92b9ad6</code> at <code>29.612 s / 3.2793</code>). C2 ran all 4
          complete interleaved rounds (4 × <code>#414</code>, 12 ×{" "}
          <code>92b9ad6</code>), where <code>r3_cand0</code> (
          <code>29.999 s</code>) and <code>r1_base414</code> (
          <code>30.678 s</code>) each caught a host stall in steps 1–25. C3 ran
          8 consecutive unseeded runs of <code>92b9ad6</code> (
          <code>29.366 s</code> mean, 8/8 under 3.28) before preemption. Every
          single completed run across C1, C2, and C3 is included above.
        </p>
      </section>
    </WorkArticleShell>
  );
}
