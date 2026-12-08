// Figures for /work/llm-designed-layers. All numbers come from the public repo
// (github.com/Steve8323/llm-designed-layers): artifacts/*.json and scale_diag/diag2.json.

type Pt = [number, number];

// Best validation composite found so far, at each try where it improved.
const SEARCH: { id: string; label: string; cls: string; pts: Pt[] }[] = [
  { id: "random", label: "random search", cls: "rand", pts: [[1, 0.833], [2, 0.6851], [28, 0.6714], [33, 0.6401], [119, 0.629], [154, 0.616], [618, 0.6125], [960, 0.6125]] },
  { id: "rl", label: "RL", cls: "rl", pts: [[1, 0.8838], [2, 0.8322], [3, 0.616], [960, 0.616]] },
  { id: "oneshot", label: "LLM, one shot", cls: "llm0", pts: [[1, 0.5562], [7, 0.5336], [15, 0.3846], [48, 0.3846]] },
  { id: "feedback", label: "LLM + feedback", cls: "llm", pts: [[1, 0.5562], [3, 0.4433], [13, 0.3616], [16, 0.3221], [40, 0.3025], [48, 0.3025]] },
];
const ATTN_SEARCH = 0.5492;

export function SearchChart() {
  const X = (n: number) => 56 + (Math.log10(n) / 3) * 414;
  const Y = (v: number) => 30 + ((0.9 - Math.min(v, 0.9)) / 0.65) * 250;
  const path = (pts: Pt[]) => {
    let d = `M${X(pts[0][0]).toFixed(1)},${Y(pts[0][1]).toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) {
      d += ` H${X(pts[i][0]).toFixed(1)} V${Y(pts[i][1]).toFixed(1)}`;
    }
    return d;
  };
  const end = (pts: Pt[]) => pts[pts.length - 1];
  const labelY: Record<string, number> = { random: 153, rl: 128, oneshot: 232, feedback: 264 };
  return (
    <svg viewBox="0 0 640 330" role="img" aria-label="Best loss found versus designs tried: the LLM reaches 0.30 in 48 tries; RL and random search stay near 0.61 after 960, worse than standard attention at 0.55">
      {[0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9].map((v) => (
        <g key={v}>
          <line x1={56} x2={470} y1={Y(v)} y2={Y(v)} className="grid" />
          <text x={48} y={Y(v) + 4} textAnchor="end">{v.toFixed(1)}</text>
        </g>
      ))}
      {[1, 10, 100, 1000].map((n) => (
        <g key={n}>
          <line x1={X(n)} x2={X(n)} y1={280} y2={285} className="axis" />
          <text x={X(n)} y={299} textAnchor="middle">{n.toLocaleString("en-US")}</text>
        </g>
      ))}
      <line x1={56} x2={470} y1={280} y2={280} className="axis" />
      <text x={263} y={322} textAnchor="middle" className="lab">designs trained and scored (log scale)</text>
      <text x={14} y={155} textAnchor="middle" className="lab" transform="rotate(-90 14 155)">best loss so far (lower is better)</text>
      <line x1={56} x2={470} y1={Y(ATTN_SEARCH)} y2={Y(ATTN_SEARCH)} className="ref" />
      <text x={478} y={Y(ATTN_SEARCH) + 4} className="key attn">standard attention</text>
      {SEARCH.map((s) => {
        const [n, v] = end(s.pts);
        return (
          <g key={s.id}>
            <path d={path(s.pts)} className={`line ${s.cls}`} fill="none" />
            <circle cx={X(n)} cy={Y(v)} r={3.5} className={`dot ${s.cls}`} />
            <text x={s.id === "rl" || s.id === "random" ? 478 : X(n) + 8} y={labelY[s.id]} className={`key ${s.cls}`}>
              {s.label}
            </text>
          </g>
        );
      })}
      <text x={X(48)} y={Y(0.3025) + 18} textAnchor="middle" className="note">48 tries</text>
      <text x={X(960) - 4} y={Y(0.6125) + 18} textAnchor="end" className="note">960 tries</text>
    </svg>
  );
}

// Test composite by size. 100K and 10M: mean of three seeds; 1M: one seed.
const SIZES = ["100K", "1M", "10M"];
const SCALE: { label: string; cls: string; v: number[]; ly: number }[] = [
  { label: "random best", cls: "rand", v: [0.617, 0.563, 0.533], ly: 0 },
  { label: "RL best", cls: "rl", v: [0.646, 0.476, 0.467], ly: -7 },
  { label: "attention", cls: "attn", v: [0.565, 0.512, 0.447], ly: 12 },
  { label: "LLM design", cls: "llm", v: [0.431, 0.194, 0.204], ly: 0 },
];

export function ScaleChart() {
  const X = (i: number) => 80 + i * 195;
  const Y = (v: number) => 30 + ((0.7 - v) / 0.6) * 250;
  return (
    <svg viewBox="0 0 640 330" role="img" aria-label="Test loss by model size: the LLM design goes from 0.43 at 100K to 0.20 at 10M parameters; standard attention from 0.57 to 0.45">
      {[0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7].map((v) => (
        <g key={v}>
          <line x1={64} x2={486} y1={Y(v)} y2={Y(v)} className="grid" />
          <text x={56} y={Y(v) + 4} textAnchor="end">{v.toFixed(1)}</text>
        </g>
      ))}
      {SIZES.map((s, i) => (
        <text key={s} x={X(i)} y={299} textAnchor="middle">{s}</text>
      ))}
      <line x1={64} x2={486} y1={280} y2={280} className="axis" />
      <text x={275} y={322} textAnchor="middle" className="lab">parameters (2, 4 and 6 layers)</text>
      <text x={14} y={155} textAnchor="middle" className="lab" transform="rotate(-90 14 155)">test loss (lower is better)</text>
      {SCALE.map((s) => (
        <g key={s.label}>
          <path
            d={s.v.map((v, i) => `${i ? "L" : "M"}${X(i)},${Y(v).toFixed(1)}`).join(" ")}
            className={`line ${s.cls}${s.cls === "attn" ? " dash" : ""}`}
            fill="none"
          />
          {s.v.map((v, i) => (
            <circle key={i} cx={X(i)} cy={Y(v)} r={3.5} className={`dot ${s.cls}`} />
          ))}
          <text x={X(2) + 10} y={Y(s.v[2]) + 4 + s.ly} className={`key ${s.cls}`}>{s.label}</text>
        </g>
      ))}
    </svg>
  );
}

// Test loss per task at 10M, mean of three seeds. Guessing = ln 16.
const TASKS: { name: string; rows: [string, string, number][] }[] = [
  { name: "Lookup", rows: [["LLM", "llm", 0.0009], ["RL", "rl", 2.5976], ["attention", "attn", 2.5935]] },
  { name: "Copying", rows: [["LLM", "llm", 0.1032], ["RL", "rl", 0.8788], ["attention", "attn", 0.2081]] },
  { name: "Counting", rows: [["LLM", "llm", 1.1581], ["RL", "rl", 0.55496], ["attention", "attn", 1.0628]] },
];
const GUESS = Math.log(16);

export function TaskChart() {
  const W = 60; // px per nat
  return (
    <svg viewBox="0 0 860 168" role="img" aria-label="Loss per task at 10M parameters. Lookup: LLM 0.00, RL 2.60, attention 2.59, guessing 2.77. Copying: 0.10, 0.88, 0.21. Counting: 1.16, 0.55, 1.06.">
      {TASKS.map((t, k) => {
        const x0 = 72 + k * 290;
        return (
          <g key={t.name}>
            <text x={x0 - 62} y={16} className="hd">{t.name}</text>
            {t.rows.map(([lab, cls, v], j) => {
              const y = 30 + j * 36;
              const w = Math.max(v * W, 1.5);
              const nearGuess = v * W > GUESS * W - 40;
              return (
                <g key={lab}>
                  <text x={x0 - 6} y={y + 15} textAnchor="end">{lab}</text>
                  <rect x={x0} y={y} width={w} height={22} className={`bar ${cls}`} />
                  <text x={nearGuess ? x0 + GUESS * W + 6 : x0 + w + 5} y={y + 15} className="val">{v.toFixed(2)}</text>
                </g>
              );
            })}
            <line x1={x0 + GUESS * W} x2={x0 + GUESS * W} y1={24} y2={136} className="ref" />
            <text x={x0 + GUESS * W} y={152} textAnchor="middle" className="note">guessing</text>
          </g>
        );
      })}
    </svg>
  );
}

export function ArchDiagram() {
  type N = { x: number; y: number; w: number; t: React.ReactNode; hi?: boolean };
  const sub = (s: string) => <tspan className="sub" dy={3}>{s}</tspan>;
  const box = (n: N, i: number) => (
    <g key={i}>
      <rect x={n.x} y={n.y} width={n.w} height={28} rx={5} className={n.hi ? "node hi" : "node"} />
      <text x={n.x + n.w / 2} y={n.y + 18.5} textAnchor="middle" className="op">{n.t}</text>
    </g>
  );
  const e = (d: string, hi = false, i = 0) => (
    <path key={d + i} d={d} className={hi ? "edge hi" : "edge"} markerEnd={hi ? "url(#llm-ah-hi)" : "url(#llm-ah)"} />
  );
  const left: N[] = [
    { x: 95, y: 36, w: 120, t: <>token x{sub("t")}</> },
    { x: 34, y: 141, w: 52, t: <>W{sub("q")}</> },
    { x: 119, y: 141, w: 52, t: <>W{sub("k")}</> },
    { x: 204, y: 141, w: 52, t: <>W{sub("v")}</> },
    { x: 27, y: 248, w: 156, t: "q·k, exp, normalize" },
    { x: 95, y: 304, w: 120, t: "weighted sum" },
    { x: 125, y: 356, w: 60, t: <>W{sub("o")}</> },
  ];
  const right: N[] = [
    { x: 420, y: 36, w: 120, t: <>token x{sub("t")}</> },
    { x: 483, y: 86, w: 64, t: "shift", hi: true },
    { x: 344, y: 141, w: 52, t: <>W{sub("q")}</> },
    { x: 414, y: 141, w: 52, t: <>W{sub("k")}</> },
    { x: 489, y: 141, w: 52, t: <>W′{sub("k")}</>, hi: true },
    { x: 559, y: 141, w: 52, t: <>W{sub("v")}</> },
    { x: 422.5, y: 191, w: 110, t: "add, relu", hi: true },
    { x: 352, y: 248, w: 156, t: "q·k, exp, normalize" },
    { x: 420, y: 304, w: 120, t: "weighted sum" },
    { x: 450, y: 356, w: 60, t: <>W{sub("o")}</> },
  ];
  return (
    <svg viewBox="0 0 650 400" role="img" aria-label="Standard attention next to the layer the LLM built: the LLM adds a shift of the previous token, a second key matrix, and an add plus ReLU before the keys are compared with queries">
      <defs>
        <marker id="llm-ah" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0,0 L8,4 L0,8 z" className="arrow" />
        </marker>
        <marker id="llm-ah-hi" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0,0 L8,4 L0,8 z" className="arrow hi" />
        </marker>
      </defs>
      <text x={155} y={22} textAnchor="middle" className="hd">standard attention</text>
      <text x={480} y={22} textAnchor="middle" className="hd">what the LLM built</text>
      <line x1={318} x2={318} y1={30} y2={390} className="grid" />
      {[
        "M115,64 L60,141", "M145,64 L145,141", "M175,64 L230,141", "M60,169 L65,248", "M145,169 L135,248",
        "M105,276 L135,304", "M230,169 L190,304", "M155,332 L155,356",
        "M440,64 L370,141", "M460,64 L440,141", "M530,64 L585,141", "M440,169 L457.5,191", "M370,169 L390,248",
        "M430,276 L460,304", "M585,169 L515,304", "M480,332 L480,356",
      ].map((d, i) => e(d, false, i))}
      {["M500,64 L515,86", "M515,114 L515,141", "M515,169 L497.5,191", "M477.5,219 L460,248"].map((d, i) => e(d, true, i))}
      {left.map(box)}
      {right.map((n, i) => box(n, i + 20))}
    </svg>
  );
}

// Frozen designs retrained on three fresh seeds at 100K parameters (test set).
const ATTN_ACC = { lookup: 7.7, copy: 58.5, count: 62.3, score: 0.565 };
const DESIGNS: {
  name: string;
  who: string;
  keys: React.ReactNode;
  extra?: React.ReactNode;
  score: number;
  acc: { lookup: number; copy: number; count: number };
  nearest: string;
  note: string;
}[] = [
  {
    name: "Shifted attention with diagonal side memory",
    who: "LLM + feedback, round 4",
    keys: <>k<sub>t</sub> = W<sub>k</sub> x<sub>t−1</sub></>,
    extra: <>out += q<sub>t</sub> ⊙ mean<sub>s≤t</sub>(k<sub>s</sub> ⊙ v<sub>s</sub>)</>,
    score: 0.345,
    acc: { lookup: 99.7, copy: 40.5, count: 75.9 },
    nearest: "induction heads + fast-weight memory (Ba et al., 2016)",
    note: "Best score at 100K. Attention handles exact lookup; a running average of key × value gives every query a cheap summary of everything so far. The only design here that solves lookup and also counts better than attention.",
  },
  {
    name: "Convolutional context keys",
    who: "LLM + feedback, round 2",
    keys: <>k<sub>t</sub> = W<sub>k</sub> x<sub>t</sub> + W′<sub>k</sub> x<sub>t−1</sub></>,
    score: 0.395,
    acc: { lookup: 80.9, copy: 64.9, count: 49.7 },
    nearest: "Primer (So et al., 2021), keys only",
    note: "Instead of committing every key to the previous token, it learns how much of each to use.",
  },
  {
    name: "Nonlinear contextual keys",
    who: "LLM + feedback, round 4",
    keys: <>k<sub>t</sub> = relu(W<sub>k</sub> x<sub>t</sub> + W′<sub>k</sub> x<sub>t−1</sub>)</>,
    score: 0.431,
    acc: { lookup: 61.6, copy: 64.6, count: 60.5 },
    nearest: "Primer (So et al., 2021), with a nonlinearity",
    note: "The design in the diagram above. Weakest of these four at 100K but the best at 1M, so it is the one in the scaling chart.",
  },
  {
    name: "Previous-key current-value attention",
    who: "LLM, one shot",
    keys: <>k<sub>t</sub> = W<sub>k</sub> x<sub>t−1</sub></>,
    score: 0.432,
    acc: { lookup: 99.7, copy: 30.5, count: 46.6 },
    nearest: "induction heads (Olsson et al., 2022)",
    note: "Its best idea with no feedback at all: each position's key is the token before it, so a query for c lands on whatever came right after c.",
  },
];

export function DesignCards() {
  const tasks: ["lookup" | "copy" | "count", string][] = [["lookup", "lookup"], ["copy", "copying"], ["count", "counting"]];
  return (
    <div className="llm-cards">
      {DESIGNS.map((d) => (
        <div key={d.name} className="llm-card">
          <div className="llm-card-head">
            <h3>{d.name}</h3>
            <span className="who">{d.who}</span>
          </div>
          <div className="eq">{d.keys}</div>
          {d.extra && <div className="eq">{d.extra}</div>}
          <div className="score">
            test loss <b>{d.score.toFixed(3)}</b> <span>vs {ATTN_ACC.score.toFixed(3)} for attention</span>
          </div>
          <div className="accs">
            {tasks.map(([k, lab]) => (
              <div key={k} className="acc">
                <span className="t">{lab}</span>
                <span className="track">
                  <span className="fill" style={{ width: `${d.acc[k]}%` }} />
                  <span className="tick" style={{ left: `${ATTN_ACC[k]}%` }} title={`attention ${ATTN_ACC[k]}%`} />
                </span>
                <span className="n">{d.acc[k].toFixed(0)}%</span>
              </div>
            ))}
          </div>
          <p>{d.note}</p>
          <p className="near">Closest published design it named: {d.nearest}</p>
        </div>
      ))}
    </div>
  );
}
