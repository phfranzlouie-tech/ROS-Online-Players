"use client";

import { DEFAULTS, OPTIONS, saveSettings, useSettings } from "@/lib/settings.js";

function Choice({ legend, name, value, labels, disabled }) {
  return (
    <fieldset disabled={disabled} className="disabled:opacity-40">
      <legend className="mb-2 font-medium">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {OPTIONS[name].map((option) => (
          <button key={option} type="button" aria-pressed={value === option}
            onClick={() => saveSettings({ [name]: option })}
            className={`btn ${value === option ? "btn-active" : ""}`}>
            {labels(option)}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export default function SettingsForm() {
  const s = useSettings();
  return (
    <section className="card space-y-7 p-5 sm:p-7">
      <label className="flex items-center justify-between gap-4">
        <span>
          <span className="block font-medium">Auto refresh</span>
          <span className="text-sm text-slate-400">Pauses while this tab is in the background.</span>
        </span>
        <input type="checkbox" checked={s.autoRefresh} className="size-6 accent-cyan-400"
          onChange={(e) => saveSettings({ autoRefresh: e.target.checked })} />
      </label>
      <Choice legend="Refresh every" name="intervalSec" value={s.intervalSec}
        disabled={!s.autoRefresh} labels={(v) => `${v} sec`} />
      <Choice legend="Mark data stale after" name="staleMinutes" value={s.staleMinutes}
        labels={(v) => `${v} min`} />
      <Choice legend="Timestamps" name="timeMode" value={s.timeMode}
        labels={(v) => (v === "api" ? "As sent by API" : "My local time")} />
      <div className="border-t border-white/10 pt-5">
        <button type="button" className="btn" onClick={() => saveSettings(DEFAULTS)}>
          Reset to defaults
        </button>
        <p className="mt-3 text-sm text-slate-500">Changes save automatically on this device.</p>
      </div>
    </section>
  );
}
