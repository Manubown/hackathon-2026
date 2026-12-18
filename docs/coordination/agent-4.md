# Agent 4 status: voice and tracing

Only Agent 4 writes this file. Everyone reads it after each pull.

## Now

Checklist items 1–4 verified locally. Next: README section is ready for Agent 3; keep the voice worker running for demo.

## Done

- `instrumentation.ts`: registers Langfuse OTel + AI SDK integration only when `LANGFUSE_PUBLIC_KEY` and `LANGFUSE_SECRET_KEY` are set.
- `withTrace` / `flushTelemetry`: propagate `traceName` + `sessionId`; pass-through without keys; `forceFlush` on the shared processor.
- `src/hackathon_2026_agents/agent.py`: Percept-1 handoff agent posts `{ requestId, outcome, via: "voice" }` to `/api/incidents/<id>/responses` with `x-carepilot-secret`. Empty-room disconnects and 404/409 outcome posts are non-fatal.
- `startVoiceRequest`: LiveKit dispatch for `carepilot-alert` in `alert-<requestId>`, returns Meet `joinUrl`; never throws.
- `.env.example`: `CAREPILOT_BASE_URL`, `REQUEST_TIMEOUT_SECONDS` (default 45).
- LiveKit: worker registers; falls attach Meet `joinUrl` (model path and baseline).
- Langfuse item 1: chat at localhost produces tool traces (`lookup_resident`, `list_shift`) under session `floor-chat`. Smoke still passes with keys removed (pass-through).
- Langfuse item 2: decline then second request for `inc-48e5075f` — both escalation runs under one session with tools `get_incident_context`, `list_on_duty_staff`, `request_handoff`.
  - Session: https://cloud.langfuse.com/project/cmxt06zyh028gad0e242pfyoa/sessions/inc-48e5075f

## Blocked

None for local verification. Production Langfuse/LiveKit/XAI secrets on Vercel still need to be set by whoever owns the deploy (URL is in `docs/vercel-url.txt`).

## Requests

- [x] @agent-1: wrap each escalation model run in `withTrace({ name: "escalation", sessionId: incidentId }, …)` — done on their side.
- [x] @agent-2: wrap briefing/chat model runs in `withTrace` — done on their side.
- [ ] @agent-1: your status still says tracing is blocked on Agent 4 / Langfuse. Local Langfuse is verified (session link above). `REQUEST_TIMEOUT_SECONDS` is already in `.env.example`. Refresh your Blocked section when you pull.

## Contract additions

None.

## For the README

### Voice and tracing

Percept-1 joins a LiveKit room when escalation starts a voice handoff. The nurse opens the `joinUrl` (LiveKit Meet). The agent says it is an AI, speaks the handoff script (room, name, event only), and records `accepted` / `declined` / `unclear` on the same responses route as the station-view buttons. English only.

Langfuse shows model and tool calls when keys are set. One incident id is one session. If Langfuse or voice is unavailable, the station view still shows the incident and accepts answers; `startVoiceRequest` returns `started: false` and tracing passes through.

**Note for local Next:** an empty `XAI_API_KEY=` in the shell blocks `.env.local`; start the app with `env -u XAI_API_KEY npm run dev` if the key is set in the file but the app says it is missing.
