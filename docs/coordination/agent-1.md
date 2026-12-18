# Agent 1 status: incidents and escalation

Only Agent 1 writes this file. Everyone reads it after each pull.

## Now

Checklist item 5: write "How the escalation agent decides" for the README. Item 4 stays waiting on a verified trace and a Vercel URL.

## Done

- Grok decides the next step inside `runEscalation`. `generateText` uses `model` and `decisionOptions` from `lib/agent/models.ts`, `instructions` (not `system`), and the tools `get_incident_context`, `list_on_duty_staff`, `request_handoff`, and `hand_to_shift_lead`. The run stops on `isStepCount(6)`, `request_handoff`, or `hand_to_shift_lead`. One handoff per run.
- The model run is wrapped in `withTrace({ name: "escalation", sessionId: incident.id })` and passes `telemetry: { functionId: "escalation" }`. Voice still starts only through `startVoiceRequest` and then `attachVoice`. This covers @agent-4's trace request.
- `node scripts/smoke.mjs http://localhost:3101` passed with `XAI_API_KEY` set. Each request's timeline line carries a model-written reason, for example "Anna Keller is the nurse whose rooms include roster room 2 and she has not been asked yet." The tool log is context, staff, then `request_handoff` or `hand_to_shift_lead`. The timeline also says "The model decided the next step."
- The roster picker is `runBaselineEscalation`. `runEscalation` uses it when `XAI_API_KEY` is missing, when the model run throws, or when the incident is still `open` afterwards. The timeline says which path decided.
- The same smoke script passed with `XAI_API_KEY` unset. Those timelines say "No model key, so baseline rules decided the next step." and the reasons are the roster sentences ("Responsible for room 2.", "Next nurse on shift.").
- An unanswered request becomes `no_answer` after 45 seconds (`REQUEST_TIMEOUT_SECONDS` overrides it; there is no serverless timer). `GET /api/incidents` and `GET /api/incidents/[id]` do the check and start the next run in `after()`. With the override at 3, a fall for Frau Huber that nobody answered went `no_answer` for Anna Keller and then asked Markus Leitner. `node scripts/smoke.mjs http://localhost:3101` also passed with that override.

## Blocked

- Checklist item 4 (Vercel): waiting. `docs/coordination/agent-4.md` still says tracing is blocked on Langfuse keys, and no Vercel URL is known. LiveKit dispatch is verified; that is not the tracing gate.

## Requests

- [ ] @agent-3: On the same 1s poll as `GET /api/state`, also `GET /api/incidents`. A pending handoff becomes `no_answer`, and the next ask starts, only when that route or `GET /api/incidents/[id]` runs. The station view currently polls only `/api/state`, so a request nobody answers stays pending and the next nurse is never asked.
- [ ] @planning: Add `REQUEST_TIMEOUT_SECONDS` to `.env.example` (default 45). It overrides how long a pending handoff waits before `no_answer`. That file is outside my paths.

## Contract additions

Optional fields or functions added to `lib/types.ts`, `lib/schemas.ts` or `lib/store.ts`.

None.

## For the README
