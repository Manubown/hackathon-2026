/** First nurse in data/seed.ts. Used when the page has no ?staff=. */
export const DEFAULT_STAFF_ID = "staff-keller";

/** Same default as lib/incidents.ts. `?timeout=` on the page overrides it, in seconds. */
export const REQUEST_TIMEOUT_MS = 45_000;

/**
 * One waveguide row. The G2 font is wider than a phone font, and a wrapped
 * row is clipped by a 32px container, so every painted line stays at this cap.
 */
export const LINE_MAX = 32;

export const HINT_LINES = ["Tippen ✓ Übernehmen", "Doppeltippen ✕ Ablehnen"] as const;

const SEED_NAMES: Record<string, string> = {
  "res-huber": "Frau Huber",
  "res-berger": "Herr Berger",
  "res-novak": "Frau Novak",
};

const SEED_AGES: Record<string, number> = {
  "res-huber": 84,
  "res-berger": 79,
  "res-novak": 88,
};

const SEED_PULSE: Record<string, number> = {
  "res-huber": 78,
  "res-berger": 72,
  "res-novak": 70,
};

const SEED_STAFF: StaffRef[] = [
  { id: "staff-keller", name: "Anna Keller", role: "nurse" },
  { id: "staff-leitner", name: "Markus Leitner", role: "nurse" },
  { id: "staff-demir", name: "Sara Demir", role: "lead" },
];

const BARS = "▁▂▃▄▅▆▇█";

export type RingReading = {
  heartRate: number;
  spo2: number;
  motion: number;
  skinTempC: number;
  at: string;
};

export type IncidentCard = {
  id: string;
  residentId: string;
  occurredAt: string;
  receivedAt: string;
  status?: string;
  source?: "ring";
  vitals?: RingReading;
  location: { room: string | null; source: string };
  /** `askedAt` is the wire field. The brief calls it requestedAt. */
  requests: { id: string; staffId: string; outcome: string; askedAt?: string }[];
};

export type ResidentRef = { id: string; name: string; age?: number; pulse?: number };
export type StaffRef = { id: string; name: string; role?: string };

export type Hold =
  | { kind: "taken"; incidentId: string; roomLabel: string }
  | { kind: "declined"; incidentId: string; requestId: string; roomLabel: string };

export type AlarmCopy = {
  title: string;
  name: string;
  vitals: string;
  motion: string;
  sparkLine: string;
  bar: string;
  /** Two short rows, joined for one text container. */
  hint: string;
};

export type Screen =
  | { kind: "idle"; status: string }
  | {
      kind: "alarm";
      images: boolean;
      copy: AlarmCopy;
      spark: number[] | null;
      incidentId: string;
      requestId: string;
      roomLabel: string;
    }
  | { kind: "taken"; lines: string[]; roomLabel: string; incidentId: string }
  | { kind: "declined"; lines: string[]; incidentId: string };

export function clockHM(now: Date): string {
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

export function fit(line: string): string {
  const chars = Array.from(line);
  if (chars.length <= LINE_MAX) return line;
  return `${chars.slice(0, LINE_MAX - 2).join("")}..`;
}

/** One top row: brand, quiet floor, clock. Station name is omitted so this stays on one row. */
export function idleText(now = new Date()): string {
  return fit(`◉ CarePilot · keine Alarme ${clockHM(now)}`);
}

export function sparkSamples(heartRate: number, baseline: number): number[] {
  const samples: number[] = [];
  const count = 24;
  for (let index = 0; index < count; index += 1) {
    const t = index / (count - 1);
    const glide = baseline + (heartRate - baseline) * t;
    const beat = index % 6 === 1 ? 7 : index % 6 === 2 ? -4 : 0;
    samples.push(Math.round(glide + beat * (1 - t * 0.5)));
  }
  samples[count - 1] = heartRate;
  return samples;
}

export function sparkBlocks(samples: number[]): string {
  if (samples.length === 0) return "";
  const min = Math.min(...samples);
  const max = Math.max(...samples);
  const span = max - min || 1;
  let bars = "";
  for (let index = 0; index < 10; index += 1) {
    const sampleAt = Math.round((index / 9) * (samples.length - 1));
    const level = Math.round(((samples[sampleAt] - min) / span) * (BARS.length - 1));
    bars += BARS[Math.min(BARS.length - 1, Math.max(0, level))];
  }
  return fit(`sim ${bars}`);
}

export function countdownBar(remainingSeconds: number, timeoutSeconds: number): string {
  const cells = 10;
  const ratio = Math.min(1, Math.max(0, remainingSeconds / Math.max(1, timeoutSeconds)));
  const filled = Math.round(ratio * cells);
  return fit(`${"█".repeat(filled)}${"░".repeat(cells - filled)} ${remainingSeconds} s`);
}

export function linesOf(screen: Screen): string[] {
  if (screen.kind === "idle") return [screen.status];
  if (screen.kind !== "alarm") return screen.lines;
  const rows = [screen.copy.title, screen.copy.name, screen.copy.vitals, screen.copy.motion];
  if (!screen.images && screen.copy.sparkLine.trim()) rows.push(screen.copy.sparkLine);
  rows.push(screen.copy.bar, ...HINT_LINES);
  return rows.filter((row) => row.trim().length > 0);
}

/**
 * Full card as plain text. The glasses always receive this, including the
 * sparkline blocks, whether or not an image container accepts a frame.
 */
export function deviceText(screen: Screen): string {
  if (screen.kind === "idle") return screen.status;
  if (screen.kind !== "alarm") return screen.lines.join("\n");
  const title = screen.copy.title.startsWith("⚠") ? screen.copy.title : fit(`⚠ ${screen.copy.title}`);
  const rows = [title, screen.copy.name, screen.copy.vitals, screen.copy.motion];
  if (screen.copy.sparkLine.trim()) rows.push(screen.copy.sparkLine);
  rows.push(screen.copy.bar, ...HINT_LINES);
  return rows.filter((row) => row.trim().length > 0).join("\n");
}

function roomLabelOf(room: string | null): string {
  return room ? `Zimmer ${room}` : "Zimmer unbekannt";
}

function personName(staff: StaffRef[], id: string): string {
  return staff.find((item) => item.id === id)?.name ?? SEED_STAFF.find((item) => item.id === id)?.name ?? id;
}

function pulseArrow(heartRate: number, baseline: number | null): string {
  if (baseline == null) return heartRate < 50 ? " ↓" : "";
  if (heartRate <= baseline - 8) return " ↓";
  if (heartRate >= baseline + 8) return " ↑";
  return "";
}

function secondsLeft(askedAt: string | undefined, nowMs: number, timeoutMs: number): number {
  const start = askedAt ? Date.parse(askedAt) : nowMs;
  if (!Number.isFinite(start)) return Math.ceil(timeoutMs / 1000);
  return Math.max(0, Math.ceil((timeoutMs - (nowMs - start)) / 1000));
}

function withLocalAnswer(incidents: IncidentCard[], staffId: string, hold: Hold | null): IncidentCard[] {
  if (!hold) return incidents;
  return incidents.map((incident) => {
    if (incident.id !== hold.incidentId) return incident;
    return {
      ...incident,
      requests: incident.requests.map((request) => {
        if (request.outcome !== "pending") return request;
        if (hold.kind === "declined" && request.id === hold.requestId) return { ...request, outcome: "declined" };
        if (hold.kind === "taken" && request.staffId === staffId) return { ...request, outcome: "accepted" };
        return request;
      }),
    };
  });
}

function forwardName(incident: IncidentCard, staffId: string, staff: StaffRef[]): string | null {
  const next = incident.requests.find((request) => request.staffId !== staffId && request.outcome === "pending");
  if (next) return personName(staff, next.staffId);
  if (incident.status === "escalated") {
    const lead = staff.find((item) => item.role === "lead") ?? SEED_STAFF.find((item) => item.role === "lead");
    return lead?.name ?? "Schichtleitung";
  }
  return null;
}

function takenLines(roomLabel: string): string[] {
  return [fit(`✓ ÜBERNOMMEN – ${roomLabel}`)];
}

function declinedLines(name: string | null): string[] {
  if (!name) return [fit("✕ Abgelehnt"), fit("wird weitergeleitet")];
  return [fit("✕ Abgelehnt, weiter"), fit(`an ${name}`)];
}

function alarmScreen(incident: IncidentCard, request: IncidentCard["requests"][number], residents: ResidentRef[], nowMs: number, timeoutMs: number, images: boolean): Screen {
  const resident = residents.find((item) => item.id === incident.residentId);
  const name = resident?.name ?? SEED_NAMES[incident.residentId] ?? incident.residentId;
  const age = resident?.age ?? SEED_AGES[incident.residentId] ?? null;
  const baseline = resident?.pulse ?? SEED_PULSE[incident.residentId] ?? null;
  const roomLabel = roomLabelOf(incident.location.room);
  const reading = incident.vitals;
  const spark = reading ? sparkSamples(reading.heartRate, baseline ?? Math.max(reading.heartRate, 70)) : null;
  const remaining = secondsLeft(request.askedAt, nowMs, timeoutMs);
  const copy: AlarmCopy = {
    title: fit(images ? `STURZ · ${roomLabel}` : `⚠ STURZ · ${roomLabel}`),
    name: fit(age != null ? `${name}, ${age}` : name),
    vitals: reading ? fit(`Puls ${reading.heartRate}${pulseArrow(reading.heartRate, baseline)} · SpO2 ${reading.spo2}`) : "kein Ring",
    motion: reading ? (reading.motion <= 0 ? "keine Bewegung" : fit(`Bewegung ${reading.motion}`)) : "",
    sparkLine: spark ? sparkBlocks(spark) : "",
    bar: countdownBar(remaining, Math.round(timeoutMs / 1000)),
    hint: HINT_LINES.join("\n"),
  };
  return {
    kind: "alarm",
    images,
    copy,
    spark,
    incidentId: incident.id,
    requestId: request.id,
    roomLabel,
  };
}

/**
 * Pending request for this nurse wins. Otherwise a local accept or decline
 * stays up. The alarm returns as soon as a request for this nurse is pending.
 */
export function present(input: {
  incidents: IncidentCard[];
  residents: ResidentRef[];
  staff: StaffRef[];
  staffId: string;
  now: Date;
  hold: Hold | null;
  timeoutMs: number;
  images: boolean;
}): { screen: Screen; hold: Hold | null } {
  const nowMs = input.now.getTime();
  const incidents = withLocalAnswer(input.incidents, input.staffId, input.hold);
  const ordered = [...incidents].sort((a, b) => (a.receivedAt < b.receivedAt ? 1 : -1));
  for (const incident of ordered) {
    const request = incident.requests.find((item) => item.staffId === input.staffId && item.outcome === "pending");
    if (!request) continue;
    return {
      screen: alarmScreen(incident, request, input.residents, nowMs, input.timeoutMs, input.images),
      hold: null,
    };
  }

  if (input.hold?.kind === "taken") {
    return {
      screen: { kind: "taken", lines: takenLines(input.hold.roomLabel), roomLabel: input.hold.roomLabel, incidentId: input.hold.incidentId },
      hold: input.hold,
    };
  }

  if (input.hold?.kind === "declined") {
    const incident = incidents.find((item) => item.id === input.hold?.incidentId);
    const name = incident ? forwardName(incident, input.staffId, input.staff) : null;
    return {
      screen: { kind: "declined", lines: declinedLines(name), incidentId: input.hold.incidentId },
      hold: input.hold,
    };
  }

  return { screen: { kind: "idle", status: idleText(input.now) }, hold: null };
}
