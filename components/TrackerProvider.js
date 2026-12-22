"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { GAMES } from "@/lib/games.js";
import { REFRESH_MS } from "@/lib/site.js";
import { applyResult, initialGame } from "@/lib/state.js";

const TrackerContext = createContext(null);
export const useTracker = () => useContext(TrackerContext);

const CLIENT_TIMEOUT_MS = 12_000;
const storageKey = (id) => `ros-tracker:last:${id}`;

export default function TrackerProvider({ children }) {
  const [games, setGames] = useState(() =>
    Object.fromEntries(GAMES.map((g) => [g.id, initialGame])),
  );
  const [online, setOnline] = useState(true);
  const [now, setNow] = useState(null);
  const [peaks, setPeaks] = useState(null);
  const [period, setPeriod] = useState("day");
  const busy = useRef(new Set());
  const unconfigured = useRef(new Set());

  const refresh = useCallback(async (id) => {
    if (busy.current.has(id)) return; // no overlapping requests
    busy.current.add(id);
    setGames((s) => ({ ...s, [id]: { ...s[id], loading: true } }));

    let result;
    try {
      const res = await fetch(`/api/online/${id}`, {
        cache: "no-store",
        signal: AbortSignal.timeout(CLIENT_TIMEOUT_MS),
      });
      result = await res.json();
      if (!["ok", "error", "unconfigured"].includes(result?.status)) {
        result = { status: "error", code: "invalid_response" };
      }
    } catch (error) {
      result = { status: "error", code: error?.name === "TimeoutError" ? "timeout" : "network" };
    }

    if (result.status === "unconfigured") unconfigured.current.add(id);
    else unconfigured.current.delete(id);

    try {
      if (result.status === "ok") {
        const { count, capturedAt } = result;
        localStorage.setItem(storageKey(id), JSON.stringify({ count, capturedAt }));
      } else if (result.status === "unconfigured") {
        localStorage.removeItem(storageKey(id));
      }
    } catch {}

    setGames((s) => ({ ...s, [id]: applyResult(s[id], result, Date.now()) }));
    busy.current.delete(id);
  }, []);

  const refreshAll = useCallback(() => GAMES.forEach((g) => refresh(g.id)), [refresh]);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/peaks", { signal: AbortSignal.timeout(CLIENT_TIMEOUT_MS) });
        if (res.ok) setPeaks(await res.json()); // keep the last good copy otherwise
      } catch {}
    };
    load();
    const timer = setInterval(load, 60_000);
    return () => clearInterval(timer);
  }, []);

  // Restore the last real reading, then fetch.
  useEffect(() => {
    setGames((s) => {
      const next = { ...s };
      for (const { id } of GAMES) {
        try {
          const saved = JSON.parse(localStorage.getItem(storageKey(id)));
          if (Number.isSafeInteger(saved?.count) && !Number.isNaN(Date.parse(saved.capturedAt))) {
            next[id] = { ...s[id], data: saved };
          }
        } catch {}
      }
      return next;
    });
    setOnline(navigator.onLine);
    setNow(Date.now());
    refreshAll();
    const clock = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(clock);
  }, [refreshAll]);

  // Auto refresh (paused while the tab is hidden; skips unconnected games).
  useEffect(() => {
    const poll = () => {
      if (document.hidden || !navigator.onLine) return;
      GAMES.forEach((g) => !unconfigured.current.has(g.id) && refresh(g.id));
    };
    const onVisible = () => poll();
    const onOnline = () => {
      setOnline(true);
      refreshAll();
    };
    const onOffline = () => setOnline(false);

    const timer = setInterval(poll, REFRESH_MS);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, [refresh, refreshAll]);

  return (
    <TrackerContext.Provider value={{ games, online, now, peaks, period, setPeriod }}>
      {children}
    </TrackerContext.Provider>
  );
}
