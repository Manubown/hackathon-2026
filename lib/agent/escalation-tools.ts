import { tool } from "ai";
import { z } from "zod";
import { addRequest, attachVoice, escalateToLead, IncidentError } from "@/lib/incidents";
import { startVoiceRequest } from "@/lib/integrations/voice";
import { getIncident, getResidents, getStaff } from "@/lib/store";
import type { Id } from "@/lib/types";

const noInput = z.object({});

/**
 * Tools for one escalation run. Read tools only look. The two decision tools
 * share one claim so a run makes at most one handoff or lead handoff.
 */
export function escalationTools(incidentId: Id) {
  let stepTaken = false;

  function claim(): string | null {
    if (stepTaken) return "This run already took a step. Nothing was changed.";
    stepTaken = true;
    return null;
  }

  return {
    get_incident_context: tool({
      description:
        "Load the open incident, the resident's name, room and notes, where the location came from, and simulated ring data when the ring sent the event. Call this before choosing a person.",
      inputSchema: noInput,
      execute: async () => {
        const incident = await getIncident(incidentId);
        if (!incident) return `No incident ${incidentId}.`;
        const resident = (await getResidents()).find((r) => r.id === incident.residentId);
        if (!resident) return `No resident ${incident.residentId}.`;
        return {
          incident: {
            id: incident.id,
            type: incident.type,
            status: incident.status,
            simulated: incident.simulated,
            occurredAt: incident.occurredAt,
            location: incident.location,
          },
          resident: { name: resident.name, room: resident.room, notes: resident.notes },
          locationSource: incident.location.source,
          rosterRoom: incident.location.room ?? resident.room,
          simulatedRing: incident.vitals
            ? {
                source: incident.source ?? "ring",
                note: "simulated ring data, an observation only",
                heartRate: incident.vitals.heartRate,
                spo2: incident.vitals.spo2,
                motion: incident.vitals.motion,
                skinTempC: incident.vitals.skinTempC,
                at: incident.vitals.at,
                movement: incident.vitals.motion === 0 ? "no movement" : "movement recorded",
              }
            : null,
        };
      },
    }),
    list_on_duty_staff: tool({
      description:
        "List staff on this shift with role, status and rooms, and the outcome if they were already asked for this incident. coversRosterRoom is true when their rooms include the room the roster uses.",
      inputSchema: noInput,
      execute: async () => {
        const [staff, incident, residents] = await Promise.all([
          getStaff(),
          getIncident(incidentId),
          getResidents(),
        ]);
        if (!incident) return `No incident ${incidentId}.`;
        const resident = residents.find((r) => r.id === incident.residentId);
        const rosterRoom = incident.location.room ?? resident?.room ?? null;
        const asked = new Map(incident.requests.map((request) => [request.staffId, request.outcome]));
        return {
          rosterRoom,
          staff: staff.map((member) => ({
            id: member.id,
            name: member.name,
            role: member.role,
            status: member.status,
            rooms: member.rooms,
            coversRosterRoom: rosterRoom !== null && member.rooms.includes(rosterRoom),
            askedOutcome: asked.get(member.id) ?? null,
          })),
        };
      },
    }),
    request_handoff: tool({
      description:
        "Ask one nurse to take the incident. Writes the request, then starts voice when it is configured. Does not ask the shift lead and does not ask someone who was already asked.",
      inputSchema: z.object({
        staffId: z.string().describe("Id of a nurse from list_on_duty_staff."),
        script: z
          .string()
          .describe(
            "What this person is asked. Room, resident name and the event only, in English. Nothing else.",
          ),
        reason: z
          .string()
          .describe("One sentence: why this person, from the roster. Not a clinical judgment."),
      }),
      execute: async ({ staffId, script, reason }) => {
        const blocked = claim();
        if (blocked) return blocked;

        const [staff, incident] = await Promise.all([getStaff(), getIncident(incidentId)]);
        if (!incident) return `No incident ${incidentId}. No request was created.`;
        const member = staff.find((person) => person.id === staffId);
        if (!member) return `Unknown staff id ${staffId}. No request was created.`;
        if (member.role === "lead")
          return `${member.name} is the shift lead. No request was created.`;
        if (incident.requests.some((request) => request.staffId === staffId))
          return `${member.name} was already asked. No request was created.`;

        try {
          const { incident: asking, request } = await addRequest(incidentId, {
            staffId,
            channel: "dashboard",
            script,
            reason,
          });
          const voice = await startVoiceRequest({ incident: asking, request, staff: member });
          if (voice.started) await attachVoice(incidentId, request.id, voice.joinUrl);
          return `Asked ${member.name}. Request ${request.id} is pending. Stop.`;
        } catch (error) {
          if (error instanceof IncidentError) return `${error.message} No request was created.`;
          throw error;
        }
      },
    }),
    hand_to_shift_lead: tool({
      description:
        "Hand the incident to the shift lead. Call this only when every nurse has already been asked. Do not use it while a nurse is still unasked.",
      inputSchema: z.object({
        reason: z.string().describe("One sentence on why the case goes to the shift lead."),
      }),
      execute: async ({ reason }) => {
        const blocked = claim();
        if (blocked) return blocked;
        const incident = await getIncident(incidentId);
        if (!incident) return `No incident ${incidentId}. Nothing was changed.`;
        if (incident.requests.some((request) => request.outcome === "pending"))
          return "A request is already pending. Nothing was changed.";
        const updated = await escalateToLead(incidentId, reason);
        return `Handed to the shift lead. Status is ${updated.status}. Stop.`;
      },
    }),
  };
}
