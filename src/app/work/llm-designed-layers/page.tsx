import type { Metadata } from "next";
import WorkArticleShell, { type TocItem } from "@/components/work/WorkArticleShell";
import {
  ArchDiagram,
  DesignCards,
  ScaleChart,
  SearchChart,
  TaskChart,
} from "@/components/work/LlmLayersFigures";
import LookupDemo from "@/components/work/LookupDemo";

const REPO_URL = "https://github.com/Steve8323/llm-designed-layers";

export const metadata: Metadata = {
  title: "An LLM Designed a Neural Network Layer · Steve Hou",
  description:
    "An LLM designed neural-network layers from raw math primitives. 48 tries beat 960 of reinforcement learning and random search, and its design kept the lead from 100K to 10M parameters.",
  openGraph: {
    title: "An LLM Designed a Neural Network Layer from Raw Math",
    description: "48 LLM tries beat 960 tries of RL and random search.",
    images: [{ url: "/work/img/llm-layers-search.png", width: 2400, height: 1350 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "An LLM Designed a Neural Network Layer from Raw Math",
    description: "48 LLM tries beat 960 tries of RL and random search.",
    images: ["/work/img/llm-layers-search.png"],
  },
};

const TOC: TocItem[] = [
  { id: "results", label: "Results" },
  { id: "what-it-built", label: "What It Built" },
  { id: "designs", label: "Its Best Designs" },
  { id: "bigger", label: "Bigger Models" },
  { id: "setup", label: "Setup" },
  { id: "code", label: "Code" },
];

export default function LlmDesignedLayersPage() {
  return (
    <WorkArticleShell toc={TOC} trackLabel="Leaf Labs · AI Research">
      <h1>An LLM Designed a Neural Network Layer from Raw Math</h1>
      <p className="sub">
        48 tries beat 960 of reinforcement learning and random search
      </p>
      <p className="date">
        December 2026 ·{" "}
        <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
          Code, prompts &amp; every result (MIT) →
        </a>
      </p>

      <section id="results">
        <p>
          I gave an LLM a box of math primitives (multiply, add, exp, relu,
          argmax, shift and a few more) and asked it to design the layer that
          mixes information between tokens in a small language model. Every
          design gets trained from scratch and scored on held-out Shakespeare
          text plus three reasoning tasks: lookup, copying and counting.
        </p>
        <p>
          The LLM got <b>48 tries</b>. Reinforcement learning and random search
          got the same box and <b>960 tries</b> each. Neither ever beat standard
          softmax attention. The LLM beat it on its third try.<sup>1</sup>
        </p>
        <aside data-n="1">
          RL found its best design on try 3 and never improved over the next
          957. Random search kept inching down but stayed above attention.
        </aside>
        <figure className="llm-fig">
          <SearchChart />
          <figcaption>
            Best design found so far against designs tried. Each design is a
            100K-parameter model trained for 1,200 steps and scored on held-out
            validation data. &ldquo;LLM + feedback&rdquo; writes 12 designs per
            round and sees their scores before the next round; &ldquo;one
            shot&rdquo; writes all 48 at once.
          </figcaption>
        </figure>
      </section>

      <section id="what-it-built">
        <h2>What It Built</h2>
        <p>
          Its first design was plain softmax attention, rebuilt from the
          primitives. Then it changed how keys are made: each key also sees the
          previous token, through a ReLU. Three extra operations.
        </p>
        <figure className="llm-fig">
          <ArchDiagram />
          <figcaption>
            Highlighted: the change. Queries, values and the softmax are
            untouched.
          </figcaption>
        </figure>
        <p>
          Why it works: in a lookup, the answer sits right after the key
          you&apos;re asking about. If every key carries the token before it, a
          query for <code>c</code> lands directly on whatever came after{" "}
          <code>c</code>, in one attention step. Standard attention lands on{" "}
          <code>c</code> itself. Pick a letter:
        </p>
        <figure className="llm-fig">
          <LookupDemo />
          <figcaption>
            Toy version with hand-set weights: every token is one-hot and a
            query only matches an identical key. Shading is the attention
            weight from the last token.
          </figcaption>
        </figure>
        <p>
          The trick has a name: the &ldquo;smeared key&rdquo; from
          Anthropic&apos;s{" "}
          <a
            href="https://transformer-circuits.pub/2022/in-context-learning-and-induction-heads/index.html"
            target="_blank"
            rel="noopener noreferrer"
          >
            induction-heads paper
          </a>{" "}
          (Olsson et al., 2022). The LLM got there with no tools, no web and no
          papers in the loop.
        </p>
      </section>

      <section id="designs">
        <h2>Its Best Designs</h2>
        <p>
          Four of its designs, each retrained on three fresh seeds at 100K
          parameters. Bars show
          test accuracy per task; the thin mark is standard attention. For every
          design it also named the closest published idea it knew.
        </p>
        <figure className="llm-fig">
          <DesignCards />
        </figure>
        <p>
          The best score came from its last round: attention with
          previous-token keys plus a <b>diagonal side memory</b>, a running
          average of key × value that each query reads with one elementwise
          product. Attention does the exact lookups and the memory gives every
          position a cheap summary of everything before it.
        </p>
      </section>

      <section id="bigger">
        <h2>Bigger Models</h2>
        <p>
          I then grew the models 100×, from 100K to 10M parameters. The
          LLM&apos;s design kept the lead the whole way. At 10M it has under half
          the loss of standard attention: <b>0.20 vs 0.45</b>.
        </p>
        <figure className="llm-fig">
          <ScaleChart />
          <figcaption>
            Test loss. 100K and 10M average three seeds; 1M is one seed. Every
            model gets the same data, steps and learning rate at each size
            (0.003, 0.001 and 0.0003).
          </figcaption>
        </figure>
        <p>
          At 10M it&apos;s the only model that learned to look things up.
          Attention and RL&apos;s best design stay near chance.
        </p>
        <figure className="llm-fig">
          <TaskChart />
          <figcaption>
            Test loss per task at 10M parameters, three seeds. Attention copies
            well too; RL&apos;s design counts best.
          </figcaption>
        </figure>
      </section>

      <section id="setup">
        <h2>Setup</h2>
        <ul>
          <li>
            <b>Primitives.</b> Up to 12 instructions per layer from:{" "}
            <code>lin</code> (a learned matrix), <code>add</code>,{" "}
            <code>sub</code>, <code>mul</code>, <code>square</code>,{" "}
            <code>relu</code>, <code>sigmoid</code>, <code>exp</code>,{" "}
            <code>norm</code>, <code>shift</code> (previous token),{" "}
            <code>cummean</code>, <code>decay</code>, <code>score</code>{" "}
            (query·key), <code>apply</code> (weights × values) and{" "}
            <code>hardmax</code>. One or four heads. No attention block is
            given; it has to be built.
          </li>
          <li>
            <b>Model.</b> Token and position embeddings, the designed layer in
            a pre-norm residual block, then a standard ReLU feed-forward. Width
            is the largest that fits the parameter cap, so every design gets the
            same budget.
          </li>
          <li>
            <b>Score.</b> The average of Shakespeare byte loss (÷ ln 256) and
            the lookup, copying and counting losses (÷ ln 16). Lookup has 24
            key–value pairs and eight queries.
          </li>
          <li>
            <b>Search.</b> The LLM was GPT-6 Astra through the Codex CLI with
            tools off; the logs show zero tool calls. RL is a GRU controller
            trained with REINFORCE. Random search samples the same language.
          </li>
          <li>
            <b>Compute.</b> NVIDIA L40S GPUs on Modal, FP32. The whole
            experiment cost under $25.
          </li>
        </ul>
      </section>

      <section id="code">
        <h2>Code</h2>
        <p>
          Everything is open source under MIT: the primitive language, the
          trainer, all four search methods, the exact prompts, the LLM&apos;s raw
          answers and every training result.
        </p>
        <p>
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
            github.com/Steve8323/llm-designed-layers →
          </a>
        </p>
        <p>
          The idea comes from Rikiya Takehi&apos;s{" "}
          <a
            href="https://rikiyat.github.io/blog/weight-space-programming/"
            target="_blank"
            rel="noopener noreferrer"
          >
            weight-space programming
          </a>
          , where an LLM writes a network&apos;s weights by reasoning. Here it
          writes the architecture and gradient descent writes the weights.
        </p>
      </section>
    </WorkArticleShell>
  );
}
