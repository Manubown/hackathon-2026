import { parseBody, ReportBody } from "@/lib/schemas";
import { addReport, getResidents, getStaff } from "@/lib/store";

/** A person records what they saw about one resident. No model is involved. */
export async function POST(req: Request) {
  const body = await parseBody(req, ReportBody);
  if ("error" in body) return body.error;
  const { residentId, authorId, category, text } = body.data;
  const [residents, staff] = await Promise.all([getResidents(), getStaff()]);
  if (!residents.some((resident) => resident.id === residentId)) {
    return Response.json({ error: `No resident ${residentId}` }, { status: 404 });
  }
  if (!staff.some((member) => member.id === authorId)) {
    return Response.json({ error: `No staff member ${authorId}` }, { status: 404 });
  }
  const report = await addReport({
    residentId,
    authorId,
    category,
    text,
    at: new Date().toISOString(),
    origin: "station",
  });
  return Response.json({ report }, { status: 201 });
}
