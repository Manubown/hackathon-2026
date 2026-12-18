import { incidentErrorResponse, takeOver } from "@/lib/incidents";
import { parseBody, StaffActionBody } from "@/lib/schemas";

/** A person takes the case from the station view without having been asked. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const body = await parseBody(req, StaffActionBody);
  if ("error" in body) return body.error;
  try {
    return Response.json({ incident: await takeOver((await params).id, body.data.staffId) });
  } catch (error) {
    return incidentErrorResponse(error);
  }
}
