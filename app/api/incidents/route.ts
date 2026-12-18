import { connection } from "next/server";
import { expireAndContinue } from "@/lib/agent/escalation-timeout";
import { checkPendingVoice } from "@/lib/integrations/voice";
import { getIncidents } from "@/lib/store";

export const maxDuration = 60;

/** All incidents, newest first. A poll also reads a pending phone answer, then times out stale handoff requests. */
export async function GET() {
  await connection();
  await checkPendingVoice();
  await expireAndContinue();
  return Response.json({ incidents: await getIncidents() });
}
