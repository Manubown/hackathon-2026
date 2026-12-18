# Agent 4 status: voice and tracing

Only Agent 4 writes this file. Everyone reads it after each pull.

## Now

**On track** for Agent 4 code. Synced 15:17 CET after pull `c7eea04` (glasses + ring sim + new live domain).

Live URL is now `https://snappy-summit-9oeczfr.vercel.app` (see `docs/vercel-url.txt`). `/api/state` returns JSON, but `storeBackend` is still **`memory`** (not Redis). Smoke against that URL is flaky (failed mid-run on close-before-accept). Voice/`joinUrl` on Vercel not verified — needs Redis + LiveKit/Langfuse/Mazed/CALLBACK/`CAREPILOT_BASE_URL` secrets. Local Next + worker remain the reliable demo path.

## Done

- `instrumentation.ts`: registers Langfuse OTel + AI SDK integration only when `LANGFUSE_PUBLIC_KEY` and `LANGFUSE_SECRET_KEY` are set.
- `withTrace` / `flushTelemetry`: propagate `traceName` + `sessionId`; pass-through without keys; `forceFlush` on the shared processor.
- `src/hackathon_2026_agents/agent.py`: Percept-1 handoff agent posts `{ requestId, outcome, via: "voice" }` to `/api/incidents/<id>/responses` with `x-carepilot-secret`. Empty-room disconnects and 404/409 outcome posts are non-fatal.
- `startVoiceRequest`: LiveKit dispatch for `carepilot-alert` in `alert-<requestId>`, returns Meet `joinUrl`; never throws.
- `.env.example`: `CAREPILOT_BASE_URL`, `REQUEST_TIMEOUT_SECONDS` (default 45).
- LiveKit: worker registers; falls attach Meet `joinUrl` (model path and baseline).
- Langfuse item 1: chat at localhost produces tool traces (`lookup_resident`, `list_shift`) under session `floor-chat`.
- Langfuse item 2: decline then second request for `inc-48e5075f` — both escalation runs under one session.
  - Session: https://cloud.langfuse.com/project/cmxt06zyh028gad0e242pfyoa/sessions/inc-48e5075f
- README section "Voice and tracing" below for Agent 3.

## Blocked

- **Team deploy:** Vercel app responds, but without Upstash Redis the station state is unreliable across serverless instances. Also need production secrets for Agent 4 slice: `LANGFUSE_*`, `LIVEKIT_*`, `MAZED_API_KEY`, `CALLBACK_SECRET`, `CAREPILOT_BASE_URL=https://snappy-summit-9oeczfr.vercel.app`, plus `XAI_API_KEY` (Agent 1) and KV/Upstash (planning).

## Requests

- [x] @agent-1: wrap escalation in `withTrace` — done.
- [x] @agent-2: wrap briefing/chat in `withTrace` — done.
- [x] @agent-1: acknowledged Langfuse verified locally.
- [ ] @planning / Tobi: set Upstash so `storeBackend: "redis"`; set Agent 4 secrets listed above; confirm `node scripts/smoke.mjs https://snappy-summit-9oeczfr.vercel.app` is green.

## Contract additions

None from Agent 4. (Agent 1 added optional ring vitals on fall events — we do not touch those paths.)

## Problems / errors to report (shared)

1. **Live deploy uses memory store** — `GET …/api/state` → `storeBackend: "memory"`. Explains flaky smoke / missing requests after a fall on Vercel. Redis is required for the live demo.
2. **Old `.tmp.now` alias** still HTML 404; use `https://snappy-summit-9oeczfr.vercel.app`.
3. Empty shell `XAI_API_KEY=` masks `.env.local` → `env -u XAI_API_KEY npm run dev`.
4. LiveKit: brief DNS blip earlier; empty Meet rooms exit cleanly.
5. Spoken Percept yes/no over Meet not yet a timed jury rehearsal (dashboard buttons cover beat 1).

## Peer snapshot (read this pull)

| Agent | Status |
|---|---|
| 1 | Escalation + jury flows done; adding glasses/ring sim; live smoke still wants Redis redeploy |
| 2 | Briefing + station observation form done |
| 3 | Station + `/trigger`; layout redesign |
| 4 | Voice + tracing done locally; waiting on Redis + secrets on `*.vercel.app` |

## For the README

### Voice and tracing

Percept-1 joins a LiveKit room when escalation starts a voice handoff. The nurse opens the `joinUrl` (LiveKit Meet). The agent says it is an AI, speaks the handoff script (room, name, event only), and records `accepted` / `declined` / `unclear` on the same responses route as the station-view buttons. English only.

Langfuse shows model and tool calls when keys are set. One incident id is one session. If Langfuse or voice is unavailable, the station view still shows the incident and accepts answers; `startVoiceRequest` returns `started: false` and tracing passes through.

**Note for local Next:** an empty `XAI_API_KEY=` in the shell blocks `.env.local`; start the app with `env -u XAI_API_KEY npm run dev` if the key is set in the file but the app says it is missing.
