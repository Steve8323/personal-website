"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// Black Forest live record, read through this site's same-origin proxy (next.config.ts rewrites).
// The record carries positions and reference prices only.
const API = "/api/live/record";
const COINS: [string, string][] = [
  ["BTC-USD", "Bitcoin"],
  ["ETH-USD", "Ether"],
  ["SOL-USD", "Solana"],
  ["XRP-USD", "XRP"],
];

type Pos = Record<string, number>;
type Signal = {
  seq: number;
  bar_close: string;
  positions?: Pos;
  hash: string;
  published_at?: string;
  return_of_previous_position?: number | null;
};
type Venue = {
  venue?: string;
  updated_at?: string;
  equity_usd?: number | null;
  positions?: Record<string, number>;
  market_open?: boolean;
  details?: { market_open?: boolean };
};
type LiveRecord = { first_signal?: string; signals?: Signal[]; venues?: Record<string, Venue> };
type Order = {
  ticker?: string;
  symbol?: string;
  side?: string;
  action?: string;
  qty?: number;
  notional?: number;
  from_qty?: number;
  count?: number;
  price_cents?: number;
  fill_count?: string | number;
  status?: string;
};
type Entry = { venue: string; updated_at: string; equity_usd?: number | null; orders?: Order[] };

const fmtTime = (s: string) => {
  const d = new Date(s);
  return (
    d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }) +
    ", " +
    d.toISOString().slice(11, 16)
  );
};
const ago = (iso?: string) => {
  if (!iso) return "";
  const m = Math.round((Date.now() - Date.parse(iso)) / 60000);
  return m < 1 ? "just now" : m < 90 ? `${m} min ago` : `${Math.round(m / 60)} h ago`;
};
const usd = (v: number) => "$" + Number(v).toLocaleString("en-US", { maximumFractionDigits: 0 });
const pct = (v: number, d = 0) => (v >= 0 ? "+" : "") + v.toFixed(d) + "%";

function PosCell({ w }: { w: number }) {
  const a = Math.round(Math.abs(w) * 100);
  if (a === 0) return <span className="muted">Flat</span>;
  return (
    <span className={w > 0 ? "long" : "neg"}>
      {w > 0 ? "Long" : "Short"} {a}%
    </span>
  );
}

function TradeLine({ d }: { d: number }) {
  const a = Math.round(Math.abs(d) * 1000) / 10;
  if (a < 0.1) return null;
  return (
    <>
      <br />
      <span className="live-d">
        {d > 0 ? "buy" : "sell"} {a}%
      </span>
    </>
  );
}

function GrowthChart({ xs, vals }: { xs: string[]; vals: number[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(640);
  const [hover, setHover] = useState<number | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver((e) => setW(Math.max(280, e[0].contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const H = Math.max(180, Math.round(w * 0.36));
  const m = { l: 56, r: 14, t: 10, b: 26 };
  const n = vals.length;
  let lo = Math.min(...vals);
  let hi = Math.max(...vals);
  const pad = Math.max((hi - lo) * 0.12, 0.002);
  lo -= pad;
  hi += pad;
  const X = (i: number) => m.l + (w - m.l - m.r) * (n === 1 ? 0 : i / (n - 1));
  const Y = (v: number) => m.t + (H - m.t - m.b) * (1 - (v - lo) / (hi - lo));
  const ticks = [0, 1, 2, 3].map((k) => lo + ((hi - lo) * k) / 3);
  const dec = hi - lo > 0.05 ? 2 : 3;
  const path = vals.map((v, i) => `${i ? "L" : "M"}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join("");
  const labels: { i: number; t: string }[] = [];
  let last = "";
  xs.forEach((x, i) => {
    const t = new Date(x).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
    if (t !== last) {
      labels.push({ i, t });
      last = t;
    }
  });
  const onMove = (clientX: number) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    const i = Math.round(((clientX - r.left - m.l) / (w - m.l - m.r)) * (n - 1));
    setHover(Math.max(0, Math.min(n - 1, i)));
  };
  return (
    <div className="live-chart" ref={ref}>
      <svg
        width={w}
        height={H}
        viewBox={`0 0 ${w} ${H}`}
        role="img"
        aria-label="Growth of one dollar following the live signal"
        onMouseMove={(e) => onMove(e.clientX)}
        onMouseLeave={() => setHover(null)}
        onTouchStart={(e) => onMove(e.touches[0].clientX)}
        onTouchMove={(e) => onMove(e.touches[0].clientX)}
      >
        {ticks.map((v, k) => (
          <g key={k}>
            <line x1={m.l} x2={w - m.r} y1={Y(v)} y2={Y(v)} stroke="var(--line)" />
            <text x={m.l - 8} y={Y(v) + 4} textAnchor="end" fontSize={12} fill="var(--ink3)">
              ${v.toFixed(dec)}
            </text>
          </g>
        ))}
        {labels.map(({ i, t }) => (
          <text key={i} x={X(i)} y={H - 6} fontSize={12} fill="var(--ink3)" textAnchor={i === 0 ? "start" : "middle"}>
            {t}
          </text>
        ))}
        <path d={path} fill="none" stroke="var(--accent)" strokeWidth={2} strokeLinejoin="round" />
        {hover != null && (
          <>
            <line x1={X(hover)} x2={X(hover)} y1={m.t} y2={H - m.b} stroke="var(--ink3)" />
            <circle cx={X(hover)} cy={Y(vals[hover])} r={4} fill="var(--accent)" stroke="var(--bg)" strokeWidth={2} />
          </>
        )}
      </svg>
      {hover != null && (
        <div
          className="live-tip"
          style={{ left: X(hover) + 140 > w ? X(hover) - 140 : X(hover) + 12, top: 4 }}
        >
          <b>{fmtTime(xs[hover])} UTC</b>
          <br />${vals[hover].toFixed(3)}
        </div>
      )}
    </div>
  );
}

function VenueCard({ title, v, first, children }: { title: string; v?: Venue; first?: Entry; children: React.ReactNode }) {
  if (!v) return null;
  const chg =
    first && first.equity_usd && v.equity_usd != null && v.venue === "alpaca_paper"
      ? (v.equity_usd / first.equity_usd - 1) * 100
      : null;
  return (
    <div className="live-venue">
      <div className="vh">
        <b>{title}</b>
        <span className="muted">{ago(v.updated_at)}</span>
      </div>
      <div>
        Equity {v.equity_usd == null ? <span className="muted">n/a</span> : usd(v.equity_usd)}
        {chg != null && (
          <span className={chg < 0 ? "neg" : "long"}>
            {" "}
            {pct(chg, 2)} since {fmtTime(first!.updated_at)}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

export default function LiveTrades() {
  const [rec, setRec] = useState<LiveRecord | null>(null);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [failed, setFailed] = useState(false);
  const [allTrades, setAllTrades] = useState(false);
  const [allOrders, setAllOrders] = useState(false);
  const [, setTick] = useState(0);

  const refresh = useCallback(async () => {
    try {
      const [r, t] = await Promise.all([
        fetch(API, { cache: "no-store" }).then((x) => x.json()),
        fetch(`${API}?trades=1`, { cache: "no-store" }).then((x) => x.json()),
      ]);
      setRec(r);
      setEntries(t.entries || []);
      setFailed(false);
    } catch {
      setFailed(true);
    }
    setTick((k) => k + 1);
  }, []);

  useEffect(() => {
    const first = setTimeout(refresh, 0);
    const id = setInterval(() => {
      if (!document.hidden) refresh();
    }, 60000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [refresh]);

  const sig = rec?.signals || [];
  const L = sig[sig.length - 1];

  if (!rec) {
    return <p className="muted">{failed ? "Trades unavailable right now." : "Loading…"}</p>;
  }
  if (!L) {
    return <p className="muted">A new record starts at the next hourly close.</p>;
  }

  const firstEquity: Record<string, Entry> = {};
  for (const e of entries) if (!firstEquity[e.venue] && e.equity_usd != null) firstEquity[e.venue] = e;
  const orders: { t: string; v: string; o: Order }[] = [];
  for (const e of entries) for (const o of e.orders || []) orders.push({ t: e.updated_at, v: e.venue, o });
  orders.reverse();

  const V = rec.venues || {};
  const a = V.alpaca_paper;
  const k = V.kalshi_demo;
  const closed = a && (a.market_open === false || a.details?.market_open === false);

  const xs = [sig[0].bar_close];
  const vals = [1];
  let eq = 1;
  for (let i = 1; i < sig.length; i++) {
    eq *= 1 + (sig[i].return_of_previous_position || 0);
    vals.push(eq);
    xs.push(sig[i].bar_close);
  }

  const rows = [];
  for (let i = sig.length - 1; i >= 0 && (allTrades || sig.length - 1 - i < 24); i--) rows.push(i);
  const shownOrders = allOrders ? orders : orders.slice(0, 20);

  return (
    <>
      <div className="live-now">
        {COINS.map(([key, name]) => (
          <span key={key}>
            <b>{name}</b> <PosCell w={(L.positions || {})[key] || 0} />
          </span>
        ))}
        <span className="t">{fmtTime(L.bar_close)} UTC</span>
      </div>
      <p className="small muted">
        Record started {rec.first_signal ? fmtTime(rec.first_signal) : ""} UTC. Updated {ago(L.published_at)}. Signal #
        {L.seq}, hash <a href={`${API}?raw=${L.hash}`}>{L.hash.slice(0, 12)}</a>. This page refreshes every minute.
      </p>

      <h2>Accounts</h2>
      <p>The signal trades two practice accounts, an Alpaca paper account and a Kalshi demo account. Both update every hour.</p>
      <div className="live-venues">
        <VenueCard title="Alpaca paper account" v={a} first={firstEquity.alpaca_paper}>
          {a && Object.keys(a.positions || {}).length ? (
            <ul>
              {Object.entries(a.positions || {}).map(([s, w]) => (
                <li key={s}>
                  {s} <PosCell w={w} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="muted">No open positions.</div>
          )}
          {closed && <div className="small muted">US market closed. ETFs rebalance at the next open.</div>}
        </VenueCard>
        <VenueCard title="Kalshi demo account" v={k} first={firstEquity.kalshi_demo}>
          {k && Object.keys(k.positions || {}).length ? (
            <ul>
              {Object.entries(k.positions || {}).map(([t, c]) => (
                <li key={t}>
                  <span className="tk">{t}</span>{" "}
                  <span className={c >= 0 ? "long" : "neg"}>
                    {Math.abs(c)} {c >= 0 ? "YES" : "NO"}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="muted">No open positions.</div>
          )}
        </VenueCard>
      </div>

      {sig.length >= 3 && (
        <figure>
          <GrowthChart xs={xs} vals={vals} />
          <figcaption>Growth of $1 following the live signal since it started, after 5 bp costs.</figcaption>
        </figure>
      )}

      <h2>Every position change</h2>
      <p className="small">Newest first. Each cell is the position after that hour&apos;s trade. The line under it is the trade.</p>
      <div className="live-tablewrap">
        <table aria-label="Every hourly signal">
          <thead>
            <tr>
              <th>Time (UTC)</th>
              {COINS.map(([, n]) => (
                <th key={n}>{n}</th>
              ))}
              <th>Next hour</th>
              <th>Proof</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((i) => {
              const s = sig[i];
              const pv = sig[i - 1];
              const nx = sig[i + 1];
              const rr = nx ? nx.return_of_previous_position : null;
              return (
                <tr key={s.hash}>
                  <td>{fmtTime(s.bar_close)}</td>
                  {COINS.map(([key]) => {
                    const w = (s.positions || {})[key] || 0;
                    const w0 = pv ? (pv.positions || {})[key] || 0 : 0;
                    return (
                      <td key={key}>
                        <PosCell w={w} />
                        <TradeLine d={w - w0} />
                      </td>
                    );
                  })}
                  <td className={rr != null && rr < 0 ? "neg" : undefined}>
                    {rr == null ? <span className="muted">open</span> : pct(rr * 100, 2)}
                  </td>
                  <td>
                    <a className="h" href={`${API}?raw=${s.hash}`}>
                      {s.hash.slice(0, 8)}
                    </a>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {!allTrades && sig.length > 24 && (
        <p>
          <button className="live-more" type="button" onClick={() => setAllTrades(true)}>
            Show all
          </button>
        </p>
      )}

      <h2>Orders sent</h2>
      <div className="live-tablewrap">
        <table className="live-orders" aria-label="Orders sent to the practice accounts">
          <thead>
            <tr>
              <th>Time (UTC)</th>
              <th>Account</th>
              <th>Instrument</th>
              <th>Side</th>
              <th>Size</th>
              <th>Limit</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {!orders.length && (
              <tr>
                <td colSpan={7} className="muted">
                  No orders yet.
                </td>
              </tr>
            )}
            {shownOrders.map(({ t, v, o }, idx) => {
              const kal = v === "kalshi_demo";
              const side = kal
                ? `buy ${String(o.side || "").toUpperCase()}`
                : o.action === "close_to_flat"
                  ? "close"
                  : o.side || "";
              const size = kal
                ? `${o.count} contracts`
                : o.qty != null
                  ? `${o.qty} sh`
                  : o.notional != null
                    ? usd(o.notional)
                    : o.from_qty != null
                      ? `${Math.abs(o.from_qty)} sh`
                      : "";
              const limit = kal && o.price_cents != null ? `${o.price_cents}¢` : "market";
              const status = kal
                ? `${Number(o.fill_count || 0)} of ${o.count} filled when sent`
                : String(o.status || "").replace(/_/g, " ");
              return (
                <tr key={`${t}-${idx}`}>
                  <td>{fmtTime(t)}</td>
                  <td>{kal ? "Kalshi demo" : "Alpaca paper"}</td>
                  <td className="tk">{o.ticker || o.symbol}</td>
                  <td className={/sell|NO/.test(side) ? "neg" : "long"}>{side}</td>
                  <td>{size}</td>
                  <td>{limit}</td>
                  <td>{status}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {!allOrders && orders.length > 20 && (
        <p>
          <button className="live-more" type="button" onClick={() => setAllOrders(true)}>
            Show all
          </button>
        </p>
      )}

      <p className="small muted">
        Every signal is hash-chained and timestamped on Bitcoin with OpenTimestamps. Raw data:{" "}
        <a href={API}>signals</a>, <a href={`${API}?trades=1`}>orders</a>.
      </p>
    </>
  );
}
