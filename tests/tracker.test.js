import test from "node:test";
import assert from "node:assert/strict";
import { clearCache, fetchGame } from "../lib/fetchGame.js";
import { formatCount, formatTimestamp } from "../lib/format.js";
import { currentPeak, periodKeys } from "../lib/peaks.js";
import { readPeaks, savePeak } from "../lib/peaksDb.js";
import { providers } from "../lib/providers/index.js";
import { applyResult, gameStatus, initialGame } from "../lib/state.js";

const good = { success: true, total_online: 33131, captured_at: "2026-12-22T10:55:01.000+08:00" };
const reply = (body, status = 200) => async () =>
  new Response(typeof body === "string" ? body : JSON.stringify(body), { status });
const run = (fetchImpl, env = {}, id = "legacy") => {
  clearCache();
  return fetchGame(providers[id], { fetchImpl, env });
};
console.warn = () => {};

test("valid response is normalized", async () => {
  const r = await run(reply(good));
  assert.equal(r.status, "ok");
  assert.equal(r.count, 33131);
  assert.equal(r.capturedAt, good.captured_at);
});

test("bad responses never yield a count", async () => {
  const cases = [
    [reply({ ...good, success: false }), "unsuccessful"],
    [reply({ ...good, total_online: "33131" }), "invalid_response"],
    [reply({ ...good, total_online: -1 }), "invalid_response"],
    [reply({ ...good, captured_at: "soon" }), "invalid_response"],
    [reply("<html>"), "invalid_response"],
    [reply(good, 503), "unavailable"],
    [async () => { throw new DOMException("slow", "TimeoutError"); }, "timeout"],
    [async () => { throw new TypeError("fetch failed"); }, "unavailable"],
  ];
  for (const [impl, code] of cases) {
    assert.deepEqual(await run(impl), { status: "error", code });
  }
});

test("ROS Origin stats are read correctly", async () => {
  const stats = { registered: 2, games: { "ros-origin": { online: 60292, updatedAt: "2026-12-22T05:34:43.767591688Z" } } };
  const r = await run(reply(stats), {}, "origin");
  assert.equal(r.count, 60292);
  assert.equal(formatTimestamp(r.capturedAt), "Dec 22, 2026 · 13:34:43");
  assert.deepEqual(await run(reply({ games: {} }), {}, "origin"), { status: "error", code: "invalid_response" });
});

test("non-https upstreams are rejected", async () => {
  const r = await run(reply(good), { ROS_ORIGIN_API_URL: "http://example.com" }, "origin");
  assert.deepEqual(r, { status: "error", code: "misconfigured" });
});

test("concurrent visitors share one upstream request", async () => {
  clearCache();
  let calls = 0;
  const fetchImpl = async () => { calls += 1; return new Response(JSON.stringify(good)); };
  await Promise.all(Array.from({ length: 50 }, () => fetchGame(providers.legacy, { fetchImpl, env: {} })));
  await fetchGame(providers.legacy, { fetchImpl, env: {} });
  assert.equal(calls, 1);
});

test("failures keep the last count; older data never wins", () => {
  const ok = applyResult(initialGame, { status: "ok", count: 5, capturedAt: good.captured_at }, 1);
  const failed = applyResult(ok, { status: "error", code: "timeout" }, 2);
  assert.equal(failed.data.count, 5);
  const older = applyResult(ok, { status: "ok", count: 9, capturedAt: "2026-12-22T10:00:00+08:00" }, 3);
  assert.equal(older.data.count, 5);
  const now = Date.parse(good.captured_at) + 60_000;
  const opts = { online: true, now, staleAfterMs: 3_600_000 };
  assert.equal(gameStatus(ok, opts), "live");
  assert.equal(gameStatus(failed, opts), "live");
  assert.equal(gameStatus(ok, { ...opts, now: now + 3_600_000 }), "stale");
});

test("formatting", () => {
  assert.equal(formatCount(33131), "33,131");
  assert.equal(formatTimestamp(good.captured_at), "Dec 22, 2026 · 10:55:01");
});

// Set REDIS_TEST_URL to run against a Redis REST server (never your live one).
test("peaks are saved, only go up, and reset by period", { skip: !process.env.REDIS_TEST_URL }, async () => {
  process.env.KV_REST_API_URL = process.env.REDIS_TEST_URL;
  process.env.KV_REST_API_TOKEN = "test";
  const save = (capturedAt, count) => savePeak("legacy", { capturedAt, count });
  assert.ok(await save("2026-12-22T10:00:00+08:00", 62200));
  assert.ok(await save("2026-12-22T11:00:00+08:00", 61681));
  const now = Date.parse("2026-12-22T12:00:00+08:00");
  assert.equal((await readPeaks(now)).games.legacy.day.count, 62200);
  await save("2026-12-23T00:05:00+08:00", 30);
  const next = await readPeaks(Date.parse("2026-12-23T01:00:00+08:00"));
  assert.equal(next.games.legacy.day.count, 30);
  assert.equal(next.games.legacy.week.count, 62200);
  assert.equal(next.games.legacy.lifetime.count, 62200);
});

test("peak lookup ignores past periods", () => {
  const store = { games: { legacy: { day: { key: "2026-12-22", count: 9 } } } };
  assert.equal(currentPeak(store, "legacy", "day", Date.parse("2026-12-23T12:00:00+08:00")), null);
  assert.equal(periodKeys(Date.parse("2026-12-27T23:59:00+08:00")).week, "2026-12-21");
});

test("ROS Infinity feed gives only the count and time", async () => {
  const feed = { server: { online: true, players: 1462 }, serverTime: 1797953258, secret: "x".repeat(20_000) };
  const r = await run(reply(feed), {}, "infinity");
  assert.equal(r.count, 1462);
  assert.deepEqual(Object.keys(r).sort(), ["capturedAt", "count", "fetchedAt", "status"]);
  const off = { ...feed, server: { online: false, players: 0 } };
  assert.deepEqual(await run(reply(off), {}, "infinity"), { status: "error", code: "unsuccessful" });
});
