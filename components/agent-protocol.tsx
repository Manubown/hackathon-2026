"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { formatClock, formatElapsed } from "@/components/format-time";
import { staffName } from "@/components/floor-names";
import { askCopy } from "@/lib/call-phase";
import type { Incident, ProtocolEntry, ProtocolStatus, World } from "@/lib/types";

export type ProtocolRow = {
  id: string;
  at?: string;
  status: ProtocolStatus;
  title: string;
  detail?: string;
  /** First row of a new run, so the list can separate runs. */
  runStart?: boolean;
  extra?: ReactNode;
};

type Tone = "blue" | "green" | "red" | "none";

function stateLabel(row: ProtocolRow, now: string | null): string {
  if (row.status === "running") return "Now";
  if (row.status === "waiting") {
    const elapsed = row.at ? formatElapsed(row.at, now) : "";
    return elapsed || "Waiting";
  }
  if (row.status === "failed") return "Failed";
  return "Done";
}

function toRow(entry: ProtocolEntry, runStart: boolean): ProtocolRow {
  return {
    id: entry.id,
    at: entry.at,
    status: entry.status,
    title: entry.title,
    detail: entry.detail,
    runStart,
  };
}

/** Steps for one incident, plus a live row while the next decision has not been stored yet. */
export function incidentProtocol(world: World, incident: Incident): ProtocolRow[] {
  const stored = (world.protocol ?? [])
    .filter((entry) => entry.kind === "escalation" && entry.incidentId === incident.id)
    .sort((a, b) => a.at.localeCompare(b.at) || a.id.localeCompare(b.id));
  let previousRun = "";
  const rows = stored.map((entry) => {
    const runStart = previousRun !== "" && entry.runId !== previousRun;
    previousRun = entry.runId;
    return toRow(entry, runStart);
  });
  const live = stored.some((entry) => entry.status === "running" || entry.status === "waiting");
  if (live) return rows;
  if (incident.status === "open") {
    rows.push({ id: `choosing-${incident.id}`, status: "running", title: "Choosing who to ask next" });
  } else if (incident.status === "requesting") {
    const pending = incident.requests.find((request) => request.outcome === "pending");
    if (pending) {
      rows.push({
        id: `wait-${pending.id}`,
        at: pending.askedAt,
        status: "waiting",
        title: askCopy(staffName(world, pending.staffId), pending.callPhase).protocol,
        detail: pending.script,
      });
    }
  }
  return rows;
}

/** Briefing steps, with a live row from the moment someone presses Start. */
export function briefingProtocol(world: World, writing: boolean): ProtocolRow[] {
  const stored = (world.protocol ?? [])
    .filter((entry) => entry.kind === "briefing")
    .sort((a, b) => a.at.localeCompare(b.at) || a.id.localeCompare(b.id));
  let previousRun = "";
  const rows = stored.map((entry) => {
    const runStart = previousRun !== "" && entry.runId !== previousRun;
    previousRun = entry.runId;
    return toRow(entry, runStart);
  });
  const live = rows.some((row) => row.status === "running" || row.status === "waiting");
  if (writing && !live) {
    rows.push({ id: "briefing-writing", status: "running", title: "Writing the shift briefing" });
  }
  return rows;
}

/** Chronological log of what the agent is doing and what it already did. */
export function AgentProtocol({
  rows,
  now,
  title = "Agent protocol",
  compact = false,
}: {
  rows: ProtocolRow[];
  now: string | null;
  title?: string;
  /** Steps only, for the assistant sheet. */
  compact?: boolean;
}) {
  const listRef = useRef<HTMLOListElement>(null);
  const stick = useRef(true);
  const live = [...rows].reverse().find((row) => row.status === "running" || row.status === "waiting");
  const failed = rows.some((row) => row.status === "failed");
  const tone: Tone = live ? "blue" : failed ? "red" : "green";
  const label = live ? live.title : failed ? "A step failed" : "Finished";

  useEffect(() => {
    const list = listRef.current;
    if (!list || !stick.current) return;
    list.scrollTop = list.scrollHeight;
  }, [rows]);

  if (rows.length === 0) return null;

  return (
    <section className={compact ? "protocol protocol-inline" : "protocol"} aria-label={title}>
      {!compact && (
        <header className="protocol-head">
          <h3 className="protocol-title">{title}</h3>
          <p className="status" data-tone={tone} data-live={live ? "true" : undefined} role="status">
            <span className="status-dot" aria-hidden="true" />
            {label}
          </p>
        </header>
      )}
      <ol
        ref={listRef}
        aria-label="Steps"
        onScroll={(event) => {
          const list = event.currentTarget;
          stick.current = list.scrollHeight - list.scrollTop - list.clientHeight < 48;
        }}
      >
        {rows.map((row) => (
          <li key={row.id} data-status={row.status} data-run-start={row.runStart ? "true" : undefined}>
            <span className="protocol-mark" aria-hidden="true" />
            <div className="protocol-copy">
              <p className="protocol-step">{row.title}</p>
              {row.detail && <p className="protocol-detail">{row.detail}</p>}
              {row.extra}
            </div>
            <div className="protocol-meta">
              {row.at && <time dateTime={row.at}>{formatClock(row.at)}</time>}
              <span className="protocol-state">{stateLabel(row, now)}</span>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
