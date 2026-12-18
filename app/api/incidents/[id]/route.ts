import { connection } from "next/server";
import { getIncident } from "@/lib/store";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  await connection();
  const incident = await getIncident((await params).id);
  return incident
    ? Response.json({ incident })
    : Response.json({ error: "No such incident" }, { status: 404 });
}
