// Pure logic shared by the UI and the tests.
export const initialGame = {
  data: null, // last successful { count, capturedAt }
  error: null,
  configured: null, // null = not checked yet
  loading: false,
  syncedAt: null,
};

export function applyResult(prev, result, now) {
  if (result.status === "ok") {
    // Never let an older cached response replace a newer reading.
    const older =
      prev.data && Date.parse(result.capturedAt) < Date.parse(prev.data.capturedAt);
    return {
      data: older ? prev.data : { count: result.count, capturedAt: result.capturedAt },
      error: null,
      configured: true,
      loading: false,
      syncedAt: now,
    };
  }
  if (result.status === "unconfigured") {
    return { ...initialGame, configured: false };
  }
  // Failure: keep the last successful data untouched.
  return { ...prev, configured: true, loading: false, error: result.code || "unavailable" };
}

/** connecting | unconfigured | live | stale | error | offline */
export function gameStatus(game, { online, now, staleAfterMs }) {
  if (game.configured === false) return "unconfigured";
  if (!online) return "offline";
  if (!game.data) return game.error ? "error" : "connecting";
  if (game.error || now - Date.parse(game.data.capturedAt) > staleAfterMs) return "stale";
  return "live";
}
