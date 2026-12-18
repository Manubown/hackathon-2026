import type { ReportCategory, SourceRef, StaffMember, World } from "@/lib/types";

export type WorkKind = "incident" | "dose" | "effect" | "monitoring" | "task" | "briefing";

export type WorkItem = {
  id: string; // stable React key
  kind: WorkKind;
  staffId: string; // who it falls to
  residentId?: string;
  /** The resident's room; for an incident, the signal's room (absent when unknown). */
  room?: string;
  text: string; // descriptive, no diagnosis
  dueAt?: string; // ISO
  overdue: boolean; // dueAt before now
  tone: "blue" | "green" | "red" | "none";
  sources: SourceRef[]; // the record(s) behind it
};

const HOUR = 60 * 60 * 1000;
/** Same default window as the briefing: monitoring counts entries from the last 12 hours. */
const MONITORING_WINDOW_MS = 12 * HOUR;

/** Mirrors `lib/checks/monitoring.ts`: which report category documents which monitoring order. */
const MONITORING_RULES: { match: string; category: ReportCategory; sinceOrder: string; inWindow: string }[] = [
  {
    match: "blood pressure",
    category: "vitals",
    sinceOrder: "no blood pressure reading recorded since the order started",
    inWindow: "no blood pressure reading recorded in the last 12 hours",
  },
  {
    match: "fluid chart",
    category: "intake",
    sinceOrder: "no fluid chart recorded since the order started",
    inWindow: "no fluid chart recorded in the last 12 hours",
  },
];

const KIND_RANK: Record<WorkKind, number> = { incident: 0, dose: 1, task: 1, effect: 2, monitoring: 2, briefing: 3 };

/** Incidents first, then by due time, then items without one. */
function byDue(a: WorkItem, b: WorkItem): number {
  if ((a.kind === "incident") !== (b.kind === "incident")) return a.kind === "incident" ? -1 : 1;
  if (a.dueAt && b.dueAt) return Date.parse(a.dueAt) - Date.parse(b.dueAt);
  if (a.dueAt || b.dueAt) return a.dueAt ? -1 : 1;
  return KIND_RANK[a.kind] - KIND_RANK[b.kind];
}

/** Everything open on the floor this shift, each item assigned to one person. */
export function shiftWork(world: World, now: string): WorkItem[] {
  const nowMs = Date.parse(now);
  const lead: StaffMember | undefined = world.staff.find((member) => member.role === "lead") ?? world.staff[0];
  const residents = new Map(world.residents.map((resident) => [resident.id, resident]));
  const orders = new Map(world.orders.map((order) => [order.id, order]));

  /** The nurse who has the room; the shift lead when nobody does. */
  const ownerOf = (residentId: string): string | undefined => {
    const room = residents.get(residentId)?.room;
    const nurse = room === undefined ? undefined : world.staff.find((member) => member.rooms.includes(room));
    return (nurse ?? lead)?.id;
  };

  const items: WorkItem[] = [];

  for (const incident of world.incidents) {
    if (incident.status === "closed") continue;
    const name = residents.get(incident.residentId)?.name ?? incident.residentId;
    const place = `${name}, ${incident.location.room ? `room ${incident.location.room}` : "location unknown"}`;
    const pending = incident.requests.find((request) => request.outcome === "pending");
    let staffId: string | undefined;
    let tone: WorkItem["tone"];
    let text: string;
    if (incident.status === "accepted" && incident.acceptedBy) {
      staffId = incident.acceptedBy;
      tone = "green";
      text = `Took a simulated fall signal: ${place}. Open until a person closes it.`;
    } else if (incident.status === "escalated") {
      staffId = lead?.id;
      tone = "red";
      text = `Simulated fall signal with the shift lead: ${place}. Nobody accepted.`;
    } else if (pending) {
      staffId = pending.staffId;
      tone = "blue";
      text =
        pending.callPhase === "talking"
          ? `Talking with the agent about a simulated fall signal: ${place}`
          : pending.callPhase === "calling"
            ? `Calling about a simulated fall signal: ${place}`
            : `Asked to take a simulated fall signal: ${place}`;
    } else {
      staffId = ownerOf(incident.residentId);
      tone = "blue";
      text = `Simulated fall signal: ${place}. Nobody asked yet.`;
    }
    if (!staffId) continue;
    items.push({
      id: `incident:${incident.id}`,
      kind: "incident",
      staffId,
      residentId: incident.residentId,
      room: incident.location.room ?? undefined,
      text,
      overdue: false,
      tone,
      sources: [{ kind: "incident", id: incident.id }],
    });
  }

  for (const dose of world.doses) {
    const resident = residents.get(dose.residentId);
    const name = resident?.name ?? dose.residentId;
    const medication = orders.get(dose.orderId)?.text ?? "Dose";
    const staffId = ownerOf(dose.residentId);
    if (!staffId) continue;
    const room = resident?.room;
    if (dose.status === "open") {
      const overdue = dose.dueAt !== undefined && Date.parse(dose.dueAt) < nowMs;
      items.push({
        id: `dose:${dose.id}`,
        kind: "dose",
        staffId,
        residentId: dose.residentId,
        room,
        text: `${medication} for ${name}: due, not signed off`,
        dueAt: dose.dueAt,
        overdue,
        tone: overdue ? "red" : "none",
        sources: [{ kind: "dose", id: dose.id }],
      });
    } else if (dose.status === "given" && dose.prnReason !== undefined && !dose.effect) {
      items.push({
        id: `effect:${dose.id}`,
        kind: "effect",
        staffId,
        residentId: dose.residentId,
        room,
        text: `Record the effect of ${medication} for ${name}`,
        overdue: false,
        tone: "none",
        sources: [{ kind: "dose", id: dose.id }],
      });
    }
  }

  const sinceMs = nowMs - MONITORING_WINDOW_MS;
  for (const order of world.orders) {
    if (order.kind !== "monitoring" || order.stoppedAt !== undefined) continue;
    const startedMs = Date.parse(order.startedAt);
    if (startedMs > nowMs) continue;
    const rule = MONITORING_RULES.find((item) => order.text.toLowerCase().includes(item.match));
    if (!rule) continue;
    const windowStart = Math.max(sinceMs, startedMs);
    const documented = world.reports.some(
      (report) =>
        report.residentId === order.residentId && report.category === rule.category && Date.parse(report.at) >= windowStart,
    );
    if (documented) continue;
    const staffId = ownerOf(order.residentId);
    if (!staffId) continue;
    const resident = residents.get(order.residentId);
    items.push({
      id: `monitoring:${order.id}`,
      kind: "monitoring",
      staffId,
      residentId: order.residentId,
      room: resident?.room,
      text: `${order.text} for ${resident?.name ?? order.residentId}: ${startedMs >= sinceMs ? rule.sinceOrder : rule.inWindow}`,
      overdue: false,
      tone: "none",
      sources: [{ kind: "order", id: order.id }],
    });
  }

  for (const task of world.tasks) {
    if (task.status !== "open") continue;
    const staffId = ownerOf(task.residentId);
    if (!staffId) continue;
    const overdue = task.dueAt !== undefined && Date.parse(task.dueAt) < nowMs;
    items.push({
      id: `task:${task.id}`,
      kind: "task",
      staffId,
      residentId: task.residentId,
      room: residents.get(task.residentId)?.room,
      text: task.title,
      dueAt: task.dueAt,
      overdue,
      tone: overdue ? "red" : "none",
      sources: task.from ? [{ kind: "task", id: task.id }, task.from] : [{ kind: "task", id: task.id }],
    });
  }

  const briefing = world.briefing;
  if (briefing && !briefing.signedOffBy && lead) {
    items.push({
      id: `briefing:${briefing.id}`,
      kind: "briefing",
      staffId: lead.id,
      text: "Sign off the shift briefing",
      overdue: false,
      tone: "none",
      sources: [],
    });
  }

  return items.sort(byDue);
}
