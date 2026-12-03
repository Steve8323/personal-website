import type { Metadata } from "next";
import WorkArticleShell, { type TocItem } from "@/components/work/WorkArticleShell";

const PR_URL = "https://github.com/KellerJordan/modded-nanogpt/pull/416";
const REPO_URL = "https://github.com/Steve8323/modded-nanogpt-sota";
const FORK_COMMIT_URL =
  "https://github.com/Steve8323/modded-nanogpt/blob/92b9ad6";

export const metadata: Metadata = {
  title: "The NanoGPT Record · Steve Hou",
  description:
    "Modded-NanoGPT Track-1 Short in 29.46 seconds on 8×H100 (PR #416, n=21, val_loss 3.27819, p=0.00116) using stratified 256-LUT CPLM, Stage-4 LR cooldown, and H100 kernel and overlap changes.",
};

const TOC: TocItem[] = [
  { id: "results", label: "Results" },
  { id: "stratified-cplm", label: "Stratified 256-LUT CPLM" },
  { id: "cooldown", label: "Stage-4 Cooldown" },
  { id: "kernels", label: "Kernel Changes" },
  { id: "systems", label: "Systems & Overlap" },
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
        Modded-NanoGPT Track-1 Short in 29.46 seconds on 8×H100 (PR #416)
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
          All runs used <code>8× NVIDIA H100 80GB HBM3</code> (driver{" "}
          <code>620.70.06</code>, <code>1980 MHz</code>) on Modal with PyTorch{" "}
          <code>2.10.0+cu128</code> and Triton <code>3.6.0</code>. No
          environment flags, no extra <code>torch.compile</code> or inductor
          flags, and no dropped runs.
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
          , the goal is to train a 124M GPT-2 model on FineWeb across{" "}
          <code>8× H100</code> until validation loss is below <b>3.2800</b> (
          <code>p &lt; 0.01</code>).
        </p>
        <p>
          Building on <code>PR #414</code> (<code>29.858 s</code>), I submitted{" "}
          <a href={PR_URL} target="_blank" rel="noopener noreferrer">
            PR #416
          </a>{" "}
          (20 files, <code>+975 / −151</code> lines). Across{" "}
          <b>21 unseeded 8×H100 runs</b>, it averages <b>29.463 s</b> (median{" "}
          <code>29.430 s</code>, fastest <code>29.341 s</code>) with mean
          validation loss <b>3.27819 ± 0.00238</b> (18/21 below 3.28, one-sided{" "}
          <i>t</i> = −3.488, <b>p = 0.00116</b>, Wilcoxon <b>p = 0.00335</b>)
          and 1,280 MiB less peak reserved memory.<sup>1</sup>
        </p>
        <p>
          In 4 interleaved rounds against <code>PR #414</code> on the same node
          (12 runs vs. 4), our branch was <b>587 ms faster</b> overall (
          <code>29.516 s</code> vs. <code>30.103 s</code>, median difference{" "}
          <code>−440 ms</code>) and <b>365 ms faster</b> on warm rounds 2 to 4
          (Welch <code>p = 0.00021</code>). Eight more unseeded runs on a second
          node averaged <b>29.366 s</b> with 8/8 below 3.28 (
          <code>3.27721 ± 0.00167</code>, <code>p = 0.00109</code>). Before
          cleaning the diff down to 20 files for the PR, the same training code
          was also <b>414.5 ms faster</b> across two same-node pairs and cleared
          3.28 on <b>14 / 14 held-out seeds</b> (<code>3.27748 ± 0.00108</code>,{" "}
          <code>p = 4.23 × 10</code>
          <sup className="m">−7</sup>).
        </p>

        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/work/img/nanogpt-cert-summary.png"
            alt="Paired 8xH100 certification showing -414.5 ms speed delta vs PR #414 and 14/14 held-out seeds below 3.28 (mean 3.27748)."
            width={2992}
            height={1188}
          />
          <figcaption>
            Earlier paired run before pruning the PR diff to 20 files. Left: two
            same-node pairs against PR #414 (−429 ms and −400 ms). Right: 14
            held-out seeds below 3.28 (mean 3.27748). The official PR #416
            unseeded runs (n = 21) are below. Click any figure to zoom.
          </figcaption>
        </figure>

        <aside data-n="2">
          Cloud H100 timings drift by ~150 to 200 ms as a node warms up, and the
          first run on a fresh container can be noisy in steps 1 to 25.
          Interleaving untouched <code>PR #414</code> and our branch on the same
          node isolates the real speedup.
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
                <td>PR #414 reference (upstream)</td>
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
                <td>PR #416, all unseeded runs (C1 + C2 + C3)</td>
                <td>21</td>
                <td>29.463 ± 0.146 s</td>
                <td>3.27819 ± 0.00238</td>
                <td>0.00116 (18/21)</td>
              </tr>
              <tr>
                <td>PR #416, same-node interleaved (C2)</td>
                <td>12</td>
                <td>29.516 ± 0.162 s</td>
                <td>3.27875 ± 0.00271</td>
                <td>0.0692 (9/12)</td>
              </tr>
              <tr className="hi">
                <td>PR #416, second container (C3)</td>
                <td>8</td>
                <td>29.366 ± 0.030 s</td>
                <td>3.27721 ± 0.00167</td>
                <td>0.00109 (8/8)</td>
              </tr>
              <tr>
                <td>Earlier held-out sweep (same code)</td>
                <td>14</td>
                <td>−414.5 ms (2 pairs)</td>
                <td>3.27748 ± 0.00108</td>
                <td>4.23 × 10<sup className="m">−7</sup> (14/14)</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="small">
          All 26 raw UUID logs (21 for our branch and 5 for <code>#414</code>)
          are committed in{" "}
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
          Stage 2 uses batch 24 × 2,048 = 49,152 tokens per rank. Candidate
          width ramps 14,336 → 14,336 → 24,576 across three thirds before Stage
          3 switches to full 50,304-class softmax. This change applies only to
          that last third (steps 845 to 969, 125 steps).
        </aside>
        <p>
          Most of the gain comes from the last third of Stage 2. In{" "}
          <code>PR #414</code>, those 125 steps run unweighted sampled softmax
          over <code>P = 24,576</code> candidates across all{" "}
          <code>T = 49,152</code> tokens per rank.<sup>3</sup> That has two
          drawbacks. First, summing <code>exp(z)</code> over fewer than half of
          the 50,304 tokens with weight 1 biases the partition function right
          before Stage 3 switches to exact softmax. Second, because{" "}
          <code>49,152 &gt;= 32,768</code> (<code>MIN_ROWS</code>),{" "}
          <code>lm_head</code> backward switches from dense FP8 GEMMs to{" "}
          <code>sampled_head.py</code>&apos;s 1-in-4 row-sampled <code>dW</code>{" "}
          estimator (12,288 rows at weight 4), adding gradient variance late in
          training.
        </p>
        <p>
          Importance-weighted stratified softmax (<code>PR #403</code> by{" "}
          <code>x4ahmed</code>) fixes the normalizer bias by keeping common
          tokens at weight 1 and weighting uniform tail samples by their inverse
          inclusion probability. The issue on H100 is that Modded-NanoGPT&apos;s
          cross-entropy kernel relies on a <b>256-entry FP8 E4M3 lookup table</b>{" "}
          in shared memory. Because each logit is an 8-bit E4M3 byte, each row
          evaluates <code>exp(A · σ(s) − A)</code> once for the 256 possible
          values and looks up the rest. Adding a per-column weight{" "}
          <code>col_logw[j]</code> breaks the 256-entry table and adds another
          HBM read per logit.
        </p>
        <p>
          In{" "}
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
          </a>
          , we split each microbatch into{" "}
          <b>2 chunks of 24,576 rows at width P = 12,288</b> and arrange each
          chunk&apos;s candidates into two contiguous, 8-aligned bands. Columns{" "}
          <code>[0 .. num_exact − 1]</code> have weight 1.0, and columns{" "}
          <code>[num_exact .. 12,287]</code> are a uniform without-replacement
          tail sample. On the host prep thread (overlapped with the previous GPU
          step), we track token frequencies and select the top{" "}
          <code>12,288</code> tokens in <code>O(V)</code> using{" "}
          <code>np.argpartition</code> (~5× faster than <code>argsort</code>).
          Each chunk includes all of its targets plus the CPLM{" "}
          <code>&lt;copy&gt;</code> token (<code>50257</code>), rounds{" "}
          <code>num_exact</code> up to a multiple of 8 (default{" "}
          <code>6,144</code>), fills any remaining exact slots from the
          top-frequency list, and samples <code>6,144</code> tail tokens from
          the rest. Every tail column shares a single scalar weight:{" "}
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
            Because <code>num_exact</code> is a multiple of 8, every 8-byte load
            in the LUT CUDA kernel is either all-exact or all-tail. Splitting
            49,152 rows into two 24,576-row chunks keeps backward below{" "}
            <code>MIN_ROWS = 32,768</code> so it stays on exact dense{" "}
            <code>dW</code>.
          </figcaption>
        </figure>

        <p>
          With <code>num_exact % 8 == 0</code>, no 8-byte <code>uint2</code>{" "}
          load crosses the exact/tail boundary. Pass 1 sums 8 lookups from{" "}
          <code>lut_e</code> into <code>csum</code> and applies one select:{" "}
          <code>(idx &lt; num_exact) ? csum : csum * tail_w</code>. Pass 2 keeps
          two 256-entry E5M2 gradient tables in shared memory (
          <code>lut_g4</code> for exact columns and <code>lut_gt4</code> scaled
          by <code>tail_w</code> for tail columns) and chooses the pointer once
          per 8-byte store. Extra HBM reads per chunk: two floats (8 bytes).
        </p>
        <p>
          Because each chunk has <code>24,576 &lt; 32,768</code> rows,{" "}
          <code>lm_head</code> backward stays on dense FP8 GEMMs across all
          49,152 tokens while halving the logit projection width (
          <code>24,576 → 12,288</code>). One Triton kernel (
          <code>sampled_densify2</code>,{" "}
          <code>BLOCK_R=64, BLOCK_V=128, num_warps=8</code>) scatter-adds both{" "}
          <code>[D, 12288]</code> chunk gradients directly into the full{" "}
          <code>[D, 50304]</code> BF16 gradient tensor.
        </p>
        <p>
          We also tested <code>3 × 16,384 @ P = 8,192</code> (
          <code>exact = 5,120</code>, <code>tail_w = 14.71</code>), which was a
          bit faster in Stage 2c but had higher variance. Doubling the tail
          sample to <code>2 × 24,576 @ P = 12,288</code> (
          <code>tail_w = 7.1875</code>) beat it on <b>6 / 6 paired seeds</b> by{" "}
          <b>−1.29 mnats</b> (<code>3.27902 → 3.27773</code>, paired{" "}
          <i>t</i> = −5.38, <i>p</i> = 0.0014) while still saving nearly 200 ms
          in Stage 2c vs. <code>#414</code>.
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
            Six paired seeds comparing Stage 2c chunk shapes. Switching from{" "}
            <code>3 × 16,384 @ P = 8,192</code> (<code>tail_w = 14.71</code>) to{" "}
            <code>2 × 24,576 @ P = 12,288</code> (<code>tail_w = 7.19</code>)
            lowered loss on all 6 seeds by −0.62 to −2.11 mnats.
          </figcaption>
        </figure>
      </section>

      <section id="cooldown">
        <h2 className="section-head">
          2. Stage-4 Linear LR Cooldown (0.30 → 0.18)
        </h2>
        <p>
          In <code>PR #414</code>, the learning rate decays to{" "}
          <code>LR_FLOOR = 0.30</code> at step 1,029 (the end of Stage 3) and
          stays flat at <code>0.30</code> through all 20 steps of Stage 4. Right
          at step 1,029, <code>embed</code> and <code>lm_head</code> untie and
          the batch size drops from 20 to 8, so gradient noise increases right
          before final validation.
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
          , we keep <code>LR_FLOOR = 0.30</code> unchanged through Stage 3 and
          decay linearly from <code>0.30</code> to <code>0.18</code> over the 20
          Stage-4 steps. On seed 0 that reduced validation loss by{" "}
          <b>−0.48 mnats</b> (<code>3.27785 → 3.27737</code>) with no change in
          runtime.
        </p>
      </section>

      <section id="kernels">
        <h2 className="section-head">3. Six Kernel Changes</h2>
        <aside data-n="4">
          Each kernel change was timed inside CUDA graphs on a single H100 and
          verified for bit-exact (or FP8-equivalent) parity before going into
          the 8-GPU run.
        </aside>
        <p>
          The remaining speedups come from six zero-loss kernel changes in the
          Stage 0 to 4 CUDA graphs.<sup>4</sup>
        </p>

        <h3>3.1 Fused transpose-densify (sampled_densify_t)</h3>
        <p>
          On the 565 sampled-head steps in Stages 0, 1, and 2a–b,{" "}
          <code>sampled_head_wg</code> accumulates the gradient in{" "}
          <code>[P, D]</code> FP32. <code>PR #414</code> wrote that buffer out,
          ran <code>transpose_copy</code> into a <code>[D, P]</code> BF16
          intermediate, and then ran <code>sampled_densify</code> into{" "}
          <code>[D, 50304]</code> BF16.{" "}
          <a
            href={`${FORK_COMMIT_URL}/track_1_short/perf/kernels/sampled_cross_entropy.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            sampled_densify_t
          </a>{" "}
          (<code>BLOCK_R=64, BLOCK_V=128, num_warps=8, num_stages=3</code>)
          gathers active rows along <code>D</code>, casts to BF16 and transposes
          in registers with <code>tl.trans</code>, and stores straight into{" "}
          <code>[D, V]</code>, removing the intermediate buffer and the{" "}
          <code>transpose_copy</code> call.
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
          , <code>PR #414</code> ran three Triton kernels:
          <code>_negative_add</code> (reading <code>X</code>),{" "}
          <code>_copy_add</code> (reading <code>X</code> again), and{" "}
          <code>_advance[(1,)]</code> to increment the sampling counter. On
          Stages 2 and 3, <code>_negative_copy_add</code> (
          <code>BT=32, BD=128, num_warps=2</code>) reads each tile of{" "}
          <code>X</code> once, handles both <code>&lt;copy&gt;</code> and MTP
          targets, skips <code>PPOS/G</code> loads when{" "}
          <code>prefix_weight == 0</code>, and increments <code>COUNTER</code>{" "}
          from CTA <code>(0, 0)</code>. On Stage 1, <code>_negative_add</code>{" "}
          stays separate to avoid register pressure while{" "}
          <code>_copy_add_advance</code> absorbs the counter increment.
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
          , forward, <code>dQ</code>, and <code>dK</code> all used{" "}
          <code>(BM=64, BN=64, num_warps=4, num_stages=3)</code>. Forward and{" "}
          <code>dQ</code> parallelize over queries and loop over keys, so using{" "}
          <code>(BM=64, BN=128, num_warps=4, num_stages=2)</code> halves the
          inner loop count. <code>dK</code> parallelizes over keys, so keeping{" "}
          <code>BN=64</code> preserves its grid size.
        </p>

        <h3>3.4 MoE dispatch block size and warp count</h3>
        <p>
          In{" "}
          <a
            href={`${FORK_COMMIT_URL}/track_1_short/perf/kernels/moe_mlp.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            perf/kernels/moe_mlp.py
          </a>
          , lowering <code>DISPATCH_BLOCK</code> from <code>1024</code> to{" "}
          <code>256</code> (with a power-of-2 fallback so{" "}
          <code>num_blocks &lt;= 512</code>) increases dispatch CTA parallelism
          4×. Raising <code>num_warps</code> from 4 to 8 on{" "}
          <code>_grad_gather_quant_kernel</code> and{" "}
          <code>_dx_combine_kernel</code> improves memory latency hiding with
          bit-exact results. We also pass <code>write_col=False</code> in local
          MoE FP8 refresh to skip writing an unused column cache.
        </p>

        <h3>3.5 Sequential wide QKV-RoPE backward (qk_dim = 128)</h3>
        <p>
          On layers 3 and 10 (<code>qk_dim = 128</code>), the backward kernel in{" "}
          <a
            href={`${FORK_COMMIT_URL}/track_1_short/perf/kernels/qkv_rope.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            perf/kernels/qkv_rope.py
          </a>{" "}
          held Q, K, and V live in registers at once and spilled to local
          memory. <code>_qkv_norm_rope_pack_fp8_backward_wide_kernel</code>{" "}
          loads rotary factors once and processes Q, K, and V sequentially per{" "}
          <code>BLOCK_T = 32</code> tile, writing each FP8 output before moving
          to the next. That cuts live registers roughly in half, runs cleanly at
          4 warps with no spills, and matches the original FP8 outputs
          bit-for-bit.
        </p>

        <h3>3.6 ANVIL moe_bank persistent TMA path</h3>
        <p>
          In{" "}
          <a
            href={`${FORK_COMMIT_URL}/track_1_short/optim/anvil.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            optim/anvil.py
          </a>
          , banks with <code>split_baddbmm = True</code> run ANVIL&apos;s four
          Newton–Schulz steps through the fused persistent TMA kernel{" "}
          <code>gemm_xb_add</code> without copying <code>X</code> each step;
          otherwise they fall back to cuBLAS <code>baddbmm</code> with defensive
          copies. Because <code>SPLIT_BADDBMM_MIN_ROWS = 1024</code> used strict{" "}
          <code>&gt;</code>, the <code>1024 × 768</code> <code>moe_bank</code>{" "}
          missed by one row. Changing <code>&gt;</code> to <code>&gt;=</code>{" "}
          saves ~20 ms per run.
        </p>
      </section>

      <section id="systems">
        <h2 className="section-head">
          4. Systems and Overlap (PR #415 &amp; PR #383)
        </h2>
        <aside data-n="5">
          These changes are adapted from <code>PR #415</code> (
          <code>@unnir</code>) and <code>PR #383</code> (
          <code>@rndm-jpg</code>) to work with the stratified CPLM chunks and
          sealed CUDA graphs.
        </aside>
        <p>
          We also pulled in several systems improvements from open PRs{" "}
          <code>#415</code> and <code>#383</code>.<sup>5</sup>
        </p>
        <p>
          On sampled steps (including both Stage-2c chunks),{" "}
          <code>_gather_dual_fp8_kernel</code> in{" "}
          <a
            href={`${FORK_COMMIT_URL}/track_1_short/sampled_softmax.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            sampled_softmax.py
          </a>{" "}
          gathers FP8 candidate rows and writes both <code>(P, D)</code> and{" "}
          <code>(D, P)</code> layouts in one pass. On window transitions,{" "}
          <code>_yarn_build_rows_kernel</code> (
          <a
            href={`${FORK_COMMIT_URL}/track_1_short/model/attention.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            model/attention.py
          </a>
          ) rebuilds rotary tables in one Triton kernel, and a 16-slot pinned
          host ring buffer in{" "}
          <a
            href={`${FORK_COMMIT_URL}/track_1_short/model/gpt.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            model/gpt.py
          </a>{" "}
          copies SSMax window caps asynchronously into graph buffers.
        </p>
        <p>
          After step 1,049,{" "}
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
          build the BPE canonical mask directly into bit-packed{" "}
          <code>uint8</code> on rank 0 and broadcast it asynchronously to ranks
          1 to 7. At the same time,{" "}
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
          compute squared weight norms per 1/8 shard, sum them in one{" "}
          <code>all_reduce</code>, rescale on GPU without <code>.tolist()</code>
          , and overlap the async <code>all_gather_into_tensor</code> calls with
          the canonical mask broadcast. In <code>ngram_table.py</code>,{" "}
          <code>eval_pulls</code> also runs asynchronously on its own process
          group.
        </p>

        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/work/img/nanogpt-stage-timing.png"
            alt="Same-node 8xH100 stage-by-stage timing breakdown versus PR #414 across warmup, Stage 0, Stage 1, Stage 1-2 transition, Stage 2c Stratified CPLM, and Post-Step."
            width={2970}
            height={1122}
          />
          <figcaption>
            Same-node stage breakdown against untouched <code>PR #414</code>:
            148 ms saved through step 600, the largest drop in Stage 2c (steps
            850 to 975) from Stratified CPLM, and ~50 ms saved after step 1,049
            from overlapped post-step shipping.
          </figcaption>
        </figure>
      </section>

      <section id="reproduce">
        <h2 className="section-head">5. Reproduce and Logs</h2>
        <p>
          The submission is{" "}
          <a href={PR_URL} target="_blank" rel="noopener noreferrer">
            PR #416 on KellerJordan/modded-nanogpt
          </a>{" "}
          (commit <code>92b9ad6</code> on top of <code>#414</code>):
        </p>
        <pre>{`git clone https://github.com/Steve8323/modded-nanogpt.git
cd modded-nanogpt
git checkout 92b9ad6
python3 data/cached_fineweb10B.py 8
torchrun --standalone --nproc_per_node=8 train_gpt.py`}</pre>
        <p>
          All 26 raw <code>logs/&lt;uuid&gt;.txt</code> files (21 unseeded runs
          of <code>92b9ad6</code> and 5 runs of <code>#414</code>) are in{" "}
          <code>records/track_1_short/2026-12-02_StratifiedCPLM/</code> on{" "}
          <a href={PR_URL} target="_blank" rel="noopener noreferrer">
            PR #416
          </a>
          . Earlier ablation scripts and JSON logs are in{" "}
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
            Steve8323/modded-nanogpt-sota
          </a>
          .
        </p>

        <h3>All 21 Unseeded Official PR Runs (Commit 92b9ad6)</h3>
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
                    <td>{right ? right.run : ""}</td>
                    <td>{right ? `${right.time} s` : ""}</td>
                    <td
                      className={
                        right && Number(right.loss) < 3.28 ? "ok" : ""
                      }
                    >
                      {right ? right.loss : ""}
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
          Container notes: C1 was preempted after 2 runs (1 × <code>#414</code>{" "}
          at <code>29.941 s / 3.2775</code>, 1 × <code>92b9ad6</code> at{" "}
          <code>29.612 s / 3.2793</code>). C2 ran 4 interleaved rounds (4 ×{" "}
          <code>#414</code>, 12 × <code>92b9ad6</code>), with host stalls in
          steps 1 to 25 on <code>r1_base414</code> (<code>30.678 s</code>) and{" "}
          <code>r3_cand0</code> (<code>29.999 s</code>). C3 ran 8 unseeded runs
          of <code>92b9ad6</code> (<code>29.366 s</code> mean, 8/8 below 3.28)
          before preemption. Every completed run across C1, C2, and C3 is
          included above.
        </p>
      </section>
    </WorkArticleShell>
  );
}
