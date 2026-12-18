import type {
  BaselineVitals,
  DoseRecord,
  Incident,
  Order,
  ReportEntry,
  Resident,
  Task,
} from "@/lib/types";

/**
 * The object the assistant shows for a resident question.
 * `status` is the newest report. The chart sits under it, so a note saved
 * on the station cannot be dropped in favour of the standing facts.
 */
export type ResidentAnswer = {
  id: string;
  name: string;
  room: string;
  age: number;
  diagnoses: string[];
  nurse: string | null;
  status: { tone: "red" | "blue"; text: string; reportId: string } | null;
  records: { id: string; at: string; category: string; text: string; author: string }[];
  chartNote: string;
  usual: string[];
  orders: { id: string; text: string; detail: string }[];
  openItems: { id: string; kind: "dose" | "task"; text: string; dueAt: string | null }[];
  incident: { id: string; tone: "red" | "blue" | "green"; text: string } | null;
  vitals: BaselineVitals;
};

/** A note that changes the situation, so the card leads in red. */
const STATUS_NOTE =
  /\b(dead|died|death|deceased|passed away|verstorben|gestorben|tot|hospital|krankenhaus|discharged|entlassen|verlegt)\b/i;

export function statusTone(text: string): "red" | "blue" {
  return STATUS_NOTE.test(text) ? "red" : "blue";
}

/**
 * True when the question should be the resident record, not a paragraph.
 * Incident, shift and briefing questions stay as text.
 */
export function isResidentQuestion(text: string): boolean {
  const asked = text.toLowerCase();
  if (/\b(fall|incident|briefing|on shift|who is free|who was asked|took it|take over)\b/.test(asked)) return false;
  return true;
}

export function buildResidentAnswer(input: {
  resident: Resident;
  nurseName: string | null;
  orders: Order[];
  doses: DoseRecord[];
  tasks: Task[];
  reports: ReportEntry[];
  staffName: (id: string) => string;
  incident: Incident | null;
}): ResidentAnswer {
  const { resident } = input;
  const records = input.reports
    .filter((report) => report.residentId === resident.id)
    .sort((a, b) => b.at.localeCompare(a.at))
    .map((report) => ({
      id: report.id,
      at: report.at,
      category: report.category,
      text: report.text,
      author: input.staffName(report.authorId),
    }));
  const newest = records[0];
  const orders = input.orders.filter((order) => order.residentId === resident.id && !order.stoppedAt);
  return {
    id: resident.id,
    name: resident.name,
    room: resident.room,
    age: resident.age,
    diagnoses: resident.diagnoses,
    nurse: input.nurseName,
    status: newest ? { tone: statusTone(newest.text), text: newest.text, reportId: newest.id } : null,
    records,
    chartNote: resident.notes,
    usual: resident.usual,
    orders: orders.map((order) => ({
      id: order.id,
      text: order.text,
      detail: order.prn ? `as needed for ${order.prn.reason}` : (order.schedule ?? ""),
    })),
    openItems: [
      ...input.doses
        .filter((dose) => dose.residentId === resident.id && dose.status === "open")
        .map((dose) => ({
          id: dose.id,
          kind: "dose" as const,
          text: `${orders.find((order) => order.id === dose.orderId)?.text ?? "Dose"}, not signed off`,
          dueAt: dose.dueAt ?? null,
        })),
      ...input.tasks
        .filter((task) => task.residentId === resident.id && task.status === "open")
        .map((task) => ({
          id: task.id,
          kind: "task" as const,
          text: task.title,
          dueAt: task.dueAt ?? null,
        })),
    ],
    incident: input.incident && input.incident.status !== "closed" ? incidentLine(input.incident, input.staffName) : null,
    vitals: resident.baselineVitals,
  };
}

function incidentLine(incident: Incident, staffName: (id: string) => string): NonNullable<ResidentAnswer["incident"]> {
  const pending = incident.requests.find((request) => request.outcome === "pending");
  switch (incident.status) {
    case "requesting":
      return {
        id: incident.id,
        tone: "blue",
        text: `Fall signal (simulated) · asking ${pending ? staffName(pending.staffId) : "a nurse"}`,
      };
    case "accepted":
      return {
        id: incident.id,
        tone: "green",
        text: `Fall signal (simulated) · taken by ${staffName(incident.acceptedBy ?? "")}`,
      };
    case "escalated":
      return { id: incident.id, tone: "red", text: "Fall signal (simulated) · with the shift lead" };
    default:
      return { id: incident.id, tone: "blue", text: "Fall signal (simulated) · choosing who to ask" };
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/** Tool output from lookup_resident. Empty when this message did not look a resident up. */
export function readResidentAnswers(output: unknown): ResidentAnswer[] {
  if (!isObject(output) || !Array.isArray(output.residents)) return [];
  return output.residents.flatMap((item) => {
    if (!isObject(item)) return [];
    if (typeof item.id !== "string" || typeof item.name !== "string" || typeof item.room !== "string") return [];
    if (!Array.isArray(item.records) || !Array.isArray(item.usual) || !Array.isArray(item.orders)) return [];
    return [item as ResidentAnswer];
  });
}
