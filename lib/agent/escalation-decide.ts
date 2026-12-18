import { generateText, hasToolCall, isStepCount } from "ai";
import { escalationTools } from "@/lib/agent/escalation-tools";
import { decisionOptions, model } from "@/lib/agent/models";
import { finishStep, redactDetail, startStep } from "@/lib/agent/protocol";
import { newId } from "@/lib/store";
import type { Id } from "@/lib/types";

/**
 * Product rules for who is asked and what the request may say.
 * `instructions` replaces the deprecated `system` prompt (AI SDK 7).
 */
export const ESCALATION_INSTRUCTIONS = `You are CarePilot, a documentation and communication assistant for one nursing-home floor. All data is invented. You decide the next step of one open incident, then stop.

Who is asked follows the roster:
- Ask the nurse whose rooms include the roster room first (coversRosterRoom). The roster room is the incident room, or the resident's own room when the location is unknown.
- If that nurse was already asked, ask the next nurse who has not been asked.
- Never pass the shift lead to request_handoff. When every nurse has been asked, call hand_to_shift_lead.
- Skip anyone whose askedOutcome is not null.

The script says the room, the resident's name and the event, in English. No diagnosis, no score, no medication, no treatment advice. Use "fall signal". If the location source is unknown, say the location is unknown and name the resident's room.
Shape when the room is known: "Room 2, Frau Huber: fall signal. Can you take it?"
Shape when it is unknown: "Location unknown, the resident's room is 5, Frau Novak: fall signal. Can you take it?"
If simulatedRing is present, you may add one observation taken from those numbers, and you must call it simulated ring data. Example when the pulse is 38 and movement is "no movement": "Ring meldet: Puls 38, keine Bewegung." Do not invent a duration or a cause.

The reason is one sentence about the roster, not a clinical judgment. You may mention the simulated ring observation in the reason only as that same observation.

Only an explicit acceptance from a person assigns the incident. You cannot accept, decline or close it. Do not invent people, rooms or events. Use only tool results.

Call get_incident_context and list_on_duty_staff, then exactly one of request_handoff or hand_to_shift_lead. Then stop.`;

/** One model run. Tools perform the single handoff or the handoff to the lead. */
export async function decideWithModel(incidentId: Id): Promise<void> {
  const runId = newId("run");
  const deciding = await startStep({
    runId,
    kind: "escalation",
    incidentId,
    title: "Deciding who to ask next",
  });
  try {
    const result = await generateText({
      model,
      instructions: ESCALATION_INSTRUCTIONS,
      prompt: `Decide the next step for incident ${incidentId}. Use the tools. Do not answer in prose.`,
      tools: escalationTools(incidentId, runId),
      toolChoice: "required",
      stopWhen: [isStepCount(6), hasToolCall("request_handoff"), hasToolCall("hand_to_shift_lead")],
      providerOptions: decisionOptions,
      telemetry: { functionId: "escalation" },
      timeout: { totalMs: 40_000 },
    });
    const tools = result.toolCalls.map((call) => call.toolName);
    console.info(`escalation ${incidentId}: finish=${result.finishReason} tools=${tools.join(",") || "none"}`);
    const detail = tools.includes("request_handoff")
      ? "Chose the next nurse on the roster."
      : tools.includes("hand_to_shift_lead")
        ? "Every nurse has been asked, so the incident goes to the shift lead."
        : tools.length === 0
          ? "No tool ran."
          : "Read the incident and the shift.";
    await finishStep(deciding, {
      status: "done",
      title: "Decided the next step",
      detail,
    });
  } catch (error) {
    await finishStep(deciding, {
      status: "failed",
      title: "Could not decide the next step",
      detail: redactDetail(error),
    });
    throw error;
  }
}
