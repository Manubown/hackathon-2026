import { after } from "next/server";
import { AccessToken, LiveKitAPI } from "livekit-server-sdk";
import type { HandoffRequest, Incident, StaffMember } from "@/lib/types";
import { runCallAgent } from "@/lib/agent/voice-judge";
import { appendTimeline, recordResponse, setCallPhase } from "@/lib/incidents";
import { flushTelemetry } from "@/lib/integrations/telemetry";
import {
  claimJudgeRun,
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
  return /^(hello|hi|hey|yo|hallo|servus|yes\?|yeah\?)[.!?]?$/i.test(text.trim());
}

const ACCEPT =
  /\b(yes|yeah|yep|yup|sure|ok|okay|alright|i('ll| will)? take|take it|i can take|i can go|on my way|coming|accept|accepted|ja|klar|passt|mach ich|nehm\w*|übernehm\w*)\b/;
const DECLINE =
  /\b(no|nope|nein|can'?t|cannot|could not|couldn'?t|busy|decline|declined|not now|unable|not able|keine zeit|geht nicht)\b/;
/** Phrases with "no" that still agree. */
const AGREEING_NO = /\b(no problem|no worries|kein problem)\b/g;

function classify(text: string): "accepted" | "declined" | null {
  const clean = text.toLowerCase().replace(AGREEING_NO, " ");
  const accept = ACCEPT.test(clean);
  const decline = DECLINE.test(clean);
  if (accept && !decline) return "accepted";
  if (decline && !accept) return "declined";
  if (decline) return "declined";
  return null;
}

/**
 * The person's own words decide, latest answer first. The first thing said on
 * pickup is a greeting, so a lone "hello" there does not count. Mazed's summary
 * is only a fallback, because it can contain "no" about other things.
 */
function mapTranscriptOutcome(
  transcript: { role: string; text: string }[],
  summary: string | null,
): "accepted" | "declined" | "unclear" {
  const answers = transcript
    .filter((m) => m.role === "end_user")
    .map((m) => m.text.trim())
    .filter(Boolean);
  if (answers.length && isGreetingOnly(answers[0])) answers.shift();
  for (const text of [...answers].reverse()) {
    const outcome = classify(text);
    if (outcome) return outcome;
  }
  const sum = (summary ?? "").toLowerCase();
  if (/\b(agreed|accepted|will take|took (it|the)|is on (her|his|their) way)\b/.test(sum)) return "accepted";
  if (/\b(declined|refused|could not take|can'?t take|unable to take|not available)\b/.test(sum)) return "declined";
  return "unclear";
}

type MazedCall = { status: string; session_id: string | null; created_at?: string | null };
type MazedSession = {
  id: string;
  status: string;
  direction: string | null;
  started_at?: string | null;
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

/** The person has picked up: a live Mazed session, or any line already spoken. */
function personIsOnTheCall(session: MazedSession | null): boolean {
  if (!session) return false;
  if (/^(active|in[-_ ]?progress|connected|ongoing|live)$/i.test(session.status)) return true;
  return (session.transcript ?? []).some((line) => line.text?.trim());
}

/** session_id is only set on the call after it ends, so look up the live session too. */
async function sessionForCall(
  call: MazedCall,
  apiKey: string,
): Promise<MazedSession | null> {
  if (call.session_id) return mazedGet<MazedSession>(`/sessions/${call.session_id}`, apiKey);
  const list = await mazedGet<{ data: MazedSession[] }>(
    `/sessions?limit=8&agent_id=${encodeURIComponent(mazedAgentId())}`,
    apiKey,
  );
  const callStart = Date.parse(call.created_at ?? "");
  const live = (list?.data ?? [])
    .filter((session) => session.status === "active" && session.direction === "outbound")
    .map((session) => {
      const started = Date.parse(session.started_at ?? "");
      const delta =
        Number.isFinite(callStart) && Number.isFinite(started) ? Math.abs(started - callStart) : Number.POSITIVE_INFINITY;
      return { session, delta };
    })
    .filter((row) => row.delta <= 20_000)
    .sort((a, b) => a.delta - b.delta)[0]?.session;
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
  defer = false,
  note?: string,
): Promise<void> {
  const still = await getVoicePending();
  if (!still || still.requestId !== pending.requestId) return;
  try {
    if (note) await appendTimeline(pending.incidentId, "agent", note);
    const incident = await recordResponse(pending.incidentId, {
      requestId: pending.requestId,
      outcome,
      via: "voice",
    });
    await clearVoicePending();
    console.info(`voice outcome ${outcome} for ${pending.requestId}`);
    if (defer) after(() => continueIfOpen(incident.id, incident.status));
    else await continueIfOpen(incident.id, incident.status);
  } catch (error) {
    const status = error && typeof error === "object" && "status" in error ? Number(error.status) : 0;
    if (status === 404 || status === 409) {
      await clearVoicePending();
      return;
    }
    throw error;
  }
}

function callEnded(call: MazedCall): boolean {
  // session_id is only set once the call is over.
  return Boolean(call.session_id) || /^(completed|ended|failed|canceled|cancelled|no[-_]?answer|busy)$/i.test(call.status);
}

/** One look at the call. Returns true once an outcome is stored. */
async function checkMazedCall(
  callId: string,
  pending: VoicePending,
  apiKey: string,
  defer: boolean,
): Promise<boolean> {
  const call = await mazedGet<MazedCall>(`/calls/${callId}`, apiKey);
  if (!call) return false;

  if (/^(failed|canceled|cancelled|no[-_]?answer|busy)$/i.test(call.status)) {
    // Keep Mazed's own reason so a failed dial is not mistaken for a nurse who did not pick up.
    const raw = call as unknown as Record<string, unknown>;
    const why = ["error", "error_message", "failure_reason", "reason", "hangup_cause", "end_reason", "status_reason"]
      .map((key) => raw[key])
      .find((value) => value !== undefined && value !== null && value !== "");
    const detail = why === undefined ? "" : ` Mazed: ${typeof why === "string" ? why : JSON.stringify(why)}`.slice(0, 200);
    console.warn(`Mazed call ${callId} ${call.status}`, JSON.stringify(raw).slice(0, 800));
    await finishVoiceHandoff(pending, "no_answer", defer, `Phone call ${call.status}.${detail || " No reason given by Mazed."}`);
    return true;
  }

  const session = await sessionForCall(call, apiKey);
  const ended = callEnded(call);
  if (!ended) {
    await setCallPhase(
      pending.incidentId,
      pending.requestId,
      personIsOnTheCall(session) ? "talking" : "calling",
    );
  }
  const transcript = session?.transcript ?? [];
  const summary = session?.summary ?? null;

  // Run the call agent only when the nurse said something new, or once the call is over.
  const turns = transcript.filter((m) => m.role === "end_user" && m.text?.trim()).length;
  const stored = await getVoicePending();
  if (!stored || stored.requestId !== pending.requestId) return true;
  if (!ended && (turns === 0 || turns <= (stored.judgedTurns ?? 0))) return false;
  if (!(await claimJudgeRun(pending.requestId, ended ? "end" : turns))) return false;
  await setVoicePending({ ...stored, judgedTurns: turns });

  const agent = await runCallAgent(
    {
      incidentId: pending.incidentId,
      script: pending.script,
      phone: pending.phone,
      callStatus: call.status,
      ended,
      transcript,
      summary,
    },
    (outcome, note) => finishVoiceHandoff(pending, outcome, defer, note),
  );
  if (agent.kind === "recorded") return true;
  if (agent.kind === "listening") return false;

  // No model: the word rules decide.
  const outcome = mapTranscriptOutcome(transcript, summary);
  if (!ended && outcome === "unclear") return false;
  const heard = [...transcript].reverse().find((m) => m.role === "end_user")?.text ?? "";
  await finishVoiceHandoff(
    pending,
    outcome,
    defer,
    `Call answer by word rules (model unavailable): ${heard ? `"${heard.slice(0, 160)}"` : "no transcript"} → ${outcome}.`,
  );
  return true;
}

async function pollMazedCall(callId: string, pending: VoicePending): Promise<void> {
  const apiKey = process.env.MAZED_APP_API_KEY;
  if (!apiKey) return;

  // Record as soon as the nurse accepts or declines, before the 45s station timeout.
  // This loop can be cut off by the function's time limit, so the station poll
  // also checks the call (checkPendingVoice).
  const deadline = Date.now() + 55_000;
  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 1500));
    try {
      if (await checkMazedCall(callId, pending, apiKey, false)) return;
    } catch (error) {
      console.warn("Mazed call poll error", error);
    }
  }
}

let lastVoiceCheck = 0;

/**
 * Called on every station poll of GET /api/incidents. Each poll is a fresh
 * function call, so the answer is read even after the dialing function ended.
 * Runs before the 45 s timeout check so a spoken answer wins over no_answer.
 */
export async function checkPendingVoice(): Promise<void> {
  const apiKey = process.env.MAZED_APP_API_KEY;
  if (!apiKey) return;
  const now = Date.now();
  if (now - lastVoiceCheck < 1500) return;
  lastVoiceCheck = now;
  try {
    const pending = await getVoicePending();
    if (!pending?.callId) return;
    await checkMazedCall(pending.callId, pending, apiKey, true);
  } catch (error) {
    console.warn("Mazed pending check error", error);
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
  await setCallPhase(incident.id, request.id, "calling");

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
