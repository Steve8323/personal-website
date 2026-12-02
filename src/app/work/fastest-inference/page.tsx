import type { Metadata } from "next";
import Link from "next/link";
import WorkArticleShell from "@/components/work/WorkArticleShell";
import ImpactCalculator from "@/components/work/ImpactCalculator";
import PoemTabs from "@/components/work/PoemTabs";

export const metadata: Metadata = {
  title: "Fastest GPU Inference in the World · Steve Hou",
  description:
    "How we synthesized a 9.3x speedup on Llama 3.1 8B — from 283 tok/s to 2,621 tok/s on a single NVIDIA B300 GPU, including poetry benchmarks, 5-gram loop blocking, TVP vs. KL, and an interactive decode latency calculator.",
};

export default function FastestInferencePage() {
  return (
    <WorkArticleShell trackLabel="Leaf Labs · AI Research">
      <h1>Fastest GPU Inference in the World</h1>
      <p className="sub">
        Synthesizing a 9.3× speedup on Llama 3.1 8B — 283 to 2,621 tokens per
        second on one NVIDIA B300
      </p>
      <p className="date">
        December 2026 ·{" "}
        <a
          href="https://github.com/Steve8323/fastest-gpu-inference"
          target="_blank"
          rel="noopener noreferrer"
        >
          Code &amp; docs on GitHub (MIT) →
        </a>{" "}
        ·{" "}
        <Link href="/work/pareto-benchmark">
          Pareto Benchmark →
        </Link>
      </p>

      <aside data-n="1">
        Third-party Llama 3.1 8B baselines from{" "}
        <a
          href="https://artificialanalysis.ai"
          target="_blank"
          rel="noopener noreferrer"
        >
          Artificial Analysis
        </a>
        : Cerebras WSE-3 (46,225 mm² wafer, 44 GB SRAM) at 1,936 tok/s,
        SambaNova at 916 tok/s, Groq at 609 tok/s, H200 at ~230 tok/s. Faster
        numbers exist on sparse MoE wafer endpoints (Cerebras ~3,000 tok/s on
        gpt-oss-120B) and non-programmable mask-ROM silicon (Taalas ~17,000
        tok/s with one frozen model etched into gates). With strict zero-margin
        exact matching, our single-B300 runtime runs at 2,024 tok/s (1,978 at
        1K/1K), and across 16 concurrent users it delivers 20,898 tok/s total.
      </aside>
      <p>
        Standard Llama 3.1 8B on one NVIDIA B300 runs at{" "}
        <b>283 tokens per second</b> for one user (1K input / 1K output). Every
        single token forces the chip to haul 16 GB of weights out of HBM to
        multiply them by a single activation vector, leaving almost every tensor
        core sitting idle.
      </p>
      <p>
        On the exact same single NVIDIA B300, we run Llama 3.1 8B at{" "}
        <b>2,621 tokens per second</b> — <b>9.3× faster</b> than standard 1×
        B300 decode, and 35% faster than Cerebras&apos;s 46,225 mm² wafer-scale
        chip on roughly one twenty-ninth the silicon area.<sup>1</sup> All
        kernels, runtimes, benchmarks, and the live B300 demo are open-sourced
        on{" "}
        <a
          href="https://github.com/Steve8323/fastest-gpu-inference"
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub (MIT)
        </a>
        . For what nearly 10× faster single-user tokens changes for voice,
        coding agents, and serial reasoning, see{" "}
        <a href="#impact">Section 6 below</a>.
      </p>

      <figure>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/work/img/speed-vs-wafer.png"
          alt="Single-user Llama 3.1 8B throughput in tokens per second: 2,621 tok/s on 1x B300 vs Cerebras WSE-3, SambaNova, Groq, standard 1x NVIDIA B300 (283 tok/s), and 1x H200."
          width={2928}
          height={1248}
        />
        <figcaption>
          Sustained single-user Llama 3.1 8B speed in tokens per second (this
          stack vs. standard 1× B300 and dedicated inference hardware). Click
          any figure to zoom.
        </figcaption>
      </figure>

      <p>
        No single trick gets you 9.3×. Every layer removes a different
        bottleneck — first weight bandwidth, then kernel launch and memory
        traffic, then serial token-by-token verification, then Blackwell
        tile-wave boundaries and acceptance criteria. Here is how each layer
        stacks up on the same GPU:
      </p>

      <figure>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/work/img/speedup-ladder.png"
          alt="Cumulative Llama 3.1 8B tokens per second ladder on 1x B300 from 283 tok/s baseline to 2,621 tok/s."
          width={2928}
          height={1224}
        />
        <figcaption>
          Cumulative throughput progression on 1× B300, stepping from standard
          1× B300 (283 tok/s) up to the full quality-matched stack (2,621
          tok/s).
        </figcaption>
      </figure>

      <h2>1. Cutting HBM weight traffic 4× with NVFP4 and GPTQ</h2>
      <aside data-n="2">
        On short prompts, plain BF16 runs at 301 tok/s and NVFP4-GPTQ plain runs
        at 614 tok/s (1.63 ms/token). At 1K in / 1K out, plain BF16 is 283 tok/s
        and NVFP4-GPTQ plain is 554 tok/s.
      </aside>
      <p>
        Batch-1 decoding is memory-bandwidth bound, so the first multiplier is
        shrinking every weight matrix from 16 bits to 4 bits. Blackwell tensor
        cores natively execute <b>NVFP4</b>: 4-bit E2M1 floating-point values
        grouped into 16-element micro-blocks, each carrying an 8-bit E4M3 scale
        factor plus a per-tensor FP32 scale. That drops the 32 transformer
        blocks from roughly 16 GB down to ~4 GB.
      </p>
      <p>
        Plain round-to-nearest 4-bit quantization degrades tight code and verse
        because a small number of outlier channels absorb huge rounding errors.
        To prevent that, we quantize the attention and MLP linear projections
        with{" "}
        <a
          href="https://arxiv.org/abs/2210.17323"
          target="_blank"
          rel="noopener noreferrer"
        >
          GPTQ
        </a>
        : estimate each layer&apos;s inverse Hessian <i>H</i>
        <sup className="m">−1</sup> = (2<i>X</i>
        <i>X</i>
        <sup className="m">⊤</sup> + λ<i>I</i>)
        <sup className="m">−1</sup> on calibration activations, quantize
        weights in column blocks, and propagate the rounding error onto the
        remaining unquantized columns so the layer output stays close to BF16.
        Embeddings, RMSNorm weights, and the final LM head stay in BF16.
        Single-token decode immediately doubles from 283 to 554 tok/s at 1K/1K
        (and 301 to 614 tok/s on short prompts).<sup>2</sup>
      </p>

      <h2>2. Killing launch overhead and HBM round-trips</h2>
      <p>
        Cutting weight traffic 4× only yields ~2× until you kill fixed per-step
        overhead. A standard 32-layer PyTorch forward pass dispatches hundreds
        of small kernels per token; once GEMM time drops below 2 ms, launch
        latency, Python dispatch, and intermediate HBM reads eat almost half the
        step.
      </p>
      <p>
        Four systems optimizations squeeze that tax down to microseconds. First,
        we capture the entire speculative round — drafting, tree assembly, 8B
        verification, acceptance, and KV-cache compaction — into a single static{" "}
        <b>CUDA graph</b>, turning hundreds of kernel launches into one replay
        call. Second, we enable Blackwell&apos;s{" "}
        <b>Programmatic Dependent Launch (PDL)</b>, letting each dependent
        kernel start loading parameters and warming registers while the
        preceding kernel drains its tail blocks. Third, we run{" "}
        <b>host-one-round-behind pipelining</b>: the CPU enqueues round <i>t</i>
        +1 asynchronously while reading round <i>t</i>&apos;s accepted token
        count from pinned memory, so the GPU stream never stalls waiting on a
        host sync. Fourth, custom <b>fused Triton kernels</b> combine
        residual-add + RMSNorm + NVFP4 block quantization, SwiGLU + NVFP4
        quantization, and rotary embeddings + paged KV writes + tree-masked
        attention into single memory passes so activations stay in registers and
        shared memory.
      </p>

      <h2>3. Single-pass parallel drafting and verification trees</h2>
      <p>
        Even with 4-bit weights and zero launch overhead, emitting one token per
        8B weight sweep caps you near 600 tok/s. Speculative tree verification
        breaks that ceiling by turning one batch-1 weight sweep into a batch-
        <i>M</i> verification pass: a cheap drafter proposes a branching tree of{" "}
        <i>M</i> candidate tokens, and the 8B target evaluates all <i>M</i>{" "}
        nodes at once under a custom tree attention mask, committing the longest
        valid branch plus one bonus token.
      </p>

      <figure>
        <svg
          className="diag"
          viewBox="0 15 560 225"
          role="img"
          aria-label="Speculative verification tree verifying M candidate tokens in one 8B pass."
        >
          <g stroke="#243342" strokeWidth="2" fill="none">
            <path d="M74 130 C114 130 114 62 154 62" />
            <path d="M74 130 C114 130 114 130 154 130" />
            <path d="M74 130 C114 130 114 198 154 198" />
            <path d="M214 130 C254 130 254 92 294 92" />
            <path d="M214 130 C254 130 254 168 294 168" />
            <path d="M354 92 C394 92 394 62 434 62" />
            <path d="M354 92 C394 92 394 122 434 122" />
            <path d="M214 62 C254 62 254 38 294 38" />
            <path d="M354 168 C394 168 394 202 434 202" />
          </g>
          <g
            stroke="#3FAE74"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          >
            <path d="M74 130 C114 130 114 130 154 130" />
            <path d="M214 130 C254 130 254 92 294 92" />
            <path d="M354 92 C394 92 394 62 434 62" />
          </g>
          <rect x="14" y="114" width="60" height="32" rx="6" fill="#3FAE74" />
          <text
            x="44"
            y="135"
            textAnchor="middle"
            style={{ fill: "#060A10", fontWeight: 700 }}
          >
            the
          </text>
          <rect
            x="154"
            y="46"
            width="60"
            height="32"
            rx="6"
            fill="#060A10"
            stroke="#243342"
          />
          <text x="184" y="67" textAnchor="middle" className="m">
            dog
          </text>
          <rect
            x="154"
            y="114"
            width="60"
            height="32"
            rx="6"
            fill="#0F261C"
            stroke="#3FAE74"
          />
          <text x="184" y="135" textAnchor="middle">
            cat
          </text>
          <rect
            x="154"
            y="182"
            width="60"
            height="32"
            rx="6"
            fill="#060A10"
            stroke="#243342"
          />
          <text x="184" y="203" textAnchor="middle" className="m">
            man
          </text>
          <rect
            x="294"
            y="22"
            width="60"
            height="32"
            rx="6"
            fill="#060A10"
            stroke="#243342"
          />
          <text x="324" y="43" textAnchor="middle" className="m">
            ran
          </text>
          <rect
            x="294"
            y="76"
            width="60"
            height="32"
            rx="6"
            fill="#0F261C"
            stroke="#3FAE74"
          />
          <text x="324" y="97" textAnchor="middle">
            sat
          </text>
          <rect
            x="294"
            y="152"
            width="60"
            height="32"
            rx="6"
            fill="#060A10"
            stroke="#243342"
          />
          <text x="324" y="173" textAnchor="middle" className="m">
            was
          </text>
          <rect
            x="434"
            y="46"
            width="60"
            height="32"
            rx="6"
            fill="#0F261C"
            stroke="#3FAE74"
          />
          <text x="464" y="67" textAnchor="middle">
            on
          </text>
          <rect
            x="434"
            y="106"
            width="60"
            height="32"
            rx="6"
            fill="#060A10"
            stroke="#243342"
          />
          <text x="464" y="127" textAnchor="middle" className="m">
            down
          </text>
          <rect
            x="434"
            y="186"
            width="60"
            height="32"
            rx="6"
            fill="#060A10"
            stroke="#243342"
          />
          <text x="464" y="207" textAnchor="middle" className="m">
            very
          </text>
          <text x="506" y="67" className="ok">
            4 tok
          </text>
          <text x="506" y="83" className="m">
            1 pass
          </text>
        </svg>
        <figcaption>
          Tree verification: the 8B target checks every node in the tree in one
          forward pass and commits the longest valid path plus one bonus token.
        </figcaption>
      </figure>

      <aside data-n="3">
        An autoregressive 1B drafter spends ~0.55 ms per draft token (2.2 ms for
        4 sequential draft tokens before 8B verification even begins), capping
        total speed around 1,580 tok/s.
      </aside>
      <p>
        Because the 8B verification pass only takes ~1.65 ms, sequential
        autoregressive drafting becomes the bottleneck almost immediately.
        <sup>3</sup> We implemented and benchmarked three fast drafter
        families on the exact same B300 runtime:
      </p>
      <p>
        <b>
          <a
            href="https://arxiv.org/abs/2602.06036"
            target="_blank"
            rel="noopener noreferrer"
          >
            DFlash
          </a>
        </b>{" "}
        runs a 5-layer bidirectional block-diffusion drafter conditioned on
        target hidden states (written via a fused 26.6 µs Triton context-KV
        kernel), generating 9 draft tokens in one forward pass and holding total
        round time to 2.22–2.33 ms.{" "}
        <b>
          <a
            href="https://arxiv.org/abs/2504.18583"
            target="_blank"
            rel="noopener noreferrer"
          >
            PARD-2
          </a>
        </b>{" "}
        takes a full 16-layer Llama-3.2-1B model, appends 15 learned mask
        tokens, and predicts all 15 future tokens in one pass — winning strict
        exact acceptance (4.08 tok/r raw vs 3.67 for DFlash) because Llama-1B
        was distilled directly from Llama-8B, at +0.4 ms extra round time (2.65
        ms).{" "}
        <b>
          <a
            href="https://arxiv.org/abs/2503.01840"
            target="_blank"
            rel="noopener noreferrer"
          >
            EAGLE-3
          </a>
        </b>{" "}
        taps target hidden states into a 1-layer head; pairing it with{" "}
        <a
          href="https://arxiv.org/abs/2406.16276"
          target="_blank"
          rel="noopener noreferrer"
        >
          OPT-Tree
        </a>{" "}
        calibrated per-depth branching lifted acceptance +7.3% (6.36 → 6.82
        tok/r) for +0.005 ms.
      </p>
      <p>
        We also tested running DFlash and PARD-2 concurrently on two CUDA
        streams and merging their trees (
        <a
          href="https://arxiv.org/abs/2305.09781"
          target="_blank"
          rel="noopener noreferrer"
        >
          SpecInfer
        </a>
        ). Acceptance climbed 12–30%, but simultaneous HBM reads from two
        drafters created 0.6–0.9 ms of memory contention, making net tokens per
        second slower.
      </p>

      <h2>4. Respecting Blackwell&apos;s 64-row MMA tile cliff</h2>
      <p>
        Bigger verification trees are not free on Blackwell. Sweeping tree size{" "}
        <i>M</i> from 10 through 128 (
        <a
          href="https://arxiv.org/abs/2406.02532"
          target="_blank"
          rel="noopener noreferrer"
        >
          SpecExec
        </a>
        -style) exposed a sharp hardware step: FlashInfer&apos;s NVFP4 MMA and
        tree-attention kernels tile in 64-row blocks. Any tree up to <i>M</i> =
        64 fits inside one tile wave, so going from <i>M</i> = 10 to <i>M</i> =
        64 adds only 0.23 ms total (2.10 → 2.33 ms). Crossing to <i>M</i> = 96
        or 128 spills every linear layer into a second tile wave, jumping round
        time by +0.74 to +0.83 ms (+32%) and cutting net speed 25% (1,816 →
        1,371 tok/s) despite slightly higher acceptance. On B300, the optimal
        tree packs as much probability mass as possible inside <i>M</i> ≤ 64.
      </p>

      <figure>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/work/img/b300-tile-cliff.png"
          alt="Round latency jumping +0.83 ms past M=64 and net speed falling 25% on B300."
          width={2904}
          height={1188}
        />
        <figcaption>
          Measured CUDA-graph round latency (left) and net non-repetitive poetry
          speed (right) across tree budgets M = 10 to 128 on 1× B300.
        </figcaption>
      </figure>

      <section id="poetry-and-tvp">
        <h2>5. Acceptance rules, poetry stress-testing, and TVP</h2>
        <aside data-n="4">
          12 unseen strict-form poems (Petrarchan sonnet, villanelle, sestina,
          ghazal, terza rima, haiku, ode, elegy, ballad, blank verse, trochaic
          chant, and sapphics), 512 tokens each, scored teacher-forced by
          unmodified BF16 Llama 3.1 8B.
        </aside>
        <p>
          Strict exact matching already clears Cerebras at 2,024 tok/s on mixed
          prompts. Where several candidate words carry nearly identical
          probability mass under the 8B target, quality-matched acceptance
          criteria avoid wasting a rejection without drifting off distribution:{" "}
          <a
            href="https://arxiv.org/abs/2405.19261"
            target="_blank"
            rel="noopener noreferrer"
          >
            Speculative Cascades
          </a>{" "}
          accepts when the probability gap below top-1 is small,{" "}
          <a
            href="https://arxiv.org/abs/2407.01082"
            target="_blank"
            rel="noopener noreferrer"
          >
            Min-p
          </a>{" "}
          scales the acceptance floor dynamically as α · <i>p</i>
          <sub>max</sub>,{" "}
          <a
            href="https://arxiv.org/abs/2401.10774"
            target="_blank"
            rel="noopener noreferrer"
          >
            Medusa Typical
          </a>{" "}
          ties leniency to the target&apos;s Shannon entropy <i>H</i>(<i>p</i>),
          and{" "}
          <a
            href="https://arxiv.org/abs/1904.09751"
            target="_blank"
            rel="noopener noreferrer"
          >
            Nucleus
          </a>{" "}
          accepts inside cumulative probability mass <i>p</i>.
        </p>
        <p>
          Because code is unusually predictable, we deliberately stress-tested
          these rules on 12 unseen formal poems where per-token entropy runs
          0.86–1.09 nats.<sup>4</sup> Raw greedy decoding initially hit 2,446
          tok/s (DFlash) and 2,376 tok/s (PARD-2, peaking over 3,020 tok/s on a
          ghazal) with 1.78 BF16 perplexity — until reading the actual poems
          exposed a trap. Plain greedy 8B already drifts into stanza loops (
          <code>rep4 = 0.149</code>), and relaxed drafting amplifies those loops
          to <code>rep4 = 0.44–0.48</code>, inflating acceptance while fooling
          teacher-forced perplexity.
        </p>

        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/work/img/poetry-pareto.png"
            alt="Non-repetitive poetry speed-perplexity frontier vs raw greedy repetition inflation."
            width={2992}
            height={1254}
          />
          <figcaption>
            Clean non-repetitive poetry frontier (left, rep4 ≤ 0.13) reaching
            1,816 tok/s vs. raw greedy repetition inflation (right).
          </figcaption>
        </figure>

        <p>
          Adding an 18.7 µs GPU-resident Triton kernel for{" "}
          <a
            href="https://arxiv.org/abs/1705.04304"
            target="_blank"
            rel="noopener noreferrer"
          >
            5-gram blocking
          </a>{" "}
          (<code>no_repeat_ngram_size=5</code>) right inside the CUDA graph — or{" "}
          <a
            href="https://arxiv.org/abs/1909.05858"
            target="_blank"
            rel="noopener noreferrer"
          >
            CTRL repetition penalty
          </a>{" "}
          (1.12) — eliminates stanza loops (<code>rep4 ≤ 0.13</code>) and gives{" "}
          <b>1,816 tok/s</b> clean metered poetry (6.07× BF16&apos;s 299 tok/s;
          DFlash + Min-p with CTRL hits 1,806 tok/s at 2.32 PPL; Llama-1B PARD-2
          hits 1,674 tok/s).
        </p>

        <h3>
          Clean poetry (<code>rep4 ≤ 0.13</code>)
        </h3>
        <div className="tablewrap">
          <table aria-label="Clean poetry benchmark on 1x B300">
            <thead>
              <tr>
                <th>Config</th>
                <th>M</th>
                <th>tok/s</th>
                <th>tok/r</th>
                <th>ms/r</th>
                <th>rep4</th>
                <th>BF16 PPL</th>
                <th>nuc90</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>BF16 Plain (ng5)</td>
                <td>1</td>
                <td>298.9</td>
                <td>1.00</td>
                <td>3.35</td>
                <td>0.034</td>
                <td>1.67</td>
                <td>0.986</td>
              </tr>
              <tr>
                <td>NVFP4-GPTQ Plain (ng5)</td>
                <td>1</td>
                <td>610.9</td>
                <td>1.00</td>
                <td>1.64</td>
                <td>0.058</td>
                <td>2.00</td>
                <td>0.974</td>
              </tr>
              <tr>
                <td>PARD-2 Strict (ng5)</td>
                <td>48</td>
                <td>1,231.8</td>
                <td>3.26</td>
                <td>2.65</td>
                <td>0.059</td>
                <td>2.00</td>
                <td>0.971</td>
              </tr>
              <tr>
                <td>DFlash Strict (ng5)</td>
                <td>48</td>
                <td>1,337.8</td>
                <td>3.03</td>
                <td>2.27</td>
                <td>0.051</td>
                <td>2.02</td>
                <td>0.975</td>
              </tr>
              <tr>
                <td>PARD-2 Typical (ng5)</td>
                <td>48</td>
                <td>1,674.0</td>
                <td>4.45</td>
                <td>2.66</td>
                <td>0.091</td>
                <td>—</td>
                <td>—</td>
              </tr>
              <tr className="hi">
                <td>DFlash Min-p 0.08 (rp=1.12)</td>
                <td>32</td>
                <td>1,805.8</td>
                <td>4.02</td>
                <td>2.23</td>
                <td>0.130</td>
                <td>2.32</td>
                <td>0.968</td>
              </tr>
              <tr className="hi">
                <td>DFlash Cascade 0.45 (ng5)</td>
                <td>64</td>
                <td>1,815.7</td>
                <td>4.23</td>
                <td>2.33</td>
                <td>0.091</td>
                <td>2.63</td>
                <td>0.951</td>
              </tr>
              <tr>
                <td>DFlash Cascade (past cliff)</td>
                <td>128</td>
                <td>1,370.5</td>
                <td>4.39</td>
                <td>3.20</td>
                <td>0.086</td>
                <td>2.67</td>
                <td>0.950</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3>
          Raw greedy (<code>no_rep_ng = 0</code>, loop-inflated)
        </h3>
        <div className="tablewrap">
          <table aria-label="Raw greedy poetry benchmark exposing loops">
            <thead>
              <tr>
                <th>Config</th>
                <th>M</th>
                <th>tok/s</th>
                <th>tok/r</th>
                <th>ms/r</th>
                <th>rep4</th>
                <th>BF16 PPL</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>BF16 Plain (raw)</td>
                <td>1</td>
                <td>301.3</td>
                <td>1.00</td>
                <td>3.32</td>
                <td>0.149</td>
                <td>1.44</td>
              </tr>
              <tr>
                <td>EAGLE-3 yuhuili Strict</td>
                <td>48</td>
                <td>1,533.4</td>
                <td>3.91</td>
                <td>2.55</td>
                <td>0.313</td>
                <td>1.51</td>
              </tr>
              <tr>
                <td>PARD-2 Strict</td>
                <td>48</td>
                <td>1,543.6</td>
                <td>4.08</td>
                <td>2.64</td>
                <td>0.311</td>
                <td>1.49</td>
              </tr>
              <tr>
                <td>DFlash Strict</td>
                <td>48</td>
                <td>1,596.8</td>
                <td>3.67</td>
                <td>2.30</td>
                <td>0.282</td>
                <td>1.50</td>
              </tr>
              <tr>
                <td>EAGLE-3 Nebius Typical</td>
                <td>48</td>
                <td>2,278.0</td>
                <td>6.90</td>
                <td>3.03</td>
                <td className="neg">0.463</td>
                <td>1.89</td>
              </tr>
              <tr>
                <td>PARD-2 Min-p 0.05</td>
                <td>64</td>
                <td>2,375.5</td>
                <td>6.49</td>
                <td>2.73</td>
                <td className="neg">0.484</td>
                <td>—</td>
              </tr>
              <tr>
                <td>DFlash Typical</td>
                <td>48</td>
                <td>2,445.5</td>
                <td>5.64</td>
                <td>2.31</td>
                <td className="neg">0.435</td>
                <td>1.78</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="small">
          1K literary context (ng5, split-K=2): DFlash 1,108.6 tok/s; PARD-2
          989.7 tok/s. Concurrent two-stream DFlash+PARD-2 lost speed to HBM
          contention (1,535 tok/s).
        </p>

        <h3>Verbatim outputs</h3>
        <PoemTabs />

        <h3>TVP vs. KL on 1B PARD-2</h3>
        <p>
          Finally, we tested Baseten&apos;s{" "}
          <a
            href="https://arxiv.org/abs/2611.00588"
            target="_blank"
            rel="noopener noreferrer"
          >
            Total Variation Prefix (TVP)
          </a>{" "}
          distillation objective against matched forward KL on 1B PARD-2 (36
          train / 4 held-out BF16 poems, 11,116 tokens, 14.3 s on B300). Because
          TVP directly optimizes expected prefix overlap rather than uniform
          per-position KL, TVP-anneal beat KL across every step by{" "}
          <b>+31.8%</b> on held-out Total Variation overlap (0.2227 vs 0.1690)
          and climbed past step 0 (0.2158), while confirming that tuning all 1B
          weights on 11K tokens perturbs the pretrained chain EAL basin (2.046 →
          1.756 TVP vs 1.649 KL). Full code and raw JSONL runs are on{" "}
          <a
            href="https://github.com/Steve8323/fastest-gpu-inference"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>
          .
        </p>

        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/work/img/tvp-vs-kl.png"
            alt="Held-out TV overlap and chain EAL for TVP-anneal vs forward KL."
          />
          <figcaption>
            Held-out validation trajectories on 4 unseen poems (72 steps, FP32
            master weights).
          </figcaption>
        </figure>
      </section>

      <section id="impact">
        <h2>6. Why 10× faster tokens matter</h2>
        <p>
          Humans read at 5 words per second, so people ask why 2,621 tok/s
          matters. Because modern AI is not a typewriter: coding agents loop
          through ten files, reasoning models spend 30,000 hidden tokens before
          answering, and voice pipelines break past 200 ms. Single-user speed
          sets the clock frequency of test-time intelligence.
        </p>

        <ImpactCalculator />

        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/work/img/impact-scaling.png"
            alt="Serial tokens in 5 seconds and single-user throughput versus active silicon area."
          />
          <figcaption>
            Left: serial reasoning tokens inside a 5-second turn. Right:
            single-user throughput vs. active silicon area (~1,600 mm² GPU vs.
            46,225 mm² wafer). Click any figure to zoom.
          </figcaption>
        </figure>

        <h3>One GPU vs. a wafer</h3>
        <p>
          Beating Cerebras WSE-3 (1,936 tok/s on 46,225 mm² of SRAM wafer) at{" "}
          <b>2,621 tok/s</b> on one commodity B300 (~1,600 mm²) yields{" "}
          <b>~39× higher single-user speed per mm²</b> with zero custom compiler
          lock-in. The same GPU serves 16 concurrent users at{" "}
          <b>20,898 tok/s total</b> (1,306 tok/s per user) or runs training
          overnight.
        </p>

        <h3>Latency cliffs &amp; serial thought</h3>
        <ul>
          <li>
            <b>Voice (120 tok):</b> 424 ms on BF16 → <b>46 ms</b> — drops out of
            the conversational latency budget.
          </li>
          <li>
            <b>Code diff (1K tok):</b> 3.53 s on BF16 → <b>0.38 s</b> — stays
            under the 1-second flow-state cliff.
          </li>
          <li>
            <b>Deep reasoning (30K tok):</b> 106 s → <b>11.4 s</b> — ten
            iterations in two minutes instead of one.
          </li>
        </ul>
        <p>
          Horizontal batching scales parallel users, not serial depth. Debugging
          and proof search are sequential — step 47 needs step 46&apos;s output.
          A 9.3× faster single stream buys nearly an order of magnitude more
          sequential reasoning inside any fixed wall-clock deadline.
        </p>
      </section>

      <a
        className="impact-link"
        href="https://github.com/Steve8323/fastest-gpu-inference"
        target="_blank"
        rel="noopener noreferrer"
      >
        <span>
          <b>Open-source code &amp; docs (MIT):</b> kernels, B300 runtime,
          benchmarks, and interactive demo on GitHub.
        </span>
        <span className="arrow">→</span>
      </a>

      <Link className="impact-link" href="/work/pareto-benchmark">
        <span>
          <b>The Llama 8B Inference Pareto Benchmark:</b> concurrency (1–64
          users), per-token fidelity, context (1K–64K), and how to push any
          frontier on GitHub.
        </span>
        <span className="arrow">→</span>
      </Link>
    </WorkArticleShell>
  );
}
