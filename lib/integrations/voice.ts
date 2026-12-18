import type { HandoffRequest, Incident, StaffMember } from "@/lib/types";

export type VoiceStart =
  | { started: true; joinUrl: string }
  | { started: false; reason: string };

/**
 * Seam between the escalation agent and the voice agent. Called once per
 * handoff request. When it reports `started: false`, the request stays
 * answerable from the station view, so the loop never depends on voice.
 *
 * Until the LiveKit dispatch is wired in (docs/stack/mazed-livekit.md), no
 * voice session starts.
 */
export async function startVoiceRequest(input: {
  incident: Incident;
  request: HandoffRequest;
  staff: StaffMember;
}): Promise<VoiceStart> {
  void input;
  return { started: false, reason: "voice is not configured" };
}
