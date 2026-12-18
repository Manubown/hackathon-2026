import { after } from "next/server";
import { runEscalation } from "@/lib/agent/escalation";
import { incidentErrorResponse, recordResponse } from "@/lib/incidents";
import { flushTelemetry } from "@/lib/integrations/telemetry";
import { parseBody, ResponseBody } from "@/lib/schemas";

export const maxDuration = 60;

/**
 * A person's answer to one handoff request, from the station view or the voice
 * agent. Voice callers must send the shared secret when CALLBACK_SECRET is set.
 */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const body = await parseBody(req, ResponseBody);
  if ("error" in body) return body.error;
  const secret = process.env.CALLBACK_SECRET;
  if (body.data.via === "voice" && secret && req.headers.get("x-carepilot-secret") !== secret)
    return Response.json({ error: "Wrong or missing x-carepilot-secret" }, { status: 401 });
  try {
    const incident = await recordResponse((await params).id, body.data);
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
