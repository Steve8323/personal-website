import type { Metadata } from "next";
import WorkArticleShell, { type TocItem } from "@/components/work/WorkArticleShell";

const PR_URL = "https://github.com/KellerJordan/modded-nanogpt/pull/416";
const REPO_URL = "https://github.com/Steve8323/modded-nanogpt-sota";
const FORK_COMMIT_URL =
  "https://github.com/Steve8323/modded-nanogpt/blob/92b9ad6";

export const metadata: Metadata = {
  title: "The NanoGPT Record · Steve Hou",
  description:
    "Modded-NanoGPT Track-1 Short in 29.46 seconds on 8×H100 (PR #416) using stratified lookup-table softmax, a short end-of-run cooldown, and H100 kernel cleanups.",
};

const TOC: TocItem[] = [
  { id: "results", label: "Results" },
  { id: "stratified-cplm", label: "Stratified Softmax" },
  { id: "cooldown", label: "End-of-Run Cooldown" },
  { id: "kernels", label: "Kernel Cleanups" },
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
          Run on 8×H100 80GB HBM3 on Modal with default settings (no environment
          flags, no extra compiler flags, and no dropped runs).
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
          , the goal is to train a 124M GPT-2 model on FineWeb across 8 H100s
          until validation loss is statistically below <b>3.28</b> (
          <code>p &lt; 0.01</code>).
        </p>
        <p>
          Building on <code>PR #414</code> (29.86 s), I submitted{" "}
          <a href={PR_URL} target="_blank" rel="noopener noreferrer">
            PR #416
          </a>
          . Across 21 unseeded runs, training averages <b>29.46 seconds</b> with
          validation loss safely below the target (<code>p = 0.0012</code>) and
          about 1.3 GB less reserved GPU memory.<sup>1</sup> On the same box
          interleaved directly against <code>PR #414</code>, it ran roughly 0.4
          to 0.6 seconds faster depending on warmup. The full breakdown is in
          the chart and table below.
        </p>

        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/work/img/nanogpt-cert-summary.png"
            alt="Paired 8xH100 certification showing -414.5 ms speed delta vs PR #414 and 14/14 held-out seeds below 3.28."
            width={2992}
            height={1188}
          />
          <figcaption>
            Earlier paired check of the same training code before trimming the
            PR diff. Left: two same-node pairs against PR #414. Right: 14
            held-out seeds below 3.28. Official PR #416 unseeded runs are in the
            table below. Click any figure to zoom.
          </figcaption>
        </figure>

        <aside data-n="2">
          Cloud H100 nodes drift by a couple hundred milliseconds as they warm
          up, so we interleaved untouched <code>PR #414</code> and our branch on
          the same node to measure the speedup cleanly.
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
          All 26 raw run logs are committed in{" "}
          <a href={PR_URL} target="_blank" rel="noopener noreferrer">
            PR #416
          </a>{" "}
          under <code>records/track_1_short/2026-12-02_StratifiedCPLM/</code>.
          <sup>2</sup>
        </p>
      </section>

      <section id="stratified-cplm">
        <h2 className="section-head">
          1. Stratified Softmax with a Lookup Table
        </h2>
        <aside data-n="3">
          This change only applies to the last third of Stage 2 (125 steps right
          before training switches to the full 50k vocabulary).
        </aside>
        <p>
          Most of the speedup comes from how the last 125 sampled-softmax steps
          compute the output layer.<sup>3</sup> In <code>PR #414</code>, those
          steps approximate the 50k-word vocabulary using 24k unweighted
          candidates across a 49k-token batch. That causes two issues: summing
          unweighted probabilities over less than half the vocabulary biases the
          loss right before full-vocabulary training starts, and the large batch
          pushes the backward pass past a row threshold where it switches from
          exact matrix multiplies to noisy 1-in-4 row sampling.
        </p>
        <p>
          Importance-weighted sampling (from <code>PR #403</code>) fixes the
          bias by keeping common words exact and upweighting a random sample of
          rare words. The catch is that NanoGPT&apos;s cross-entropy kernel gets
          its speed from a 256-entry FP8 lookup table in shared memory. Because
          each logit is a single 8-bit FP8 value, the kernel only computes the
          exponential on 256 possible inputs and looks up the rest. Giving every
          token its own weight breaks that lookup table and adds extra memory
          reads.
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
          , we split the batch into two smaller chunks and halve the candidate
          width to 12,288 tokens, organized into two clean halves. The first
          half holds exact tokens (every target in the chunk, the copy token,
          and the most frequent words) at weight 1. The second half is a uniform
          random sample of the remaining vocabulary, all sharing one single tail
          weight (about 7.19).
        </p>

        <figure>
          <svg
            className="diag"
            viewBox="0 0 860 305"
            role="img"
            aria-label="Contiguous 8-aligned stratified candidate layout feeding dual 256-entry FP8 LUT CUDA cross-entropy kernel and exact dense dW"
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
            Keeping the exact/tail split on an 8-element boundary preserves the
            256-entry lookup table while keeping each chunk small enough for
            exact head gradients.
          </figcaption>
        </figure>

        <p>
          Rounding the split point to a multiple of 8 means every vectorized
          load in the GPU kernel is either all exact or all tail, so the kernel
          keeps its fast lookup table using two 256-entry gradient tables in
          shared memory and just two extra floats per chunk. Splitting the batch
          in two also drops each chunk below the row-sampling cutoff, so the
          head backward pass stays exact while running at half the width, and
          both chunks scatter-add into the full gradient tensor in one pass.
        </p>
        <p>
          We tried an even narrower 3-chunk split first, which was slightly
          faster, but the larger tail weight added too much variance. The
          2-chunk split beat it on every paired seed while still saving nearly
          200 ms in Stage 2c.
        </p>

        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/work/img/nanogpt-chunking-win.png"
            alt="Paired 6-seed comparison showing 2 chunks at 12,288 width beating 3 chunks at 8,192 width on all 6 seeds."
            width={2596}
            height={1122}
          />
          <figcaption>
            Paired 6-seed comparison of Stage 2c chunk shapes. Cutting the tail
            weight in half with 2 chunks at width 12,288 improved validation
            loss on every seed.
          </figcaption>
        </figure>
      </section>

      <section id="cooldown">
        <h2 className="section-head">2. End-of-Run Learning Rate Cooldown</h2>
        <p>
          In <code>PR #414</code>, the learning rate flattens out at 0.30 for
          the final 20 steps, right when the input and output embeddings untie
          and the batch size drops. In{" "}
          <a
            href={`${FORK_COMMIT_URL}/track_1_short/schedule.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            schedule.py
          </a>
          , we leave the earlier schedule untouched and linearly cool the
          learning rate from 0.30 down to 0.18 over just those last 20 steps,
          lowering final validation loss slightly at zero runtime cost.
        </p>
      </section>

      <section id="kernels">
        <h2 className="section-head">3. Six Kernel Cleanups</h2>
        <aside data-n="4">
          Every kernel change was checked individually on a single H100 for
          numerical parity before going into the 8-GPU runs.
        </aside>
        <p>
          The rest of our own speedup comes from six lossless kernel fixes:
          <sup>4</sup>
        </p>
        <ul>
          <li>
            <b>Fused transpose and scatter</b> (
            <a
              href={`${FORK_COMMIT_URL}/track_1_short/perf/kernels/sampled_cross_entropy.py`}
              target="_blank"
              rel="noopener noreferrer"
            >
              sampled_cross_entropy.py
            </a>
            ): On sampled-head steps, <code>PR #414</code> wrote gradients out,
            transposed them in a second kernel, and scattered them into the full
            vocabulary in a third. We fused the transpose and scatter in
            registers, dropping the intermediate buffer and extra launch.
          </li>
          <li>
            <b>Merged head-gradient passes</b> (
            <a
              href={`${FORK_COMMIT_URL}/track_1_short/perf/kernels/sampled_head.py`}
              target="_blank"
              rel="noopener noreferrer"
            >
              sampled_head.py
            </a>
            ): Combined the negative-target gradient pass, the copy-token
            gradient pass, and the counter increment into one kernel so
            activations are read from memory once instead of twice, skipping
            unused prefix loads when their weight is zero.
          </li>
          <li>
            <b>Separate tile sizes for copy attention</b> (
            <a
              href={`${FORK_COMMIT_URL}/track_1_short/perf/kernels/cplm.py`}
              target="_blank"
              rel="noopener noreferrer"
            >
              cplm.py
            </a>
            ): Forward and query-gradient passes loop over keys, so wider key
            tiles cut inner loop overhead. The key-gradient pass parallelizes
            over keys instead, so keeping its narrower tiles preserves GPU
            utilization.
          </li>
          <li>
            <b>MoE routing parallelism and memory cache cleanup</b> (
            <a
              href={`${FORK_COMMIT_URL}/track_1_short/perf/kernels/moe_mlp.py`}
              target="_blank"
              rel="noopener noreferrer"
            >
              moe_mlp.py
            </a>
            ): Smaller dispatch blocks expose more parallel work during
            token-to-expert routing, higher warp counts hide memory latency in
            the backward gather/combine kernels, and local MoE FP8 refresh now
            skips writing an unused transposed copy.
          </li>
          <li>
            <b>Sequential backward on wide attention heads</b> (
            <a
              href={`${FORK_COMMIT_URL}/track_1_short/perf/kernels/qkv_rope.py`}
              target="_blank"
              rel="noopener noreferrer"
            >
              qkv_rope.py
            </a>
            ): The two widest attention layers held Q, K, and V in registers all
            at once and spilled to local memory. Processing Q, K, and V one
            after another cuts live registers roughly in half, removes the
            spills, and keeps bit-identical FP8 outputs.
          </li>
          <li>
            <b>One-character threshold fix in the optimizer</b> (
            <a
              href={`${FORK_COMMIT_URL}/track_1_short/optim/anvil.py`}
              target="_blank"
              rel="noopener noreferrer"
            >
              anvil.py
            </a>
            ): The MoE weight bank was exactly 1,024 rows tall and missed a
            strict <code>&gt; 1024</code> check by one row, falling back to a
            slower cuBLAS copy path. Changing <code>&gt;</code> to{" "}
            <code>&gt;=</code> puts it on the faster fused TMA kernel (~20 ms
            saved).
          </li>
        </ul>
      </section>

      <section id="systems">
        <h2 className="section-head">
          4. Systems and Overlap (PR #415 &amp; PR #383)
        </h2>
        <aside data-n="5">
          Adapted from <code>PR #415</code> (<code>@unnir</code>) and{" "}
          <code>PR #383</code> (<code>@rndm-jpg</code>) to work with the
          stratified chunks and CUDA graphs.
        </aside>
        <p>
          We also brought in several systems cleanups from open PRs{" "}
          <code>#415</code> and <code>#383</code>.<sup>5</sup> During training,
          sampled steps now gather and transpose FP8 weights in a single pass (
          <a
            href={`${FORK_COMMIT_URL}/track_1_short/sampled_softmax.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            sampled_softmax.py
          </a>
          ), rotary table rebuilds run in one GPU kernel (
          <a
            href={`${FORK_COMMIT_URL}/track_1_short/model/attention.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            attention.py
          </a>
          ), and window-cap updates copy asynchronously from pinned host memory
          (
          <a
            href={`${FORK_COMMIT_URL}/track_1_short/model/gpt.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            gpt.py
          </a>
          ).
        </p>
        <p>
          After the final training step, the canonical token mask is built
          bit-packed on rank 0 and broadcast asynchronously (
          <a
            href={`${FORK_COMMIT_URL}/track_1_short/canonical_mask_build.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            canonical_mask_build.py
          </a>
          ) while sharded weight-averaging norms are reduced, rescaled on GPU,
          and gathered in parallel (
          <a
            href={`${FORK_COMMIT_URL}/track_1_short/tail_average.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            tail_average.py
          </a>
          ,{" "}
          <a
            href={`${FORK_COMMIT_URL}/train_gpt.py`}
            target="_blank"
            rel="noopener noreferrer"
          >
            train_gpt.py
          </a>
          ).
        </p>

        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/work/img/nanogpt-stage-timing.png"
            alt="Same-node 8xH100 stage-by-stage timing breakdown versus PR #414."
            width={2970}
            height={1122}
          />
          <figcaption>
            Stage-by-stage time saved against untouched <code>PR #414</code> on
            the same 8×H100 node.
          </figcaption>
        </figure>
      </section>

      <section id="reproduce">
        <h2 className="section-head">5. Reproduce and Logs</h2>
        <p>
          Everything is in{" "}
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
          All 26 raw run logs (21 unseeded runs of our commit plus 5 baseline
          runs of <code>#414</code>) are in{" "}
          <code>records/track_1_short/2026-12-02_StratifiedCPLM/</code> on{" "}
          <a href={PR_URL} target="_blank" rel="noopener noreferrer">
            PR #416
          </a>
          . Earlier ablation scripts and JSON dumps live in{" "}
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
            Steve8323/modded-nanogpt-sota
          </a>
          .
        </p>

        <h3>Official PR Runs (Commit 92b9ad6, n = 21)</h3>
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
          All completed runs across all three Modal containers (C1, C2, C3) are
          included above, with none dropped. C1 and C3 were preempted mid-batch
          by Modal after 2 and 8 runs respectively; C2 completed all 4
          interleaved rounds against <code>#414</code>.
        </p>
      </section>
    </WorkArticleShell>
  );
}
