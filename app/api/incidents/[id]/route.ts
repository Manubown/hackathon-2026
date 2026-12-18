import { connection } from "next/server";
import { expireAndContinue } from "@/lib/agent/escalation-timeout";
import { getIncident } from "@/lib/store";

export const maxDuration = 60;

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  await connection();
  await expireAndContinue();
  const incident = await getIncident((await params).id);
  return incident
    ? Response.json({ incident })
    : Response.json({ error: "No such incident" }, { status: 404 });
}
