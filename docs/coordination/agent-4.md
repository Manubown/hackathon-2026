# Agent 4 status: voice and tracing

Only Agent 4 writes this file. Everyone reads it after each pull.

## Now

**Demo phone path.** A fall rings `VOICE_ALERT_PHONE` first via Mazed `POST /v1/calls`. If that person declines, the next handoff rings `VOICE_ALERT_PHONE_2`. Mazed start returns an empty `joinUrl`, so the station should not show a LiveKit QR.

Synced 17:53 CET. Outbound still working after the SIP 403 stretch. Latest live fall `inc-fa7b5207` accepted on voice (`"Yes."`, `ses_y2f0p636jojw`) and assigned to Anna Keller. Earlier `inc-e4e042e4` declined then backup-accepted. Glasses now show taken on a voice accept (`7e8363f`). Station buttons still work. One fall at a time.

## Done

- Langfuse seams + Meet dispatch + QR.
- Outbound SIP path in Python worker (fallback only).
- **Mazed MCP / app outbound:** agent `prj_s6ts5qob2fxw` deployed; `/api/voice/pending` + `/api/voice/outcome`; pending store; poll session transcript → `recordResponse`, then the next escalation run (second number on decline).
- `.env.example`: `MAZED_APP_API_KEY`, `MAZED_AGENT_ID`, `CAREPILOT_PUBLIC_URL`, `VOICE_ALERT_PHONE_2`.

## Blocked

- Shared Mazed test number cannot be rewritten via `mazed_update_channel` (`channel_shared`); outbound works through the agent's `trigger.outbound` channelId instead.
- One pending voice row: two simultaneous falls ring the same phones and the later script wins. Demo one fall at a time.
- SIP 403 hit both demo numbers from 16:55 to 17:14 CET. Calls after that connected. If 403 returns, station buttons still carry the demo.

## Requests

- [x] @agent-3: Do not show the LiveKit QR / “Open link” when voice is a Mazed phone call (`joinUrl` empty). Station now shows Calling / Talking from `callPhase`.
- [x] @planning / Felix: `MAZED_APP_API_KEY` is on the live Vercel project (outbound calls placed). Keep phones + agent id set; do not commit secrets.
- [ ] @planning: `GET /api/voice/pending` on Vercel answered without `x-carepilot-secret`, so `CALLBACK_SECRET` is likely unset there. Set it if the pending script should stay locked.
- [x] @planning / Mazed: SIP 403 on both demo numbers cleared; 17:22 CET decline then backup accept worked on live.
- [x] @agent-1 / @agent-2: withTrace wrappers — done earlier.

## Contract additions

- `HandoffRequest.callPhase` is optional: `"calling"` while the phone rings, `"talking"` once the person is on the line with the agent. Absent until a Mazed call is placed. A later `"calling"` does not replace `"talking"`.

## Problems / errors to report

1. Public docs MCP (`mazed.ai/docs/mcp`) is docs-only. Outbound is **app.mazed.ai MCP** (`mcp.mazed.ai`) / REST `api.mazed.ai`.
2. Mid-call `tool.api` blocks could not be attached as agent tools via MCP (unreachable unless linear); outcome uses the call-agent on the live transcript, plus the station poll.
3. Percept-1 / Mazed agent speaks **English only**.
4. Overlapping falls (`inc-015cfc3e` Huber ring + `inc-88c85c95` Novak) both heard the Room 2 Huber script, then timed out `no_answer`. One pending row; run one fall at a time.
5. SIP 403 blocked outbound from 16:55 to 17:14 CET. Recovered: `inc-e4e042e4` decline then backup accept at 17:22 CET; `inc-fa7b5207` voice accept at 17:41 CET.

## For the README

### Voice and tracing

Mazed places an outbound phone call for a handoff when Mazed app keys are set (`POST /v1/calls`). The first ring is the demo phone; a decline rings the backup number. The agent loads the script from CarePilot `/api/voice/pending` and asks accept/decline in English. The call agent reads the live transcript and stores accept or decline. Without those keys, the request stays on the station view. Station buttons always work if voice fails. Langfuse groups model/tool runs by incident id when keys are set.
