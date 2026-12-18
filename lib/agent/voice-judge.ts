import { generateText, hasToolCall, isStepCount, tool } from "ai";
import { z } from "zod";
import { decisionOptions, model } from "@/lib/agent/models";
import { finishStep, startStep } from "@/lib/agent/protocol";
import { newId } from "@/lib/store";

export type CallOutcome = "accepted" | "declined" | "unclear";

type Line = { role: string; text: string };

export type CallView = {
  incidentId: string;
  script: string;
  phone: string;
  callStatus: string;
  ended: boolean;
  transcript: Line[];
  summary: string | null;
};

export type CallAgentResult =
  | { kind: "recorded"; outcome: CallOutcome; heard: string; reason: string }
  | { kind: "listening" }
  | { kind: "unavailable" };

const CALL_AGENT_INSTRUCTIONS = `You are the CarePilot call agent. A voice agent phoned a nurse and asked whether they can take a fall incident. You decide what the nurse answered and set the request's status with a tool.

Steps: call read_call. Then call exactly one of:
- record_answer with outcome "accepted" when the nurse agrees, in any words or language ("sure", "yes", "okay", "I'll go", "ja", "mach ich", "bin unterwegs").
- record_answer with outcome "declined" when the nurse says they cannot or will not take it.
- keep_listening when the call is still running and the nurse has not answered the question yet.
- record_answer with outcome "unclear" only when the call has ended and there is no usable answer.

Only the nurse's lines count (NURSE). The agent's own lines never count. Read each nurse line against the AGENT line right before it: a "no" or "yes" only answers the take-over question if that is what the agent just asked. "No" to "Is this a bad time?" or "Any questions?" is not a decline. While the call is still running, decline only on a clear refusal of the incident ("I can't take it", "I'm busy", "not me"); for a bare "no" use keep_listening and let the voice agent ask again. A greeting on pickup ("hello", "yes?") is not an answer. If the nurse changes their mind, the latest answer wins. Quote the deciding words in heard. You never close the incident and never assign anyone yourself: record_answer only stores what the nurse said; the system assigns on an explicit accept.`;

/**
 * Agent run on a phone call: it reads the call and sets the request status
 * through tools. `record` stores the outcome. Returns "unavailable" without a
 * model key or when the run fails, so the caller can fall back.
 */
export async function runCallAgent(
  view: CallView,
  record: (outcome: CallOutcome, note: string) => Promise<void>,
): Promise<CallAgentResult> {
  if (!process.env.XAI_API_KEY) return { kind: "unavailable" };
  const runId = newId("run");
  const base = { runId, kind: "escalation" as const, incidentId: view.incidentId };
  let result: CallAgentResult = { kind: "unavailable" };
  let claimed = false;

  const deciding = await startStep({ ...base, title: "Call agent reading the phone answer" });
  try {
    const run = await generateText({
      model,
      instructions: CALL_AGENT_INSTRUCTIONS,
      prompt: `A nurse was phoned about incident ${view.incidentId}. Decide the request status. Use the tools.`,
      toolChoice: "required",
      tools: {
        read_call: tool({
          description: "Read the call: status, whether it has ended, the question asked, the transcript and the platform summary.",
          inputSchema: z.object({}),
          execute: async () => {
            const lines = view.transcript
              .filter((line) => line.text?.trim())
              .map((line) => `${line.role === "end_user" ? "NURSE" : "AGENT"}: ${line.text.trim()}`);
            const output = {
              callStatus: view.callStatus,
              ended: view.ended,
              question: view.script,
              transcript: lines,
              summary: view.summary,
            };
            await startStep({
              ...base,
              status: "done",
              title: "read_call: read the phone transcript",
              detail: `Call ${view.ended ? "ended" : "running"}, ${lines.length} lines. ${lines.slice(-3).join(" · ")}`.slice(0, 300),
            });
            return output;
          },
        }),
        record_answer: tool({
          description: "Set the request status from what the nurse said. Stops the run.",
          inputSchema: z.object({
            outcome: z.enum(["accepted", "declined", "unclear"]),
            heard: z.string().describe("The nurse's deciding words, quoted. Empty if none."),
            reason: z.string().describe("One short sentence on why."),
          }),
          execute: async ({ outcome, heard, reason }) => {
            if (claimed) return "Already recorded. Stop.";
            if (outcome === "unclear" && !view.ended) {
              return "The call is still running. Use keep_listening instead of unclear.";
            }
            const words = heard.trim().split(/\s+/).filter(Boolean).length;
            if (outcome === "declined" && !view.ended && words <= 2) {
              return "A one- or two-word answer is not enough to decline while the call is running. Use keep_listening.";
            }
            claimed = true;
            const quote = heard.trim() ? `"${heard.trim().slice(0, 160)}"` : "no clear answer";
            await startStep({
              ...base,
              status: "done",
              title: `record_answer: set the answer to ${outcome}`,
              detail: `${quote}. ${reason}`.slice(0, 300),
            });
            await record(outcome, `Call agent: ${quote} → ${outcome}. ${reason}`.slice(0, 400));
            result = { kind: "recorded", outcome, heard, reason };
            return `Recorded ${outcome}. Stop.`;
          },
        }),
        keep_listening: tool({
          description: "The call is still running and the nurse has not answered yet. Changes nothing. Stops the run.",
          inputSchema: z.object({ reason: z.string() }),
          execute: async ({ reason }) => {
            if (view.ended) return "The call has ended. Use record_answer.";
            result = { kind: "listening" };
            return `Waiting. ${reason}`;
          },
        }),
      },
      stopWhen: [isStepCount(4), hasToolCall("record_answer"), hasToolCall("keep_listening")],
      providerOptions: decisionOptions,
      telemetry: { functionId: "call-agent" },
      timeout: { totalMs: 15_000 },
    });
    const tools = run.toolCalls.map((call) => call.toolName);
    const done = result as CallAgentResult;
    await finishStep(deciding, {
      status: "done",
      title: done.kind === "listening" ? "Call agent: nurse has not answered yet" : "Call agent decided",
      detail: `grok-4.7 · tools: ${tools.join(" → ") || "none"} · finish: ${run.finishReason}`,
    });
    return done;
  } catch (error) {
    await finishStep(deciding, {
      status: "failed",
      title: "Call agent could not decide",
      detail: error instanceof Error ? error.message.slice(0, 160) : "The run failed.",
    });
    return claimed ? (result as CallAgentResult) : { kind: "unavailable" };
  }
}
