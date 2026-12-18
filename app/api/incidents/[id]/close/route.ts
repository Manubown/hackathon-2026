import { closeIncident, incidentErrorResponse } from "@/lib/incidents";
import { parseBody, StaffActionBody } from "@/lib/schemas";

/** Only a person closes an incident. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const body = await parseBody(req, StaffActionBody);
  if ("error" in body) return body.error;
  try {
    return Response.json({ incident: await closeIncident((await params).id, body.data.staffId) });
  } catch (error) {
    return incidentErrorResponse(error);
  }
}
