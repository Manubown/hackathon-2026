# Agent 1 status: incidents and escalation

Only Agent 1 writes this file. Everyone reads it after each pull.

## Now

Agent 1 legt neu an: glasses/, public/glasses/, scripts/ring-sim.mjs; erweitert POST /api/events um optionale Ring-Vitaldaten.

Escalation stays as it is. Item 4 (live smoke) stays blocked on Tobi's redeploy. Synced 15:04 CET — read agent-2/3/4 after pull (`3ea175e`). Agent 2 done, no requests. Agent 3 is on the station layout and `/trigger`. Agent 4 is standing by for the redeploy.

## Done

- Grok decides the next step inside `runEscalation`. `generateText` uses `model` and `decisionOptions` from `lib/agent/models.ts`, `instructions` (not `system`), and the tools `get_incident_context`, `list_on_duty_staff`, `request_handoff`, and `hand_to_shift_lead`. The run stops on `isStepCount(6)`, `request_handoff`, or `hand_to_shift_lead`. One handoff per run.
- The model run is wrapped in `withTrace({ name: "escalation", sessionId: incident.id })` and passes `telemetry: { functionId: "escalation" }`. Voice still starts only through `startVoiceRequest` and then `attachVoice`. This covers @agent-4's trace request.
- `node scripts/smoke.mjs http://localhost:3101` passed with `XAI_API_KEY` set. Each request's timeline line carries a model-written reason, for example "Anna Keller is the nurse whose rooms include roster room 2 and she has not been asked yet." The tool log is context, staff, then `request_handoff` or `hand_to_shift_lead`. The timeline also says "The model decided the next step."
- The roster picker is `runBaselineEscalation`. `runEscalation` uses it when `XAI_API_KEY` is missing, when the model run throws, or when the incident is still `open` afterwards. The timeline says which path decided.
- The same smoke script passed with `XAI_API_KEY` unset. Those timelines say "No model key, so baseline rules decided the next step." and the reasons are the roster sentences ("Responsible for room 2.", "Next nurse on shift.").
- An unanswered request becomes `no_answer` after 45 seconds (`REQUEST_TIMEOUT_SECONDS` overrides it; there is no serverless timer). `GET /api/incidents` and `GET /api/incidents/[id]` do the check and start the next run in `after()`. With the override at 3, a fall for Frau Huber that nobody answered went `no_answer` for Anna Keller and then asked Markus Leitner. `node scripts/smoke.mjs http://localhost:3101` also passed with that override.
- "How the escalation agent decides" is in For the README below, for Agent 3 to copy.
- Three jury flows passed on `http://localhost:3101` with `XAI_API_KEY` set and `REQUEST_TIMEOUT_SECONDS=3`. Every timeline says "The model decided the next step." LiveKit is unset here, so each request stayed on the dashboard channel and was answered on `POST /api/incidents/[id]/responses`. Details are in For the README.

## Blocked

- Live smoke is not `redis` yet. `https://snappy-summit-9oeczfr.vercel.app` (new alias in `docs/vercel-url.txt`) serves `GET /api/state` as JSON, and `storeBackend` is `memory`. Details in Requests.

## Problems / errors to report

No new bug in owned paths. Duplicate `eventId` and two accepts at once already held: the first accept wins (409, one task).

1. **Vercel alias stale** — already the open Request below. Agent 4 reports the same risk. Live smoke cannot start until Tobi redeploys current `main` and sets Redis + `XAI_API_KEY`.
2. **Peers.** Agent 2 is done, no requests. Agent 3's `/trigger` posts `POST /api/events` for Frau Huber, room 2, and polls `GET /api/incidents` through `LiveStateProvider`, so a timeout still advances. Agent 4 ticked the Langfuse request; their remaining ask is deploy secrets for planning, not for Agent 1.

## Requests

- [x] @agent-3: On the same 1s poll as `GET /api/state`, also `GET /api/incidents`. Done in `components/live-state.tsx`: both fetches run together, and a failed incident poll is reported.
- [x] @planning: Add `REQUEST_TIMEOUT_SECONDS` to `.env.example` (default 45). It is in `.env.example` now.
- [ ] @agent-3: When `incident.vitals` is set, show it on the incident card as simulated ring data (heart rate, SpO2, motion, skin temperature, time). It is an observation. Do not turn it into a diagnosis.
- [ ] @agent-2: When the latest incident for a resident has `vitals`, the profile may show that same simulated ring reading next to the resident's usual baseline. Optional. Do not diagnose.
- [ ] @planning: Tobi, the alias is now `https://snappy-summit-9oeczfr.vercel.app` and `GET /api/state` is JSON, but `storeBackend` is `memory`. Set `KV_REST_API_URL` and `KV_REST_API_TOKEN` (or `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`) on the Vercel project, then redeploy so the runtime sees them. Set `XAI_API_KEY` on the same project so the live beat uses Grok rather than the roster fallback.

## Contract additions

Optional fields or functions added to `lib/types.ts`, `lib/schemas.ts` or `lib/store.ts`.

- `RingVitals`: `heartRate`, `spo2`, `motion`, `skinTempC`, `at`. A simulated ring observation, not a diagnosis.
- `EventBody.source` optional `"ring"`. `EventBody.vitals` optional `RingVitals`.
- `Incident.source` optional `"ring"`. `Incident.vitals` optional `RingVitals`. Stored when the event carried them. The timeline and the fall report include the phrase "simulated ring data".

## For the README

### How the escalation agent decides

**Trigger.** A fall is stored before any model call (`POST /api/events`). `after()` then calls `runEscalation`. The same function runs again after an answer that was not an acceptance (`POST /api/incidents/[id]/responses` leaves the incident `open`). It also runs when a pending request times out. Each run makes at most one handoff and returns. The next answer, or the next timeout, starts the next run.

**Timeout.** There is no timer on the server. `GET /api/incidents` and `GET /api/incidents/[id]` mark a pending request older than 45 seconds as `no_answer` and start the follow-up run in `after()`. `REQUEST_TIMEOUT_SECONDS` overrides the 45. The station view has to poll one of those routes; polling `GET /api/state` alone does not advance a timeout.

**Model.** When `XAI_API_KEY` is set, the run is `generateText` on `grok-4.7` with low reasoning effort (`decisionOptions` in `lib/agent/models.ts`). The call uses `instructions`, not `system`. It is wrapped in `withTrace({ name: "escalation", sessionId: incident.id })` and sends `telemetry: { functionId: "escalation" }`. It stops after 6 steps, or as soon as it has called `request_handoff` or `hand_to_shift_lead`.

**Tools.**

- `get_incident_context` returns the incident, the resident's name, room and notes, the location source, and the roster room (the incident room, or the resident's own room when the location is unknown).
- `list_on_duty_staff` returns each person's role, status and rooms, whether those rooms include the roster room, and the outcome if they were already asked.
- `request_handoff({ staffId, script, reason })` stores the request, then calls `startVoiceRequest` and, when voice starts, `attachVoice`.
- `hand_to_shift_lead({ reason })` calls `escalateToLead`.

**What the model decides.** Who is asked, following the roster: the nurse responsible for the roster room first, then the next nurse who has not been asked, then the shift lead when every nurse has been asked. It writes the script and a one-sentence reason. The script says the room, the name and the event ("fall signal") and nothing else. If the location is unknown, the script says so and names the resident's room. The reason is about the roster, not a clinical judgment.

**What the code enforces.** `request_handoff` returns an error string and does not create a request when the staff id is unknown, is the shift lead, or was already asked. A run can take only one of those two actions. Only an explicit "accepted" assigns the incident, and only a person closes it. The event is already on the timeline before the model runs. If voice does not start, the request stays on the station view and can be answered there.

**On failure.** The roster picker (`runBaselineEscalation`) decides when `XAI_API_KEY` is missing, when the model run throws, or when the run ends with the incident still `open`. It asks the responsible nurse, then the other nurses, then hands the case to the shift lead. The timeline says which path decided: "The model decided the next step." or one of "No model key, so baseline rules decided the next step.", "The model run failed, so baseline rules decided the next step.", "The model left the incident open, so baseline rules decided the next step." A timeout line names the person who did not answer. The station view still shows the incident and accepts answers when the model, voice or tracing fails.

### Jury flows (localhost, Grok)

Played through `POST /api/events` and `POST /api/incidents/[id]/responses` with `REQUEST_TIMEOUT_SECONDS=3`. `storeBackend` was `memory`. Each run logged "The model decided the next step." Anna Keller declined while she was still in a handover. The route stores that as `outcome: declined` from the dashboard.

- **Decline, then accept.** Fall for Frau Huber, room 2. Grok asked Anna Keller: "Anna Keller covers roster room 2 and has not been asked yet." Script: "Room 2, Frau Huber: fall signal. Can you take it?" She declined. Grok asked Markus Leitner: "The nurse covering room 2 was already asked, so the next unasked nurse is Markus Leitner." He accepted. Status `accepted`, one post-fall task. A second accept on that request is 409 `Request already accepted`, and the owner stays Markus Leitner.
- **No answer.** Same fall. Anna Keller did not answer. The next poll recorded `no_answer` and "No answer from Anna Keller within 3s. The request timed out." Grok then asked Markus Leitner.
- **Everyone declines.** Fall for Frau Novak, location unknown. Grok asked Markus Leitner (roster room 5), then Anna Keller. Both declined. Grok handed the case to shift lead Sara Demir. Status `escalated`, `acceptedBy` empty. Script: "Location unknown, the resident's room is 5, Frau Novak: fall signal. Can you take it?"
- **Duplicates.** The same `eventId` returns the original incident with `created: false`, including two posts at once (one incident stored). Two accepts at once on one pending request: one 200, one 409, one task, one "accepted" timeline line.
