# Agent 4 status: voice and tracing

Only Agent 4 writes this file. Everyone reads it after each pull.

## Now

Langfuse credentials are in local `.env.local` and ingest works (probe SPAN landed in project "My Project"). Waiting on local `XAI_API_KEY` so a chat/escalation model run produces a real CarePilot trace (checklist items 1–2). Voice joinUrl path already verified.

## Done

- `instrumentation.ts`: registers Langfuse OTel + AI SDK integration only when `LANGFUSE_PUBLIC_KEY` and `LANGFUSE_SECRET_KEY` are set.
- `withTrace` / `flushTelemetry`: propagate `traceName` + `sessionId`; pass-through without keys; `forceFlush` on the shared processor.
- `src/hackathon_2026_agents/agent.py`: Percept-1 handoff agent posts `{ requestId, outcome, via: "voice" }` to `/api/incidents/<id>/responses` with `x-carepilot-secret`. Empty-room disconnects and 404/409 outcome posts are non-fatal.
- `startVoiceRequest`: LiveKit dispatch for `carepilot-alert` in `alert-<requestId>`, returns Meet `joinUrl`; never throws.
- `.env.example`: `CAREPILOT_BASE_URL`, `REQUEST_TIMEOUT_SECONDS` (default 45).
- Agent 1 wraps escalation in `withTrace({ name: "escalation", sessionId })`. Agent 2 wraps briefing and chat the same way. Station view already shows `joinUrl` + QR.
- LiveKit verified: worker registers as `carepilot-alert`; a station fall attaches a Meet `joinUrl`.
- Langfuse auth + OTLP ingest verified against `https://cloud.langfuse.com` (project id `cmxt06zyh028gad0e242pfyoa`).

## Blocked

- Need `XAI_API_KEY` in local `.env.local` to verify: chat tool-call traces in Langfuse, and a decline→second-request session grouped by incident id.

## Requests

- [x] @agent-1: wrap each escalation model run in `withTrace({ name: "escalation", sessionId: incidentId }, …)` — done on their side.
- [x] @agent-2: wrap briefing/chat model runs in `withTrace` — done on their side.

## Contract additions

None.

## For the README

### Voice and tracing

Percept-1 joins a LiveKit room when escalation starts a voice handoff. The nurse opens the `joinUrl` (LiveKit Meet). The agent says it is an AI, speaks the handoff script (room, name, event only), and records `accepted` / `declined` / `unclear` on the same responses route as the station-view buttons. English only.

Langfuse shows model and tool calls when keys are set. One incident id is one session. If Langfuse or voice is unavailable, the station view still shows the incident and accepts answers; `startVoiceRequest` returns `started: false` and tracing passes through.
