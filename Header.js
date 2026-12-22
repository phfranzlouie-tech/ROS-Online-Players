"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { formatAge } from "@/lib/format.js";
import { useTracker } from "./TrackerProvider";

const LINKS = [
  ["/", "Dashboard"],
  ["/settings", "Settings"],
  ["/about", "About"],
];

export default function Header() {
  const { games, online, now } = useTracker();
  const path = usePathname();
  const synced = Math.max(0, ...Object.values(games).map((g) => g.syncedAt ?? 0));
  const loading = Object.values(games).some((g) => g.loading);

  const sync = !online
    ? "Offline"
    : synced && now
      ? `Synced ${formatAge(now - synced)}`
      : loading
        ? "Syncing…"
        : "Not synced yet";

  return (
    <header className="border-b border-white/10">
      <div className="mx-auto max-w-5xl px-4 py-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-3">
            <img src="/icon.svg" alt="" width="40" height="40" />
            <span>
              <span className="brand block text-lg leading-tight font-bold tracking-wide sm:text-xl">
                ROS PLAYER TRACKER
              </span>
              <span className="block text-xs text-slate-400 sm:text-sm">
                Real-time Game Population Monitor
              </span>
            </span>
          </Link>
          <p className="flex items-center gap-2 text-xs text-slate-400 sm:text-sm">
            <span aria-hidden="true"
              className={`size-2 rounded-full ${!online ? "bg-rose-400" : loading ? "animate-pulse bg-cyan-300" : synced ? "bg-emerald-400" : "bg-slate-500"}`} />
            {sync}
          </p>
        </div>
        <nav className="mt-4 flex gap-1" aria-label="Main">
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href} aria-current={path === href ? "page" : undefined}
              className={`rounded-lg px-3 py-2 text-sm ${path === href ? "bg-white/10 text-white" : "text-slate-400 hover:text-white"}`}>
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
