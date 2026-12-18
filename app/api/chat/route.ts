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
import { addReport, findResidents, getOrders, getResidents, getStaff } from "@/lib/store";
import type { ReportCategory } from "@/lib/types";

export const maxDuration = 60;

const INSTRUCTIONS = `You are CarePilot, a demo floor coordinator for one nursing-home floor.
A nurse writes a free-text observation. You help them decide who to call next.
Rules:
- Do not diagnose, prescribe, or invent clinical facts.
- When the nurse reports something they observed, call record_observation before you answer. Save their words, not a paraphrase. Use lookup_resident first if you do not know the resident id. Meals, drinks and appetite are category intake.
- Call lookup_resident and list_shift before you name a person or a room.
- lookup_resident returns that resident's profile: diagnoses, active doctor's orders, baseline vitals, and what is usual for them. Use only those chart facts. Do not invent any.
- If a tool returns nothing, say you do not have that record.
- Only an explicit yes from a person counts as them taking the case. You cannot mark a case done.
- Answer in the user's language. Keep it to a few sentences, and say why you picked someone.`;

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
      stopWhen: isStepCount(6),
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
