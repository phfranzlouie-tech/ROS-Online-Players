"use client";

import { useSyncExternalStore } from "react";

export const DEFAULTS = {
  autoRefresh: true,
  intervalSec: 30,
  staleMinutes: 10,
  timeMode: "api",
};
export const OPTIONS = {
  intervalSec: [15, 30, 60, 120],
  staleMinutes: [2, 5, 10, 30],
  timeMode: ["api", "local"],
};

const KEY = "ros-tracker:settings";
const listeners = new Set();
let current = null;

function sanitize(raw) {
  const out = { ...DEFAULTS };
  if (typeof raw?.autoRefresh === "boolean") out.autoRefresh = raw.autoRefresh;
  for (const key of Object.keys(OPTIONS)) {
    if (OPTIONS[key].includes(raw?.[key])) out[key] = raw[key];
  }
  return out;
}

function read() {
  if (current) return current;
  try {
    current = sanitize(JSON.parse(localStorage.getItem(KEY)));
  } catch {
    current = DEFAULTS;
  }
  return current;
}

export function saveSettings(patch) {
  current = sanitize({ ...read(), ...patch });
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    // Storage blocked: the choice still applies until the tab closes.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener) {
  listeners.add(listener);
  const onStorage = (e) => {
    if (e.key !== KEY) return;
    current = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export const useSettings = () => useSyncExternalStore(subscribe, read, () => DEFAULTS);
