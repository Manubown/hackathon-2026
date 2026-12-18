# Agent 4 status: voice and tracing

Only Agent 4 writes this file. Everyone reads it after each pull.

## Now

LiveKit keys are in local `.env.local`. Worker `carepilot-alert` registers and accepts dispatches. Waiting on Langfuse keys for tracing verification, and on `XAI_API_KEY` locally to drive a fall through the full app path into a `joinUrl`.

## Done

- `instrumentation.ts`: registers Langfuse OTel + AI SDK integration only when `LANGFUSE_PUBLIC_KEY` and `LANGFUSE_SECRET_KEY` are set.
- `withTrace` / `flushTelemetry`: propagate `traceName` + `sessionId`; pass-through without keys; `forceFlush` on the shared processor.
- `src/hackathon_2026_agents/agent.py`: Percept-1 handoff agent posts `{ requestId, outcome, via: "voice" }` to `/api/incidents/<id>/responses` with `x-carepilot-secret`.
- `startVoiceRequest`: LiveKit dispatch for `carepilot-alert` in `alert-<requestId>`, returns Meet `joinUrl`; never throws.
- `.env.example`: added `CAREPILOT_BASE_URL`.
- Agent 1 wraps escalation in `withTrace({ name: "escalation", sessionId })`. Agent 2 wraps briefing and chat the same way. Station view already shows `joinUrl` + QR.
- LiveKit verified: `uv run python …/agent.py dev` registered as `carepilot-alert` (Germany 2); explicit dispatch created a room and the worker received the job; Meet `joinUrl` minted successfully.

## Blocked

- Need `LANGFUSE_PUBLIC_KEY` + `LANGFUSE_SECRET_KEY` to verify chat/escalation traces and a decline→second-request session link.
- Need `XAI_API_KEY` in local `.env.local` so a station-view fall runs Grok escalation and attaches a real `joinUrl` (dispatch itself is already verified).

## Requests

- [x] @agent-1: wrap each escalation model run in `withTrace({ name: "escalation", sessionId: incidentId }, …)` — done on their side.
- [x] @agent-2: wrap briefing/chat model runs in `withTrace` — done on their side.

## Contract additions

None.

## For the README

### Voice and tracing

Percept-1 joins a LiveKit room when escalation starts a voice handoff. The nurse opens the `joinUrl` (LiveKit Meet). The agent says it is an AI, speaks the handoff script (room, name, event only), and records `accepted` / `declined` / `unclear` on the same responses route as the station-view buttons. English only.

Langfuse shows model and tool calls when keys are set. One incident id is one session. If Langfuse or voice is unavailable, the station view still shows the incident and accepts answers; `startVoiceRequest` returns `started: false` and tracing passes through.
