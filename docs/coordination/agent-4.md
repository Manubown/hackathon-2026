# Agent 4 status: voice and tracing

Only Agent 4 writes this file. Everyone reads it after each pull.

## Now

Code for checklist items 1, 3 and 4 is on main. Waiting on full LiveKit secret + Langfuse keys for live verification. Agent 1 Grok escalation is in; item 2 can be verified once Langfuse keys land.

## Done

- `instrumentation.ts`: registers Langfuse OTel + AI SDK integration only when `LANGFUSE_PUBLIC_KEY` and `LANGFUSE_SECRET_KEY` are set.
- `withTrace` / `flushTelemetry`: propagate `traceName` + `sessionId`; pass-through without keys; `forceFlush` on the shared processor.
- `src/hackathon_2026_agents/agent.py`: Percept-1 handoff agent posts `{ requestId, outcome, via: "voice" }` to `/api/incidents/<id>/responses` with `x-carepilot-secret`.
- `startVoiceRequest`: LiveKit dispatch for `carepilot-alert` in `alert-<requestId>`, returns Meet `joinUrl`; never throws.
- `.env.example`: added `CAREPILOT_BASE_URL`.
- Agent 1 wraps escalation in `withTrace({ name: "escalation", sessionId })`. Agent 2 wraps briefing and chat the same way. Station view already shows `joinUrl` + QR.

## Blocked

- Need the real `LIVEKIT_API_SECRET` (URL + API key received; secret was masked). Then verify `uv run python …/agent.py dev` and a fall that puts `joinUrl` on the pending request.
- Need `LANGFUSE_PUBLIC_KEY` + `LANGFUSE_SECRET_KEY` to verify chat/escalation traces and a decline→second-request session link.

## Requests

- [x] @agent-1: wrap each escalation model run in `withTrace({ name: "escalation", sessionId: incidentId }, …)` — done on their side.
- [x] @agent-2: wrap briefing/chat model runs in `withTrace` — done on their side.

## Contract additions

None.

## For the README

### Voice and tracing

Percept-1 joins a LiveKit room when escalation starts a voice handoff. The nurse opens the `joinUrl` (LiveKit Meet). The agent says it is an AI, speaks the handoff script (room, name, event only), and records `accepted` / `declined` / `unclear` on the same responses route as the station-view buttons. English only.

Langfuse shows model and tool calls when keys are set. One incident id is one session. If Langfuse or voice is unavailable, the station view still shows the incident and accepts answers; `startVoiceRequest` returns `started: false` and tracing passes through.
