export const STATUS = {
  live: { label: "Online", tone: "text-emerald-300", dot: "bg-emerald-400 glow" },
  stale: { label: "Stale data", tone: "text-amber-300", dot: "bg-amber-400" },
  error: { label: "Unavailable", tone: "text-rose-300", dot: "bg-rose-400" },
  offline: { label: "You're offline", tone: "text-rose-300", dot: "bg-rose-400" },
  connecting: { label: "Connecting", tone: "text-sky-300", dot: "bg-sky-400 animate-pulse" },
  unconfigured: { label: "Awaiting API connection", tone: "text-slate-300", dot: "bg-slate-500" },
};

export default function StatusBadge({ status }) {
  const s = STATUS[status];
  return (
    <span role="status" className={`inline-flex items-center gap-2 text-sm font-medium ${s.tone}`}>
      <span className={`size-2.5 shrink-0 rounded-full ${s.dot}`} aria-hidden="true" />
      {s.label}
    </span>
  );
}
