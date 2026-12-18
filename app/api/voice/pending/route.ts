import { getVoicePending, setVoicePending, type VoicePending } from "@/lib/integrations/voice-pending";

/**
 * Mazed's outbound agent GETs this at call start for the handoff script.
 * PUT lets the placing host (local or another deploy) publish the pending row
 * onto the public URL Mazed can reach.
 */
function authorized(req: Request): boolean {
  const secret = process.env.CALLBACK_SECRET;
  if (!secret) return true;
  return req.headers.get("x-carepilot-secret") === secret;
}

export async function GET(req: Request) {
  if (!authorized(req))
    return Response.json({ error: "Wrong or missing x-carepilot-secret" }, { status: 401 });
  const pending = await getVoicePending();
  if (!pending) return Response.json({ error: "No pending voice handoff" }, { status: 404 });
  return Response.json(pending);
}

export async function PUT(req: Request) {
  if (!authorized(req))
    return Response.json({ error: "Wrong or missing x-carepilot-secret" }, { status: 401 });
  const body = (await req.json().catch(() => null)) as VoicePending | null;
  if (
    !body ||
    typeof body.incidentId !== "string" ||
    typeof body.requestId !== "string" ||
    typeof body.script !== "string" ||
    typeof body.phone !== "string"
  ) {
    return Response.json(
      { error: "Need incidentId, requestId, script, phone" },
      { status: 400 },
    );
  }
  const pending: VoicePending = {
    incidentId: body.incidentId,
    requestId: body.requestId,
    script: body.script,
    phone: body.phone,
    callId: typeof body.callId === "string" ? body.callId : undefined,
    judgedTurns: typeof body.judgedTurns === "number" ? body.judgedTurns : undefined,
    at: typeof body.at === "string" ? body.at : new Date().toISOString(),
  };
  await setVoicePending(pending);
  return Response.json(pending);
}
