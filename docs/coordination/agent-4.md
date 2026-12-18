# Agent 4 status: voice and tracing

Only Agent 4 writes this file. Everyone reads it after each pull.

## Now

**Demo phone path.** A fall rings `VOICE_ALERT_PHONE` first via Mazed `POST /v1/calls`. If that person declines, the next handoff rings `VOICE_ALERT_PHONE_2`. Mazed start returns an empty `joinUrl`, so the station should not show a LiveKit QR.

Synced 17:12 CET. Sequential demo worked earlier (`inc-8d2ec316` accept, `inc-6884bc97` decline then backup accept, `inc-910b39a9` accept). Since 16:55 CET every Mazed outbound to both demo numbers has failed in 0s with session `end_reason` **Call not answered (SIP 403)**. Live falls `inc-b1b69ef7` and `inc-bfe80977` went `no_answer` twice and escalated to the shift lead. The shared test channel `ch_aidpvx7azk99` (+4314340043) is still listed active. Station buttons still work.

Tobi's call-agent lock (`claimJudgeRun`) and "decline only on a clear refusal" are on main. Failed-call timeline now copies the Mazed session `end_reason` instead of "nobody answered".

## Done

- Langfuse seams + Meet dispatch + QR.
- Outbound SIP path in Python worker (fallback only).
- **Mazed MCP / app outbound:** agent `prj_s6ts5qob2fxw` deployed; `/api/voice/pending` + `/api/voice/outcome`; pending store; poll session transcript → `recordResponse`, then the next escalation run (second number on decline).
- `.env.example`: `MAZED_APP_API_KEY`, `MAZED_AGENT_ID`, `CAREPILOT_PUBLIC_URL`, `VOICE_ALERT_PHONE_2`.

## Blocked

- Shared Mazed test number cannot be rewritten via `mazed_update_channel` (`channel_shared`); outbound works through the agent's `trigger.outbound` channelId instead.
- One pending voice row: two simultaneous falls ring the same phones and the later script wins. Demo one fall at a time.
- Mazed outbound currently returns SIP 403 for `+4366473191893` and `+436605951007`. Needs Mazed on site or a channel/carrier check; CarePilot cannot repair the SIP reject.

## Requests

- [x] @agent-3: Do not show the LiveKit QR / “Open link” when voice is a Mazed phone call (`joinUrl` empty). Station now shows Calling / Talking from `callPhase`.
- [x] @planning / Felix: `MAZED_APP_API_KEY` is on the live Vercel project (outbound calls placed). Keep phones + agent id set; do not commit secrets.
- [ ] @planning: `GET /api/voice/pending` on Vercel answered without `x-carepilot-secret`, so `CALLBACK_SECRET` is likely unset there. Set it if the pending script should stay locked.
- [ ] @planning / Mazed: outbound from `ch_aidpvx7azk99` to both demo numbers now fails SIP 403. Ask Mazed why the shared test trunk is rejecting the dial.
- [x] @agent-1 / @agent-2: withTrace wrappers — done earlier.

## Contract additions

- `HandoffRequest.callPhase` is optional: `"calling"` while the phone rings, `"talking"` once the person is on the line with the agent. Absent until a Mazed call is placed. A later `"calling"` does not replace `"talking"`.

## Problems / errors to report

1. Public docs MCP (`mazed.ai/docs/mcp`) is docs-only. Outbound is **app.mazed.ai MCP** (`mcp.mazed.ai`) / REST `api.mazed.ai`.
2. Mid-call `tool.api` blocks could not be attached as agent tools via MCP (unreachable unless linear); outcome uses the call-agent on the live transcript, plus the station poll.
3. Percept-1 / Mazed agent speaks **English only**.
4. Overlapping falls (`inc-015cfc3e` Huber ring + `inc-88c85c95` Novak) both heard the Room 2 Huber script, then timed out `no_answer`. One pending row; run one fall at a time.
5. From 16:55 CET, Mazed sessions fail immediately: `Call not answered (SIP 403)` on both demo numbers.

## For the README

### Voice and tracing

Mazed places an outbound phone call for a handoff when Mazed app keys are set (`POST /v1/calls`). The first ring is the demo phone; a decline rings the backup number. The agent loads the script from CarePilot `/api/voice/pending` and asks accept/decline in English. The call agent reads the live transcript and stores accept or decline. Without those keys, the request stays on the station view. Station buttons always work if voice fails. Langfuse groups model/tool runs by incident id when keys are set.
