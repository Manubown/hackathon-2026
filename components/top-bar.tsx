"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { formatClock } from "@/components/format-time";
import { BookletIcon, ResetIcon } from "@/components/icons";
import { useLiveState } from "@/components/live-state";

/** Views of the station. A new day-to-day view (floor plan, today's shift) is one more entry. */
const VIEWS = [
  { href: "/", label: "Station" },
  { href: "/today", label: "Today" },
  { href: "/floor", label: "Floor plan" },
  { href: "/residents", label: "Residents" },
] as const;

export function TopBar() {
  const { world, storeBackend, syncedAt, error, resetting, reset } = useLiveState();
  const pathname = usePathname();
  const offline = Boolean(error) || !syncedAt;

  return (
    <>
      <header className="topbar">
        <Link href="/" className="brand">
          <BookletIcon size={26} />
          <span className="brand-text">
            <span className="brand-name">CarePilot</span>
            <span className="brand-line">Documentation and communication assistant</span>
          </span>
        </Link>

        {VIEWS.some((view) => view.href === pathname) && (
          <nav className="seg" aria-label="Views">
            {VIEWS.map((view) => (
              <Link key={view.href} href={view.href} aria-current={pathname === view.href ? "page" : undefined}>
                {view.label}
              </Link>
            ))}
          </nav>
        )}

        <div className="topbar-meta">
          <span className="topbar-note">Invented data. Not real residents.</span>
          <span className="live" data-state={offline ? "offline" : "live"}>
            <span className="live-dot" aria-hidden="true" />
            {syncedAt ? `Live · ${formatClock(syncedAt)}` : "Connecting…"}
          </span>
          <span className="tag" title="Where the station keeps its state">
            <span className="tag-kind">store</span>
            {storeBackend ?? "…"}
          </span>
          <button type="button" className="btn btn-sm" onClick={() => void reset()} disabled={resetting || !world}>
            <ResetIcon size={16} />
            {resetting ? "Resetting…" : "Reset demo"}
          </button>
        </div>
      </header>
      {error && (
        <p className="banner" role="alert">
          {error}
        </p>
      )}
    </>
  );
}
