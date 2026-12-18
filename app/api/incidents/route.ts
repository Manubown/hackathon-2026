import { connection } from "next/server";
import { expireAndContinue } from "@/lib/agent/escalation-timeout";
import { getIncidents } from "@/lib/store";

export const maxDuration = 60;

/** All incidents, newest first. A poll also times out stale handoff requests. */
export async function GET() {
  await connection();
  await expireAndContinue();
  return Response.json({ incidents: await getIncidents() });
}
