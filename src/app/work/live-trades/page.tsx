import type { Metadata } from "next";
import WorkArticleShell from "@/components/work/WorkArticleShell";
import LiveTrades from "@/components/work/LiveTrades";

export const metadata: Metadata = {
  title: "Live trades · Steve Hou",
  description:
    "Black Forest: a neural net that trades Bitcoin, Ether, Solana and XRP every hour. Every trade is posted the moment it's made, hash-chained and timestamped on Bitcoin.",
};

export default function LiveTradesPage() {
  return (
    <WorkArticleShell trackLabel="Black Forest · Live trades">
      <h1>Live trades</h1>
      <p>
        Black Forest is a neural net that trades Bitcoin, Ether, Solana and XRP every hour. Every trade it makes is
        posted here the moment it&apos;s made. Each hour it sets a position in each coin as a share of capital. Nothing
        here is delayed.
      </p>
      <LiveTrades />
    </WorkArticleShell>
  );
}
