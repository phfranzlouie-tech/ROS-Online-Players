"use client";

import { GAMES } from "@/lib/games.js";
import { PERIODS } from "@/lib/peaks.js";
import GameCard from "./GameCard";
import { useTracker } from "./TrackerProvider";

export default function Dashboard() {
  const { period, setPeriod } = useTracker();
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-4 gap-2" role="group" aria-label="Peak period">
        {PERIODS.map((p) => (
          <button key={p.id} type="button" aria-pressed={period === p.id}
            onClick={() => setPeriod(p.id)} className="tab">
            {p.label}
          </button>
        ))}
      </div>
      <div className="grid gap-2 md:grid-cols-2">
        {GAMES.map((g) => <GameCard key={g.id} {...g} />)}
      </div>
    </div>
  );
}
