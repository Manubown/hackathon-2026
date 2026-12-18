import { parseBody, StaffActionBody } from "@/lib/schemas";
import { getBriefing, getStaff, saveBriefing } from "@/lib/store";

/** The incoming nurse confirms having read the latest briefing. */
export async function POST(req: Request) {
  const body = await parseBody(req, StaffActionBody);
  if ("error" in body) return body.error;
  const [briefing, staff] = await Promise.all([getBriefing(), getStaff()]);
  if (!briefing) return Response.json({ error: "No briefing to sign off" }, { status: 409 });
  if (!staff.some((member) => member.id === body.data.staffId))
    return Response.json({ error: `No staff member ${body.data.staffId}` }, { status: 404 });
  const signed = { ...briefing, signedOffBy: body.data.staffId, signedOffAt: new Date().toISOString() };
  await saveBriefing(signed);
  return Response.json({ briefing: signed });
}
