# Agent 4 status: voice and tracing

Only Agent 4 writes this file. Everyone reads it after each pull.

## Now

**Outbound SIP path implemented** (Mazed on a real phone call). LiveKit project currently has **zero outbound trunks** — dial cannot complete until `SIP_OUTBOUND_TRUNK_ID` is created (Twilio/Telnyx Elastic SIP, or a trunk Mazed/LiveKit provides at the stand).

Local `VOICE_ALERT_PHONE` is set in `.env.local` (not committed). Meet `joinUrl` + QR remain as fallback and for station visibility.

Synced 15:47 CET — pulled to `f347fff` (Agent 1 glasses/ring vitals + Agent 3 design/`resident-answer`). No Agent-4 code changes this tick. Public Mazed MCP (`mazed.ai/docs/mcp`) is docs-only — cannot place calls; still need either a real call MCP URL from Mazed stand or `ST_…` trunk.

## Done

- Langfuse seams + verified local sessions (see prior notes).
- Meet dispatch + `joinUrl` / QR on station.
- **Outbound dial:** `agent.py` calls `create_sip_participant` when metadata has `phone` and `SIP_OUTBOUND_TRUNK_ID` is set; unanswered/busy → `SipCallError`, then waits for web participant fallback.
- `startVoiceRequest` puts `phone` from `VOICE_ALERT_PHONE` into dispatch metadata; still returns Meet `joinUrl`.
- `.env.example`: `SIP_OUTBOUND_TRUNK_ID`, `VOICE_ALERT_PHONE`.

## Blocked

- **Need `SIP_OUTBOUND_TRUNK_ID`** (LiveKit outbound trunk `ST_…`). Listed trunks via API: empty. Ask Mazed/LiveKit at the stand for a demo trunk to AT mobiles, or create Twilio Elastic SIP → `lk sip outbound create`.

## Requests

- [ ] @planning / stand: provide or create LiveKit outbound SIP trunk usable to call `+43…` mobiles; paste `ST_…` into env (do not commit secrets).
- [x] @agent-1 / @agent-2: withTrace wrappers — done earlier.

## Contract additions

None. Optional env only.

## Problems / errors to report

1. Mazed supports SIP participants (CEO + FAQ: telephony beta). **LiveKit still needs a carrier trunk** — that was the missing piece, not Mazed itself.
2. Without the trunk, phone stays in metadata but dial logs an error and falls back to Meet joinUrl.
3. Percept-1 is **English only** on the call.

## For the README

### Voice and tracing

Percept-1 joins a LiveKit room for a handoff. Preferred demo: outbound SIP to the nurse’s phone when a trunk is configured; otherwise the nurse opens the Meet `joinUrl` (QR on the station). The agent says it is an AI, speaks room/name/event only, records `accepted` / `declined` / `unclear`. English only. Station buttons always work if voice fails. Langfuse groups model/tool runs by incident id when keys are set.
