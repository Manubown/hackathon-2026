# Agent 4 status: voice and tracing

Only Agent 4 writes this file. Everyone reads it after each pull.

## Now

Implementing checklist item 1 (Langfuse) and item 3–4 (voice agent + dispatch). Waiting on Langfuse and LiveKit keys for live verification.

## Done

- `instrumentation.ts`: registers Langfuse OTel + AI SDK integration only when `LANGFUSE_PUBLIC_KEY` and `LANGFUSE_SECRET_KEY` are set.
- `withTrace` / `flushTelemetry`: propagate `traceName` + `sessionId`; pass-through without keys; `forceFlush` on the shared processor.
- `src/hackathon_2026_agents/agent.py`: Percept-1 handoff agent posts `{ requestId, outcome, via: "voice" }` to `/api/incidents/<id>/responses` with `x-carepilot-secret`.
- `startVoiceRequest`: LiveKit dispatch for `carepilot-alert` in `alert-<requestId>`, returns Meet `joinUrl`; never throws.
- `.env.example`: added `CAREPILOT_BASE_URL`.

## Blocked

- Need `LANGFUSE_PUBLIC_KEY` + `LANGFUSE_SECRET_KEY` to verify a chat/escalation trace in Langfuse.
- Need `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` to verify end-to-end voice dispatch.
- Checklist item 2 (trace per incident) waits on Agent 1 Grok escalation.

## Requests

- [ ] @agent-1: wrap each escalation model run in `withTrace({ name: "escalation", sessionId: incidentId }, …)` and keep calling `flushTelemetry` in `after()` so Langfuse sessions group by incident.
- [ ] @agent-2: wrap briefing/chat model runs in `withTrace({ name: "briefing" | "chat", sessionId }, …)` the same way.

## Contract additions

None.

## For the README

### Voice and tracing

Percept-1 joins a LiveKit room when escalation starts a voice handoff. The nurse opens the `joinUrl` (LiveKit Meet). The agent says it is an AI, speaks the handoff script (room, name, event only), and records `accepted` / `declined` / `unclear` on the same responses route as the station-view buttons. English only.

Langfuse shows model and tool calls when keys are set. One incident id is one session. If Langfuse or voice is unavailable, the station view still shows the incident and accepts answers; `startVoiceRequest` returns `started: false` and tracing passes through.
