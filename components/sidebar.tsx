"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { formatClock } from "@/components/format-time";
import { AppIcon, FloorIcon, ResetIcon, ResidentsIcon, StationIcon, TodayIcon } from "@/components/icons";
import { useLiveState } from "@/components/live-state";

/** Views of the station. A new day-to-day view (floor plan, today's shift) is one more entry. */
const VIEWS = [
  { href: "/", label: "Station", Icon: StationIcon },
  { href: "/today", label: "Today", Icon: TodayIcon },
  { href: "/floor", label: "Floor plan", Icon: FloorIcon },
  { href: "/residents", label: "Residents", Icon: ResidentsIcon },
] as const;

/** The app's sidebar; under 760px a top bar with the views as a segmented control. */
export function Sidebar() {
  const { world, storeBackend, syncedAt, error, resetting, reset } = useLiveState();
  const pathname = usePathname();
  const sync = error ? "offline" : syncedAt ? "live" : "connecting";

  return (
    <>
      <header className="sidebar">
        <Link href="/" className="sidebar-brand">
          <span className="app-tile" aria-hidden="true">
            <AppIcon />
          </span>
          <span className="sidebar-name">CarePilot</span>
          <span className="sidebar-line">Documentation and communication assistant</span>
        </Link>

        {VIEWS.some((view) => view.href === pathname) && (
          <nav className="sidebar-nav" aria-label="Views">
            <ul>
              {VIEWS.map(({ href, label, Icon }) => (
                <li key={href}>
                  <Link href={href} aria-current={pathname === href ? "page" : undefined}>
                    <Icon />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <div className="sidebar-foot">
          <p className="sidebar-live" data-state={sync}>
            <span className="sidebar-dot" aria-hidden="true" />
            {syncedAt ? (
              <span>
                <span className="sidebar-live-label">Live · </span>
                <time dateTime={syncedAt}>{formatClock(syncedAt)}</time>
              </span>
            ) : (
              "Connecting…"
            )}
          </p>
          <p className="sidebar-store" title="Where the station keeps its state">
            Store · {storeBackend ?? "…"}
          </p>
          <p className="sidebar-note">Invented data. Not real residents.</p>
          <button
            type="button"
            className="btn btn-ghost btn-sm sidebar-reset"
            onClick={() => void reset()}
            disabled={resetting || !world}
          >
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
