"use client";

import { useState } from "react";

const SYSTEMS = [
  { label: "NVIDIA H200 (BF16)", tps: 230, cls: "" },
  { label: "NVIDIA B300 (BF16)", tps: 283, cls: "" },
  { label: "Groq LPU", tps: 609, cls: "" },
  { label: "SambaNova RDU", tps: 916, cls: "" },
  { label: "Cerebras WSE-3", tps: 1936, cls: "wafer" },
  { label: "Ours (1× B300)", tps: 2621, cls: "us" },
] as const;

const PRESETS = [
  { label: "Voice (120 tok)", tokens: 120 },
  { label: "Code diff (1K)", tokens: 1000 },
  { label: "10-step agent (10K)", tokens: 10000 },
  { label: "Reasoning (30K)", tokens: 30000 },
] as const;

function fmtDur(sec: number): string {
  if (sec < 1) return `${Math.round(sec * 1000)} ms`;
  if (sec < 10) return `${sec.toFixed(2)} s`;
  if (sec < 60) return `${sec.toFixed(1)} s`;
  const m = Math.floor(sec / 60);
  const rem = sec - m * 60;
  return `${m}m ${rem.toFixed(0)}s`;
}

export default function ImpactCalculator() {
  const [tokens, setTokens] = useState<number>(1000);
  const [activePreset, setActivePreset] = useState<number | null>(1000);

  const slowest = tokens / SYSTEMS[0].tps;
  const bf = tokens / 283;
  const us = tokens / 2621;
  const verdict =
    us < 0.2
      ? "Inside a single human speech pause."
      : us < 1.0
        ? "Faster than you can blink and move your eyes to the next line."
        : us < 5.0
          ? "Short enough to stay in flow without switching browser tabs."
          : "Turns a coffee-break wait into a quick check-in.";

  return (
    <div className="widget" id="impact-calc">
      <div className="widget-head">
        <span className="widget-title">Decode time by workload</span>
        <span className="widget-sub">Llama 3.1 8B, single user</span>
      </div>
      <div className="pills" role="group" aria-label="Workload presets">
        {PRESETS.map((p) => (
          <button
            key={p.tokens}
            type="button"
            className={`pill ${activePreset === p.tokens ? "active" : ""}`}
            onClick={() => {
              setTokens(p.tokens);
              setActivePreset(p.tokens);
            }}
          >
            {p.label}
          </button>
        ))}
      </div>
      <div className="slider-row">
        <label htmlFor="tok-slider">Tokens</label>
        <input
          id="tok-slider"
          type="range"
          min={100}
          max={50000}
          step={100}
          value={Math.max(100, tokens)}
          onChange={(e) => {
            setTokens(Number(e.target.value));
            setActivePreset(null);
          }}
        />
        <output id="tok-out" htmlFor="tok-slider">
          {tokens.toLocaleString()} tok
        </output>
      </div>
      <div className="calc-bars">
        {SYSTEMS.map((s) => {
          const sec = tokens / s.tps;
          const width = Math.max(2.5, (sec / slowest) * 100);
          return (
            <div key={s.label} className={`calc-row ${s.cls}`}>
              <span className="lbl">{s.label}</span>
              <span className="calc-track">
                <span
                  className="calc-fill"
                  style={{ width: `${width.toFixed(1)}%` }}
                />
              </span>
              <span className="val">{fmtDur(sec)}</span>
            </div>
          );
        })}
      </div>
      <div className="calc-note">
        At {tokens.toLocaleString()} generated tokens, 1× B300 drops wait time
        from {fmtDur(bf)} (BF16) to {fmtDur(us)} (9.3× faster). {verdict}
      </div>
    </div>
  );
}
