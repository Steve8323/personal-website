import type { Metadata } from "next";
import WorkArticleShell, { type TocItem } from "@/components/work/WorkArticleShell";

const PR_URL = "https://github.com/KellerJordan/modded-nanogpt/pull/416";
const REPO_URL = "https://github.com/Steve8323/modded-nanogpt-sota";

export const metadata: Metadata = {
  title: "The NanoGPT Record · Steve Hou",
  description:
    "Training GPT-2 to target accuracy in 29.46 seconds on 8 H100 GPUs (PR #416), roughly half a second faster than the previous Modded-NanoGPT record.",
};

const TOC: TocItem[] = [
  { id: "results", label: "Results" },
  { id: "word-prediction", label: "Faster Word Prediction" },
  { id: "cooldown", label: "End-of-Run Cooldown" },
  { id: "gpu-work", label: "Removing Wasted GPU Work" },
  { id: "parallel-work", label: "Background Work in Parallel" },
  { id: "reproduce", label: "Code & Run Logs" },
];

const OFFICIAL_RUNS = [
  { run: "Batch 2 · Run 1", time: "29.463", loss: "3.2763" },
  { run: "Batch 2 · Run 2", time: "29.399", loss: "3.2778" },
  { run: "Batch 2 · Run 3", time: "29.414", loss: "3.2841" },
  { run: "Batch 2 · Run 4", time: "29.558", loss: "3.2822" },
  { run: "Batch 2 · Run 5", time: "29.490", loss: "3.2782" },
  { run: "Batch 2 · Run 6", time: "29.457", loss: "3.2758" },
  { run: "Batch 2 · Run 7", time: "29.999", loss: "3.2756" },
  { run: "Batch 2 · Run 8", time: "29.530", loss: "3.2771" },
  { run: "Batch 2 · Run 9", time: "29.472", loss: "3.2787" },
  { run: "Batch 2 · Run 10", time: "29.536", loss: "3.2790" },
  { run: "Batch 2 · Run 11", time: "29.491", loss: "3.2781" },
  { run: "Batch 2 · Run 12", time: "29.382", loss: "3.2821" },
  { run: "Batch 3 · Run 1", time: "29.430", loss: "3.2773" },
  { run: "Batch 3 · Run 2", time: "29.387", loss: "3.2779" },
  { run: "Batch 3 · Run 3", time: "29.354", loss: "3.2752" },
  { run: "Batch 3 · Run 4", time: "29.354", loss: "3.2791" },
  { run: "Batch 3 · Run 5", time: "29.343", loss: "3.2778" },
  { run: "Batch 3 · Run 6", time: "29.353", loss: "3.2794" },
  { run: "Batch 3 · Run 7", time: "29.341", loss: "3.2750" },
  { run: "Batch 3 · Run 8", time: "29.364", loss: "3.2760" },
  { run: "Batch 1 · Run 1", time: "29.612", loss: "3.2793" },
];

export default function NanoGptSpeedrunPage() {
  return (
    <WorkArticleShell toc={TOC} trackLabel="Leaf Labs · AI Research">
      <h1>The NanoGPT Record</h1>
      <p className="sub">
        Training GPT-2 to target accuracy in 29.46 seconds on 8 H100 GPUs (PR
        #416)
      </p>
      <p className="date">
        December 2026 ·{" "}
        <a href={PR_URL} target="_blank" rel="noopener noreferrer">
          PR #416 on KellerJordan/modded-nanogpt →
        </a>{" "}
        ·{" "}
        <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
          Full code &amp; ablation logs (MIT) →
        </a>
      </p>

      <section id="results">
        <aside data-n="1">
          Every run used 8 H100 GPUs on Modal with default settings, no special
          compiler flags, and no dropped runs.
        </aside>
        <p>
          <a
            href="https://github.com/KellerJordan/modded-nanogpt"
            target="_blank"
            rel="noopener noreferrer"
          >
            Modded-NanoGPT Track-1 Short
          </a>{" "}
          is a speedrun benchmark: train a 124-million-parameter GPT-2 language
          model from scratch on web text across 8 H100 GPUs until its validation
          loss lands statistically below <b>3.28</b> (<code>p &lt; 0.01</code>).
        </p>
        <p>
          Building on the previous fastest submission (PR #414, 29.86 seconds),
          I submitted{" "}
          <a href={PR_URL} target="_blank" rel="noopener noreferrer">
            PR #416
          </a>
          . Across 21 unseeded runs, training averages <b>29.46 seconds</b>{" "}
          while clearing the 3.28 target (<code>p = 0.0012</code>) and using
          about 1.3 GB less reserved GPU memory.<sup>1</sup> Run back-to-back
          against PR #414 on the same machine, it was roughly half a second
          faster. All detailed numbers are in the charts and tables below.
        </p>

        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/work/img/nanogpt-cert-summary.png"
            alt="Paired 8xH100 speed comparison against PR #414 and 14 held-out validation losses below 3.28."
            width={2992}
            height={1188}
          />
          <figcaption>
            Earlier paired check of the same training setup before trimming the
            PR diff. Left: two back-to-back comparisons against PR #414 on the
            same machine. Right: 14 held-out seeds all landing below 3.28. The
            21 official PR #416 runs are in the tables below. Click any figure
            to zoom.
          </figcaption>
        </figure>

        <aside data-n="2">
          Cloud H100 machines drift by a couple hundred milliseconds as they
          warm up, so we alternated runs of PR #414 and our branch on the exact
          same node to measure the true speedup.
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
                <td>PR #414 interleaved on our node</td>
                <td>4</td>
                <td>30.103 ± 0.385 s</td>
                <td>3.27725 ± 0.00108</td>
                <td>0.00729 (4/4)</td>
              </tr>
              <tr className="hi">
                <td>PR #416, all unseeded runs</td>
                <td>21</td>
                <td>29.463 ± 0.146 s</td>
                <td>3.27819 ± 0.00238</td>
                <td>0.00116 (18/21)</td>
              </tr>
              <tr>
                <td>PR #416, same-node interleaved</td>
                <td>12</td>
                <td>29.516 ± 0.162 s</td>
                <td>3.27875 ± 0.00271</td>
                <td>0.0692 (9/12)</td>
              </tr>
              <tr className="hi">
                <td>PR #416, follow-up batch</td>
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
          All 26 raw run logs are committed in{" "}
          <a href={PR_URL} target="_blank" rel="noopener noreferrer">
            PR #416
          </a>{" "}
          under <code>records/track_1_short/2026-12-02_StratifiedCPLM/</code>.
          <sup>2</sup>
        </p>
      </section>

      <section id="word-prediction">
        <h2 className="section-head">1. A Better Shortcut for Predicting Words</h2>
        <aside data-n="3">
          This change only applies to the last 125 shortcut steps right before
          training switches over to scoring the full 50,000-word vocabulary.
        </aside>
        <p>
          At every training step, the model predicts the next word out of a
          50,000-word vocabulary. Scoring all 50,000 words on every step is
          expensive, so for most of training NanoGPT takes a shortcut: it scores
          a smaller subset of words (the right answer plus a sample of other
          words) and only switches to the full vocabulary near the end.
          <sup>3</sup>
        </p>
        <p>
          Right before that switch, the previous record scored about 24,000
          words per step without correcting for the 26,000 words it skipped.
          That caused two problems. First, ignoring half the vocabulary skewed
          the model&apos;s probability estimates right before full-vocabulary
          training began. Second, because each training batch was large, the
          backward pass also dropped down to a rough 1-in-4 approximation when
          updating the output weights, adding extra noise.
        </p>
        <p>
          A well-known way to fix skewed probabilities is importance weighting
          (used in PR #403): keep common words exact and upweight a random
          sample of rare words to stand in for the ones you skipped. The catch
          is that NanoGPT&apos;s scoring step is only fast because it
          precomputes a tiny 256-value lookup table so the GPU does not have to
          recompute slow exponential math for every word. Giving each word its
          own individual weight breaks that lookup table.
        </p>
        <p>
          Our fix is simple. We split each batch into two smaller halves and cut
          the word list in half (down to about 12,000 words), organized into two
          clean groups. The first half holds every correct answer in the batch
          plus the most common words, all scored with exact weight 1. The second
          half is a uniform random sample of the remaining rarer words, all
          sharing a single correction weight (about 7.2). Because the entire
          second half shares one weight instead of thousands of different ones,
          the fast 256-value lookup table still works with almost no overhead.
          And because each batch half is small enough to stay on exact weight
          updates, we eliminate the 1-in-4 approximation while running at half
          the width.
        </p>

        <figure>
          <svg
            className="diag"
            viewBox="0 0 860 305"
            role="img"
            aria-label="Splitting the 50,000-word prediction step into two smaller batch halves with exact common words and one shared correction weight for rare words"
          >
            <text x="20" y="26" className="ok">
              Splitting the final shortcut steps into two smaller, narrower halves
            </text>
            <text x="20" y="45" className="m">
              One shared correction weight keeps the fast lookup table intact while cutting width in half
            </text>

            <rect x="20" y="64" width="405" height="50" rx="5" fill="#0F261B" stroke="#3FAE74" strokeWidth="1.5" />
            <text x="34" y="85" className="ok">
              First Half: Exact Words (6,144)
            </text>
            <text x="34" y="103" className="m">
              Every answer in the batch + most common words (weight = 1.0)
            </text>

            <rect x="430" y="64" width="410" height="50" rx="5" fill="#181833" stroke="#8C87F0" strokeWidth="1.5" />
            <text x="444" y="85" fill="#B6B2FF" fontWeight="600">
              Second Half: Random Rare Words (6,144)
            </text>
            <text x="444" y="103" className="m">
              Uniform random sample of remaining words (shared weight = 7.19)
            </text>

            <line x1="220" y1="114" x2="220" y2="142" stroke="#3FAE74" strokeWidth="1.5" />
            <line x1="635" y1="114" x2="635" y2="142" stroke="#8C87F0" strokeWidth="1.5" />

            <rect x="20" y="142" width="820" height="72" rx="6" fill="#0C141E" stroke="#2A3C4E" strokeWidth="1.3" />
            <text x="34" y="164" className="ok">
              Fast 256-Value Lookup-Table Scoring
            </text>
            <text x="34" y="184">
              First half uses the normal table (exact weight 1.0)
            </text>
            <text x="34" y="203">
              Second half uses the same table scaled by one shared number (7.19)
            </text>

            <line x1="430" y1="214" x2="430" y2="238" stroke="#E5B85B" strokeWidth="1.5" />

            <rect x="20" y="238" width="430" height="50" rx="5" fill="#1C190F" stroke="#E5B85B" strokeWidth="1.3" />
            <text x="34" y="259" fill="#E5B85B" fontWeight="600">
              Smaller Batch Halves = Exact Weight Updates
            </text>
            <text x="34" y="277" className="m">
              Drops the noisy 1-in-4 approximation while running at half width
            </text>

            <line x1="450" y1="263" x2="478" y2="263" stroke="#3FAE74" strokeWidth="1.5" />

            <rect x="478" y="238" width="362" height="50" rx="5" fill="#0F261B" stroke="#3FAE74" strokeWidth="1.3" />
            <text x="492" y="259" className="ok">
              Single Combined Write-Back
            </text>
            <text x="492" y="277" className="m">
              Both halves merge directly into the full 50,000-word update
            </text>
          </svg>
          <figcaption>
            Keeping all rare sampled words in one contiguous half with a single
            shared weight preserves the fast lookup table, while halving the
            batch size keeps output weight updates exact.
          </figcaption>
        </figure>

        <p>
          We also tested splitting into three even narrower pieces, which ran
          slightly faster, but sampling fewer rare words forced a much larger
          correction weight (nearly 15×) and made training noisier. Keeping two
          halves beat three pieces on every paired test run while still saving
          nearly 200 milliseconds.
        </p>

        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/work/img/nanogpt-chunking-win.png"
            alt="Paired 6-seed comparison showing 2 halves beating 3 thirds on every seed."
            width={2596}
            height={1122}
          />
          <figcaption>
            Six paired seeds comparing two halves against three narrower pieces.
            Cutting the correction weight in half improved validation loss on
            every seed.
          </figcaption>
        </figure>
      </section>

      <section id="cooldown">
        <h2 className="section-head">2. Cooling the Learning Rate at the End</h2>
        <p>
          In PR #414, the learning rate flattens out at 30% of its peak for the
          final 20 steps of training, right when the input and output word
          tables separate and the batch size drops sharply. Leaving the earlier
          schedule untouched and gently tapering the learning rate from 30% down
          to 18% over those last 20 steps nudges final validation loss lower at
          no runtime cost.
        </p>
      </section>

      <section id="gpu-work">
        <h2 className="section-head">3. Removing Wasted GPU Work</h2>
        <aside data-n="4">
          Every change here produces numerically identical math and was tested
          on its own before going into the full 8-GPU runs.
        </aside>
        <p>
          The rest of our speedup came from six cleanups that do the exact same
          math with fewer trips to GPU memory:<sup>4</sup>
        </p>
        <ul>
          <li>
            <b>Combining three memory passes into one:</b> During the
            word-shortcut steps, the old code saved updates to memory, reshaped
            them in a second pass, and placed them into the full vocabulary in a
            third. Doing the reshape and placement in one step cuts out an extra
            memory round-trip on over half of training.
          </li>
          <li>
            <b>Reading layer outputs once instead of twice:</b> Two small
            bookkeeping updates at the end of each output step were reading the
            same layer outputs back to back, followed by a separate step-counter
            update. Merging them reads the data once and skips unused lookups.
          </li>
          <li>
            <b>Matching block sizes to each direction of copy-attention:</b> The
            forward pass and backward pass of the copy-attention layer split
            work across the GPU differently. Giving each direction its own block
            shape reduces loop overhead in one direction without leaving cores
            idle in the other.
          </li>
          <li>
            <b>Spreading expert-routing work more evenly:</b> The model routes
            words to small specialized sub-networks in several layers. Breaking
            that routing step into smaller pieces gives more GPU cores work at
            once, and skipping an unused duplicate copy saves memory bandwidth.
          </li>
          <li>
            <b>Avoiding on-chip memory overflow on the widest layers:</b> Two
            attention layers are twice as wide as the rest, and updating all
            three of their projections simultaneously overflowed fast on-chip
            memory into slower memory. Updating those three pieces one after
            another fits cleanly on-chip with identical results.
          </li>
          <li>
            <b>A one-character threshold fix in the optimizer:</b> The optimizer
            had a faster path reserved for weight tables taller than 1,024 rows.
            The expert weight table was <i>exactly</i> 1,024 rows tall, so it
            missed the fast path by one row and fell back to making extra copies
            every step. Changing <code>&gt;</code> to <code>&gt;=</code> saved
            about 20 milliseconds on its own.
          </li>
        </ul>
      </section>

      <section id="parallel-work">
        <h2 className="section-head">4. Doing Background Work in Parallel</h2>
        <aside data-n="5">
          Adapted from community submissions PR #415 (@unnir) and PR #383
          (@rndm-jpg) to fit cleanly alongside our changes.
        </aside>
        <p>
          We also folded in several systems improvements from open community PRs
          (#415 and #383) so the GPUs spend less time waiting on housekeeping
          work.<sup>5</sup> During training, gathering and reshaping output
          weights now happens in one pass, position tables rebuild directly on
          the GPU, and attention window updates transfer from the CPU in the
          background instead of pausing training.
        </p>
        <p>
          Right after the final training step (before validation begins), the
          GPUs used to pause while building a token mask on every card and
          averaging final weights one step at a time. Now one GPU builds a
          compact mask and shares it in the background while all 8 GPUs average
          and combine their weights at the same time.
        </p>

        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/work/img/nanogpt-stage-timing.png"
            alt="Stage-by-stage time saved against PR #414 on the same 8xH100 node."
            width={2970}
            height={1122}
          />
          <figcaption>
            Stage-by-stage time saved against untouched PR #414 on the same
            8-GPU machine.
          </figcaption>
        </figure>
      </section>

      <section id="reproduce">
        <h2 className="section-head">5. Code and Raw Run Logs</h2>
        <p>
          The full implementation and all 26 raw run logs live in{" "}
          <a href={PR_URL} target="_blank" rel="noopener noreferrer">
            PR #416 on KellerJordan/modded-nanogpt
          </a>
          . To run it on 8 H100 GPUs:
        </p>
        <pre>{`git clone https://github.com/Steve8323/modded-nanogpt.git
cd modded-nanogpt
git checkout 92b9ad6
python3 data/cached_fineweb10B.py 8
torchrun --standalone --nproc_per_node=8 train_gpt.py`}</pre>
        <p>
          Earlier ablation scripts and summaries are archived in{" "}
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
            Steve8323/modded-nanogpt-sota
          </a>
          .
        </p>

        <h3>All 21 Unseeded Official PR Runs</h3>
        <div className="tablewrap">
          <table>
            <thead>
              <tr>
                <th>Run</th>
                <th>Train Time</th>
                <th>Val Loss</th>
                <th>Run</th>
                <th>Train Time</th>
                <th>Val Loss</th>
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
                <td>Below 3.28 (18/21)</td>
                <td>t = −3.488</td>
                <td>p = 0.00116</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="small">
          All completed runs across all three Modal batches are included above
          with none dropped. Batches 1 and 3 were interrupted mid-way by cloud
          preemption after 1 and 8 candidate runs respectively; Batch 2
          completed all 4 interleaved rounds against PR #414.
        </p>
      </section>
    </WorkArticleShell>
  );
}
