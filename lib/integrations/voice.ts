import { AccessToken, LiveKitAPI } from "livekit-server-sdk";
import type { HandoffRequest, Incident, StaffMember } from "@/lib/types";

export type VoiceStart =
  | { started: true; joinUrl: string }
  | { started: false; reason: string };

const AGENT_NAME = "carepilot-alert";

function carepilotBaseUrl(): string {
  if (process.env.CAREPILOT_BASE_URL) return process.env.CAREPILOT_BASE_URL.replace(/\/$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL)
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.replace(/\/$/, "")}`;
  return "http://localhost:3000";
}

function voiceConfigured(): string | null {
  if (!process.env.LIVEKIT_URL) return "LIVEKIT_URL is not set";
  if (!process.env.LIVEKIT_API_KEY) return "LIVEKIT_API_KEY is not set";
  if (!process.env.LIVEKIT_API_SECRET) return "LIVEKIT_API_SECRET is not set";
  return null;
}

/**
 * Seam between the escalation agent and the voice agent. Called once per
 * handoff request. When it reports `started: false`, the request stays
 * answerable from the station view, so the loop never depends on voice.
 */
export async function startVoiceRequest(input: {
  incident: Incident;
  request: HandoffRequest;
  staff: StaffMember;
}): Promise<VoiceStart> {
  const missing = voiceConfigured();
  if (missing) return { started: false, reason: missing };

  const { incident, request, staff } = input;
  const room = `alert-${request.id}`;
  const baseUrl = carepilotBaseUrl();
  const metadata = JSON.stringify({
    incidentId: incident.id,
    requestId: request.id,
    script: request.script,
    baseUrl,
  });

  try {
    const lk = new LiveKitAPI();
    await lk.agentDispatch.createDispatch(room, AGENT_NAME, { metadata });

    const at = new AccessToken(undefined, undefined, {
      identity: staff.id,
      name: staff.name,
      ttl: "15m",
    });
    at.addGrant({ roomJoin: true, room, canPublish: true, canSubscribe: true });
    const token = await at.toJwt();
    const joinUrl =
      "https://meet.livekit.io/custom?liveKitUrl=" +
      encodeURIComponent(process.env.LIVEKIT_URL!) +
      "&token=" +
      encodeURIComponent(token);
    return { started: true, joinUrl };
  } catch (error) {
    const reason = error instanceof Error ? error.message : "voice dispatch failed";
    return { started: false, reason };
  }
}
