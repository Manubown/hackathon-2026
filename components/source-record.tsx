"use client";

import { formatWhen } from "@/components/format-time";
import { actorName, entryText, staffName } from "@/components/floor-names";
import type { SourceRef, World } from "@/lib/types";

/**
 * A source the reader can open. The visible words are the record's name,
 * never its internal id.
 */
export function RecordTag({
  kind,
  label,
  open,
  onToggle,
}: {
  kind: string;
  label: string;
  open?: boolean;
  onToggle?: () => void;
}) {
  const name = `${kind} ${label}`;
  if (!onToggle) {
    return (
      <span className="tag" title={name}>
        <span className="tag-kind">{kind}</span>
        <span className="tag-label">{label}</span>
      </span>
    );
  }
  return (
    <button
      type="button"
      className="tag"
      title={name}
      aria-expanded={open}
      aria-label={`${open ? "Close" : "Open"} ${name}`}
      onClick={onToggle}
    >
      <span className="tag-kind">{kind}</span>
      <span className="tag-label">{label}</span>
    </button>
  );
}

const KIND_NAME: Record<SourceRef["kind"], string> = {
  report: "Report",
  order: "Order",
  dose: "Dose",
  incident: "Incident",
  task: "Task",
  resident: "Resident",
};

/** What a person should read on a source button. Ids stay in the data. */
export function sourceCaption(world: World, source: SourceRef, now?: string | null): { kind: string; label: string } {
  const kind = KIND_NAME[source.kind];
  if (source.kind === "report") {
    const report = world.reports.find((item) => item.id === source.id);
    if (!report) return { kind, label: "Record" };
    return { kind, label: `${categoryLabel(report.category)} · ${formatWhen(report.at, now)}` };
  }
  if (source.kind === "order") {
    const order = world.orders.find((item) => item.id === source.id);
    return { kind, label: order?.text ?? "Order" };
  }
  if (source.kind === "dose") {
    const dose = world.doses.find((item) => item.id === source.id);
    const order = dose ? world.orders.find((item) => item.id === dose.orderId) : undefined;
    return { kind, label: order?.text ?? "Dose" };
  }
  if (source.kind === "task") {
    const task = world.tasks.find((item) => item.id === source.id);
    return { kind, label: task?.title ?? "Task" };
  }
  if (source.kind === "incident") {
    const incident = world.incidents.find((item) => item.id === source.id);
    const resident = incident ? world.residents.find((item) => item.id === incident.residentId) : undefined;
    return { kind, label: resident?.name ?? "Fall signal" };
  }
  const resident = world.residents.find((item) => item.id === source.id);
  return { kind, label: resident?.name ?? "Resident" };
}

/** Resolve a bare record id against the floor, for citations written by the assistant. */
export function findSource(world: World, id: string): SourceRef | null {
  if (world.reports.some((item) => item.id === id)) return { kind: "report", id };
  if (world.orders.some((item) => item.id === id)) return { kind: "order", id };
  if (world.doses.some((item) => item.id === id)) return { kind: "dose", id };
  if (world.incidents.some((item) => item.id === id)) return { kind: "incident", id };
  if (world.tasks.some((item) => item.id === id)) return { kind: "task", id };
  if (world.residents.some((item) => item.id === id)) return { kind: "resident", id };
  return null;
}

const CATEGORY: Record<string, string> = {
  intake: "Intake",
  mobility: "Mobility",
  behaviour: "Behaviour",
  sleep: "Sleep",
  pain: "Pain",
  fall: "Fall",
  vitals: "Vitals",
  other: "Other",
};

export function categoryLabel(category: string): string {
  return CATEGORY[category] ?? category;
}

/** The record behind a label, as written on the floor. */
export function SourceRecord({ world, source, now }: { world: World; source: SourceRef; now?: string | null }) {
  const missing = (
    <p className="record-meta">
      This record is not on this floor.
    </p>
  );

  if (source.kind === "report") {
    const report = world.reports.find((item) => item.id === source.id);
    if (!report) return missing;
    return (
      <div className="record">
        <p className="record-text">“{report.text}”</p>
        <p className="record-meta">
          {categoryLabel(report.category)} report · {staffName(world, report.authorId)} · {formatWhen(report.at, now)}
          {report.origin === "chat" ? " · saved by the assistant" : ""}
          {report.origin === "station" ? " · written on the station" : ""}
        </p>
      </div>
    );
  }

  if (source.kind === "order") {
    const order = world.orders.find((item) => item.id === source.id);
    if (!order) return missing;
    return (
      <div className="record">
        <p className="record-text">
          {order.text}
          {order.prn ? `, as needed for ${order.prn.reason}, at most ${order.prn.maxPerDay} a day` : order.schedule ? `, ${order.schedule}` : ""}
        </p>
        <p className="record-meta">
          Doctor&apos;s order · {order.prescriber} · started {formatWhen(order.startedAt, now)}
          {order.stoppedAt ? ` · stopped ${formatWhen(order.stoppedAt, now)}` : ""}
        </p>
      </div>
    );
  }

  if (source.kind === "dose") {
    const dose = world.doses.find((item) => item.id === source.id);
    if (!dose) return missing;
    const order = world.orders.find((item) => item.id === dose.orderId);
    return (
      <div className="record">
        <p className="record-text">{order?.text ?? "Dose"}</p>
        <p className="record-meta">
          Dose · {dose.status === "open" ? "due, not signed off" : dose.status.replaceAll("_", " ")}
          {dose.dueAt ? ` · due ${formatWhen(dose.dueAt, now)}` : ""}
          {dose.givenAt ? ` · given ${formatWhen(dose.givenAt, now)}` : ""}
          {dose.givenBy ? ` by ${staffName(world, dose.givenBy)}` : ""}
        </p>
        {dose.prnReason && <p className="record-meta">Reason: {dose.prnReason}</p>}
        {dose.prnReason && <p className="record-meta">{dose.effect ? `Effect: ${dose.effect}` : "Effect not recorded"}</p>}
      </div>
    );
  }

  if (source.kind === "task") {
    const task = world.tasks.find((item) => item.id === source.id);
    if (!task) return missing;
    return (
      <div className="record">
        <p className="record-text">{task.title}</p>
        <p className="record-meta">
          Task · {task.status} · created {formatWhen(task.createdAt, now)}
          {task.dueAt ? ` · due ${formatWhen(task.dueAt, now)}` : ""}
        </p>
      </div>
    );
  }

  if (source.kind === "incident") {
    const incident = world.incidents.find((item) => item.id === source.id);
    if (!incident) return missing;
    return (
      <div className="record">
        <p className="record-text">
          Fall signal (simulated) · {incident.location.room ? `room ${incident.location.room}` : "location unknown"}
        </p>
        <p className="record-meta">
          Incident · {incident.status.replaceAll("_", " ")} · {incident.location.room ? `room ${incident.location.room}` : "room unknown"} · simulated
        </p>
        <ol className="record-steps">
          {incident.timeline.map((entry, index) => (
            <li key={`${entry.at}-${index}`}>
              {formatWhen(entry.at, now)} · {actorName(world, entry.actor)}: {entryText(world, entry)}
            </li>
          ))}
        </ol>
      </div>
    );
  }

  const resident = world.residents.find((item) => item.id === source.id);
  if (!resident) return missing;
  return (
    <div className="record">
      <p className="record-text">
        {resident.name}, room {resident.room}
      </p>
      <p className="record-meta">Usual for this resident: {resident.usual.join(" · ")}</p>
    </div>
  );
}
