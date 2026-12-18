import { finishStep, redactDetail, startStep } from "@/lib/agent/protocol";
import { addRequest, appendTimeline, attachVoice, escalateToLead, IncidentError } from "@/lib/incidents";
import { startVoiceRequest } from "@/lib/integrations/voice";
import { getIncident, getResidents, getStaff, newId } from "@/lib/store";
import type { Id, Incident } from "@/lib/types";

/**
 * Rule-based next step: the nurse responsible for the room, then the other
 * nurses, then the shift lead. One request per run. `pathNote` is written on
 * the timeline before the step, so the log says this path decided.
 */
export async function runBaselineEscalation(incidentId: Id, pathNote: string): Promise<Incident> {
  const incident = await getIncident(incidentId);
  if (!incident) throw new IncidentError(404, `No incident ${incidentId}`);
  if (incident.status !== "open") return incident;
  const runId = newId("run");
  const choosing = await startStep({
    runId,
    kind: "escalation",
    incidentId,
    title: "Choosing the next person from the roster",
  });
  try {
    await appendTimeline(incidentId, "agent", pathNote);

    const [staff, residents] = await Promise.all([getStaff(), getResidents()]);
    const resident = residents.find((r) => r.id === incident.residentId);
    if (!resident) throw new IncidentError(404, `No resident ${incident.residentId}`);

    const asked = new Set(incident.requests.map((r) => r.staffId));
    const room = incident.location.room ?? resident.room;
    const isResponsible = (rooms: string[]) => Number(rooms.includes(room));
    const next = staff
      .filter((member) => member.role === "nurse" && !asked.has(member.id))
      .sort((a, b) => isResponsible(b.rooms) - isResponsible(a.rooms))[0];
    if (!next) {
      await finishStep(choosing, { status: "done", title: "Chose the shift lead", detail: pathNote });
      return escalateToLead(incidentId, "No nurse accepted.");
    }

    const where = incident.location.room
      ? `Room ${incident.location.room}`
      : `Location unknown, the resident's room is ${resident.room}`;
    const ring = incident.vitals
      ? ` Simulated ring data: pulse ${incident.vitals.heartRate}, SpO2 ${incident.vitals.spo2}${incident.vitals.motion === 0 ? ", no movement" : ""}.`
      : "";
    const { incident: asking, request } = await addRequest(incidentId, {
      staffId: next.id,
      channel: "dashboard",
      script: `${where}, ${resident.name}: fall signal.${ring} Can you take it?`,
      reason: next.rooms.includes(room) ? `Responsible for room ${room}.` : "Next nurse on shift.",
    });
    await finishStep(choosing, { status: "done", title: `Chose ${next.name}`, detail: pathNote });

    const voice = await startVoiceRequest({ incident: asking, request, staff: next });
    return voice.started ? attachVoice(incidentId, request.id, voice.joinUrl) : asking;
  } catch (error) {
    await finishStep(choosing, {
      status: "failed",
      title: "Could not choose the next person",
      detail: redactDetail(error),
    });
    throw error;
  }
}
