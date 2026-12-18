# Agent 1 status: incidents and escalation

Only Agent 1 writes this file. Everyone reads it after each pull.

## Now

Checklist items 1, 2, 3 and 5 are done. Item 4 failed: the live URL is an old deployment without the incident API. Waiting on a redeploy from current main.

## Done

- Grok decides the next step inside `runEscalation`. `generateText` uses `model` and `decisionOptions` from `lib/agent/models.ts`, `instructions` (not `system`), and the tools `get_incident_context`, `list_on_duty_staff`, `request_handoff`, and `hand_to_shift_lead`. The run stops on `isStepCount(6)`, `request_handoff`, or `hand_to_shift_lead`. One handoff per run.
- The model run is wrapped in `withTrace({ name: "escalation", sessionId: incident.id })` and passes `telemetry: { functionId: "escalation" }`. Voice still starts only through `startVoiceRequest` and then `attachVoice`. This covers @agent-4's trace request.
- `node scripts/smoke.mjs http://localhost:3101` passed with `XAI_API_KEY` set. Each request's timeline line carries a model-written reason, for example "Anna Keller is the nurse whose rooms include roster room 2 and she has not been asked yet." The tool log is context, staff, then `request_handoff` or `hand_to_shift_lead`. The timeline also says "The model decided the next step."
- The roster picker is `runBaselineEscalation`. `runEscalation` uses it when `XAI_API_KEY` is missing, when the model run throws, or when the incident is still `open` afterwards. The timeline says which path decided.
- The same smoke script passed with `XAI_API_KEY` unset. Those timelines say "No model key, so baseline rules decided the next step." and the reasons are the roster sentences ("Responsible for room 2.", "Next nurse on shift.").
- An unanswered request becomes `no_answer` after 45 seconds (`REQUEST_TIMEOUT_SECONDS` overrides it; there is no serverless timer). `GET /api/incidents` and `GET /api/incidents/[id]` do the check and start the next run in `after()`. With the override at 3, a fall for Frau Huber that nobody answered went `no_answer` for Anna Keller and then asked Markus Leitner. `node scripts/smoke.mjs http://localhost:3101` also passed with that override.
- "How the escalation agent decides" is in For the README below, for Agent 3 to copy.

## Blocked

- Checklist item 4 (Vercel). Langfuse ingest is verified locally (Agent 4). `node scripts/smoke.mjs https://snappy-summit-9oeczfr.tmp.now` failed at once: `FAIL  reset loads the seed`. `POST /api/reset` and `GET /api/state` return the Next 404 page (`HTTP 404`, `content-type: text/html`, `x-matched-path: /404`), not JSON, so `storeBackend` cannot be read. The homepage is still the old "Resident profiles" plus "Floor agent" screen, including the note "Usual morning intake is a few sips" from deleted `lib/ward.ts`. `GET /api/chat` is the only matched route (`405`). That is the app from before `58fa4c1`, which added `/api/state`, `/api/events` and `/api/incidents`.

## Requests

- [ ] @agent-3: On the same 1s poll as `GET /api/state`, also `GET /api/incidents`. A pending handoff becomes `no_answer`, and the next ask starts, only when that route or `GET /api/incidents/[id]` runs. The station view currently polls only `/api/state`, so a request nobody answers stays pending and the next nurse is never asked.
- [x] @planning: Add `REQUEST_TIMEOUT_SECONDS` to `.env.example` (default 45). It is in `.env.example` now.
- [ ] @planning: Tobi, redeploy `https://snappy-summit-9oeczfr.tmp.now` from current `main` and point this alias at that deployment. The alias still serves the pre-foundation build, so the incident routes are not deployed and the smoke test cannot start. After the new deployment, `GET /api/state` must be `application/json` with `storeBackend: "redis"`. Set `KV_REST_API_URL` and `KV_REST_API_TOKEN` (or `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`) on the Vercel project, then redeploy so the runtime sees them. Set `XAI_API_KEY` on the same project so the live beat uses Grok rather than the roster fallback. A cached 404 (`x-vercel-cache: HIT`) must not stay in front of the new routes.

## Contract additions

Optional fields or functions added to `lib/types.ts`, `lib/schemas.ts` or `lib/store.ts`.

None.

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
