/** First nurse in data/seed.ts. Used when the page has no ?staff=. */
export const DEFAULT_STAFF_ID = "staff-keller";

const HINT = "Tippen = Uebernehmen · Doppeltippen = Ablehnen";

/** Local HH:MM. The glasses show the wearer's clock, not a server timestamp. */
export function clockHM(now: Date): string {
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

/** Narrow idle line. The rest of the waveguide stays empty. */
export function idleText(now = new Date()): string {
  return `◉ CarePilot · Station 1 · keine Alarme  ${clockHM(now)}`;
}

/** Names from data/seed.ts, used when GET /api/state cannot be read. */
const SEED_NAMES: Record<string, string> = {
  "res-huber": "Frau Huber",
  "res-berger": "Herr Berger",
  "res-novak": "Frau Novak",
};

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
  source?: "ring";
  vitals?: RingReading;
  location: { room: string | null; source: string };
  requests: { id: string; staffId: string; outcome: string }[];
};

export type OpenAlert = {
  incidentId: string;
  requestId: string;
  roomLabel: string;
  text: string;
};

export function takenText(roomLabel: string): string {
  return `Uebernommen – ${roomLabel}`;
}

function clock(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
}

function roomLabelOf(incident: IncidentCard): string {
  return incident.location.room ? `Zimmer ${incident.location.room}` : "Zimmer unbekannt";
}

/** Newest pending request for this nurse, or null when the glasses should rest. */
export function openAlertFor(
  incidents: IncidentCard[],
  residents: { id: string; name: string }[],
  staffId: string,
): OpenAlert | null {
  const names = new Map(residents.map((resident) => [resident.id, resident.name]));
  const ordered = [...incidents].sort((a, b) => (a.receivedAt < b.receivedAt ? 1 : -1));
  for (const incident of ordered) {
    const request = incident.requests.find(
      (item) => item.staffId === staffId && item.outcome === "pending",
    );
    if (!request) continue;
    const name = names.get(incident.residentId) ?? SEED_NAMES[incident.residentId] ?? incident.residentId;
    const roomLabel = roomLabelOf(incident);
    const source = incident.source === "ring" ? "simulated ring" : incident.location.source;
    const lines = [`STURZ – ${name} – ${roomLabel}`, `${clock(incident.occurredAt)} · Quelle: ${source}`];
    if (incident.vitals) {
      const reading = incident.vitals;
      lines.push(
        `simulated ring data: Puls ${reading.heartRate}, SpO2 ${reading.spo2}, Bewegung ${reading.motion}, Haut ${reading.skinTempC}°C`,
      );
    }
    lines.push(HINT);
    return { incidentId: incident.id, requestId: request.id, roomLabel, text: lines.join("\n") };
  }
  return null;
}
