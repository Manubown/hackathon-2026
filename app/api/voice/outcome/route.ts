import { after } from "next/server";
import { runEscalation } from "@/lib/agent/escalation";
import { incidentErrorResponse, recordResponse } from "@/lib/incidents";
import { clearVoicePending, getVoicePending } from "@/lib/integrations/voice-pending";
import { flushTelemetry } from "@/lib/integrations/telemetry";

/**
 * Mazed tool.api (or a poll helper) posts the nurse's answer here. Uses the
 * single pending handoff row so the Mazed canvas does not need incident ids
 * in the tool body.
 */
function authorized(req: Request): boolean {
  const secret = process.env.CALLBACK_SECRET;
  if (!secret) return true;
  return req.headers.get("x-carepilot-secret") === secret;
}

export async function POST(req: Request) {
  if (!authorized(req))
    return Response.json({ error: "Wrong or missing x-carepilot-secret" }, { status: 401 });

  const body = (await req.json().catch(() => null)) as { outcome?: string } | null;
  const outcome = body?.outcome;
  if (outcome !== "accepted" && outcome !== "declined" && outcome !== "unclear" && outcome !== "no_answer") {
    return Response.json(
      { error: "outcome must be accepted, declined, unclear, or no_answer" },
      { status: 400 },
    );
  }

  const pending = await getVoicePending();
  if (!pending) return Response.json({ error: "No pending voice handoff" }, { status: 404 });

  try {
    const incident = await recordResponse(pending.incidentId, {
      requestId: pending.requestId,
      outcome,
      via: "voice",
    });
    await clearVoicePending();
    if (incident.status === "open")
      after(async () => {
        await runEscalation(incident.id);
        await flushTelemetry();
      });
    return Response.json({ incident });
  } catch (error) {
    return incidentErrorResponse(error);
  }
}
