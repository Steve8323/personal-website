"use client";

import { useState } from "react";

type ArmId = "bf16" | "pard" | "minp" | "cas" | "raw";

type PoemArm = {
  id: ArmId;
  label: string;
  speed: string;
  rep4: string;
  rep4Neg?: boolean;
  ppl: string;
  text: string;
};

const ARMS: PoemArm[] = [
  {
    id: "bf16",
    label: "BF16 (ng5)",
    speed: "298.9 tok/s avg",
    rep4: "rep4: 0.016",
    ppl: "BF16 PPL: 1.67",
    text: `In twilight's hush, where basalt cliffs do stand,
A lone lighthouse keeper watches the sea,
As November's gale begins to gather hand
In darkening skies, a tempest's wild decree.
The wind, a mournful zither, starts to play
A minor key, its notes like sorrow's sigh,
As waves, like shattered glass, crash on the bay,
And darkness gathers, like a thief, to lie.`,
  },
  {
    id: "pard",
    label: "PARD-2 Strict",
    speed: "1,231.8 tok/s avg",
    rep4: "rep4: 0.045",
    ppl: "BF16 PPL: 2.00",
    text: `The gale's dark wings unfold, a vast expanse
Of stormy grey, where wind and waves do play
Amidst the basalt cliffs, a lone figure stands
A lighthouse keeper, steadfast as the stone
That holds the light aloft, a beacon's hand
Guiding the lost through treacherous, darkening tone
The waves crash, foam-flecked, on the rocky shore
As night's dark veil descends, and gale's wild roar`,
  },
  {
    id: "minp",
    label: "DFlash Min-p",
    speed: "1,805.8 tok/s avg",
    rep4: "rep4: 0.036",
    ppl: "BF16 PPL: 2.32",
    text: `In the late-November gale, I stand
A lone sentinel, at watch on the shore,
The basalt cliffs, like sentinels of old,
Gaze out upon the waves, their darkened score.
The wind howls loud, a mournful, lonely sound,
As the lighthouse's beam cuts through the gloom profound.`,
  },
  {
    id: "cas",
    label: "DFlash M=64",
    speed: "1,815.7 tok/s avg",
    rep4: "rep4: 0.118",
    ppl: "BF16 PPL: 2.63",
    text: `In twilight's hush, where gale's dark veil
Descends, and basalt cliffs, like ancient stone,
Stand sentinel, the lighthouse's beam
A lonely cry, in wind's wild, mournful tone.
The keeper's watch, a solitary night
Awaits the storm's wild, dark, and savage might`,
  },
  {
    id: "raw",
    label: "Raw Greedy (loop)",
    speed: "2,445.5 tok/s avg",
    rep4: "rep4: 0.560",
    rep4Neg: true,
    ppl: "BF16 PPL: 1.78 (!)",
    text: `The wind, a mournful sigh, a low, sweet moan,
As the gale gathers, a dark, wild sea,
The waves, a churning, frothy, foamy throne,
The lighthouse stands, a steadfast, iron sea.
The storm, a gathering, a wild, wild sea,
The lighthouse, a steadfast, steadfast, iron sea...`,
  },
];

export default function PoemTabs() {
  const [active, setActive] = useState<ArmId>("bf16");
  const current = ARMS.find((a) => a.id === active) ?? ARMS[0];

  return (
    <div className="widget" id="poem-tabs">
      <div className="widget-head">
        <span className="widget-title">
          <code>sonnet_lighthouse</code>
        </span>
        <span className="widget-sub">Exact 1× B300 generations</span>
      </div>
      <div className="pills" role="tablist" aria-label="Choose decoding run">
        {ARMS.map((arm) => (
          <button
            key={arm.id}
            type="button"
            role="tab"
            aria-selected={active === arm.id}
            className={`pill ${active === arm.id ? "active" : ""}`}
            onClick={() => setActive(arm.id)}
          >
            {arm.label}
          </button>
        ))}
      </div>

      <div className="poem-panel" role="tabpanel">
        <div className="poem-meta">
          <span>{current.speed}</span>
          <span className={current.rep4Neg ? "neg" : undefined}>
            {current.rep4}
          </span>
          <span>{current.ppl}</span>
        </div>
        <pre className="poem-box">{current.text}</pre>
      </div>
    </div>
  );
}
