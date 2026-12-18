"use client";

import { useState } from "react";
import { formatTime } from "@/components/format-time";
import { useLiveState } from "@/components/live-state";
import { postJson } from "@/components/post-json";
import type { Briefing, BriefingSection, SourceRef, StaffMember, World } from "@/lib/types";

const SECTIONS: { id: BriefingSection; title: string }[] = [
  { id: "incidents", title: "Incidents" },
  { id: "changes", title: "Changes" },
  { id: "orders", title: "Orders" },
  { id: "open", title: "Open" },
  { id: "not_documented", title: "Not documented" },
];

function staffName(staff: StaffMember[], id: string) {
  if (id === "system") return "System";
  return staff.find((member) => member.id === id)?.name ?? id;
}

function residentOrder(world: World, briefing: Briefing): string[] {
  const ids = new Set(briefing.lines.map((line) => line.residentId));
  const known = world.residents.map((resident) => resident.id).filter((id) => ids.has(id));
  const extra = [...ids].filter((id) => !known.includes(id));
  return [...known, ...extra];
}

function SourceRecord({ world, source }: { world: World; source: SourceRef }) {
  const missing = (
    <p className="fact">
      {source.kind} {source.id} is not on this floor.
    </p>
  );

  if (source.kind === "report") {
    const report = world.reports.find((item) => item.id === source.id);
    if (!report) return missing;
    return (
      <div>
        <p className="codes">report {report.id}</p>
        <p>{report.text}</p>
        <p className="fact">
          Author: {staffName(world.staff, report.authorId)} · {formatTime(report.at)}
        </p>
      </div>
    );
  }

  if (source.kind === "order") {
    const order = world.orders.find((item) => item.id === source.id);
    if (!order) return missing;
    return (
      <div>
        <p className="codes">order {order.id}</p>
        <p>{order.text}</p>
        <p className="fact">
          Prescriber: {order.prescriber} · Started {formatTime(order.startedAt)}
          {order.stoppedAt ? ` · Stopped ${formatTime(order.stoppedAt)}` : ""}
        </p>
        {order.prn ? (
          <p className="fact">
            As needed for {order.prn.reason}, max {order.prn.maxPerDay} a day
          </p>
        ) : (
          order.schedule && <p className="fact">{order.schedule}</p>
        )}
      </div>
    );
  }

  if (source.kind === "dose") {
    const dose = world.doses.find((item) => item.id === source.id);
    if (!dose) return missing;
    const order = world.orders.find((item) => item.id === dose.orderId);
    return (
      <div>
        <p className="codes">dose {dose.id}</p>
        <p>{order?.text ?? dose.orderId}</p>
        <p className="fact">
          Status: {dose.status.replaceAll("_", " ")}
          {dose.dueAt ? ` · Due ${formatTime(dose.dueAt)}` : ""}
          {dose.givenAt ? ` · Given ${formatTime(dose.givenAt)}` : ""}
          {dose.givenBy ? ` by ${staffName(world.staff, dose.givenBy)}` : ""}
        </p>
        {dose.prnReason && <p className="fact">Reason: {dose.prnReason}</p>}
        {dose.effect ? (
          <p className="fact">Effect: {dose.effect}</p>
        ) : (
          dose.prnReason && <p className="fact">Effect not recorded</p>
        )}
      </div>
    );
  }

  if (source.kind === "task") {
    const task = world.tasks.find((item) => item.id === source.id);
    if (!task) return missing;
    return (
      <div>
        <p className="codes">task {task.id}</p>
        <p>{task.title}</p>
        <p className="fact">
          Status: {task.status} · Created {formatTime(task.createdAt)}
          {task.dueAt ? ` · Due ${formatTime(task.dueAt)}` : ""}
        </p>
      </div>
    );
  }

  if (source.kind === "incident") {
    const incident = world.incidents.find((item) => item.id === source.id);
    if (!incident) return missing;
    return (
      <div>
        <p className="codes">incident {incident.id}</p>
        <p className="fact">
          Status: {incident.status}. This fall is simulated. Location source: {incident.location.source}.
        </p>
        <ol className="mt-2 flex flex-col gap-1 text-sm">
          {incident.timeline.map((entry, index) => (
            <li key={`${entry.at}-${index}`}>
              {formatTime(entry.at)} · {entry.actor === "system" ? "System" : entry.actor === "agent" ? "Agent" : staffName(world.staff, entry.actor)} — {entry.text}
            </li>
          ))}
        </ol>
      </div>
    );
  }

  const resident = world.residents.find((item) => item.id === source.id);
  if (!resident) return missing;
  return (
    <div>
      <p className="codes">resident {resident.id}</p>
      <p>
        {resident.name}, room {resident.room}
      </p>
      <p className="fact">{resident.usual.join(" · ")}</p>
    </div>
  );
}

export function BriefingView() {
  const { world, refresh } = useLiveState();
  const [openLineId, setOpenLineId] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [writing, setWriting] = useState(false);
  const [signing, setSigning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const briefing = world?.briefing ?? null;
  const staff = world?.staff ?? [];
  const staffId = picked ?? staff[0]?.id ?? "";

  async function start() {
    setWriting(true);
    setError(null);
    const failed = await postJson("/api/briefing", {});
    setError(failed);
    if (!failed) await refresh();
    setWriting(false);
  }

  async function signOff() {
    if (!staffId) return;
    setSigning(true);
    setError(null);
    const failed = await postJson("/api/briefing/signoff", { staffId });
    setError(failed);
    if (!failed) await refresh();
    setSigning(false);
  }

  return (
    <section className="region">
      <h2>Shift briefing</h2>
      <p className="lede">
        What was recorded, and what is usual for each resident. Open a line to see the record it came from.
      </p>
      <button type="button" className="btn" disabled={!world || writing} onClick={() => void start()}>
        {writing ? "Writing the briefing…" : briefing ? "Update briefing" : "Start briefing"}
      </button>
      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}

      {!briefing && <p className="fact">No briefing yet.</p>}

      {briefing && world && (
        <div>
          <p className="fact">
            Covers entries after {formatTime(briefing.since)}.
            {briefing.signedOffBy
              ? ` Signed by ${staffName(staff, briefing.signedOffBy)}${briefing.signedOffAt ? ` at ${formatTime(briefing.signedOffAt)}` : ""}.`
              : " Not signed."}
          </p>
          <form
            className="picker"
            onSubmit={(event) => {
              event.preventDefault();
              void signOff();
            }}
          >
            <label>
              Sign off as
              <select value={staffId} onChange={(event) => setPicked(event.currentTarget.value)}>
                {staff.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name} ({member.role})
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" className="btn" disabled={signing || !staffId}>
              {signing ? "Signing…" : "Sign off"}
            </button>
          </form>

          {residentOrder(world, briefing).map((residentId) => {
            const resident = world.residents.find((item) => item.id === residentId);
            const lines = briefing.lines.filter((line) => line.residentId === residentId);
            return (
              <article key={residentId} className="brief-block">
                <h3>{resident ? `${resident.name} · Room ${resident.room}` : residentId}</h3>
                {SECTIONS.map((section) => {
                  const sectionLines = lines.filter((line) => line.section === section.id);
                  if (sectionLines.length === 0) return null;
                  return (
                    <div key={section.id}>
                      <h4>{section.title}</h4>
                      <ul>
                        {sectionLines.map((line) => {
                          const open = openLineId === line.id;
                          return (
                            <li key={line.id}>
                              <button
                                type="button"
                                className="line-btn"
                                aria-expanded={open}
                                onClick={() => setOpenLineId(open ? null : line.id)}
                              >
                                {line.text}
                                <span className="codes">
                                  {line.sources.map((source) => `${source.kind} ${source.id}`).join(" · ")}
                                </span>
                              </button>
                              {open && (
                                <div>
                                  {line.sources.length === 0 && <p className="fact">No source on this line.</p>}
                                  {line.sources.map((source) => (
                                    <div key={`${source.kind}-${source.id}`} className="source">
                                      <SourceRecord world={world} source={source} />
                                    </div>
                                  ))}
                                </div>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  );
                })}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
