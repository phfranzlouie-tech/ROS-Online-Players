// Peak records. Days, weeks (Monday start) and months follow Philippine time.
export const PERIODS = [
  { id: "day", label: "Daily" },
  { id: "week", label: "Weekly" },
  { id: "month", label: "Monthly" },
  { id: "lifetime", label: "Lifetime" },
];

export function periodKeys(ms) {
  const d = new Date(ms + 8 * 3_600_000);
  const day = d.toISOString().slice(0, 10);
  const monday = new Date(d);
  monday.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return { day, week: monday.toISOString().slice(0, 10), month: day.slice(0, 7), lifetime: "all" };
}

/** Returns a new store with the reading applied. */
export function addReading(store, id, { count, capturedAt }) {
  const keys = periodKeys(Date.parse(capturedAt));
  const game = { ...store.games?.[id] };
  for (const { id: period } of PERIODS) {
    const old = game[period];
    const key = keys[period];
    if (!old || key > old.key || (key === old.key && count > old.count)) {
      game[period] = { key, count, at: capturedAt };
    }
  }
  return { since: store.since ?? capturedAt, games: { ...store.games, [id]: game } };
}

/** The peak for the period we are in now, including the reading on screen. */
export function currentPeak(store, id, period, now, live) {
  const key = periodKeys(now)[period];
  const saved = store?.games?.[id]?.[period];
  let best = saved?.key === key && Number.isSafeInteger(saved.count) ? saved : null;
  if (live && periodKeys(Date.parse(live.capturedAt))[period] === key) {
    if (!best || live.count > best.count) best = { key, count: live.count, at: live.capturedAt };
  }
  return best;
}
