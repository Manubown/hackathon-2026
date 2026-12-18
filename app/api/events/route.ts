import { after } from "next/server";
import { runEscalation } from "@/lib/agent/escalation";
import { createIncidentFromEvent, incidentErrorResponse } from "@/lib/incidents";
import { flushTelemetry } from "@/lib/integrations/telemetry";
import { EventBody, parseBody } from "@/lib/schemas";

export const maxDuration = 60;

/** Receive a (simulated) fall signal. Stores it at once, then starts the escalation. */
export async function POST(req: Request) {
  const body = await parseBody(req, EventBody);
  if ("error" in body) return body.error;
  try {
    const { incident, created } = await createIncidentFromEvent(body.data);
    if (created)
      after(async () => {
        await runEscalation(incident.id);
        await flushTelemetry();
      });
    return Response.json({ incident, created }, { status: created ? 201 : 200 });
  } catch (error) {
    return incidentErrorResponse(error);
  }
}
