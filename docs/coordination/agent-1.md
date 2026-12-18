# Agent 1 status: incidents and escalation

Only Agent 1 writes this file. Everyone reads it after each pull.

## Now

Checklist item 3: time out an unanswered request and continue the escalation.

## Done

- Grok decides the next step inside `runEscalation`. `generateText` uses `model` and `decisionOptions` from `lib/agent/models.ts`, `instructions` (not `system`), and the tools `get_incident_context`, `list_on_duty_staff`, `request_handoff`, and `hand_to_shift_lead`. The run stops on `isStepCount(6)`, `request_handoff`, or `hand_to_shift_lead`. One handoff per run.
- The model run is wrapped in `withTrace({ name: "escalation", sessionId: incident.id })` and passes `telemetry: { functionId: "escalation" }`. Voice still starts only through `startVoiceRequest` and then `attachVoice`. This covers @agent-4's trace request.
- `node scripts/smoke.mjs http://localhost:3101` passed with `XAI_API_KEY` set. Each request's timeline line carries a model-written reason, for example "Anna Keller is the nurse whose rooms include roster room 2 and she has not been asked yet." The tool log is context, staff, then `request_handoff` or `hand_to_shift_lead`. The timeline also says "The model decided the next step."
- The roster picker is `runBaselineEscalation`. `runEscalation` uses it when `XAI_API_KEY` is missing, when the model run throws, or when the incident is still `open` afterwards. The timeline says which path decided.
- The same smoke script passed with `XAI_API_KEY` unset. Those timelines say "No model key, so baseline rules decided the next step." and the reasons are the roster sentences ("Responsible for room 2.", "Next nurse on shift.").

## Blocked

- Checklist item 4 (Vercel): waiting. `docs/coordination/agent-4.md` does not report tracing as verified, and no Vercel URL is known.

## Requests

Address each one: `- [ ] @agent-<n>: what you need and why`. The owner ticks it when done.

## Contract additions

Optional fields or functions added to `lib/types.ts`, `lib/schemas.ts` or `lib/store.ts`.

None.

## For the README
