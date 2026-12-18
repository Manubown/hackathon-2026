import { AccessToken, LiveKitAPI } from "livekit-server-sdk";
import type { HandoffRequest, Incident, StaffMember } from "@/lib/types";
import { recordResponse } from "@/lib/incidents";
import { flushTelemetry } from "@/lib/integrations/telemetry";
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

/** Demo phones: first ring, then the backup if the first person declines. */
const DEMO_PHONE_FIRST = "+4366473191893";
const DEMO_PHONE_BACKUP = "+436605951007";

function carepilotBaseUrl(): string {
  if (process.env.CAREPILOT_BASE_URL) return process.env.CAREPILOT_BASE_URL.replace(/\/$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL)
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.replace(/\/$/, "")}`;
  return "http://localhost:3000";
}

/** Public URL Mazed's cloud agent can reach (pending + outcome). */
function carepilotPublicUrl(): string {
  if (process.env.CAREPILOT_PUBLIC_URL) return process.env.CAREPILOT_PUBLIC_URL.replace(/\/$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL)
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.replace(/\/$/, "")}`;
  return carepilotBaseUrl();
}

function livekitConfigured(): string | null {
  if (!process.env.LIVEKIT_URL) return "LIVEKIT_URL is not set";
  if (!process.env.LIVEKIT_API_KEY) return "LIVEKIT_API_KEY is not set";
  if (!process.env.LIVEKIT_API_SECRET) return "LIVEKIT_API_SECRET is not set";
  return null;
}

function compactPhone(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const compact = raw.trim().replace(/[\s()-]/g, "");
  if (!/^\+[1-9]\d{7,14}$/.test(compact)) return undefined;
  return compact;
}

function firstPhone(): string {
  return compactPhone(process.env.VOICE_ALERT_PHONE) ?? DEMO_PHONE_FIRST;
}

function backupPhone(): string {
  return compactPhone(process.env.VOICE_ALERT_PHONE_2) ?? DEMO_PHONE_BACKUP;
}

/** First handoff rings the demo phone; any later handoff rings the backup. */
function phoneForIncident(incident: Incident): string {
  const answered = incident.requests.filter((request) => request.outcome !== "pending").length;
  return answered === 0 ? firstPhone() : backupPhone();
}

function mazedAgentId(): string {
  const id = process.env.MAZED_AGENT_ID?.trim();
  if (id?.startsWith("prj_")) return id;
  return "prj_s6ts5qob2fxw";
}

function mazedOutboundConfigured(): string | null {
  if (!process.env.MAZED_APP_API_KEY?.startsWith("mz_"))
    return "MAZED_APP_API_KEY is not set (create mz_… at app.mazed.ai)";
  return null;
}

function isGreetingOnly(text: string): boolean {
  return /^(hello|hi|hey|yeah|yes|yo|hallo)\.?$/i.test(text.trim());
}

function mapTranscriptOutcome(
  transcript: { role: string; text: string }[],
  summary: string | null,
): "accepted" | "declined" | "unclear" {
  const answers = transcript
    .filter((m) => m.role === "end_user")
    .map((m) => m.text.trim())
    .filter((text) => text && !isGreetingOnly(text))
    .map((text) => text.toLowerCase());
  const blob = `${answers.join(" ")}\n${(summary ?? "").toLowerCase()}`;
  if (!answers.length && !(summary ?? "").trim()) return "unclear";

  const decline =
    /\b(no|nope|can't|cannot|cant|could not|couldn't|busy|decline|declined|not now|unable)\b/.test(
      blob,
    ) ||
    /\bcan'?t take\b/.test(blob) ||
    /\bcould not take\b/.test(blob) ||
    /\bnot able\b/.test(blob);
  const accept =
    /\b(i('ll| will) take|i can take|i can go|on my way|accept|yes[,.]? i can take|yes[,.]? i('ll| will))\b/.test(
      blob,
    );

  if (decline && !accept) return "declined";
  if (accept && !decline) return "accepted";
  if (decline) return "declined";
  return "unclear";
}

type MazedCall = { status: string; session_id: string | null };
type MazedSession = {
  id: string;
  status: string;
  direction: string | null;
  transcript?: { role: string; text: string }[];
  summary?: string | null;
};

async function mazedGet<T>(path: string, apiKey: string): Promise<T | null> {
  const res = await fetch(`${MAZED_API}${path}`, {
    headers: { Authorization: `Bearer ${apiKey}` },
  });
  if (!res.ok) return null;
  return (await res.json()) as T;
}

/** session_id is only set on the call after it ends, so look up the live session too. */
async function sessionForCall(
  call: MazedCall,
  apiKey: string,
): Promise<MazedSession | null> {
  if (call.session_id) return mazedGet<MazedSession>(`/sessions/${call.session_id}`, apiKey);
  const list = await mazedGet<{ data: MazedSession[] }>(
    `/sessions?limit=5&agent_id=${encodeURIComponent(mazedAgentId())}`,
    apiKey,
  );
  const live = (list?.data ?? []).find(
    (session) => session.status === "active" && session.direction === "outbound",
  );
  if (!live) return null;
  return (await mazedGet<MazedSession>(`/sessions/${live.id}`, apiKey)) ?? live;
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

async function continueIfOpen(incidentId: string, status: string): Promise<void> {
  if (status !== "open") return;
  const { runEscalation } = await import("@/lib/agent/escalation");
  await runEscalation(incidentId);
  await flushTelemetry();
}

async function finishVoiceHandoff(
  pending: VoicePending,
  outcome: "accepted" | "declined" | "unclear" | "no_answer",
): Promise<void> {
  const still = await getVoicePending();
  if (!still || still.requestId !== pending.requestId) return;
  try {
    const incident = await recordResponse(pending.incidentId, {
      requestId: pending.requestId,
      outcome,
      via: "voice",
    });
    await clearVoicePending();
    console.info(`voice outcome ${outcome} for ${pending.requestId}`);
    await continueIfOpen(incident.id, incident.status);
  } catch (error) {
    const status = error && typeof error === "object" && "status" in error ? Number(error.status) : 0;
    if (status === 404 || status === 409) {
      await clearVoicePending();
      return;
    }
    throw error;
  }
}

async function pollMazedCall(callId: string, pending: VoicePending): Promise<void> {
  const apiKey = process.env.MAZED_APP_API_KEY;
  if (!apiKey) return;

  // Record as soon as the nurse accepts or declines, before the 45s station timeout.
  const deadline = Date.now() + 55_000;
  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 1500));
    try {
      const call = await mazedGet<MazedCall>(`/calls/${callId}`, apiKey);
      if (!call) continue;

      const session = await sessionForCall(call, apiKey);
      if (session?.transcript?.length) {
        const live = mapTranscriptOutcome(session.transcript, session.summary ?? null);
        if (live === "accepted" || live === "declined") {
          await finishVoiceHandoff(pending, live);
          return;
        }
      }

      if (call.status === "pending") continue;

      let outcome: "accepted" | "declined" | "unclear" | "no_answer" = "unclear";
      if (call.status === "failed" || call.status === "canceled") {
        outcome = "no_answer";
      } else if (session) {
        outcome = mapTranscriptOutcome(session.transcript ?? [], session.summary ?? null);
      }
      await finishVoiceHandoff(pending, outcome);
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
      agent_id: mazedAgentId(),
      to: phone,
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    await clearVoicePending();
    const reason = `Mazed place call failed (${res.status}): ${text.slice(0, 200)}`;
    console.warn(reason);
    return { started: false, reason };
  }

  const call = (await res.json()) as { id: string };
  pending.callId = call.id;
  await publishPending(pending);

  // Stay inside the events/responses `after()` so Vercel does not freeze the poller
  // when `startVoiceRequest` returns. Nested `after()` was dropping the outcome.
  await pollMazedCall(call.id, pending);

  // Empty joinUrl: station must not show a LiveKit QR. The phone is already ringing.
  return { started: true, joinUrl: "" };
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
  const metadata = JSON.stringify({
    incidentId: incident.id,
    requestId: request.id,
    script: request.script,
    baseUrl,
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
 * Prefer Mazed app outbound (`POST /v1/calls`). The first handoff rings
 * VOICE_ALERT_PHONE; after a decline, VOICE_ALERT_PHONE_2. Meet QR is only
 * used when Mazed outbound is not configured.
 */
export async function startVoiceRequest(input: {
  incident: Incident;
  request: HandoffRequest;
  staff: StaffMember;
}): Promise<VoiceStart> {
  try {
    if (mazedOutboundConfigured() === null) {
      return await startMazedOutbound({
        incident: input.incident,
        request: input.request,
        phone: phoneForIncident(input.incident),
      });
    }

    // Demo prefers a ringing phone. Meet QR is only the last resort.
    if (process.env.VOICE_MEET_FALLBACK === "1") return await startLiveKitVoice(input);
    const reason = mazedOutboundConfigured() ?? "Mazed outbound is not configured";
    console.warn(`startVoiceRequest: ${reason}`);
    return { started: false, reason };
  } catch (error) {
    const reason = error instanceof Error ? error.message : "voice dispatch failed";
    console.warn(`startVoiceRequest: ${reason}`);
    return { started: false, reason };
  }
}
