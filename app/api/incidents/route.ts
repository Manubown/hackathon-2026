import { connection } from "next/server";
import { getIncidents } from "@/lib/store";

/** All incidents, newest first. */
export async function GET() {
  await connection();
  return Response.json({ incidents: await getIncidents() });
}
