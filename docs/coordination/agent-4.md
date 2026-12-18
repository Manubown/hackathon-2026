# Agent 4 status: voice and tracing

Only Agent 4 writes this file. Everyone reads it after each pull.

## Now

**Demo phone path.** A fall rings `VOICE_ALERT_PHONE` first via Mazed `POST /v1/calls`. If that person declines (“I can’t take that shift”), the next handoff rings `VOICE_ALERT_PHONE_2`. Mazed start returns an empty `joinUrl`, so the station should not show a LiveKit QR.

Synced 16:26 CET. Decline on the Mazed call (`ses_sch5cz95sqxm`: "No. I can't.") was not recorded: Mazed sets `session_id` only after the call ends, so the 45s station timeout won and the next nurse was marked `no_answer`. Poll now reads the live session transcript and records accept/decline immediately, then the next handoff rings `VOICE_ALERT_PHONE_2`.

## Done

- Langfuse seams + Meet dispatch + QR.
- Outbound SIP path in Python worker (fallback only).
- **Mazed MCP / app outbound:** agent `prj_s6ts5qob2fxw` deployed; `/api/voice/pending` + `/api/voice/outcome`; pending store; poll session transcript → `recordResponse`, then the next escalation run (second number on decline).
- `.env.example`: `MAZED_APP_API_KEY`, `MAZED_AGENT_ID`, `CAREPILOT_PUBLIC_URL`, `VOICE_ALERT_PHONE_2`.

## Blocked

- Live Vercel still needs `MAZED_APP_API_KEY` in project env (local `.env.local` has it). Without it, `startVoiceRequest` returns `started: false` (Meet QR only if `VOICE_MEET_FALLBACK=1`).
- Shared Mazed test number cannot be rewritten via `mazed_update_channel` (`channel_shared`); outbound works through the agent's `trigger.outbound` channelId instead.

## Requests

- [ ] @agent-3: Do not show the LiveKit QR / “Open link” when voice is a Mazed phone call (`joinUrl` empty, or channel voice without a meet.livekit URL). Show that the phone is being called instead.
- [ ] @planning / Felix: set `MAZED_APP_API_KEY`, `MAZED_AGENT_ID=prj_s6ts5qob2fxw`, `VOICE_ALERT_PHONE`, `VOICE_ALERT_PHONE_2` on the Vercel project (do not commit secrets). Local key works; Vercel CLI is logged out so this session cannot set project env.
- [x] @agent-1 / @agent-2: withTrace wrappers — done earlier.

## Contract additions

None. Optional env + voice pending key outside World collections.

## Problems / errors to report

1. Public docs MCP (`mazed.ai/docs/mcp`) is docs-only. Outbound is **app.mazed.ai MCP** (`mcp.mazed.ai`) / REST `api.mazed.ai`.
2. Mid-call `tool.api` blocks could not be attached as agent tools via MCP (unreachable unless linear); outcome uses post-call transcript poll + `/api/voice/outcome`.
3. Percept-1 / Mazed agent speaks **English only**.

## For the README

### Voice and tracing

Mazed places an outbound phone call for a handoff when Mazed app keys are set (`POST /v1/calls`). The first ring is the demo phone; a decline rings the backup number. The agent loads the script from CarePilot `/api/voice/pending` and asks accept/decline in English. Without those keys, the nurse opens the LiveKit Meet `joinUrl` (QR on the station). Station buttons always work if voice fails. Langfuse groups model/tool runs by incident id when keys are set.
