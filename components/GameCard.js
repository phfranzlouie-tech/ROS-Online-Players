"use client";

import { formatCount, formatTimestamp } from "@/lib/format.js";
import { SITE_NAME, STALE_AFTER_MS } from "@/lib/site.js";
import { gameStatus } from "@/lib/state.js";
import { useTracker } from "./TrackerProvider";

const STATUS = {
  live: ["Online", "bg-emerald-400 glow", "text-emerald-300"],
  stale: ["Old data", "bg-amber-400", "text-amber-300"],
  error: ["Unavailable", "bg-rose-400", "text-rose-300"],
  offline: ["You're offline", "bg-rose-400", "text-rose-300"],
  connecting: ["Connecting", "bg-sky-400 animate-pulse", "text-sky-300"],
  unconfigured: ["Awaiting API connection", "bg-slate-500", "text-slate-300"],
};

export default function GameCard({ id, name, logo, theme }) {
  const { games, online, now } = useTracker();
  const game = games[id];
  const status = gameStatus(game, { online, now: now ?? 0, staleAfterMs: STALE_AFTER_MS });
  const [label, dot, tone] = STATUS[status];
  const { data } = game;

  return (
    <article className={`card ${theme}`}>
      <h2>
        <img src={logo} alt={name} className="mx-auto h-24 w-full object-contain sm:h-32" />
      </h2>

      {data ? (
        <p key={data.count} className={`count flash ${status === "live" ? "" : "opacity-55"}`}>
          {formatCount(data.count)}
        </p>
      ) : (
        <p className={`count ${status === "connecting" ? "animate-pulse" : ""} opacity-35`}>— — —</p>
      )}

      <p role="status" className={`flex items-center justify-center gap-2 text-sm font-medium ${tone}`}>
        <span className={`size-2.5 rounded-full ${dot}`} aria-hidden="true" />
        {label}
      </p>

      <p className="mt-3 text-xs text-slate-300">
        Last captured:{" "}
        <span className="font-medium text-white">
          {data ? formatTimestamp(data.capturedAt) : "Not available"}
        </span>
      </p>
      <p className="accent mt-1 text-xs font-semibold tracking-wider">{SITE_NAME}</p>
    </article>
  );
}
