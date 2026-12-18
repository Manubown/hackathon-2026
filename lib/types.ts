/**
 * Shared contract for all four build sessions. All data is invented.
 * Extend with optional fields only; never rename or remove (see AGENTS.md).
 */

export type Id = string;
/** ISO 8601 timestamp, e.g. "2026-12-18T14:02:00.000Z". */
export type ISODateTime = string;

export type BaselineVitals = {
  bloodPressure: string;
  pulse: number;
  respiratoryRate: number;
  temperatureC: number;
  spo2: number;
};

export type Resident = {
  id: Id;
  /** Display name, e.g. "Frau Huber". */
  name: string;
  room: string;
  age: number;
  diagnoses: string[];
  baselineVitals: BaselineVitals;
  /** The resident's own normal, one fact per line: "Drinks about 1 l a day". */
  usual: string[];
  notes: string;
};

export type StaffRole = "nurse" | "lead";

export type StaffMember = {
  id: Id;
  name: string;
  role: StaffRole;
  status: "free" | "busy";
  /** Rooms this person is responsible for on this shift. Empty for the lead. */
  rooms: string[];
};

/** A doctor's order. Only a physician creates, changes or stops one. */
export type Order = {
  id: Id;
  residentId: Id;
  kind: "medication" | "monitoring" | "care";
  /** What is ordered: "Apixaban 5 mg" or "Fluid chart every shift". */
  text: string;
  /** Free text: "twice daily (morning, evening)". Absent for as-needed orders. */
  schedule?: string;
  /** Present for as-needed (PRN) orders only. */
  prn?: { reason: string; maxPerDay: number; minIntervalHours: number };
  prescriber: string;
  startedAt: ISODateTime;
  stoppedAt?: ISODateTime;
};

export type DoseStatus = "open" | "given" | "refused" | "not_available";

/** One dose of a medication order: scheduled (has dueAt) or as-needed (has prnReason). */
export type DoseRecord = {
  id: Id;
  residentId: Id;
  orderId: Id;
  dueAt?: ISODateTime;
  /** "open" means due but not signed off. */
  status: DoseStatus;
  givenAt?: ISODateTime;
  givenBy?: Id;
  prnReason?: string;
  /** Recorded effect of an as-needed dose. Missing means not documented. */
  effect?: string;
};

export type ReportCategory =
  | "intake"
  | "mobility"
  | "behaviour"
  | "sleep"
  | "pain"
  | "fall"
  | "vitals"
  | "other";

/** One entry on the report sheet: a deviation or event, never routine care. */
export type ReportEntry = {
  id: Id;
  residentId: Id;
  at: ISODateTime;
  authorId: Id;
  category: ReportCategory;
  text: string;
  /** seed: demo data. chat: the floor agent. incident: a fall signal. station: a person typed it. */
  origin: "seed" | "chat" | "incident" | "station";
};

export type Task = {
  id: Id;
  residentId: Id;
  title: string;
  status: "open" | "done";
  createdAt: ISODateTime;
  dueAt?: ISODateTime;
  /** What created the task, so the briefing can cite it. */
  from?: SourceRef;
};

export type SourceKind = "report" | "order" | "dose" | "incident" | "task" | "resident";

/** Points at one stored record. Every briefing line carries at least one. */
export type SourceRef = { kind: SourceKind; id: Id };

export type IncidentStatus =
  | "open" // received, nobody asked yet
  | "requesting" // one handoff request is pending
  | "accepted" // a person said yes
  | "escalated" // nobody accepted; with the shift lead
  | "closed"; // closed by a person

export type HandoffOutcome = "pending" | "accepted" | "declined" | "unclear" | "no_answer";

/** Phone progress. Absent until a call is placed. */
export type CallPhase = "calling" | "talking";

/** One question to one person: "will you take this?" */
export type HandoffRequest = {
  id: Id;
  incidentId: Id;
  staffId: Id;
  channel: "voice" | "dashboard";
  askedAt: ISODateTime;
  outcome: HandoffOutcome;
  answeredAt?: ISODateTime;
  /** What the agent says or shows to this person. Room, name, event only. */
  script: string;
  /** Link the staff member opens to talk to the voice agent, when voice started. */
  joinUrl?: string;
  /** Why the agent picked this person. */
  reason?: string;
  /** Protocol row that stays open until this person answers. */
  protocolStepId?: Id;
  /**
   * "calling" while the phone is ringing.
   * "talking" once that person is on the line with the agent.
   */
  callPhase?: CallPhase;
};

export type TimelineEntry = {
  at: ISODateTime;
  /** "system", "agent" or a staff id. */
  actor: string;
  text: string;
};

export type ProtocolStatus = "running" | "waiting" | "done" | "failed";

export type ProtocolKind = "escalation" | "briefing";

/** One thing the agent is doing or has finished. The station polls these. */
export type ProtocolEntry = {
  id: Id;
  at: ISODateTime;
  /** Set when the step leaves running or waiting. */
  endedAt?: ISODateTime;
  status: ProtocolStatus;
  /** Short label, for example "Reading the incident". */
  title: string;
  /** One sentence: what it found or decided. */
  detail?: string;
  kind: ProtocolKind;
  /** Groups the steps of one run. */
  runId: Id;
  incidentId?: Id;
};

/** One simulated reading from a resident's ring. An observation, not a diagnosis. */
export type RingVitals = {
  heartRate: number;
  spo2: number;
  /** Activity count from the ring. 0 means no movement. */
  motion: number;
  skinTempC: number;
  at: ISODateTime;
};

export type Incident = {
  id: Id;
  /** Idempotency key from the sender. The same eventId never creates a second incident. */
  eventId: string;
  type: "fall";
  residentId: Id;
  occurredAt: ISODateTime;
  receivedAt: ISODateTime;
  /** Always true in this demo. Shown in the UI. */
  simulated: true;
  location: { room: string | null; source: "simulated" | "unknown" };
  /** Set when the simulated ring sent this event. */
  source?: "ring";
  /** Simulated ring reading stored with the event. */
  vitals?: RingVitals;
  status: IncidentStatus;
  acceptedBy?: Id;
  acceptedAt?: ISODateTime;
  closedBy?: Id;
  closedAt?: ISODateTime;
  requests: HandoffRequest[];
  timeline: TimelineEntry[];
};

export type BriefingSection =
  | "incidents" // what happened and who took over
  | "changes" // deviations from the resident's own normal
  | "orders" // doctor's orders started or stopped
  | "open" // open tasks and unsigned doses
  | "not_documented"; // expected entries that are missing

export type BriefingLine = {
  id: Id;
  residentId: Id;
  section: BriefingSection;
  /** Descriptive only. No diagnosis, no score, no recommendation. */
  text: string;
  /** At least one. The UI opens these records on click. */
  sources: SourceRef[];
};

export type Briefing = {
  id: Id;
  generatedAt: ISODateTime;
  /** Entries after this moment are covered. */
  since: ISODateTime;
  lines: BriefingLine[];
  signedOffBy?: Id;
  signedOffAt?: ISODateTime;
};

/** Everything the station view needs in one read. Returned by GET /api/state. */
export type World = {
  residents: Resident[];
  staff: StaffMember[];
  orders: Order[];
  doses: DoseRecord[];
  reports: ReportEntry[];
  tasks: Task[];
  incidents: Incident[];
  briefing: Briefing | null;
  /** What the agent is doing and what it already did. Empty after a reset. */
  protocol: ProtocolEntry[];
};
