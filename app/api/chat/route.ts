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
import {
  addReport,
  findResidents,
  getBriefing,
  getIncidents,
  getOrders,
  getReports,
  getResidents,
  getStaff,
} from "@/lib/store";
import type { ReportCategory } from "@/lib/types";

export const maxDuration = 60;

const INSTRUCTIONS = `You are CarePilot, the assistant on one nursing-home floor. Every resident and record here is invented for a demo.
Nurses ask you about residents, incidents, who is on shift, and the shift briefing, or tell you what they observed.
Rules:
- Answer only from what your tools return. If a tool returns nothing, say you do not have that record. Do not invent any fact.
- Do not diagnose, prescribe, score, or recommend treatment. Say what was recorded and what is usual for that resident.
- Cite every record you use by its id in square brackets right after the fact, for example [rep-huber-intake-2] or [ord-novak-bp]. Use ids exactly as the tools return them.
- When the nurse reports something they observed, call record_observation before you answer. Save their words, not a paraphrase. Use lookup_resident first if you do not know the resident id. Meals, drinks and appetite are category intake.
- Call lookup_resident and list_shift before you name a person or a room.
- lookup_resident returns the profile: diagnoses, active doctor's orders, baseline vitals, and what is usual for them.
- list_incidents returns falls with who was asked, who declined or did not answer, who took it, and the timeline. list_reports returns what was recorded about a resident. get_briefing returns the current shift briefing and whether it is signed.
- Only an explicit yes from a person counts as them taking an incident. You cannot accept, assign, take over or close an incident; the station buttons do that.
- Answer in English, in a few short sentences of plain text. No markdown, no headings, no tables.`;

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
            "Look up a resident profile on this demo floor by name or room number. Returns age, diagnoses, active doctor's orders, baseline vitals, what is usual for them, and care notes.",
          inputSchema: z.object({
            query: z.string().describe('Name or room, for example "Huber" or "2".'),
          }),
          execute: async ({ query }) => {
            const [matches, orders] = await Promise.all([findResidents(query), getOrders()]);
            return {
              found: matches.length > 0,
              query,
              residents: matches.map((resident) => ({
                ...resident,
                activeOrders: orders.filter((o) => o.residentId === resident.id && !o.stoppedAt),
              })),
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
            "List fall incidents on this floor, newest first: resident, room, status, who was asked and how they answered, who took it, who closed it, and the timeline. Falls are simulated.",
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
