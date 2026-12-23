"use client";

import { formatCount, formatTimestamp } from "@/lib/format.js";
import { SITE_NAME, STALE_AFTER_MS } from "@/lib/site.js";
import { currentPeak, PERIODS } from "@/lib/peaks.js";
import { gameStatus } from "@/lib/state.js";
import { useTracker } from "./TrackerProvider";

const STATUS = {
  live: ["Online", "bg-emerald-400 glow", "text-emerald-300"],
  stale: ["Last known count", "bg-amber-400", "text-amber-300"],
  error: ["Unavailable", "bg-rose-400", "text-rose-300"],
  offline: ["You're offline", "bg-rose-400", "text-rose-300"],
  connecting: ["Connecting", "bg-sky-400 animate-pulse", "text-sky-300"],
  unconfigured: ["Awaiting API connection", "bg-slate-500", "text-slate-300"],
};

export default function GameCard({ id, name, logo, theme }) {
  const { games, online, now, peaks, period } = useTracker();
  const game = games[id];
  const status = gameStatus(game, { online, now: now ?? 0, staleAfterMs: STALE_AFTER_MS });
  const [label, dot, tone] = STATUS[status];
  const { data } = game;
  const peak = now
    ? currentPeak(peaks, id, period, now, status === "live" ? data : null)
    : null;
  const periodLabel = PERIODS.find((p) => p.id === period).label;

  return (
    <article className={`card ${theme}`}>
      <div className="grid grid-cols-2 items-center gap-2">
        <h2>
          <img src={logo} alt={name} className="mx-auto h-16 w-full object-contain" />
        </h2>
        <div>
          {data ? (
            <p key={data.count} className={`count flash ${status === "live" ? "" : "opacity-55"}`}>
              {formatCount(data.count)}
            </p>
          ) : (
            <p className={`count ${status === "connecting" ? "animate-pulse" : ""} opacity-35`}>— — —</p>
          )}
          <p role="status" className={`flex items-center justify-center gap-2 text-xs font-medium ${tone}`}>
            <span className={`size-2 shrink-0 rounded-full ${dot}`} aria-hidden="true" />
            {label}
          </p>
        </div>
      </div>

      <p className="peak">
        {periodLabel} Peak: <strong>{peak ? formatCount(peak.count) : "—"}</strong>
      </p>
      <p className="text-[11px] text-slate-400">
        {peak ? formatTimestamp(peak.at) : "No record yet"}
        {period === "lifetime" && peaks?.since
          ? ` · tracked since ${formatTimestamp(peaks.since).split(" · ")[0]}`
          : ""}
      </p>

      <p className="mt-1 text-xs text-slate-300">
        Last Update:{" "}
        <span className="font-medium text-white">
          {data ? formatTimestamp(data.capturedAt) : "Not available"}
        </span>
      </p>
      <p className="accent mt-1 text-xs font-semibold tracking-wider">{SITE_NAME}</p>
    </article>
  );
}
