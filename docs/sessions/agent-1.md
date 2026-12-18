# Agent 1: incidents and escalation

You turn the baseline escalation into a Grok agent that decides with tools, reacts to a human answer, and never leaves an incident stuck.

**Read first:** `AGENTS.md` (sync loop, ownership), `docs/PLAN.md`, `docs/stack/nextjs-ai-sdk.md` sections 1 to 4, then `lib/incidents.ts`, `lib/agent/escalation.ts` and the routes under `app/api/incidents/`.

## Your paths

- `lib/agent/escalation.ts` and new files `lib/agent/escalation-*.ts`
- `lib/incidents.ts`
- `app/api/events/**`, `app/api/incidents/**`
- `docs/coordination/agent-1.md`

## Fixed contract

- `runEscalation(incidentId: Id): Promise<Incident>` keeps its signature. It makes at most one handoff request per run and returns; the next answer starts the next run.
- The routes and bodies in `docs/PLAN.md` stay as they are. Agent 3 builds the station view against them and Agent 4 posts voice answers to `responses`.
- Every model run goes through `withTrace({ name: "escalation", sessionId: incident.id }, ...)` from `lib/integrations/telemetry.ts` and passes `telemetry: { functionId: "escalation" }`. Agent 4 fills in the tracing behind it.
- Voice starts only through `startVoiceRequest` followed by `attachVoice`, as the baseline does.

## Checklist

Work top to bottom. Run the sync loop from `AGENTS.md` after each item.

1. **Grok decides.** Inside `runEscalation`, run `generateText` with `model` and `decisionOptions` from `lib/agent/models.ts`, `instructions` (the stack notes explain why `system` is out), and these tools:
   - `get_incident_context`: the incident, the resident's name, room and `notes`, and the location source.
   - `list_on_duty_staff`: staff with role, status, rooms, and who was already asked with which outcome.
   - `request_handoff({ staffId, script, reason })`: calls `addRequest`, then `startVoiceRequest` and `attachVoice`. It returns an error string to the model, without creating a request, when the staff id is unknown, is the lead, or was already asked.
   - `hand_to_shift_lead({ reason })`: calls `escalateToLead`.

   Stop with `stopWhen: [isStepCount(6), hasToolCall("request_handoff"), hasToolCall("hand_to_shift_lead")]`. The instructions carry the product rules from `docs/PLAN.md`: who is asked follows the roster (responsible nurse first), the script says room, name and event, and the reason is one sentence.

   Done when: with `XAI_API_KEY` set, `node scripts/smoke.mjs` passes and the timeline shows a model-written reason on each request.

2. **Baseline stays as the safety net.** Keep today's rule-based picker as a function. `runEscalation` uses it when `XAI_API_KEY` is missing, when the model run throws, or when the run ends with the incident still `open`. A timeline entry says which path decided.

   Done when: `node scripts/smoke.mjs` passes with `XAI_API_KEY` unset.

3. **Unanswered requests time out.** A request pending for longer than 45 seconds becomes `no_answer` and the escalation continues. There are no timers on serverless: do the check in `GET /api/incidents` and `GET /api/incidents/[id]`, which the station view and the smoke script poll, and start the follow-up run in `after()`. Make the timeout a constant that an env var `REQUEST_TIMEOUT_SECONDS` overrides, so a test can set it to 3.

   Done when: with the override at 3, an event whose first request you leave alone shows `no_answer` on it and a second request to someone else.

4. **Run it on Vercel.** After Agent 4 reports tracing in `docs/coordination/agent-4.md`, run `node scripts/smoke.mjs <vercel-url>` and confirm in your status file that it passed and that the state survived a reload (`storeBackend` is `redis`).

   Done when: your status file records the passing run with the URL.

5. **README input.** Write a section "How the escalation agent decides" in your status file: trigger, tools, what the model decides and what the code enforces, what happens on failure. Agent 3 copies it into the README.

## Checks

- `npm run check` before every commit.
- `node scripts/smoke.mjs` against `npm run dev` after items 1, 2 and 3.

## Leave alone

Briefing, UI, voice and tracing internals. If a shared type lacks something, add an optional field and note it in your status file.
