"use client";

import { useMemo, useState } from "react";
import {
  ALL_LEVER_ROWS,
  CONCURRENCY_POINTS,
  CONTEXT_16U_POINTS,
  CONTEXT_1U_POINTS,
  CONTEXT_64U_POINTS,
  FIDELITY_1K_POINTS,
  FIDELITY_POETRY_POINTS,
  type ParetoPoint,
  type PointOutcome,
} from "@/lib/pareto-data";

const W = 680;
const H = 324;
const PAD = { l: 64, r: 30, t: 26, b: 44 };
const PW = W - PAD.l - PAD.r;
const PH = H - PAD.t - PAD.b;

function sxLinear(v: number, min: number, max: number) {
  return PAD.l + ((v - min) / (max - min)) * PW;
}

function syLinear(v: number, min: number, max: number) {
  return PAD.t + PH - ((v - min) / (max - min)) * PH;
}

function sxLog2(v: number, min: number, max: number) {
  const lv = Math.log2(v);
  const lmin = Math.log2(min);
  const lmax = Math.log2(max);
  return PAD.l + ((lv - lmin) / (lmax - lmin)) * PW;
}

function polylinePath(coords: Array<[number, number]>): string {
  return coords
    .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(" ");
}

function upperEnvelopePath(coords: Array<[number, number]>, topY: number): string {
  if (coords.length < 2) return "";
  const firstX = coords[0][0];
  const lastX = coords[coords.length - 1][0];
  return `${polylinePath(coords)} L${lastX.toFixed(1)} ${topY.toFixed(1)} L${firstX.toFixed(1)} ${topY.toFixed(1)} Z`;
}

function PointMarker({
  cx,
  cy,
  outcome,
  active,
  fill = "#3FAE74",
}: {
  cx: number;
  cy: number;
  outcome: PointOutcome;
  active: boolean;
  fill?: string;
}) {
  if (outcome === "failed") {
    const r = active ? 5.5 : 4.2;
    return (
      <g>
        {active && (
          <circle
            cx={cx}
            cy={cy}
            r={9}
            fill="none"
            stroke="#F85149"
            strokeWidth="1.2"
            opacity="0.7"
          />
        )}
        <line
          x1={cx - r}
          y1={cy - r}
          x2={cx + r}
          y2={cy + r}
          stroke="#F85149"
          strokeWidth={active ? 2.4 : 2}
          strokeLinecap="round"
        />
        <line
          x1={cx - r}
          y1={cy + r}
          x2={cx + r}
          y2={cy - r}
          stroke="#F85149"
          strokeWidth={active ? 2.4 : 2}
          strokeLinecap="round"
        />
      </g>
    );
  }
  return (
    <circle
      cx={cx}
      cy={cy}
      r={active ? 6.5 : outcome === "frontier" ? 5 : 4}
      fill={outcome === "frontier" ? fill : "#060A10"}
      stroke={active ? "#E3E9E4" : outcome === "frontier" ? "#060A10" : "#7B8A84"}
      strokeWidth={active ? 2 : 1.5}
    />
  );
}

export function ConcurrencyParetoChart() {
  const [selected, setSelected] = useState<ParetoPoint>(
    CONCURRENCY_POINTS.find((p) => p.id === "u512-spec-m4")!,
  );

  const xMin = -60;
  const xMax = 3080;
  const yMin = -2000;
  const yMax = 72000;

  const front = CONCURRENCY_POINTS.filter((p) => p.outcome === "frontier").sort(
    (a, b) => a.x - b.x,
  );
  const frontCoords = front.map<[number, number]>((p) => [
    sxLinear(p.x, xMin, xMax),
    syLinear(p.y, yMin, yMax),
  ]);
  const frontPath = polylinePath(frontCoords);
  const beatZone = upperEnvelopePath(frontCoords, PAD.t);

  const xTicks = [0, 500, 1000, 1500, 2000, 2500, 3000];
  const yTicks = [0, 15000, 30000, 45000, 60000];

  return (
    <figure className="pareto-fig">
      <div className="pareto-frame">
        <div className="pareto-head">
          <span className="pareto-title">
            Lever 1 · Concurrency Frontier (U = 1 → 2,048 Users, 1K Context)
          </span>
          <span className="pareto-dir">Beat interpolation ↗ → 🍪 + SOTA</span>
        </div>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="pareto-svg"
          role="img"
          aria-label="Pareto frontier of per-user decode speed versus aggregate throughput from 1 to 2,048 concurrent users on 1x NVIDIA B300"
        >
          {xTicks.map((t) => {
            const x = sxLinear(t, xMin, xMax);
            return (
              <g key={`x-${t}`}>
                <line
                  x1={x}
                  y1={PAD.t}
                  x2={x}
                  y2={PAD.t + PH}
                  stroke="#141E28"
                  strokeWidth="1"
                />
                <text x={x} y={H - 22} textAnchor="middle" className="p-tick">
                  {t.toLocaleString()}
                </text>
              </g>
            );
          })}
          {yTicks.map((t) => {
            const y = syLinear(t, yMin, yMax);
            return (
              <g key={`y-${t}`}>
                <line
                  x1={PAD.l}
                  y1={y}
                  x2={W - PAD.r}
                  y2={y}
                  stroke="#141E28"
                  strokeWidth="1"
                />
                <text
                  x={PAD.l - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  className="p-tick"
                >
                  {t === 0 ? "0" : `${t / 1000}k`}
                </text>
              </g>
            );
          })}

          {/* Shaded Beat-the-Interpolation zone */}
          <path d={beatZone} fill="rgba(63, 174, 116, 0.08)" />
          <text
            x={W - PAD.r - 10}
            y={PAD.t + 16}
            textAnchor="end"
            className="p-open"
          >
            Shaded zone beats interpolation → cookie + SOTA
          </text>

          {/* Active interpolated Pareto curve */}
          <path
            d={frontPath}
            fill="none"
            stroke="#3FAE74"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {CONCURRENCY_POINTS.map((p) => {
            const cx = sxLinear(p.x, xMin, xMax);
            const cy = syLinear(p.y, yMin, yMax);
            const active = selected.id === p.id;
            return (
              <g
                key={p.id}
                onMouseEnter={() => setSelected(p)}
                onClick={() => setSelected(p)}
                style={{ cursor: "pointer" }}
              >
                <PointMarker
                  cx={cx}
                  cy={cy}
                  outcome={p.outcome}
                  active={active}
                />
                <text
                  x={cx + (p.dx ?? 8)}
                  y={cy + (p.dy ?? 4)}
                  textAnchor={p.anchor ?? "start"}
                  className={
                    p.outcome === "failed"
                      ? "p-lbl-fail"
                      : p.outcome === "frontier"
                        ? "p-lbl"
                        : "p-lbl-dim"
                  }
                >
                  {p.shortLabel}
                </text>
              </g>
            );
          })}

          <text
            x={PAD.l + PW / 2}
            y={H - 5}
            textAnchor="middle"
            className="p-axis"
          >
            Per-User Decode Speed (tok/s/user)
          </text>
          <text
            x={16}
            y={PAD.t + PH / 2}
            textAnchor="middle"
            transform={`rotate(-90 16 ${PAD.t + PH / 2})`}
            className="p-axis"
          >
            Aggregate Throughput (tok/s)
          </text>
        </svg>
        <div className="pareto-readout">
          <span
            className="p-dot"
            data-frontier={
              selected.outcome === "failed"
                ? "fail"
                : selected.outcome === "frontier"
                  ? "1"
                  : "0"
            }
          />
          <span className="p-r-lbl">{selected.label}:</span>{" "}
          <span>{selected.meta}</span>
        </div>
      </div>
      <figcaption>
        Measured 1× NVIDIA B300 concurrency baseline from U = 1 (2,621 tok/s) to
        U = 512 (61,212 tok/s aggregate, 57.4 GB VRAM) and 2,048 live plain
        streams (187.2 GB VRAM), hitting HBM OOM at 2,560 users (red ×). Solid
        green dots form the verified interpolation frontier; hollow dots are
        reached but dominated runs.
      </figcaption>
    </figure>
  );
}

export function FidelityParetoChart() {
  const [mode, setMode] = useState<"1k" | "poetry">("1k");
  const points = mode === "1k" ? FIDELITY_1K_POINTS : FIDELITY_POETRY_POINTS;
  const [selectedId, setSelectedId] = useState<string>("fid-spec-strict");
  const selected =
    points.find((p) => p.id === selectedId) ??
    points.find((p) => p.outcome === "frontier") ??
    points[0];

  const xMin = mode === "1k" ? 1.18 : 1.56;
  const xMax = mode === "1k" ? 1.82 : 2.82;
  const yMin = 0;
  const yMax = mode === "1k" ? 3100 : 2750;

  const front = points
    .filter((p) => p.outcome === "frontier")
    .sort((a, b) => a.x - b.x);
  const frontCoords = front.map<[number, number]>((p) => [
    sxLinear(p.x, xMin, xMax),
    syLinear(p.y, yMin, yMax),
  ]);
  const frontPath = polylinePath(frontCoords);
  const beatZone = upperEnvelopePath(frontCoords, PAD.t);

  const xTicks =
    mode === "1k"
      ? [1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8]
      : [1.6, 1.8, 2.0, 2.2, 2.4, 2.6, 2.8];
  const yTicks =
    mode === "1k"
      ? [0, 500, 1000, 1500, 2000, 2500, 3000]
      : [0, 500, 1000, 1500, 2000, 2500];

  return (
    <figure className="pareto-fig">
      <div className="pareto-frame">
        <div className="pareto-head">
          <span className="pareto-title">
            Lever 2 · Perplexity vs. Decode Speed (1× B300, rep4 ≤ 0.13)
          </span>
          <div className="pareto-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "1k"}
              className={mode === "1k" ? "active" : undefined}
              onClick={() => {
                setMode("1k");
                setSelectedId("fid-spec-strict");
              }}
            >
              1K/1K (BF16 PPL)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "poetry"}
              className={mode === "poetry" ? "active" : undefined}
              onClick={() => {
                setMode("poetry");
                setSelectedId("dflash-minp");
              }}
            >
              Clean poetry (12 unseen)
            </button>
          </div>
        </div>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="pareto-svg"
          role="img"
          aria-label="Pareto frontier of unmodified BF16 teacher perplexity versus single-user decode speed on 1x NVIDIA B300"
        >
          {xTicks.map((t) => {
            const x = sxLinear(t, xMin, xMax);
            return (
              <g key={`x-${t}`}>
                <line
                  x1={x}
                  y1={PAD.t}
                  x2={x}
                  y2={PAD.t + PH}
                  stroke="#141E28"
                  strokeWidth="1"
                />
                <text x={x} y={H - 22} textAnchor="middle" className="p-tick">
                  {t.toFixed(1)}
                </text>
              </g>
            );
          })}
          {yTicks.map((t) => {
            const y = syLinear(t, yMin, yMax);
            return (
              <g key={`y-${t}`}>
                <line
                  x1={PAD.l}
                  y1={y}
                  x2={W - PAD.r}
                  y2={y}
                  stroke="#141E28"
                  strokeWidth="1"
                />
                <text
                  x={PAD.l - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  className="p-tick"
                >
                  {t.toLocaleString()}
                </text>
              </g>
            );
          })}

          <path d={beatZone} fill="rgba(63, 174, 116, 0.08)" />
          <text x={PAD.l + 10} y={PAD.t + 15} className="p-open">
            ↖ Push up &amp; left (beat interpolation → cookie)
          </text>

          <path
            d={frontPath}
            fill="none"
            stroke="#3FAE74"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {points.map((p) => {
            const cx = sxLinear(p.x, xMin, xMax);
            const cy = syLinear(p.y, yMin, yMax);
            const active = selected.id === p.id;
            return (
              <g
                key={p.id}
                onMouseEnter={() => setSelectedId(p.id)}
                onClick={() => setSelectedId(p.id)}
                style={{ cursor: "pointer" }}
              >
                <PointMarker
                  cx={cx}
                  cy={cy}
                  outcome={p.outcome}
                  active={active}
                />
                <text
                  x={cx + (p.dx ?? 8)}
                  y={cy + (p.dy ?? 4)}
                  textAnchor={p.anchor ?? "start"}
                  className={
                    p.outcome === "failed"
                      ? "p-lbl-fail"
                      : p.outcome === "frontier"
                        ? "p-lbl"
                        : "p-lbl-dim"
                  }
                >
                  {p.shortLabel}
                </text>
              </g>
            );
          })}

          <text
            x={PAD.l + PW / 2}
            y={H - 5}
            textAnchor="middle"
            className="p-axis"
          >
            Unmodified BF16 Teacher Perplexity (lower = closer to bitwise BF16,
            rep4 ≤ 0.13)
          </text>
          <text
            x={16}
            y={PAD.t + PH / 2}
            textAnchor="middle"
            transform={`rotate(-90 16 ${PAD.t + PH / 2})`}
            className="p-axis"
          >
            Decode Speed (tok/s)
          </text>
        </svg>
        <div className="pareto-readout">
          <span
            className="p-dot"
            data-frontier={
              selected.outcome === "failed"
                ? "fail"
                : selected.outcome === "frontier"
                  ? "1"
                  : "0"
            }
          />
          <span className="p-r-lbl">{selected.label}:</span>{" "}
          <span>{selected.meta}</span>
        </div>
      </div>
      <figcaption>
        Exact unmodified BF16 teacher-forced perplexity vs. single-user decode
        speed. Left tab: 8-point monotonic 1K/1K sweep (285 → 2,795 tok/s, all
        rep4 ≤ 0.06, nuc90 ≥ 0.96). Right tab: 12 unseen formal poems showing
        both the clean frontier and the disqualified loop-inflated greedy run
        (red ×, rep4 = 0.44).
      </figcaption>
    </figure>
  );
}

export function ContextParetoChart() {
  const all = [
    ...CONTEXT_1U_POINTS,
    ...CONTEXT_16U_POINTS,
    ...CONTEXT_64U_POINTS,
  ];
  const [selected, setSelected] = useState<ParetoPoint>(
    CONTEXT_1U_POINTS.find((p) => p.id === "c1u-64k")!,
  );

  const xMin = 1;
  const xMax = 128;
  const yMin = 0;
  const yMax = 2800;

  const front1u = CONTEXT_1U_POINTS.filter((p) => p.outcome === "frontier");
  const front16u = CONTEXT_16U_POINTS.filter((p) => p.outcome === "frontier");
  const front64u = CONTEXT_64U_POINTS.filter((p) => p.outcome === "frontier");

  const coords1u = front1u.map<[number, number]>((p) => [
    sxLog2(p.x, xMin, xMax),
    syLinear(p.y, yMin, yMax),
  ]);
  const path1u = polylinePath(coords1u);
  const beatZone1u = upperEnvelopePath(coords1u, PAD.t);
  const path16u = polylinePath(
    front16u.map((p) => [sxLog2(p.x, xMin, xMax), syLinear(p.y, yMin, yMax)]),
  );
  const path64u = polylinePath(
    front64u.map((p) => [sxLog2(p.x, xMin, xMax), syLinear(p.y, yMin, yMax)]),
  );

  const xTicks = [1, 2, 4, 8, 16, 32, 64, 128];
  const yTicks = [0, 500, 1000, 1500, 2000, 2500];

  return (
    <figure className="pareto-fig">
      <div className="pareto-frame">
        <div className="pareto-head">
          <span className="pareto-title">
            Lever 3 · Context Length Frontier (1K → 128K across 1, 16, 64 Users)
          </span>
          <span className="pareto-dir">Beat log₂ interpolation ↗</span>
        </div>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="pareto-svg"
          role="img"
          aria-label="Pareto frontier of context length from 1K to 128K tokens versus per-user decode speed across 1, 16, and 64 concurrent users on 1x NVIDIA B300"
        >
          {xTicks.map((t) => {
            const x = sxLog2(t, xMin, xMax);
            return (
              <g key={`x-${t}`}>
                <line
                  x1={x}
                  y1={PAD.t}
                  x2={x}
                  y2={PAD.t + PH}
                  stroke="#141E28"
                  strokeWidth="1"
                />
                <text x={x} y={H - 22} textAnchor="middle" className="p-tick">
                  {t}K
                </text>
              </g>
            );
          })}
          {yTicks.map((t) => {
            const y = syLinear(t, yMin, yMax);
            return (
              <g key={`y-${t}`}>
                <line
                  x1={PAD.l}
                  y1={y}
                  x2={W - PAD.r}
                  y2={y}
                  stroke="#141E28"
                  strokeWidth="1"
                />
                <text
                  x={PAD.l - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  className="p-tick"
                >
                  {t.toLocaleString()}
                </text>
              </g>
            );
          })}

          <path d={beatZone1u} fill="rgba(63, 174, 116, 0.07)" />

          {/* 1u, 16u, 64u curves */}
          <path
            d={path1u}
            fill="none"
            stroke="#3FAE74"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={path16u}
            fill="none"
            stroke="#E5B85B"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={path64u}
            fill="none"
            stroke="#58A6FF"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Legend */}
          <g transform={`translate(${W - PAD.r - 224}, ${PAD.t + 6})`}>
            <rect
              x="0"
              y="0"
              width="218"
              height="62"
              rx="4"
              fill="#0A1118"
              stroke="#141E28"
            />
            <line
              x1="10"
              y1="14"
              x2="28"
              y2="14"
              stroke="#3FAE74"
              strokeWidth="2.5"
            />
            <text x="34" y="18" className="p-lbl">
              1 user (ftl1 + FP8 KV)
            </text>
            <line
              x1="10"
              y1="31"
              x2="28"
              y2="31"
              stroke="#E5B85B"
              strokeWidth="2.2"
            />
            <text x="34" y="35" className="p-lbl">
              16 users (per user)
            </text>
            <line
              x1="10"
              y1="48"
              x2="28"
              y2="48"
              stroke="#58A6FF"
              strokeWidth="2.2"
            />
            <text x="34" y="52" className="p-lbl">
              64 users (per user · × OOM)
            </text>
          </g>

          {all.map((p) => {
            const fill = p.id.startsWith("c64u")
              ? "#58A6FF"
              : p.id.startsWith("c16u")
                ? "#E5B85B"
                : "#3FAE74";
            const cx = sxLog2(p.x, xMin, xMax);
            const cy = syLinear(p.y, yMin, yMax);
            const active = selected.id === p.id;
            return (
              <g
                key={p.id}
                onMouseEnter={() => setSelected(p)}
                onClick={() => setSelected(p)}
                style={{ cursor: "pointer" }}
              >
                <PointMarker
                  cx={cx}
                  cy={cy}
                  outcome={p.outcome}
                  active={active}
                  fill={fill}
                />
                <text
                  x={cx + (p.dx ?? 8)}
                  y={cy + (p.dy ?? -8)}
                  textAnchor={p.anchor ?? "start"}
                  className={p.outcome === "failed" ? "p-lbl-fail" : "p-lbl"}
                >
                  {p.shortLabel}
                </text>
              </g>
            );
          })}

          <text
            x={PAD.l + PW / 2}
            y={H - 5}
            textAnchor="middle"
            className="p-axis"
          >
            Committed Context Length (log₂ scale, tokens)
          </text>
          <text
            x={16}
            y={PAD.t + PH / 2}
            textAnchor="middle"
            transform={`rotate(-90 16 ${PAD.t + PH / 2})`}
            className="p-axis"
          >
            Per-User Speed (tok/s)
          </text>
        </svg>
        <div className="pareto-readout">
          <span
            className="p-dot"
            data-frontier={
              selected.outcome === "failed"
                ? "fail"
                : selected.id.startsWith("c64u")
                  ? "3"
                  : selected.id.startsWith("c16u")
                    ? "2"
                    : "1"
            }
          />
          <span className="p-r-lbl">{selected.label}:</span>{" "}
          <span>{selected.meta}</span>
        </div>
      </div>
      <figcaption>
        Sustained per-user speed from 1K to 128K tokens across U = 1, 16, and 64
        concurrent users. Red × markers show exact failure boundaries: 1u @ 128K
        failed the anti-loop gate (rep4 = 0.164 &gt; 0.13) and 64u @ 64K hit the
        267.7 GB HBM OOM wall.
      </figcaption>
    </figure>
  );
}

export function ThreeLeverExporter() {
  const [lever, setLever] = useState<
    "All" | "Concurrency" | "Perplexity" | "Context"
  >("All");
  const [outcome, setOutcome] = useState<
    "all" | "frontier" | "dominated" | "failed"
  >("all");

  const filtered = useMemo(() => {
    return ALL_LEVER_ROWS.filter((r) => {
      if (lever !== "All" && r.lever !== lever) return false;
      if (outcome !== "all" && r.outcome !== outcome) return false;
      return true;
    });
  }, [lever, outcome]);

  function downloadFile(content: string, filename: string, mime: string) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function handleExportCsv() {
    const headers = [
      "id",
      "lever",
      "outcome",
      "label",
      "users",
      "context_k",
      "bf16_ppl",
      "per_user_tok_s",
      "agg_tok_s",
      "rep4",
      "vram_gb",
      "notes",
    ];
    const esc = (v: unknown) => {
      const s = v === null || v === undefined ? "" : String(v);
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const lines = [
      headers.join(","),
      ...filtered.map((r) =>
        [
          r.id,
          r.lever,
          r.outcome,
          r.label,
          r.users,
          r.contextK,
          r.bf16Ppl,
          r.perUserTokS,
          r.aggTokS,
          r.rep4,
          r.vramGb,
          r.notes,
        ]
          .map(esc)
          .join(","),
      ),
    ];
    downloadFile(
      lines.join("\n") + "\n",
      "llama8b_pareto_3levers.csv",
      "text/csv;charset=utf-8",
    );
  }

  function handleExportJson() {
    downloadFile(
      JSON.stringify(
        {
          benchmark: "Llama 8B Inference Pareto Benchmark",
          hardware: "1x NVIDIA B300 (267.7 GB)",
          filter: { lever, outcome },
          count: filtered.length,
          runs: filtered,
        },
        null,
        2,
      ) + "\n",
      "llama8b_pareto_3levers.json",
      "application/json;charset=utf-8",
    );
  }

  return (
    <div className="pareto-exporter">
      <div className="pareto-exp-bar">
        <div className="pareto-exp-filters">
          <div className="pareto-tabs" role="tablist" aria-label="Filter lever">
            {(["All", "Concurrency", "Perplexity", "Context"] as const).map(
              (lv) => (
                <button
                  key={lv}
                  type="button"
                  role="tab"
                  aria-selected={lever === lv}
                  className={lever === lv ? "active" : undefined}
                  onClick={() => setLever(lv)}
                >
                  {lv}
                </button>
              ),
            )}
          </div>
          <div
            className="pareto-tabs"
            role="tablist"
            aria-label="Filter outcome"
          >
            {(
              [
                ["all", "All runs"],
                ["frontier", "SOTA"],
                ["dominated", "Dominated"],
                ["failed", "Failed / OOM"],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={outcome === k}
                className={outcome === k ? "active" : undefined}
                onClick={() => setOutcome(k)}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>
        <div className="pareto-exp-actions">
          <button type="button" onClick={handleExportCsv}>
            Export CSV ({filtered.length})
          </button>
          <button type="button" onClick={handleExportJson}>
            Export JSON
          </button>
        </div>
      </div>

      <div className="pareto-exp-table-wrap">
        <table className="pareto-exp-table">
          <thead>
            <tr>
              <th>Status</th>
              <th>Lever</th>
              <th>Run</th>
              <th>U</th>
              <th>Ctx</th>
              <th>PPL</th>
              <th>tok/s/u</th>
              <th>Agg</th>
              <th>VRAM</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={`${r.lever}-${r.id}`}>
                <td>
                  <span className="p-badge" data-outcome={r.outcome}>
                    {r.outcome === "frontier"
                      ? "SOTA"
                      : r.outcome === "failed"
                        ? "FAIL/OOM"
                        : "DOM"}
                  </span>
                </td>
                <td>{r.lever}</td>
                <td title={r.notes}>{r.label}</td>
                <td className="num">{r.users.toLocaleString()}</td>
                <td className="num">{r.contextK}K</td>
                <td className="num">
                  {r.bf16Ppl !== null ? r.bf16Ppl.toFixed(2) : "—"}
                </td>
                <td className="num">
                  {r.perUserTokS !== null
                    ? r.perUserTokS.toLocaleString(undefined, {
                        maximumFractionDigits: 1,
                      })
                    : "—"}
                </td>
                <td className="num">
                  {r.aggTokS !== null
                    ? Math.round(r.aggTokS).toLocaleString()
                    : "—"}
                </td>
                <td className="num">
                  {r.vramGb !== null ? `${r.vramGb.toFixed(1)}G` : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
