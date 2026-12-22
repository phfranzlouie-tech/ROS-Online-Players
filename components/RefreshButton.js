export default function RefreshButton({ onClick, loading, label, text = "Refresh", className = "" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      aria-label={label}
      className={`btn ${className}`}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className={`size-4 ${loading ? "animate-spin" : ""}`}
        fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 12a9 9 0 1 1-2.64-6.36M21 3v6h-6" />
      </svg>
      {loading ? "Refreshing…" : text}
    </button>
  );
}
