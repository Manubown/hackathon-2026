import { after, connection } from "next/server";
import { generateBriefing } from "@/lib/agent/briefing";
import { flushTelemetry } from "@/lib/integrations/telemetry";
import { BriefingBody, parseBody } from "@/lib/schemas";
import { getBriefing } from "@/lib/store";

export const maxDuration = 60;

/** The latest briefing, or null when none has been generated since the last reset. */
export async function GET() {
  await connection();
  return Response.json({ briefing: await getBriefing() });
}

/** Generate and store a new briefing. */
export async function POST(req: Request) {
  const body = await parseBody(req, BriefingBody);
  if ("error" in body) return body.error;
  const briefing = await generateBriefing(body.data);
  after(flushTelemetry);
  return Response.json({ briefing }, { status: 201 });
}
