"use client";

import Link from "next/link";
import { formatTime } from "@/components/format-time";
import { useLiveState } from "@/components/live-state";

export function StationHeader() {
  const { world, storeBackend, syncedAt, error, resetting, reset } = useLiveState();
  const latestRecord = world?.reports.reduce<string>(
    (latest, report) => (report.at > latest ? report.at : latest),
    "",
  );

  return (
    <header className="station-header">
      <div>
        <h1>CarePilot</h1>
        <p>Invented data. Not real residents. Documentation and communication assistant.</p>
      </div>
      <div className="tools">
        <p>storeBackend: {storeBackend ?? "…"}</p>
        <p>
          {latestRecord
            ? `Latest record ${formatTime(latestRecord)}`
            : world
              ? "No records yet"
              : "Loading the floor…"}
          {syncedAt ? ` · synced ${formatTime(syncedAt)}` : ""}
        </p>
        <p>
          <Link className="header-link" href="/trigger">
            Phone trigger
          </Link>
        </p>
        <button type="button" className="btn btn-quiet" onClick={() => void reset()} disabled={resetting || !world}>
          {resetting ? "Resetting…" : "Reset"}
        </button>
        {error && <p className="alert" role="alert">{error}</p>}
      </div>
    </header>
  );
}
