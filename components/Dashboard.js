"use client";

import { formatCount } from "@/lib/format.js";
import { GAMES } from "@/lib/games.js";
import { gameStatus } from "@/lib/state.js";
import GameCard from "./GameCard";
import RefreshButton from "./RefreshButton";
import StatusBadge from "./StatusBadge";
import { useTracker } from "./TrackerProvider";

export default function Dashboard() {
  const { games, online, now, settings, refreshAll } = useTracker();
  const options = { online, now: now ?? 0, staleAfterMs: settings.staleMinutes * 60_000 };
  const statuses = GAMES.map((g) => ({ ...g, status: gameStatus(games[g.id], options) }));
  // Only add up counts that are all current.
  const total = statuses.every((g) => g.status === "live")
    ? statuses.reduce((sum, g) => sum + games[g.id].data.count, 0)
    : null;

  return (
    <div className="space-y-5">
      <h1 className="sr-only">Online player counts</h1>
      <div className="grid gap-5 md:grid-cols-2">
        {GAMES.map((g) => <GameCard key={g.id} {...g} />)}
      </div>

      <section className="card grid gap-5 p-5 sm:grid-cols-2 sm:p-7">
        <div>
          <h2 className="text-sm text-slate-400">Total players across connected games</h2>
          <p className="mt-1 text-3xl font-semibold tabular-nums">
            {total === null ? "—" : formatCount(total)}
          </p>
          {total === null && (
            <p className="mt-1 text-sm text-slate-500">Shown when both games have a current count.</p>
          )}
        </div>
        <div>
          <h2 className="text-sm text-slate-400">Game status</h2>
          <ul className="mt-2 space-y-2">
            {statuses.map((g) => (
              <li key={g.id} className="flex flex-wrap items-center justify-between gap-2">
                <span>{g.name}</span>
                <StatusBadge status={g.status} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="flex justify-center">
        <RefreshButton onClick={refreshAll} label="Refresh all games" text="Refresh all"
          loading={GAMES.some((g) => games[g.id].loading)} />
      </div>
    </div>
  );
}
