"use client";

import { formatAge, formatCount, formatTimestamp } from "@/lib/format.js";
import { gameStatus } from "@/lib/state.js";
import RefreshButton from "./RefreshButton";
import StatusBadge from "./StatusBadge";
import { useTracker } from "./TrackerProvider";

const ERRORS = {
  timeout: "The game server took too long to respond.",
  unavailable: "The game server is unavailable right now.",
  invalid_response: "The game server sent an unreadable response.",
  unsuccessful: "The game server couldn't provide a count.",
  misconfigured: "This API connection is set up incorrectly.",
  network: "Couldn't reach the tracker. Check your connection.",
};

export default function GameCard({ id, name }) {
  const { games, online, now, settings, refresh } = useTracker();
  const game = games[id];
  const status = gameStatus(game, {
    online,
    now: now ?? 0,
    staleAfterMs: settings.staleMinutes * 60_000,
  });
  const { data } = game;

  let note = null;
  if (status === "offline") {
    note = data ? "Showing the last count received." : "Reconnect to load the player count.";
  } else if (game.error) {
    note = `${ERRORS[game.error] ?? ERRORS.unavailable}${data ? " Showing the last successful count." : ""}`;
  } else if (status === "stale") {
    note = `The server hasn't captured a new count for over ${settings.staleMinutes} minutes.`;
  } else if (status === "unconfigured") {
    note = `No verified ${name} data source has been connected yet, so no count is shown.`;
  }

  return (
    <article className="card flex flex-col p-5 sm:p-7" aria-busy={game.loading}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold tracking-wide uppercase">{name}</h2>
        <StatusBadge status={status} />
      </div>

      <div className="flex min-h-44 flex-col items-center justify-center py-6 text-center">
        {data ? (
          <>
            <p key={data.count}
              className={`count flash ${status === "live" ? "" : "opacity-55"}`}>
              {formatCount(data.count)}
            </p>
            <p className="mt-2 text-sm text-slate-400">
              {status === "live" ? "players online" : "players at last reading"}
            </p>
          </>
        ) : status === "connecting" ? (
          <div className="w-full" aria-label="Loading player count">
            <div className="skeleton mx-auto h-16 w-3/4" />
            <div className="skeleton mx-auto mt-3 h-4 w-28" />
          </div>
        ) : (
          <>
            <p className="count text-slate-600" aria-hidden="true">— — —</p>
            <p className="mt-2 text-sm text-slate-400">
              {status === "unconfigured" ? "Awaiting API connection" : "No player count available"}
            </p>
          </>
        )}
      </div>

      {note && (
        <p className="mb-4 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-slate-300">
          {note}
        </p>
      )}

      <div className="mt-auto flex flex-wrap items-end justify-between gap-4 border-t border-white/10 pt-4">
        <dl className="text-sm">
          <dt className="text-slate-400">Last captured</dt>
          <dd className="mt-0.5 text-slate-200">
            {data ? formatTimestamp(data.capturedAt, settings.timeMode) : "Not available"}
          </dd>
          {data && now && (
            <dd className="text-slate-500">{formatAge(now - Date.parse(data.capturedAt))}</dd>
          )}
        </dl>
        <RefreshButton onClick={() => refresh(id)} loading={game.loading} label={`Refresh ${name}`} />
      </div>
    </article>
  );
}
