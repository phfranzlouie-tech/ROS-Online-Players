// Server only. Peaks live in one Redis hash (Upstash REST API).
// Field "legacy:day:2026-12-22" -> "count|capturedAt"
import { PERIODS, periodKeys } from "./peaks.js";

const HASH = "ros:peaks";
// Runs atomically inside Redis, so a lower count can never replace a higher one.
const SAVE_IF_HIGHER = `
for i = 1, #ARGV, 3 do
  local old = redis.call('HGET', KEYS[1], ARGV[i])
  if not old or tonumber(ARGV[i+1]) > tonumber(string.match(old, '^%d+')) then
    redis.call('HSET', KEYS[1], ARGV[i], ARGV[i+1] .. '|' .. ARGV[i+2])
  end
  redis.call('HSETNX', KEYS[1], 'since', ARGV[i+2])
end
return 1`;

const saved = new Map(); // field -> highest count this server already stored

export function dbConfig(env = process.env) {
  const url = env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL;
  const token = env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url, token } : null;
}

async function redis(command) {
  const config = dbConfig();
  if (!config) throw new Error("database is not connected");
  const res = await fetch(config.url, {
    method: "POST",
    headers: { Authorization: `Bearer ${config.token}` },
    body: JSON.stringify(command),
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  });
  const body = await res.json();
  if (!res.ok || body.error) throw new Error(body.error || `database HTTP ${res.status}`);
  return body.result;
}

async function save(entries) {
  const higher = entries.filter((e) => !(saved.get(e.field) >= e.count));
  if (!higher.length) return;
  const args = higher.flatMap((e) => [e.field, String(e.count), e.at]);
  await redis(["EVAL", SAVE_IF_HIGHER, "1", HASH, ...args]);
  higher.forEach((e) => saved.set(e.field, e.count));
}

/** Stores a reading. Returns false (and logs) instead of breaking the page. */
export async function savePeak(id, { count, capturedAt }) {
  const keys = periodKeys(Date.parse(capturedAt));
  try {
    await save(PERIODS.map(({ id: period }) => ({
      field: `${id}:${period}:${keys[period]}`, count, at: capturedAt,
    })));
    return true;
  } catch (error) {
    console.warn(`[tracker] peak not saved: ${error.message}`);
    return false;
  }
}

/** Copies peaks the old GitHub recorder saved. Runs once. */
export async function importOldPeaks() {
  if (await redis(["HEXISTS", HASH, "imported"])) return;
  const res = await fetch(
    "https://raw.githubusercontent.com/phfranzlouie-tech/ROS-Online-Players/data/peaks.json",
    { cache: "no-store", signal: AbortSignal.timeout(5000) },
  );
  if (!res.ok && res.status !== 404) throw new Error(`old peaks HTTP ${res.status}`);
  const old = res.ok ? await res.json() : {};
  const entries = [];
  for (const [id, periods] of Object.entries(old.games ?? {})) {
    for (const [period, e] of Object.entries(periods)) {
      entries.push({ field: `${id}:${period}:${e.key}`, count: e.count, at: e.at });
    }
  }
  await save(entries);
  if (old.since) await redis(["HSET", HASH, "since", old.since]);
  await redis(["HSET", HASH, "imported", "1"]);
}

export async function readPeaks(now = Date.now()) {
  const flat = await redis(["HGETALL", HASH]);
  const current = periodKeys(now);
  const store = { games: {} };
  for (let i = 0; i < flat.length; i += 2) {
    const [field, value] = [flat[i], flat[i + 1]];
    if (field === "since") store.since = value;
    const [id, period, key] = field.split(":");
    if (!key || current[period] !== key) continue;
    const [count, at] = value.split("|");
    store.games[id] = { ...store.games[id], [period]: { key, count: Number(count), at } };
  }
  return store;
}
