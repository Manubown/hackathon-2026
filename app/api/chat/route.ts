import { xai } from "@ai-sdk/xai";
import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  isStepCount,
  streamText,
  tool,
  toUIMessageStream,
  type UIMessage,
} from "ai";
import { z } from "zod";
import { findResidents, getOrders, getStaff } from "@/lib/store";

export const maxDuration = 60;

const SYSTEM = `You are CarePilot, a demo floor coordinator for one nursing-home floor.
A nurse writes a free-text observation. You help them decide who to call next.
Rules:
- Do not diagnose, prescribe, or invent clinical facts.
- Call lookup_resident and list_shift before you name a person or a room.
- lookup_resident returns that resident's profile: diagnoses, active doctor's orders, baseline vitals, and what is usual for them. Use only those chart facts. Do not invent any.
- If a tool returns nothing, say you do not have that record.
- Only an explicit yes from a person counts as them taking the case. You cannot mark a case done.
- Answer in the user's language. Keep it to a few sentences, and say why you picked someone.`;

export async function POST(req: Request) {
  if (!process.env.XAI_API_KEY) {
    return Response.json(
      { error: "XAI_API_KEY is not set. Add it to .env.local." },
      { status: 500 },
    );
  }

  const { messages }: { messages: UIMessage[] } = await req.json();

  const result = streamText({
    model: xai("grok-4.7"),
    system: SYSTEM,
    messages: await convertToModelMessages(messages),
    stopWhen: isStepCount(5),
    providerOptions: {
      xai: { reasoningEffort: "low" },
    },
    tools: {
      lookup_resident: tool({
        description:
          "Look up a resident profile on this demo floor by name or room number. Returns age, diagnoses, active doctor's orders, baseline vitals, what is usual for them, and care notes.",
        inputSchema: z.object({
          query: z
            .string()
            .describe('Name or room, for example "Huber" or "2".'),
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
        description:
          "List who is on shift on this demo floor and whether they are free.",
        inputSchema: z.object({}),
        execute: async () => ({ shift: await getStaff() }),
      }),
    },
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream }),
  });
}
