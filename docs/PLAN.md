# CarePilot build plan

Owned by the planning session. Agents read it; requests for changes go in your status file under "Requests", addressed to `@planning`.

## What we show

CarePilot keeps the next shift informed and closes the loop on incidents. The demo has three beats and nothing else:

1. **Escalation.** A simulated fall signal arrives for Frau Huber, room 2. The agent asks the nurse responsible for the room, who declines. It asks the next nurse, who accepts. The station view shows who took over.
2. **Briefing.** The incoming nurse opens the shift briefing: the fall and who handled it, what changed against each resident's own normal, doctor's orders started or stopped, open items, and what was not documented.
3. **Proof.** One click on a briefing line shows the record it came from. One Langfuse trace shows the tool calls, the decline and the second request.

Research behind these choices: `docs/research/00-recommendations.md`.

## Clock

| Time | Checkpoint |
|---|---|
| 15:00 | Beat 1 runs on the Vercel URL with Grok deciding |
| 15:30 | Voice decision: the voice session works end to end, or accept/decline stays on the station view |
| 16:00 | Submission draft created |
| 16:30 | Feature freeze. After this, fixes only |
| 17:45 | Submit |

## Sessions

| Agent | Slice | Brief | Proposed person |
|---|---|---|---|
| Agent 1 | Incidents and escalation | `docs/sessions/agent-1.md` | Tobias |
| Agent 2 | Profiles and briefing | `docs/sessions/agent-2.md` | Manu |
| Agent 3 | Station view and demo | `docs/sessions/agent-3.md` | fourth teammate |
| Agent 4 | Voice and tracing | `docs/sessions/agent-4.md` | Felix |

Start a session with: `You are Agent <n>. Follow docs/sessions/agent-<n>.md.`

## What already works

The whole loop runs today without a model and without voice. Each session replaces one part of it and keeps the rest green.

```bash
npm run dev                 # http://localhost:3000, state in memory
node scripts/smoke.mjs      # drives beat 1 and 2 and the "nobody accepts" path
npm run check               # next typegen + tsc + eslint
```

`node scripts/smoke.mjs <url>` works against the Vercel URL too. It resets the demo state.

## Seams

Each seam is one function with a working baseline. The owner swaps the inside; the signature stays.

| Seam | File | Baseline today | Owner |
|---|---|---|---|
| `runEscalation(incidentId)` | `lib/agent/escalation.ts` | Asks the responsible nurse, then the others, then hands to the lead | Agent 1 |
| `generateBriefing({ since })` | `lib/agent/briefing.ts` | Lines for incidents, open tasks, orders started or stopped | Agent 2 |
| `startVoiceRequest(...)` | `lib/integrations/voice.ts` | Returns `started: false`, so the station view answers | Agent 4 |
| `withTrace(...)`, `flushTelemetry()` | `lib/integrations/telemetry.ts` | Pass-through | Agent 4 |

State transitions live in `lib/incidents.ts` (Agent 1). All state goes through `lib/store.ts`: memory locally, Upstash Redis when `KV_REST_API_URL` is set.

## API

Shapes are in `lib/types.ts`, request bodies in `lib/schemas.ts`. Errors are `{ error: string }` with 400, 401, 404 or 409.

| Route | Body | Returns | Owner |
|---|---|---|---|
| `GET /api/state` | | `World` plus `storeBackend`. The station view polls this | planning |
| `POST /api/reset` | | Fresh `World`, timestamps relative to now | planning |
| `POST /api/events` | `EventBody` | `{ incident, created }`, 201 or 200 for a repeated `eventId`. Starts the escalation after responding | Agent 1 |
| `GET /api/incidents` | | `{ incidents }` | Agent 1 |
| `GET /api/incidents/[id]` | | `{ incident }` | Agent 1 |
| `POST /api/incidents/[id]/responses` | `ResponseBody` | `{ incident }`. Voice callers send `x-carepilot-secret` | Agent 1 |
| `POST /api/incidents/[id]/takeover` | `StaffActionBody` | `{ incident }` | Agent 1 |
| `POST /api/incidents/[id]/close` | `StaffActionBody` | `{ incident }` | Agent 1 |
| `GET /api/briefing` | | `{ briefing }`, null before the first one | Agent 2 |
| `POST /api/briefing` | `BriefingBody` | `{ briefing }`, 201 | Agent 2 |
| `POST /api/briefing/signoff` | `StaffActionBody` | `{ briefing }` | Agent 2 |
| `POST /api/chat` | AI SDK UI messages | UI message stream | Agent 2 |

## Seed scenario

`data/seed.ts` builds the floor relative to the reset time. After a reset plus one fall for Frau Huber, the finished briefing should contain these lines. The baseline produces only the `incidents`, `orders` and task lines.

| Resident | Records | Expected line | Section |
|---|---|---|---|
| Frau Huber | the incident | Fall signal (simulated), who took it, who declined | `incidents` |
| Frau Huber | task created on acceptance | Post-fall observation open | `open` |
| Frau Huber | `rep-huber-intake-1`, `rep-huber-intake-2`, `usual` | Drank 350 to 400 ml on each of the last two days; her usual is about 1 l | `changes` |
| Frau Huber | `dose-huber-apixaban-evening` | Apixaban 5 mg due, not signed off | `open` |
| Herr Berger | `rep-berger-pain-1`, `usual` | Knee pain 6 of 10 after walking; his usual is 2 or less | `changes` |
| Herr Berger | `dose-berger-paracetamol-1` | Paracetamol given as needed; effect not recorded | `not_documented` |
| Herr Berger | `ord-berger-ibuprofen` | Stopped: Ibuprofen 400 mg | `orders` |
| Frau Novak | `rep-novak-behaviour-1`, `rep-novak-sleep-1`, `usual` | Did not find her room, awake about 90 minutes at night; she usually knows her room and sleeps through | `changes` |
| Frau Novak | `ord-novak-bp` | New order: blood pressure twice daily | `orders` |
| Frau Novak | `ord-novak-bp`, no `vitals` report since | No blood pressure reading recorded since the order started | `not_documented` |
| Frau Novak | `task-novak-daughter` | Call daughter back | `open` |

`rep-huber-intake-1` is older than the default 12-hour window. The "two days" line needs it as context.

## Product rules

These hold in code, prompts, UI text, the README and the pitch.

- All data is invented, and the UI says so. The fall and the room are marked simulated; an unknown location is shown as "unknown".
- Text about residents is descriptive: what was recorded and what is usual for that person. Diagnosis, scoring and treatment advice belong to nurses and doctors.
- Doctor's orders are shown as written. CarePilot reports whether they were carried out and documented.
- A person is assigned only by their own explicit "accepted". The first valid acceptance wins.
- Only a person closes an incident.
- Who gets asked follows the roster. The model words the request and gives its reason.
- A call or request says room, name and event. Everything else stays in the app.
- The voice agent says it is an AI in its first sentence. It speaks English; Percept-1 supports nothing else.
- The event is stored and visible before any model, voice or tracing call. If one of those fails, the station view still shows the incident and accepts answers.
- We call CarePilot a documentation and communication assistant.

## Out of scope

Doctor queries, output that differs by staff role, other languages, dose-limit logic beyond "unsigned dose" and "as-needed dose without recorded effect", sensors, auth, real phone calls over SIP.

## Environment

Names are in `.env.example`. Values go in `.env.local` and in the Vercel project settings.

## Decisions

| Decision | Choice |
|---|---|
| Scope | Option B from the research: escalation loop plus profiles and shift briefing |
| Existing chat | Kept as the place to report an observation; it saves a report entry |
| Voice path | Staff member opens a LiveKit link; the answer reaches the same responses route as the buttons |
| Model | `grok-4.7`, low reasoning effort for decisions, medium for the briefing (`lib/agent/models.ts`) |
| State | Upstash Redis through Vercel, memory locally |
| Language | English in UI, code, docs and voice |

## As built (after the plan)

The tables above are the kickoff plan. What changed:

- `runEscalation`: Grok decides when `XAI_API_KEY` is set. The roster picker is the fallback.
- `generateBriefing`: also checks unsigned doses, as-needed doses without a recorded effect and monitoring orders without a report. Grok writes the `changes` section.
- `startVoiceRequest`: places a phone call through Mazed (`POST /v1/calls`) when `MAZED_APP_API_KEY` is set. The LiveKit link and QR code are a fallback behind `VOICE_MEET_FALLBACK=1`. Otherwise it returns `started: false` and the station view answers.
- `withTrace`, `flushTelemetry`: send to Langfuse when the Langfuse keys are set, pass through otherwise.
- A real phone call was built, through Mazed. The answer on that path is stored by the server reading the call transcript, not through the responses route.
- A simulated ring (`scripts/ring-sim.mjs`) and a glasses page (`/glasses`, German text) were added.

Routes added after the plan:

| Route | Body | Returns | Owner |
|---|---|---|---|
| `POST /api/reports` | `ReportBody` | `{ report }`, 201. A person records an observation; no model | Agent 2 |
| `GET /api/voice/pending` | | The pending phone handoff, 404 when there is none. Mazed reads the script here | Agent 4 |
| `PUT /api/voice/pending` | pending handoff | The stored handoff. Used to mirror it from another host | Agent 4 |
| `POST /api/voice/outcome` | `{ outcome }` | `{ incident }`. Answers the one pending phone handoff | Agent 4 |

`GET /api/incidents` also reads a pending phone answer and times out unanswered requests.
