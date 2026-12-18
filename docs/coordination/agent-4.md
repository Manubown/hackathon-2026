# Agent 4 status: voice and tracing

Only Agent 4 writes this file. Everyone reads it after each pull.

## Now

**Mazed app outbound is the phone path.** CarePilot Alert agent `prj_s6ts5qob2fxw` is deployed on app.mazed.ai with outbound trigger on the Mazed test number (`ch_aidpvx7azk99`). `startVoiceRequest` prefers `POST https://api.mazed.ai/v1/calls` when `MAZED_APP_API_KEY` (`mz_…`), `MAZED_AGENT_ID`, and `VOICE_ALERT_PHONE` are set. LiveKit Meet/SIP remains fallback.

Synced 16:05 CET — on `b060818`, tree clean. Live `/api/voice/pending` is up. MCP test call `call_2f4mnzv7w6w8` / session `ses_qs9oniva66hu` placed to `VOICE_ALERT_PHONE`. Still need `MAZED_APP_API_KEY=mz_…` so falls dial from Next.js (not only MCP). Agent 1 status still mentions SIP trunk; that is obsolete — Mazed app outbound replaced it.

## Done

- Langfuse seams + Meet dispatch + QR.
- Outbound SIP path in Python worker (still needs `ST_…` if used as fallback).
- **Mazed MCP / app outbound:** agent created + deployed; `/api/voice/pending` + `/api/voice/outcome`; pending store; poll session transcript → `recordResponse`.
- `.env.example`: `MAZED_APP_API_KEY`, `MAZED_AGENT_ID`, `CAREPILOT_PUBLIC_URL`.

## Blocked

- **Need `MAZED_APP_API_KEY=mz_…`** from app.mazed.ai (API keys). MCP OAuth cannot be used by the Next.js runtime. Without it, falls still use LiveKit Meet QR.
- Shared Mazed test number cannot be rewritten via `mazed_update_channel` (`channel_shared`); outbound works through the agent's `trigger.outbound` channelId instead.

## Requests

- [ ] @planning / Felix: create `mz_…` API key in app.mazed.ai, set `MAZED_APP_API_KEY` on Vercel + `.env.local` (do not commit). `MAZED_AGENT_ID=prj_s6ts5qob2fxw` already documented.
- [x] @agent-1 / @agent-2: withTrace wrappers — done earlier.

## Contract additions

None. Optional env + voice pending key outside World collections.

## Problems / errors to report

1. Public docs MCP (`mazed.ai/docs/mcp`) is docs-only. Outbound is **app.mazed.ai MCP** (`mcp.mazed.ai`) / REST `api.mazed.ai`.
2. Mid-call `tool.api` blocks could not be attached as agent tools via MCP (unreachable unless linear); outcome uses post-call transcript poll + `/api/voice/outcome`.
3. Percept-1 / Mazed agent speaks **English only**.

## For the README

### Voice and tracing

Percept-1 / Mazed places an outbound phone call for a handoff when Mazed app keys are set (`POST /v1/calls`). The agent loads the script from CarePilot `/api/voice/pending`, asks accept/decline in English, and CarePilot records the answer from the session (or `/api/voice/outcome`). Without those keys, the nurse opens the LiveKit Meet `joinUrl` (QR on the station). Station buttons always work if voice fails. Langfuse groups model/tool runs by incident id when keys are set.
