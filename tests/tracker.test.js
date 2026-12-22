import test from "node:test";
import assert from "node:assert/strict";
import { clearCache, fetchGame } from "../lib/fetchGame.js";
import { formatCount, formatTimestamp } from "../lib/format.js";
import { addReading, currentPeak, periodKeys } from "../lib/peaks.js";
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

test("peaks reset by period and only go up inside one", () => {
  const at = (capturedAt, count) => ({ capturedAt, count });
  let s = addReading({}, "legacy", at("2026-12-22T10:00:00+08:00", 50));
  s = addReading(s, "legacy", at("2026-12-22T11:00:00+08:00", 40));
  assert.equal(s.games.legacy.day.count, 50);
  s = addReading(s, "legacy", at("2026-12-23T00:05:00+08:00", 30));
  assert.equal(s.games.legacy.day.count, 30);
  assert.equal(s.games.legacy.week.count, 50);
  assert.equal(s.games.legacy.lifetime.count, 50);
  const now = Date.parse("2026-12-29T12:00:00+08:00");
  assert.equal(currentPeak(s, "legacy", "week", now), null);
  assert.equal(currentPeak(s, "legacy", "month", now).count, 50);
  assert.equal(periodKeys(Date.parse("2026-12-27T23:59:00+08:00")).week, "2026-12-21");
});
