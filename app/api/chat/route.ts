import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  isStepCount,
  streamText,
  tool,
  toUIMessageStream,
  type UIMessage,
} from "ai";
import { after } from "next/server";
import { z } from "zod";
import { decisionOptions, model } from "@/lib/agent/models";
import { flushTelemetry, withTrace } from "@/lib/integrations/telemetry";
import { buildResidentAnswer } from "@/lib/agent/resident-answer";
import {
  addReport,
  findResidents,
  getBriefing,
  getDoses,
  getIncidents,
  getOrders,
  getReports,
  getResidents,
  getStaff,
  getTasks,
  getWorld,
} from "@/lib/store";
import { shiftWork } from "@/components/shift-work";
import type { ReportCategory } from "@/lib/types";

export const maxDuration = 60;

const INSTRUCTIONS = `You are CarePilot, the assistant on one nursing-home floor. Every resident and record here is invented for a demo.
Nurses ask you about residents, incidents, who is on shift, and the shift briefing, or tell you what they observed.
Rules:
- Answer only from what your tools return. If a tool returns nothing, say you do not have that record. Do not invent any fact.
- Do not diagnose, prescribe, score, or recommend treatment. Say what was recorded and what is usual for that resident.
- Cite every record you use by its id in square brackets right after the fact, for example [rep-huber-intake-2] or [ord-novak-bp]. Use ids exactly as the tools return them.
- When the nurse reports something they observed, call record_observation before you answer. Save their words, not a paraphrase. Use lookup_resident first if you do not know the resident id. Meals, drinks and appetite are category intake. Then one short sentence that you saved their words, with the report id in square brackets.
- A question about a resident (who they are, what is usual, what changed, what was recorded, any note): call lookup_resident and stop. Do not call list_reports for that. Do not write the chart back as prose. The screen renders the tool result, newest note first.
- lookup_resident.status is the newest report, including a note a person saved on the station. It is the current situation. If it says the resident has died, left, or is in hospital, that is the situation. Do not describe the chart as if that note was not there.
- Call list_shift before you say who is on shift. Call list_incidents for a fall. Call get_briefing for the briefing.
- list_incidents returns falls with who was asked, who declined or did not answer, who took it, and the timeline. get_briefing returns the current shift briefing and whether it is signed.
- Call list_shift_work for what is open this shift and whose it is: due doses, effects to record, monitoring without a reading, tasks, incidents and the briefing sign-off.
- Only an explicit yes from a person counts as them taking an incident. You cannot accept, assign, take over or close an incident; the station buttons do that.
- When you do write (after saving an observation, or about an incident, the shift, or the briefing): English, a few short sentences, no markdown. If status is set, the first sentence is that note, with its report id.`;

const categories = [
  "intake",
  "mobility",
  "behaviour",
  "sleep",
  "pain",
  "fall",
  "vitals",
  "other",
] as const satisfies readonly ReportCategory[];

export async function POST(req: Request) {
  if (!process.env.XAI_API_KEY) {
    return Response.json(
      { error: "XAI_API_KEY is not set. Add it to .env.local." },
      { status: 500 },
    );
  }

  const { messages }: { messages: UIMessage[] } = await req.json();
  after(flushTelemetry);

  return withTrace({ name: "chat", sessionId: "floor-chat" }, async () => {
    const result = streamText({
      model,
      instructions: INSTRUCTIONS,
      messages: await convertToModelMessages(messages),
      stopWhen: isStepCount(8),
      providerOptions: decisionOptions,
      telemetry: { functionId: "chat" },
      tools: {
        lookup_resident: tool({
          description:
            "Look up a resident by name or room. Returns a structured record. status is the newest note on the report sheet, including notes saved on the station, and is the current situation. records lists every report, newest first. The rest is the standing chart. For a question about the resident, call this and stop. The screen renders this object. Do not retell it.",
          inputSchema: z.object({
            query: z.string().describe('Name or room, for example "Huber" or "2".'),
          }),
          execute: async ({ query }) => {
            const [matches, orders, doses, tasks, reports, staff, incidents] = await Promise.all([
              findResidents(query),
              getOrders(),
              getDoses(),
              getTasks(),
              getReports(),
              getStaff(),
              getIncidents(),
            ]);
            const staffName = (id: string) => staff.find((member) => member.id === id)?.name ?? id;
            return {
              found: matches.length > 0,
              query,
              residents: matches.map((resident) =>
                buildResidentAnswer({
                  resident,
                  nurseName: staff.find((member) => member.rooms.includes(resident.room))?.name ?? null,
                  orders,
                  doses,
                  tasks,
                  reports,
                  staffName,
                  incident: incidents.find((item) => item.residentId === resident.id && item.status !== "closed") ?? null,
                }),
              ),
            };
          },
        }),
        list_shift: tool({
          description: "List who is on shift on this demo floor and whether they are free.",
          inputSchema: z.object({}),
          execute: async () => ({ shift: await getStaff() }),
        }),
        list_incidents: tool({
          description:
            "List fall incidents on this floor, newest first: resident, room, status, who was asked, whether the phone is ringing or they are talking to the agent, how they answered, who took it, who closed it, and the timeline. Falls are simulated.",
          inputSchema: z.object({
            residentId: z.string().optional().describe("Only this resident, for example res-huber."),
          }),
          execute: async ({ residentId }) => {
            const [incidents, staff, residents] = await Promise.all([getIncidents(), getStaff(), getResidents()]);
            const name = (id?: string) => (id ? (staff.find((member) => member.id === id)?.name ?? id) : null);
            return {
              incidents: incidents
                .filter((incident) => !residentId || incident.residentId === residentId)
                .sort((a, b) => b.receivedAt.localeCompare(a.receivedAt))
                .map((incident) => ({
                  id: incident.id,
                  resident: residents.find((resident) => resident.id === incident.residentId)?.name ?? incident.residentId,
                  residentId: incident.residentId,
                  room: incident.location.room ?? "unknown",
                  simulated: incident.simulated,
                  status: incident.status,
                  receivedAt: incident.receivedAt,
                  takenBy: name(incident.acceptedBy),
                  closedBy: name(incident.closedBy),
                  asked: incident.requests.map((request) => ({
                    person: name(request.staffId),
                    outcome: request.outcome,
                    callPhase: request.callPhase ?? null,
                    askedAt: request.askedAt,
                    answeredAt: request.answeredAt ?? null,
                  })),
                  timeline: incident.timeline.map((entry) => ({
                    at: entry.at,
                    by: entry.actor === "system" || entry.actor === "agent" ? entry.actor : name(entry.actor),
                    text: entry.text,
                  })),
                })),
            };
          },
        }),
        list_reports: tool({
          description:
            "List what was recorded about one resident on the report sheet, newest first, with author and time. Reaches back further than one shift.",
          inputSchema: z.object({
            residentId: z.string().describe("Resident id, for example res-berger. Use lookup_resident first if unsure."),
          }),
          execute: async ({ residentId }) => {
            const [reports, staff] = await Promise.all([getReports(), getStaff()]);
            return {
              reports: reports
                .filter((report) => report.residentId === residentId)
                .sort((a, b) => b.at.localeCompare(a.at))
                .map((report) => ({
                  id: report.id,
                  at: report.at,
                  category: report.category,
                  text: report.text,
                  author: staff.find((member) => member.id === report.authorId)?.name ?? report.authorId,
                })),
            };
          },
        }),
        list_shift_work: tool({
          description:
            "List what is open on the floor this shift, each item assigned to one person by room or by incident: due doses, as-needed effects not recorded, monitoring orders without a reading, open tasks, incidents, and the unsigned briefing. Includes due times and whether an item is overdue.",
          inputSchema: z.object({
            staffId: z.string().optional().describe("Only this person's items, for example staff-keller."),
            residentId: z.string().optional().describe("Only items about this resident, for example res-novak."),
          }),
          execute: async ({ staffId, residentId }) => {
            const world = await getWorld();
            const now = new Date().toISOString();
            const name = (id: string) => world.staff.find((member) => member.id === id)?.name ?? id;
            return {
              now,
              items: shiftWork(world, now)
                .filter((item) => (!staffId || item.staffId === staffId) && (!residentId || item.residentId === residentId))
                .map((item) => ({
                  person: name(item.staffId),
                  resident: item.residentId
                    ? (world.residents.find((resident) => resident.id === item.residentId)?.name ?? item.residentId)
                    : null,
                  room: item.room ?? null,
                  kind: item.kind,
                  text: item.text,
                  dueAt: item.dueAt ?? null,
                  overdue: item.overdue,
                  sources: item.sources.map((source) => source.id),
                })),
            };
          },
        }),
        get_briefing: tool({
          description:
            "Get the current shift briefing: each line with its resident, section and the records it cites, and who signed it. Null before the first briefing.",
          inputSchema: z.object({}),
          execute: async () => {
            const [briefing, staff, residents] = await Promise.all([getBriefing(), getStaff(), getResidents()]);
            if (!briefing) return { briefing: null };
            return {
              briefing: {
                since: briefing.since,
                generatedAt: briefing.generatedAt,
                signedBy: briefing.signedOffBy
                  ? (staff.find((member) => member.id === briefing.signedOffBy)?.name ?? briefing.signedOffBy)
                  : null,
                lines: briefing.lines.map((line) => ({
                  resident: residents.find((resident) => resident.id === line.residentId)?.name ?? line.residentId,
                  section: line.section,
                  text: line.text,
                  sources: line.sources.map((source) => source.id),
                })),
              },
            };
          },
        }),
        record_observation: tool({
          description:
            "Save an observation the nurse just reported, in the nurse's own words. Call this before answering.",
          inputSchema: z.object({
            residentId: z.string().describe("Resident id, for example res-novak."),
            category: z.enum(categories),
            text: z.string().describe("The observation in the nurse's words."),
          }),
          execute: async ({ residentId, category, text }) => {
            const known = (await getResidents()).some((resident) => resident.id === residentId);
            if (!known) return { saved: false, error: "Unknown resident id. Look the resident up first." };
            const report = await addReport({
              residentId,
              category,
              text,
              at: new Date().toISOString(),
              authorId: "staff-keller",
              origin: "chat",
            });
            return { saved: true, reportId: report.id };
          },
        }),
      },
    });

    return createUIMessageStreamResponse({
      stream: toUIMessageStream({ stream: result.stream }),
    });
  });
}
