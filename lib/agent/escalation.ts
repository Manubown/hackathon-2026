import { addRequest, attachVoice, escalateToLead, IncidentError } from "@/lib/incidents";
import { startVoiceRequest } from "@/lib/integrations/voice";
import { getIncident, getResidents, getStaff } from "@/lib/store";
import type { Id, Incident } from "@/lib/types";

/**
 * Decide the next step for one incident and take it. Runs after the event
 * arrives and after every answer that was not an acceptance.
 *
 * Baseline without a model: ask the nurse responsible for the room, then the
 * other nurses, then hand the case to the shift lead. It makes exactly one
 * request per run and then returns; the next answer starts the next run.
 */
export async function runEscalation(incidentId: Id): Promise<Incident> {
  const incident = await getIncident(incidentId);
  if (!incident) throw new IncidentError(404, `No incident ${incidentId}`);
  if (incident.status !== "open") return incident;

  const [staff, residents] = await Promise.all([getStaff(), getResidents()]);
  const resident = residents.find((r) => r.id === incident.residentId);
  if (!resident) throw new IncidentError(404, `No resident ${incident.residentId}`);

  const asked = new Set(incident.requests.map((r) => r.staffId));
  const room = incident.location.room ?? resident.room;
  const isResponsible = (rooms: string[]) => Number(rooms.includes(room));
  const next = staff
    .filter((member) => member.role === "nurse" && !asked.has(member.id))
    .sort((a, b) => isResponsible(b.rooms) - isResponsible(a.rooms))[0];
  if (!next) return escalateToLead(incidentId, "No nurse accepted.");

  const where = incident.location.room
    ? `Room ${incident.location.room}`
    : `Location unknown, the resident's room is ${resident.room}`;
  const { incident: asking, request } = await addRequest(incidentId, {
    staffId: next.id,
    channel: "dashboard",
    script: `${where}, ${resident.name}: fall signal. Can you take it?`,
    reason: next.rooms.includes(room)
      ? `Responsible for room ${room}.`
      : "Next nurse on shift.",
  });

  const voice = await startVoiceRequest({ incident: asking, request, staff: next });
  return voice.started ? attachVoice(incidentId, request.id, voice.joinUrl) : asking;
}
