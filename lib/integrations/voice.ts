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

/** E.164 digits for outbound SIP, e.g. +43664…. Empty when unset. */
function alertPhone(): string | undefined {
  const raw = process.env.VOICE_ALERT_PHONE?.trim();
  if (!raw) return undefined;
  const compact = raw.replace(/[\s()-]/g, "");
  if (!/^\+[1-9]\d{7,14}$/.test(compact)) {
    console.warn(`VOICE_ALERT_PHONE looks invalid (${raw}); skipping outbound dial`);
    return undefined;
  }
  return compact;
}

/**
 * Seam between the escalation agent and the voice agent. Called once per
 * handoff request. When it reports `started: false`, the request stays
 * answerable from the station view, so the loop never depends on voice.
 *
 * When `VOICE_ALERT_PHONE` and `SIP_OUTBOUND_TRUNK_ID` are set, the Python
 * worker places an outbound SIP call (Mazed Percept-1 on the line). A Meet
 * `joinUrl` is still minted so the station can show a QR fallback.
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
  const phone = alertPhone();
  const metadata = JSON.stringify({
    incidentId: incident.id,
    requestId: request.id,
    script: request.script,
    baseUrl,
    ...(phone ? { phone } : {}),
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
