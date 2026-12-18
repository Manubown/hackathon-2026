import { after } from "next/server";
import { AccessToken, LiveKitAPI } from "livekit-server-sdk";
import type { HandoffRequest, Incident, StaffMember } from "@/lib/types";
import { recordResponse } from "@/lib/incidents";
import {
  clearVoicePending,
  getVoicePending,
  setVoicePending,
  type VoicePending,
} from "@/lib/integrations/voice-pending";

export type VoiceStart =
  | { started: true; joinUrl: string }
  | { started: false; reason: string };

const LIVEKIT_AGENT_NAME = "carepilot-alert";
const MAZED_API = "https://api.mazed.ai/v1";

function carepilotBaseUrl(): string {
  if (process.env.CAREPILOT_BASE_URL) return process.env.CAREPILOT_BASE_URL.replace(/\/$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL)
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.replace(/\/$/, "")}`;
  return "http://localhost:3000";
}

/** Public URL Mazed's cloud agent can reach (pending + outcome). */
function carepilotPublicUrl(): string {
  if (process.env.CAREPILOT_PUBLIC_URL) return process.env.CAREPILOT_PUBLIC_URL.replace(/\/$/, "");
  return carepilotBaseUrl();
}

function livekitConfigured(): string | null {
  if (!process.env.LIVEKIT_URL) return "LIVEKIT_URL is not set";
  if (!process.env.LIVEKIT_API_KEY) return "LIVEKIT_API_KEY is not set";
  if (!process.env.LIVEKIT_API_SECRET) return "LIVEKIT_API_SECRET is not set";
  return null;
}

function mazedOutboundConfigured(): string | null {
  if (!process.env.MAZED_APP_API_KEY?.startsWith("mz_"))
    return "MAZED_APP_API_KEY is not set (create mz_… at app.mazed.ai)";
  if (!process.env.MAZED_AGENT_ID?.startsWith("prj_"))
    return "MAZED_AGENT_ID is not set";
  if (!alertPhone()) return "VOICE_ALERT_PHONE is not set";
  return null;
}

/** E.164 digits for outbound dial, e.g. +43664…. Empty when unset. */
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

function mapTranscriptOutcome(
  transcript: { role: string; text: string }[],
  summary: string | null,
): "accepted" | "declined" | "unclear" {
  const userText = transcript
    .filter((m) => m.role === "end_user")
    .map((m) => m.text.toLowerCase())
    .join(" ");
  const blob = `${userText}\n${(summary ?? "").toLowerCase()}`;
  const accept =
    /\b(yes|yeah|yep|sure|ok|okay|i('ll| will) take|accept|on my way|i can)\b/.test(blob);
  const decline =
    /\b(no|nope|can't|cannot|busy|decline|not now|unable)\b/.test(blob);
  if (accept && !decline) return "accepted";
  if (decline && !accept) return "declined";
  return "unclear";
}

async function publishPending(pending: VoicePending): Promise<void> {
  await setVoicePending(pending);
  const publicUrl = carepilotPublicUrl();
  const local = carepilotBaseUrl();
  if (publicUrl === local) return;
  const secret = process.env.CALLBACK_SECRET;
  try {
    await fetch(`${publicUrl}/api/voice/pending`, {
      method: "PUT",
      headers: {
        "content-type": "application/json",
        ...(secret ? { "x-carepilot-secret": secret } : {}),
      },
      body: JSON.stringify(pending),
    });
  } catch (error) {
    console.warn("Failed to mirror voice pending to CAREPILOT_PUBLIC_URL", error);
  }
}

async function pollMazedCall(callId: string, pending: VoicePending): Promise<void> {
  const apiKey = process.env.MAZED_APP_API_KEY;
  if (!apiKey) return;

  const deadline = Date.now() + 90_000;
  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 3000));
    try {
      const callRes = await fetch(`${MAZED_API}/calls/${callId}`, {
        headers: { Authorization: `Bearer ${apiKey}` },
      });
      if (!callRes.ok) continue;
      const call = (await callRes.json()) as {
        status: string;
        session_id: string | null;
      };
      if (call.status === "pending") continue;

      let outcome: "accepted" | "declined" | "unclear" | "no_answer" = "unclear";
      if (call.status === "failed" || call.status === "canceled") {
        outcome = "no_answer";
      } else if (call.session_id) {
        const sesRes = await fetch(`${MAZED_API}/sessions/${call.session_id}`, {
          headers: { Authorization: `Bearer ${apiKey}` },
        });
        if (sesRes.ok) {
          const session = (await sesRes.json()) as {
            transcript: { role: string; text: string }[];
            summary: string | null;
          };
          outcome = mapTranscriptOutcome(session.transcript ?? [], session.summary);
        }
      }

      const still = await getVoicePending();
      if (!still || still.requestId !== pending.requestId) return;
      await recordResponse(pending.incidentId, {
        requestId: pending.requestId,
        outcome,
        via: "voice",
      });
      await clearVoicePending();
      return;
    } catch (error) {
      console.warn("Mazed call poll error", error);
    }
  }
}

async function startMazedOutbound(input: {
  incident: Incident;
  request: HandoffRequest;
  phone: string;
}): Promise<VoiceStart> {
  const missing = mazedOutboundConfigured();
  if (missing) return { started: false, reason: missing };

  const { incident, request, phone } = input;
  const pending: VoicePending = {
    incidentId: incident.id,
    requestId: request.id,
    script: request.script,
    phone,
    at: new Date().toISOString(),
  };
  await publishPending(pending);

  const res = await fetch(`${MAZED_API}/calls`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.MAZED_APP_API_KEY}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      agent_id: process.env.MAZED_AGENT_ID,
      to: phone,
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    await clearVoicePending();
    return {
      started: false,
      reason: `Mazed place call failed (${res.status}): ${text.slice(0, 200)}`,
    };
  }

  const call = (await res.json()) as { id: string };
  pending.callId = call.id;
  await publishPending(pending);

  after(() => pollMazedCall(call.id, pending));

  // Station QR: Mazed has no Meet link; point at the live public station.
  const joinUrl = `${carepilotPublicUrl()}/?voice=${encodeURIComponent(call.id)}`;
  return { started: true, joinUrl };
}

async function startLiveKitVoice(input: {
  incident: Incident;
  request: HandoffRequest;
  staff: StaffMember;
}): Promise<VoiceStart> {
  const missing = livekitConfigured();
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

  const lk = new LiveKitAPI();
  await lk.agentDispatch.createDispatch(room, LIVEKIT_AGENT_NAME, { metadata });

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
}

/**
 * Seam between the escalation agent and the voice agent. Called once per
 * handoff request. When it reports `started: false`, the request stays
 * answerable from the station view, so the loop never depends on voice.
 *
 * Prefer Mazed app outbound (`POST /v1/calls`) when `MAZED_APP_API_KEY`,
 * `MAZED_AGENT_ID` and `VOICE_ALERT_PHONE` are set. Otherwise LiveKit Meet
 * (and optional SIP) remains the fallback.
 */
export async function startVoiceRequest(input: {
  incident: Incident;
  request: HandoffRequest;
  staff: StaffMember;
}): Promise<VoiceStart> {
  try {
    const phone = alertPhone();
    if (phone && mazedOutboundConfigured() === null) {
      return await startMazedOutbound({
        incident: input.incident,
        request: input.request,
        phone,
      });
    }

    return await startLiveKitVoice(input);
  } catch (error) {
    const reason = error instanceof Error ? error.message : "voice dispatch failed";
    return { started: false, reason };
  }
}
