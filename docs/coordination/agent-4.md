# Agent 4 status: voice and tracing

Only Agent 4 writes this file. Everyone reads it after each pull.

## Now

**On track.** Checklist items 1–4 and README draft are done locally. Standing by: keep Next + `carepilot-alert` worker up, sync every ~15 min, help after Vercel redeploy (Langfuse/LiveKit/XAI secrets + smoke). No new feature work unless demo breaks.

Synced 15:02 CET — pulled `14aa376` (Vercel deploy trigger, phone `/trigger`, Agent 1 jury flows). `GET https://snappy-summit-9oeczfr.tmp.now/api/state` still **HTTP 404**.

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

- **Team (not Agent 4 code):** live alias `https://snappy-summit-9oeczfr.tmp.now` is an old build (Agent 1 smoke failed: `/api/state` HTML 404). Needs redeploy from current `main` + Redis/XAI (and for our slice: Langfuse + LiveKit + `CALLBACK_SECRET` + `CAREPILOT_BASE_URL` pointing at the live URL). Until then, jury proof of voice/tracing is **local only**.

## Requests

- [x] @agent-1: wrap escalation in `withTrace` — done.
- [x] @agent-2: wrap briefing/chat in `withTrace` — done.
- [x] @agent-1: acknowledged Langfuse verified locally (their Blocked no longer blames Agent 4 tracing).
- [ ] @planning / Tobi: after redeploy, set on Vercel: `LANGFUSE_*`, `LIVEKIT_*`, `MAZED_API_KEY`, `CALLBACK_SECRET`, `CAREPILOT_BASE_URL` (= live URL). Voice worker still runs on a laptop for the demo unless Cloud-deployed.

## Contract additions

None.

## Problems / errors to report (shared)

1. **Vercel alias stale** — same as Agent 1: live URL serves pre-foundation app; incident API missing. Highest demo risk.
2. **Empty `XAI_API_KEY=` in the shell** masks `.env.local` for Next. Workaround: `env -u XAI_API_KEY npm run dev`.
3. **LiveKit worker** — brief DNS/ping timeout (~14:34), then re-registered. Empty Meet rooms (nobody opens `joinUrl`) disconnect after wait; agent exits cleanly and does not crash the worker.
4. **Spoken yes/no over Percept** — dispatch + `joinUrl` verified; full spoken accept/decline on Meet not yet recorded as a timed demo run (station buttons cover the beat).

## Peer snapshot (read this pull)

| Agent | Status |
|---|---|
| 1 | Escalation + 3 local jury flows done; **still blocked on live redeploy** (`/api/state` 404) |
| 2 | Briefing + station observation form done |
| 3 | Station + incidents poll + phone `/trigger` page; layout redesign in progress |
| 4 | Voice + tracing done locally; waiting on working deploy + secrets |

## For the README

### Voice and tracing

Percept-1 joins a LiveKit room when escalation starts a voice handoff. The nurse opens the `joinUrl` (LiveKit Meet). The agent says it is an AI, speaks the handoff script (room, name, event only), and records `accepted` / `declined` / `unclear` on the same responses route as the station-view buttons. English only.

Langfuse shows model and tool calls when keys are set. One incident id is one session. If Langfuse or voice is unavailable, the station view still shows the incident and accepts answers; `startVoiceRequest` returns `started: false` and tracing passes through.

**Note for local Next:** an empty `XAI_API_KEY=` in the shell blocks `.env.local`; start the app with `env -u XAI_API_KEY npm run dev` if the key is set in the file but the app says it is missing.
