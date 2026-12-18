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
    <p className="text-sm text-zinc-600 dark:text-zinc-400">
      {source.kind} {source.id} is not on this floor.
    </p>
  );

  if (source.kind === "report") {
    const report = world.reports.find((item) => item.id === source.id);
    if (!report) return missing;
    return (
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">Report</p>
        <p className="mt-1 text-sm leading-6">{report.text}</p>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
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
        <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">Order</p>
        <p className="mt-1 text-sm leading-6">{order.text}</p>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Prescriber: {order.prescriber} · Started {formatTime(order.startedAt)}
          {order.stoppedAt ? ` · Stopped ${formatTime(order.stoppedAt)}` : ""}
        </p>
        {order.prn ? (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            As needed for {order.prn.reason}, max {order.prn.maxPerDay} a day
          </p>
        ) : (
          order.schedule && <p className="text-sm text-zinc-600 dark:text-zinc-400">{order.schedule}</p>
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
        <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">Dose</p>
        <p className="mt-1 text-sm leading-6">{order?.text ?? dose.orderId}</p>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Status: {dose.status.replaceAll("_", " ")}
          {dose.dueAt ? ` · Due ${formatTime(dose.dueAt)}` : ""}
          {dose.givenAt ? ` · Given ${formatTime(dose.givenAt)}` : ""}
          {dose.givenBy ? ` by ${staffName(world.staff, dose.givenBy)}` : ""}
        </p>
        {dose.prnReason && <p className="text-sm text-zinc-600 dark:text-zinc-400">Reason: {dose.prnReason}</p>}
        {dose.effect ? (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">Effect: {dose.effect}</p>
        ) : (
          dose.prnReason && <p className="text-sm text-zinc-600 dark:text-zinc-400">Effect not recorded</p>
        )}
      </div>
    );
  }

  if (source.kind === "task") {
    const task = world.tasks.find((item) => item.id === source.id);
    if (!task) return missing;
    return (
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">Task</p>
        <p className="mt-1 text-sm leading-6">{task.title}</p>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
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
        <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">Incident</p>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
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
      <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">Resident</p>
      <p className="mt-1 text-sm leading-6">
        {resident.name}, room {resident.room}
      </p>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">{resident.usual.join(" · ")}</p>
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
    <section>
      <h2 className="text-sm font-medium text-teal-700 dark:text-teal-300">Shift briefing</h2>
      <p className="mt-1 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
        What was recorded, and what is usual for each resident. Open a line to see the record it came from.
      </p>
      <button
        type="button"
        className="mt-4 rounded-xl bg-teal-700 px-4 py-2 text-sm text-white disabled:opacity-50"
        disabled={!world || writing}
        onClick={() => void start()}
      >
        {writing ? "Writing the briefing…" : briefing ? "Update briefing" : "Start briefing"}
      </button>
      {error && (
        <p className="mt-2 text-sm text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      )}

      {!briefing && <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">No briefing yet.</p>}

      {briefing && world && (
        <div className="mt-4 flex flex-col gap-4">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Covers entries after {formatTime(briefing.since)}.
            {briefing.signedOffBy
              ? ` Signed by ${staffName(staff, briefing.signedOffBy)}${briefing.signedOffAt ? ` at ${formatTime(briefing.signedOffAt)}` : ""}.`
              : " Not signed."}
          </p>
          <form
            className="flex flex-wrap items-center gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              void signOff();
            }}
          >
            <label className="text-sm">
              Sign off as
              <select
                className="ml-2 rounded-lg border border-zinc-300 bg-white px-2 py-1 dark:border-zinc-700 dark:bg-zinc-950"
                value={staffId}
                onChange={(event) => setPicked(event.currentTarget.value)}
              >
                {staff.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name} ({member.role})
                  </option>
                ))}
              </select>
            </label>
            <button
              type="submit"
              className="rounded-xl bg-zinc-900 px-4 py-2 text-sm text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
              disabled={signing || !staffId}
            >
              {signing ? "Signing…" : "Sign off"}
            </button>
          </form>

          {residentOrder(world, briefing).map((residentId) => {
            const resident = world.residents.find((item) => item.id === residentId);
            const lines = briefing.lines.filter((line) => line.residentId === residentId);
            return (
              <article key={residentId} className="rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800">
                <h3 className="text-lg font-semibold">
                  {resident ? `${resident.name} · Room ${resident.room}` : residentId}
                </h3>
                {SECTIONS.map((section) => {
                  const sectionLines = lines.filter((line) => line.section === section.id);
                  if (sectionLines.length === 0) return null;
                  return (
                    <div key={section.id} className="mt-3">
                      <h4 className="text-sm font-medium">{section.title}</h4>
                      <ul className="mt-2 flex flex-col gap-2">
                        {sectionLines.map((line) => {
                          const open = openLineId === line.id;
                          return (
                            <li key={line.id}>
                              <button
                                type="button"
                                className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-left text-sm leading-6 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900"
                                aria-expanded={open}
                                onClick={() => setOpenLineId(open ? null : line.id)}
                              >
                                {line.text}
                              </button>
                              {open && (
                                <div className="mt-2 flex flex-col gap-3 rounded-xl bg-zinc-50 p-3 dark:bg-zinc-900">
                                  {line.sources.length === 0 && (
                                    <p className="text-sm text-zinc-600 dark:text-zinc-400">No source on this line.</p>
                                  )}
                                  {line.sources.map((source) => (
                                    <SourceRecord key={`${source.kind}-${source.id}`} world={world} source={source} />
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
