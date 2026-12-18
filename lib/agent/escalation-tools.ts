import { tool } from "ai";
import { z } from "zod";
import { finishStep, redactDetail, startStep } from "@/lib/agent/protocol";
import { addRequest, attachVoice, escalateToLead, IncidentError } from "@/lib/incidents";
import { startVoiceRequest } from "@/lib/integrations/voice";
import { getIncident, getResidents, getStaff } from "@/lib/store";
import type { Id } from "@/lib/types";

const noInput = z.object({});

/**
 * Tools for one escalation run. Read tools only look. The two decision tools
 * share one claim so a run makes at most one handoff or lead handoff.
 */
export function escalationTools(incidentId: Id, runId: Id) {
  let stepTaken = false;

  async function fail(title: string, detail: string) {
    await startStep({ runId, kind: "escalation", incidentId, status: "failed", title, detail });
  }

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
        const step = await startStep({ runId, kind: "escalation", incidentId, title: "Reading the incident" });
        try {
          const incident = await getIncident(incidentId);
          if (!incident) {
            await finishStep(step, { status: "failed", title: "Could not read the incident", detail: `No incident ${incidentId}.` });
            return `No incident ${incidentId}.`;
          }
          const resident = (await getResidents()).find((r) => r.id === incident.residentId);
          if (!resident) {
            await finishStep(step, {
              status: "failed",
              title: "Could not read the incident",
              detail: `No resident ${incident.residentId}.`,
            });
            return `No resident ${incident.residentId}.`;
          }
          const where = incident.location.room ? `room ${incident.location.room}` : "location unknown";
          const ring = incident.vitals
            ? ` Simulated ring: heart rate ${incident.vitals.heartRate}, ${incident.vitals.motion === 0 ? "no movement" : "movement recorded"}.`
            : "";
          await finishStep(step, {
            status: "done",
            title: "Read the incident",
            detail: `${resident.name}, ${where}, location ${incident.location.source}.${ring}`,
          });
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
        } catch (error) {
          await finishStep(step, { status: "failed", title: "Could not read the incident", detail: redactDetail(error) });
          throw error;
        }
      },
    }),
    list_on_duty_staff: tool({
      description:
        "List staff on this shift with role, status and rooms, and the outcome if they were already asked for this incident. coversRosterRoom is true when their rooms include the room the roster uses.",
      inputSchema: noInput,
      execute: async () => {
        const step = await startStep({ runId, kind: "escalation", incidentId, title: "Checking who is on shift" });
        try {
          const [staff, incident, residents] = await Promise.all([
            getStaff(),
            getIncident(incidentId),
            getResidents(),
          ]);
          if (!incident) {
            await finishStep(step, { status: "failed", title: "Could not check the shift", detail: `No incident ${incidentId}.` });
            return `No incident ${incidentId}.`;
          }
          const resident = residents.find((r) => r.id === incident.residentId);
          const rosterRoom = incident.location.room ?? resident?.room ?? null;
          const asked = new Map(incident.requests.map((request) => [request.staffId, request.outcome]));
          const listed = staff.map((member) => ({
            id: member.id,
            name: member.name,
            role: member.role,
            status: member.status,
            rooms: member.rooms,
            coversRosterRoom: rosterRoom !== null && member.rooms.includes(rosterRoom),
            askedOutcome: asked.get(member.id) ?? null,
          }));
          const cover = listed.find((member) => member.role === "nurse" && member.coversRosterRoom);
          const notAsked = listed.filter((member) => member.role === "nurse" && member.askedOutcome === null).length;
          const nurseWord = notAsked === 1 ? "nurse" : "nurses";
          await finishStep(step, {
            status: "done",
            title: "Checked who is on shift",
            detail: cover
              ? `${cover.name} covers room ${rosterRoom}. ${notAsked} ${nurseWord} not yet asked.`
              : `No nurse covers room ${rosterRoom ?? "unknown"}. ${notAsked} ${nurseWord} not yet asked.`,
          });
          return { rosterRoom, staff: listed };
        } catch (error) {
          await finishStep(step, { status: "failed", title: "Could not check the shift", detail: redactDetail(error) });
          throw error;
        }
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
        if (blocked) {
          await fail("Did not ask again", blocked);
          return blocked;
        }

        const [staff, incident] = await Promise.all([getStaff(), getIncident(incidentId)]);
        if (!incident) {
          const detail = `No incident ${incidentId}. No request was created.`;
          await fail("Could not ask", detail);
          return detail;
        }
        const member = staff.find((person) => person.id === staffId);
        if (!member) {
          const detail = `Unknown staff id ${staffId}. No request was created.`;
          await fail("Could not ask", detail);
          return detail;
        }
        if (member.role === "lead") {
          const detail = `${member.name} is the shift lead. No request was created.`;
          await fail("Could not ask the shift lead this way", detail);
          return detail;
        }
        if (incident.requests.some((request) => request.staffId === staffId)) {
          const detail = `${member.name} was already asked. No request was created.`;
          await fail("Did not ask again", detail);
          return detail;
        }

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
          if (error instanceof IncidentError) {
            const detail = `${error.message} No request was created.`;
            await fail("Could not ask", detail);
            return detail;
          }
          await fail("Could not ask", redactDetail(error));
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
        if (blocked) {
          await fail("Did not hand the incident on", blocked);
          return blocked;
        }
        const incident = await getIncident(incidentId);
        if (!incident) {
          const detail = `No incident ${incidentId}. Nothing was changed.`;
          await fail("Could not hand the incident on", detail);
          return detail;
        }
        if (incident.requests.some((request) => request.outcome === "pending")) {
          const detail = "A request is already pending. Nothing was changed.";
          await fail("Did not hand the incident on", detail);
          return detail;
        }
        try {
          const updated = await escalateToLead(incidentId, reason);
          return `Handed to the shift lead. Status is ${updated.status}. Stop.`;
        } catch (error) {
          await fail("Could not hand the incident on", redactDetail(error));
          throw error;
        }
      },
    }),
  };
}
