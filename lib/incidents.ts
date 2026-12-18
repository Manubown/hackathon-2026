import { retitleWaitingStep, settleOpenSteps, startStep } from "@/lib/agent/protocol";
import type { EventBody, ResponseBody } from "@/lib/schemas";
import {
  addReport,
  addTask,
  getIncident,
  getIncidents,
  getResidents,
  getStaff,
  newId,
  saveIncident,
  withIncidentLock,
} from "@/lib/store";
import type { CallPhase, HandoffOutcome, HandoffRequest, Id, Incident, StaffMember } from "@/lib/types";

/** A rule of the incident state machine was broken. Routes map `status` to HTTP. */
export class IncidentError extends Error {
  constructor(
    readonly status: 404 | 409,
    message: string,
  ) {
    super(message);
  }
}

/** Turn a state-machine error into its HTTP response; rethrow anything else. */
export function incidentErrorResponse(error: unknown): Response {
  if (error instanceof IncidentError)
    return Response.json({ error: error.message }, { status: error.status });
  throw error;
}

function log(incident: Incident, actor: string, text: string) {
  incident.timeline.push({ at: new Date().toISOString(), actor, text });
}

/** Append one timeline line. Used to record which path took the next step. */
export async function appendTimeline(incidentId: Id, actor: string, text: string): Promise<Incident> {
  return withIncidentLock(async () => {
    const incident = await mustGetIncident(incidentId);
    log(incident, actor, text);
    await saveIncident(incident);
    return incident;
  });
}

/** How long a pending handoff waits. `REQUEST_TIMEOUT_SECONDS` overrides this. */
export const DEFAULT_REQUEST_TIMEOUT_SECONDS = 45;

export function requestTimeoutMs(): number {
  const raw = process.env.REQUEST_TIMEOUT_SECONDS;
  if (raw) {
    const seconds = Number(raw);
    if (Number.isFinite(seconds) && seconds > 0) return seconds * 1000;
  }
  return DEFAULT_REQUEST_TIMEOUT_SECONDS * 1000;
}

/**
 * Turn stale pending requests into no_answer and reopen the incident.
 * Serverless has no durable timer, so the incident GET routes call this on each poll.
 * Returns the ids that are open again and need another escalation run.
 */
export async function expirePendingRequests(now = new Date()): Promise<Id[]> {
  return withIncidentLock(() => expirePendingRequestsUnlocked(now));
}

async function expirePendingRequestsUnlocked(now: Date): Promise<Id[]> {
  const limit = requestTimeoutMs();
  const expired: Id[] = [];
  for (const snapshot of await getIncidents()) {
    const pending = snapshot.requests.find((request) => request.outcome === "pending");
    if (!pending) continue;
    const askedAt = new Date(pending.askedAt).getTime();
    if (!Number.isFinite(askedAt) || now.getTime() - askedAt < limit) continue;

    const incident = await getIncident(snapshot.id);
    if (!incident) continue;
    const request = incident.requests.find((item) => item.id === pending.id);
    if (!request || request.outcome !== "pending") continue;
    const age = now.getTime() - new Date(request.askedAt).getTime();
    if (!Number.isFinite(age) || age < limit) continue;

    const staff = (await getStaff()).find((member) => member.id === request.staffId);
    request.outcome = "no_answer";
    request.answeredAt = now.toISOString();
    if (incident.status === "requesting") incident.status = "open";
    const seconds = Math.round(limit / 1000);
    log(
      incident,
      "system",
      `No answer from ${staff?.name ?? request.staffId} within ${seconds}s. The request timed out.`,
    );
    await saveIncident(incident);
    await settleOpenSteps(incident.id, `No answer from ${staff?.name ?? request.staffId}`);
    if (incident.status === "open") expired.push(incident.id);
  }
  return expired;
}

async function mustGetIncident(id: Id): Promise<Incident> {
  const incident = await getIncident(id);
  if (!incident) throw new IncidentError(404, `No incident ${id}`);
  return incident;
}

async function mustGetStaff(id: Id): Promise<StaffMember> {
  const staff = (await getStaff()).find((member) => member.id === id);
  if (!staff) throw new IncidentError(404, `No staff member ${id}`);
  return staff;
}

/** Assign the incident to one person and create the follow-up task the briefing cites. */
async function assign(incident: Incident, staff: StaffMember, how: string) {
  const now = new Date().toISOString();
  incident.status = "accepted";
  incident.acceptedBy = staff.id;
  incident.acceptedAt = now;
  log(incident, staff.id, `${staff.name} ${how}.`);
  await addTask({
    residentId: incident.residentId,
    title: "Post-fall observation",
    status: "open",
    createdAt: now,
    from: { kind: "incident", id: incident.id },
  });
}

/** Store the event at once. The same eventId returns the existing incident. */
export async function createIncidentFromEvent(
  event: EventBody,
): Promise<{ incident: Incident; created: boolean }> {
  return withIncidentLock(async () => {
    const existing = (await getIncidents()).find((i) => i.eventId === event.eventId);
    if (existing) return { incident: existing, created: false };

    const resident = (await getResidents()).find((r) => r.id === event.residentId);
    if (!resident) throw new IncidentError(404, `No resident ${event.residentId}`);

    const now = new Date().toISOString();
    const incident: Incident = {
      id: newId("inc"),
      eventId: event.eventId,
      type: event.type,
      residentId: resident.id,
      occurredAt: event.occurredAt ?? now,
      receivedAt: now,
      simulated: true,
      location: event.room
        ? { room: event.room, source: "simulated" }
        : { room: null, source: "unknown" },
      status: "open",
      requests: [],
      timeline: [],
    };
    if (event.source) incident.source = event.source;
    if (event.vitals) incident.vitals = event.vitals;
    const where = incident.location.room ? `room ${incident.location.room}` : "location unknown";
    const ringNote = event.vitals
      ? ` Simulated ring data: heart rate ${event.vitals.heartRate}, SpO2 ${event.vitals.spo2}, motion ${event.vitals.motion}, skin ${event.vitals.skinTempC}°C.`
      : "";
    log(incident, "system", `Fall signal received for ${resident.name}, ${where} (simulated).${ringNote}`);
    await saveIncident(incident);
    await addReport({
      residentId: resident.id,
      at: incident.occurredAt,
      authorId: "system",
      category: "fall",
      text: `Fall signal, ${where} (simulated).${ringNote}`,
      origin: "incident",
    });
    return { incident, created: true };
  });
}

/** Ask one person. At most one request is pending per incident. */
export async function addRequest(
  incidentId: Id,
  input: Pick<HandoffRequest, "staffId" | "channel" | "script" | "joinUrl" | "reason">,
): Promise<{ incident: Incident; request: HandoffRequest }> {
  return withIncidentLock(async () => {
    const incident = await mustGetIncident(incidentId);
    if (incident.status !== "open" && incident.status !== "requesting")
      throw new IncidentError(409, `Incident is ${incident.status}`);
    if (incident.requests.some((r) => r.outcome === "pending"))
      throw new IncidentError(409, "A request is already pending");
    const staff = await mustGetStaff(input.staffId);

    const request: HandoffRequest = {
      ...input,
      id: newId("req"),
      incidentId,
      askedAt: new Date().toISOString(),
      outcome: "pending",
    };
    incident.requests.push(request);
    incident.status = "requesting";
    log(incident, "agent", `Asked ${staff.name} (${request.channel}).${input.reason ? ` ${input.reason}` : ""}`);
    request.protocolStepId = await startStep({
      runId: newId("run"),
      kind: "escalation",
      incidentId,
      status: "waiting",
      title: `Waiting for ${staff.name}`,
      detail: input.reason ? `${input.script} ${input.reason}` : input.script,
    });
    await saveIncident(incident);
    return { incident, request };
  });
}

/**
 * Record whether the phone is still ringing or the person is talking to the agent.
 * A later "calling" does not replace "talking".
 */
export async function setCallPhase(incidentId: Id, requestId: Id, phase: CallPhase): Promise<void> {
  await withIncidentLock(async () => {
    const incident = await getIncident(incidentId);
    if (!incident) return;
    const request = incident.requests.find((item) => item.id === requestId);
    if (!request || request.outcome !== "pending") return;
    if (request.callPhase === phase) return;
    if (request.callPhase === "talking" && phase === "calling") return;
    request.callPhase = phase;
    const staff = (await getStaff()).find((member) => member.id === request.staffId);
    const name = staff?.name ?? request.staffId;
    log(
      incident,
      "agent",
      phase === "calling" ? `Calling ${name}.` : `${name} answered and is talking to the agent.`,
    );
    await saveIncident(incident);
    if (!request.protocolStepId) return;
    const title = phase === "calling" ? `Calling ${name}` : `Talking with ${name}`;
    await retitleWaitingStep(request.protocolStepId, title);
  });
}

/** Mark a pending request as carried by the voice agent and store its join link. */
export async function attachVoice(incidentId: Id, requestId: Id, joinUrl: string): Promise<Incident> {
  return withIncidentLock(async () => {
    const incident = await mustGetIncident(incidentId);
    const request = incident.requests.find((r) => r.id === requestId);
    if (!request) throw new IncidentError(404, `No request ${requestId}`);
    request.channel = "voice";
    request.joinUrl = joinUrl;
    await saveIncident(incident);
    return incident;
  });
}

/** Nobody accepted: the case goes to the shift lead and stays visible as open work. */
export async function escalateToLead(incidentId: Id, reason: string): Promise<Incident> {
  return withIncidentLock(async () => {
    const incident = await mustGetIncident(incidentId);
    if (incident.status === "accepted" || incident.status === "closed") return incident;
    const lead = (await getStaff()).find((member) => member.role === "lead");
    incident.status = "escalated";
    log(incident, "agent", `${reason} Handed to shift lead${lead ? ` ${lead.name}` : ""}.`);
    await saveIncident(incident);
    await startStep({
      runId: newId("run"),
      kind: "escalation",
      incidentId,
      status: "done",
      title: `Handed to the shift lead${lead ? `, ${lead.name}` : ""}`,
      detail: reason,
    });
    return incident;
  });
}

function answerTitle(name: string, outcome: HandoffOutcome): string {
  switch (outcome) {
    case "accepted":
      return `${name} accepted`;
    case "declined":
      return `${name} declined`;
    case "unclear":
      return `${name}'s answer was unclear`;
    case "no_answer":
      return `No answer from ${name}`;
    default:
      return `Still waiting for ${name}`;
  }
}

/**
 * Record a person's answer to one request. Only an explicit "accepted" assigns
 * the incident, and only the first one counts.
 */
export async function recordResponse(incidentId: Id, body: ResponseBody): Promise<Incident> {
  return withIncidentLock(async () => {
    const incident = await mustGetIncident(incidentId);
    const request = incident.requests.find((r) => r.id === body.requestId);
    if (!request) throw new IncidentError(404, `No request ${body.requestId}`);
    if (request.outcome !== "pending") throw new IncidentError(409, `Request already ${request.outcome}`);

    const staff = await mustGetStaff(request.staffId);
    request.outcome = body.outcome;
    request.answeredAt = new Date().toISOString();

    const settled =
      body.outcome !== "accepted"
        ? answerTitle(staff.name, body.outcome)
        : incident.acceptedBy
          ? `${staff.name} accepted, but the incident was already taken`
          : answerTitle(staff.name, "accepted");
    if (body.outcome !== "accepted") {
      log(incident, staff.id, `${staff.name}: ${body.outcome.replace("_", " ")} (${body.via}).`);
      if (incident.status === "requesting") incident.status = "open";
    } else if (incident.acceptedBy) {
      log(incident, staff.id, `${staff.name} accepted (${body.via}), but the case was already taken.`);
    } else {
      await assign(incident, staff, `accepted (${body.via})`);
    }
    await saveIncident(incident);
    await settleOpenSteps(incident.id, settled);
    return incident;
  });
}

/** Take the case directly from the station view, without having been asked. */
export async function takeOver(incidentId: Id, staffId: Id): Promise<Incident> {
  return withIncidentLock(async () => {
    const incident = await mustGetIncident(incidentId);
    if (incident.acceptedBy) throw new IncidentError(409, "Incident is already taken");
    if (incident.status === "closed") throw new IncidentError(409, "Incident is closed");
    const staff = await mustGetStaff(staffId);
    const now = new Date().toISOString();
    for (const request of incident.requests) {
      if (request.outcome === "pending") {
        request.outcome = "no_answer";
        request.answeredAt = now;
      }
    }
    await assign(incident, staff, "took over from the station view");
    await saveIncident(incident);
    await settleOpenSteps(incident.id, `${staff.name} took the incident over`);
    return incident;
  });
}

/** Only a person closes an incident, and only after someone has taken it. */
export async function closeIncident(incidentId: Id, staffId: Id): Promise<Incident> {
  return withIncidentLock(async () => {
    const incident = await mustGetIncident(incidentId);
    if (incident.status !== "accepted") throw new IncidentError(409, `Incident is ${incident.status}`);
    const staff = await mustGetStaff(staffId);
    incident.status = "closed";
    incident.closedBy = staff.id;
    incident.closedAt = new Date().toISOString();
    log(incident, staff.id, `${staff.name} closed the incident.`);
    await saveIncident(incident);
    return incident;
  });
}
