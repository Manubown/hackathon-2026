# CarePilot

**Demo video (2 min):** https://youtu.be/SwRtokpFabI · **Live:** https://snappy-summit-9oeczfr.vercel.app

CarePilot is a documentation and communication assistant for nursing staff on a care-home floor. When a fall signal arrives, it asks the nurses on the roster one at a time, by phone through a [Mazed voice agent](#mazed-voice-agent) and on the station screen, until a person accepts, and it writes the shift briefing for the incoming nurse with the source record behind every line. It does not diagnose, score or recommend treatment. All residents, staff and records in this repository are invented.

**What the agents decide.** Three Grok (`grok-4.7`) agents work through tools:

- **Escalation agent** reads the incident and the shift (`get_incident_context`, `list_on_duty_staff`), then picks one nurse and writes the call script and the reason (`request_handoff`), or hands the case to the shift lead (`hand_to_shift_lead`). Every decline, unclear answer or timeout starts a new run, until a person says yes.
- **Call agent** reads the transcript of the Mazed phone call (`read_call`) and decides whether the nurse accepted, declined or has not answered yet (`record_answer`, `keep_listening`), from the nurse's own words.
- **Briefing agent** reads each resident's reports and chart (`list_reports`, `get_resident`) and writes what changed; a line citing a record that does not exist is dropped.

No agent can accept, assign or close an incident: only a person's explicit yes does. If Grok fails, roster rules take the next step and the timeline says which path decided. Every step shows live in the station's "Agent protocol" panel and in Langfuse.

Built at the Grok Build Hackathon Vienna on 18 December 2026. The build plan and what changed while building are in [docs/PLAN.md](docs/PLAN.md) (see its "As built (after the plan)" section).

## Try it

Live: **https://snappy-summit-9oeczfr.vercel.app**. State is shared by everyone who opens the URL.

1. Open `/` (Station). Press **Reset demo** at the bottom of the sidebar. The sidebar shows `Store · redis` and "Invented data. Not real residents."
2. **Escalation.** Under "Send a simulated fall", keep "Frau Huber, room 2" and "Room known", then press **Send simulated fall**. The incident card appears at once, before any model runs. The "Agent protocol" list fills in: reading the incident, checking who is on shift, then a request to Anna Keller (rooms 1 to 3) with a script such as "Room 2, Frau Huber: fall signal. Can you take it?" and a one-sentence reason. `/trigger` has the same button sized for a phone.
3. Press **Decline**. A few seconds later Markus Leitner is asked, and the roster shows Anna as declined. Press **Accept as Markus Leitner**. The card names him as the owner and offers **Close incident**. Each request carries Grok's one-sentence reason. On the live URL the phone rings at the same time: saying "No, I can't take it" on the call does the same as Decline, and the protocol shows `read_call` and `record_answer`. When roster rules decide instead of the model, the timeline says so.
4. **Briefing.** In "Shift briefing" on the right, press **Start briefing**. Lines are grouped by resident and section: Incidents (the fall, who took it, who declined), Changes (for example Frau Huber drank 350 to 400 ml against her usual 1 l), Orders (Ibuprofen stopped, a blood-pressure order started), Open (post-fall observation, an unsigned Apixaban dose), Not documented (Paracetamol effect, no blood-pressure reading). Grok writes the Changes lines, so their wording varies.
5. **Proof.** Click a record label under any line. A sheet opens with the source: the report with author and time, the order with prescriber, the dose, the task or the incident timeline. Choose a name under **Sign off as** and press **Sign off**.
6. Optional pages: `/today` lists each person's due work, `/floor` colours the room of an active fall, `/residents` shows one card per resident and a "Record what you saw" form that the next briefing cites. The composer at the bottom right ("Ask about a resident or what happened") is the assistant. `/glasses?staff=staff-keller` is the G2 glasses card in a browser: send a fall, and while Anna Keller is being asked, a click accepts and a double click declines.

What needs keys that only the deployed app has:

- **Phone call (Mazed).** On the live URL each request also places a phone call through Mazed to a phone the team holds. The card shows "Calling …" and then "Talking with …". If nobody picks up, the request ends as no answer and the next nurse is asked. The station buttons keep working during the call, and the first answer counts. Without Mazed keys there is no call and the request waits on the station.
- **Langfuse trace.** Traces go to the team's Langfuse project, which needs the team's login. Without it, the same steps (tool calls, the decline, the second request) are on the station in the "Agent protocol" panel and the incident timeline.
- The deployed app also has `XAI_API_KEY`. Without it, roster rules pick who is asked; see [Run locally](#run-locally).

## Mazed voice agent

When the escalation agent asks a nurse to take a fall, CarePilot phones that nurse through Mazed. A nurse near a fall has busy hands and is not at a screen; a call needs neither ([research](docs/research/06-voice-alerting-and-mazed.md)).

1. [lib/integrations/voice.ts](lib/integrations/voice.ts) places the call with `POST https://api.mazed.ai/v1/calls` (the team's Mazed agent and the nurse's number).
2. The Mazed agent loads the request from `GET /api/voice/pending` and asks it in English, for example "Room 2, Frau Huber: fall signal. Can you take it?"
3. CarePilot reads the call and its live transcript from the Mazed API every 1.5 seconds. The station shows "Calling Anna Keller", then "Talking with Anna Keller" once she speaks.
4. A Grok call agent ([lib/agent/voice-judge.ts](lib/agent/voice-judge.ts), tools `read_call`, `record_answer`, `keep_listening`) decides from the nurse's own words whether she accepted or declined, and quotes them in the timeline. A decline starts the next escalation run, which calls the backup phone.
5. If Mazed reports the call failed, busy or unanswered, the timeline records Mazed's reason and the next nurse is asked. The station buttons work during the call, and the first answer counts.

Recorded on the live app on 18 December, with team members holding the phones for the invented nurses: in `inc-e4e042e4` Anna Keller answered "No." and was recorded as declined. The second call went out 3 seconds later, Markus Leitner said "Sure. I can take it.", and he owned the incident 72 seconds after the fall. Earlier runs: `inc-8d2ec316` (accepted), `inc-6884bc97` (declined, then the backup accepted), `inc-910b39a9` (accepted).

## What it does

**1. Escalation.** A simulated fall signal is stored and shown first. The escalation agent then asks one person at a time, following the roster: the nurse whose rooms include the fall's room, then the next nurse not yet asked, then the shift lead. A request says the room, the resident's name and the event, and nothing else. A decline, an unclear answer or 45 seconds without an answer starts the next step. If no nurse accepts, the incident is escalated to the shift lead, and anyone on shift can take it over on the station.

**2. Briefing.** For the incoming nurse, covering the last 12 hours by default, grouped by resident: incidents and who handled them, changes against that resident's own usual, doctor's orders started or stopped (shown as written), open items (tasks, unsigned doses), and what was not documented (an as-needed dose with no recorded effect, a monitoring order with no reading). Sign-off records who read it.

**3. Proof.** Every briefing line cites at least one record that exists in the store, and the station opens it with one click. Each agent step is written to a step log on the station, and to Langfuse when keys are set.

Safety rules and where the code enforces them:

| Rule | Enforced in |
|---|---|
| Only a person's explicit "accepted" assigns an incident; the first one wins | `recordResponse` and `takeOver` in [lib/incidents.ts](lib/incidents.ts). No agent tool can accept. A second answer to the same request returns 409 |
| Only a person closes an incident, and only after someone took it | `closeIncident` needs status `accepted` and a staff id. No agent tool closes |
| The event is stored before any model, voice or tracing call | `createIncidentFromEvent` runs inside the request; `runEscalation` runs in `after()` ([app/api/events/route.ts](app/api/events/route.ts)) |
| One handoff per agent run; never the shift lead, an unknown id or someone already asked | `claim()` and the checks in [lib/agent/escalation-tools.ts](lib/agent/escalation-tools.ts) |
| Descriptive wording, no diagnosis, score or treatment advice | Code-built lines are fixed templates ([lib/agent/briefing.ts](lib/agent/briefing.ts), [lib/checks/](lib/checks/)). The model prompts forbid diagnosis, scores and advice. A model line that cites an unknown id or no report is dropped (`acceptChangeLines`) |
| The voice agent says it is an AI in its first sentence | Instructions in [agent.py](src/hackathon_2026_agents/agent.py). The Mazed phone agent's prompt is configured in Mazed, not in this repository |
| A failed model never blocks the loop | Roster rules (`runBaselineEscalation`) and "as recorded" briefing lines (`recordedChangeLines`) take over |

## How it works

```mermaid
flowchart TD
  trigger["Fall signal<br/>station form, /trigger or scripts/ring-sim.mjs"] -->|"POST /api/events"| events["app/api/events<br/>store first, then respond"]
  events --> store[("lib/store.ts<br/>Upstash Redis or memory")]
  events -->|"after()"| agent["Escalation agent<br/>grok-4.7 with tools"]
  agent -->|"get_incident_context, list_on_duty_staff"| store
  agent -->|"request_handoff"| handoff{"One nurse asked"}
  agent -->|"hand_to_shift_lead"| lead["Shift lead<br/>status escalated"]
  handoff --> buttons["Station buttons<br/>Accept / Decline"]
  handoff --> phone["Mazed phone call<br/>call agent reads the transcript"]
  handoff --> glasses["G2 glasses<br/>/glasses"]
  buttons -->|"POST /api/incidents/[id]/responses"| answer["recordResponse<br/>lib/incidents.ts"]
  glasses -->|"POST /api/incidents/[id]/responses"| answer
  phone -->|"via voice"| answer
  answer --> store
  answer -->|"declined, unclear or no answer"| agent
  ui["Station UI<br/>/, /today, /floor, /residents"] -->|"POST /api/briefing"| briefing["Briefing<br/>code checks + grok-4.7 changes"]
  briefing --> store
  store -->|"GET /api/state and GET /api/incidents every second"| ui
  agent -.-> langfuse["Langfuse"]
  briefing -.-> langfuse
```

**Incident state machine.** [lib/incidents.ts](lib/incidents.ts). Status goes `open` → `requesting` (one pending request) → `accepted` → `closed`, or to `escalated` when the shift lead has it. An answer is `accepted`, `declined`, `unclear` or `no_answer`. Every write takes `withIncidentLock` from [lib/store.ts](lib/store.ts), so a late voice update cannot overwrite a decline. There is no server timer: `GET /api/incidents` and `GET /api/incidents/[id]` mark requests older than `REQUEST_TIMEOUT_SECONDS` (default 45) as `no_answer`, and [lib/agent/escalation-timeout.ts](lib/agent/escalation-timeout.ts) starts the next run.

**Escalation agent.** [lib/agent/escalation.ts](lib/agent/escalation.ts) (`runEscalation`) runs after the event and after every answer that is not an acceptance. [lib/agent/escalation-decide.ts](lib/agent/escalation-decide.ts) calls `generateText` on `grok-4.7` with low reasoning effort, required tool use, and a stop after 6 steps or after a decision tool. The tools in [lib/agent/escalation-tools.ts](lib/agent/escalation-tools.ts) are `get_incident_context`, `list_on_duty_staff`, `request_handoff` and `hand_to_shift_lead`. [lib/agent/escalation-baseline.ts](lib/agent/escalation-baseline.ts) decides by roster rules when the key is missing, the run throws, or the incident is still open afterwards, and the timeline says which path decided.

**Briefing.** [lib/agent/briefing.ts](lib/agent/briefing.ts) (`generateBriefing`) builds the incidents, open and orders lines in code, and adds [lib/checks/doses.ts](lib/checks/doses.ts) (unsigned doses, as-needed doses without effect) and [lib/checks/monitoring.ts](lib/checks/monitoring.ts) (monitoring orders without a matching report). [lib/agent/briefing-changes.ts](lib/agent/briefing-changes.ts) has Grok (medium effort) write the changes lines with the tools `list_reports` and `get_resident` and a structured output; a line is kept only when every cited id exists and one of them is a report. [components/briefing-view.tsx](components/briefing-view.tsx) and [components/source-record.tsx](components/source-record.tsx) show each line's sources.

**Resident chat and answers.** [app/api/chat/route.ts](app/api/chat/route.ts) streams Grok with the tools `lookup_resident`, `list_shift`, `list_incidents`, `list_reports`, `list_shift_work`, `get_briefing` and `record_observation`. A resident question returns a structured record from [lib/agent/resident-answer.ts](lib/agent/resident-answer.ts), newest note first, which [components/resident-answer.tsx](components/resident-answer.tsx) renders instead of the model's prose. Record ids in brackets become clickable labels ([components/assistant.tsx](components/assistant.tsx)). `record_observation` saves the nurse's words as a report. The form on `/residents` posts `POST /api/reports` with no model involved.

**Store.** [lib/store.ts](lib/store.ts) is the only module that reads or writes state: one key per collection under `carepilot:v1:`, Upstash Redis when `KV_REST_API_URL` or `UPSTASH_REDIS_REST_URL` is set, process memory otherwise. The first read loads [data/seed.ts](data/seed.ts) with timestamps relative to now. [lib/agent/protocol.ts](lib/agent/protocol.ts) writes the step log the station shows.

**Voice.** [lib/integrations/voice.ts](lib/integrations/voice.ts) (`startVoiceRequest`) runs after a request is stored. With `MAZED_APP_API_KEY` it places a call through the Mazed API: the first request of an incident rings `VOICE_ALERT_PHONE`, later ones `VOICE_ALERT_PHONE_2`. The Mazed agent reads the script from `GET /api/voice/pending`, a single row in [lib/integrations/voice-pending.ts](lib/integrations/voice-pending.ts). CarePilot polls the call for up to 55 seconds after dialing and again on every `GET /api/incidents`, shows Calling or Talking, and the call agent in [lib/agent/voice-judge.ts](lib/agent/voice-judge.ts) (Grok with `read_call`, `record_answer`, `keep_listening`) decides from the transcript whether the nurse accepted; without a model key, keyword rules in `voice.ts` decide. With `VOICE_MEET_FALLBACK=1` and no Mazed key, it dispatches the LiveKit worker instead and the station shows a LiveKit Meet link and QR code. If voice fails, the request stays answerable on the station.

**Tracing.** [instrumentation.ts](instrumentation.ts) registers the Langfuse span processor and the AI SDK integration when both Langfuse keys are set. `withTrace` in [lib/integrations/telemetry.ts](lib/integrations/telemetry.ts) groups escalation runs by incident id, briefings by briefing id and the chat as `floor-chat`; `flushTelemetry` runs in `after()`. Without keys both pass straight through.

**Glasses.** [glasses/src/main.ts](glasses/src/main.ts) and [glasses/src/card.ts](glasses/src/card.ts) are an Even Hub app for Even Realities G2. It polls `/api/incidents` and `/api/state` every 2 seconds and shows a card while the nurse from `?staff=` (default `staff-keller`) has a pending request. A tap accepts, a double tap declines; both post to the responses route. The build is committed in `public/glasses/` and served at `/glasses` ([next.config.ts](next.config.ts)). [scripts/ring-sim.mjs](scripts/ring-sim.mjs) posts a fall with simulated ring readings.

## Tech stack

| Technology | Used for | Where |
|---|---|---|
| Next.js 16.5.3 (App Router) | Pages, API route handlers, `after()` to run agents after the response | `app/`, [next.config.ts](next.config.ts) |
| React 19.3.1 | Station UI, 1-second polling | `components/`, [components/live-state.tsx](components/live-state.tsx) |
| Vercel AI SDK 7 (`ai`, `@ai-sdk/xai`, `@ai-sdk/react`) | Tool-calling runs and the chat stream | `lib/agent/`, [app/api/chat/route.ts](app/api/chat/route.ts), [components/assistant.tsx](components/assistant.tsx) |
| xAI Grok, model `grok-4.7` | Escalation, call agent and assistant (low reasoning effort), briefing changes (medium) | [lib/agent/models.ts](lib/agent/models.ts) |
| Zod 4 | Request bodies and tool inputs | [lib/schemas.ts](lib/schemas.ts) |
| Upstash Redis | State and the incident lock on Vercel | [lib/store.ts](lib/store.ts), [lib/integrations/voice-pending.ts](lib/integrations/voice-pending.ts) |
| Langfuse (OpenTelemetry) | Traces of model and tool runs | [instrumentation.ts](instrumentation.ts), [lib/integrations/telemetry.ts](lib/integrations/telemetry.ts) |
| Mazed | Outbound phone call and call transcript | [lib/integrations/voice.ts](lib/integrations/voice.ts), `app/api/voice/` |
| LiveKit with Mazed Percept-1 | Optional voice path via a Meet link; Python worker | [lib/integrations/voice.ts](lib/integrations/voice.ts), [agent.py](src/hackathon_2026_agents/agent.py) |
| Even Realities G2 (Even Hub SDK, Vite) | Glasses card with tap to accept | [glasses/](glasses/), `public/glasses/` |
| Tailwind CSS 4, `qrcode.react` | Styles, QR code for the Meet link | [app/globals.css](app/globals.css), [components/incident-panel.tsx](components/incident-panel.tsx) |
| Vercel, region `fra1` | Hosting | [vercel.json](vercel.json) |

## Run locally

Prerequisites: Node.js 20.9 or later (required by Next.js 16) and npm. Python 3.12 and [uv](https://docs.astral.sh/uv/) only for the voice worker.

```bash
cp .env.example .env.local
npm install
npm run dev            # http://localhost:3000
```

**With no keys at all**, the whole loop runs:

- State lives in process memory (`Store · memory`) and is lost when the dev server stops.
- Roster rules pick who is asked. The timeline says "No model key, so baseline rules decided the next step.", and the reasons read "Responsible for room 2." or "Next nurse on shift."
- No phone call starts. Each request is answered with the station buttons or the `/glasses` page, and times out after 45 seconds.
- The briefing has all sections. Changes lists each report in the window as "Recorded: …", citing that report.
- Source records, sign-off, take over, close, the observation form and the smoke script work.
- The assistant answers "The assistant needs a model key." because `POST /api/chat` returns 500.
- Nothing is traced.

**With only `XAI_API_KEY`**, Grok decides who is asked and writes the reason ("The model decided the next step."), Grok writes the Changes lines with citations, and the assistant works. State is still in memory, and there are no calls and no traces.

| Variable | Needed for | Without it |
|---|---|---|
| `XAI_API_KEY` | Grok in escalation, briefing changes, assistant, call agent | Roster rules, "Recorded:" lines, no assistant |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | Upstash Redis (set by the Vercel Upstash integration; `UPSTASH_REDIS_REST_URL`/`_TOKEN` also work) | Memory store |
| `CALLBACK_SECRET` | `x-carepilot-secret` check on voice answers and `/api/voice/*` | No check |
| `REQUEST_TIMEOUT_SECONDS` | Seconds before a pending request becomes `no_answer` | 45 |
| `CAREPILOT_BASE_URL` | Callback URL sent to the LiveKit worker | `https://$VERCEL_PROJECT_PRODUCTION_URL`, else `http://localhost:3000` |
| `CAREPILOT_PUBLIC_URL` | Public URL that receives the pending call row when this host is not reachable by Mazed | Same as the base URL |
| `LANGFUSE_PUBLIC_KEY`, `LANGFUSE_SECRET_KEY`, `LANGFUSE_BASE_URL` | Langfuse tracing (the base URL is read by the Langfuse SDK) | No traces |
| `MAZED_APP_API_KEY` | Outbound phone calls (`mz_…`) | No call; station buttons |
| `MAZED_AGENT_ID` | Mazed agent that makes the call (`prj_…`) | The team's agent id in `voice.ts` |
| `VOICE_ALERT_PHONE`, `VOICE_ALERT_PHONE_2` | E.164 numbers for the first ring and for later rings | Demo numbers hard-coded in `voice.ts` |
| `VOICE_MEET_FALLBACK` | `1` enables the LiveKit Meet link and QR code when `MAZED_APP_API_KEY` is empty | No LiveKit dispatch |
| `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` | Meet-link path and the Python worker | No Meet link |
| `MAZED_API_KEY` | Percept-1 in the Python worker (`mzd_…`) | Worker cannot start a voice session |
| `SIP_OUTBOUND_TRUNK_ID` | SIP dial in the Python worker, used only when the dispatch includes a phone number | No SIP dial |

**Glasses sub-app.** The built page already works at `/glasses?staff=staff-keller`. To change it, see [glasses/README.md](glasses/README.md). The Vite dev server proxies `/api` to port 3101:

```bash
npm run dev -- --port 3101       # CarePilot, in the repo root
cd glasses && npm install
npm run dev                      # http://localhost:5173/glasses/
npm run simulate                 # Even Hub simulator
npm run build                    # writes ../public/glasses/
```

**Python LiveKit worker.** Used only for the Meet-link path (`VOICE_MEET_FALLBACK=1`, no Mazed app key). It needs the `LIVEKIT_*` variables and `MAZED_API_KEY` in `.env.local`, and a LiveKit URL reachable from the internet. Run it from the repo root so it finds `.env.local`:

```bash
uv sync
uv run python src/hackathon_2026_agents/agent.py dev
```

## Check it

```bash
npm run check                                    # next typegen + tsc --noEmit, then eslint
node scripts/smoke.mjs                           # against http://localhost:3000
node scripts/smoke.mjs https://snappy-summit-9oeczfr.vercel.app
```

The smoke script resets the demo state first. Against the deployed URL that wipes the shared demo, and with Mazed keys set there it also places phone calls. It exits on the first failed check. It asserts that: the reset loads the seed; a malformed event is 400; a fall creates an incident and the same `eventId` returns it again; a first person is asked within 45 seconds; a decline is stored and a second answer to the same request is 409; a different person is asked next; closing before anyone took the incident is 409; the second person's accept assigns the incident; the briefing has lines, every line cites records that exist, and the fall is among them; sign-off works; the owner can close; a fall without a room is stored as location unknown; when everyone declines the incident goes to the shift lead; and the shift lead can take over.

## API

Shapes are in [lib/types.ts](lib/types.ts), request bodies in [lib/schemas.ts](lib/schemas.ts). Errors are `{ error }` with 400, 401, 404, 409 or 500.

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/state` | Whole floor plus `storeBackend`; the station polls it |
| POST | `/api/reset` | Wipe state and reload the seed relative to now |
| POST | `/api/events` | Store a simulated fall (idempotent by `eventId`), then start the escalation |
| GET | `/api/incidents` | All incidents; also checks a pending phone call and times out stale requests |
| GET | `/api/incidents/[id]` | One incident; also times out stale requests |
| POST | `/api/incidents/[id]/responses` | A person's answer to one request (`via` dashboard or voice) |
| POST | `/api/incidents/[id]/takeover` | A staff member takes the incident without being asked |
| POST | `/api/incidents/[id]/close` | A staff member closes an accepted incident |
| GET | `/api/briefing` | Latest briefing, or null |
| POST | `/api/briefing` | Generate and store a briefing (optional `since`) |
| POST | `/api/briefing/signoff` | A staff member signs off the latest briefing |
| POST | `/api/reports` | Store an observation typed on the station |
| POST | `/api/chat` | Assistant chat as an AI SDK UI message stream |
| GET, PUT | `/api/voice/pending` | Read or publish the pending phone handoff (script for the Mazed agent) |
| POST | `/api/voice/outcome` | Webhook to post an answer to the pending handoff. The live Mazed path does not use it; CarePilot reads the call transcript instead |

## Repository map

```text
app/                  Pages (/, /today, /floor, /residents, /trigger) and API routes (app/api/)
components/           Station UI: incident card, briefing, floor plan, today, residents, assistant
lib/                  Types, schemas, store, incident state machine, agents (lib/agent/),
                      briefing checks (lib/checks/), voice and tracing (lib/integrations/)
data/seed.ts          Invented floor: 3 residents, 3 staff, orders, doses, reports, one task
scripts/              smoke.mjs (end-to-end check), ring-sim.mjs (simulated ring fall)
glasses/              Even Realities G2 app (Vite); its build is committed in public/glasses/
public/               Inter font files and the built glasses app
src/hackathon_2026_agents/agent.py   Python LiveKit voice worker (Mazed Percept-1)
pyproject.toml, uv.lock, .python-version   Python worker dependencies
instrumentation.ts    Registers Langfuse tracing when keys are set
docs/                 PLAN.md, sessions/, coordination/, research/, stack/, agents/, vercel-url.txt
PRODUCT.md, DESIGN.md Product brief and visual system
.env.example          Environment variable names
AGENTS.md, .agents/, .grok/, .impeccable/, skills-lock.json, docs/agents/
                      AI coding-agent tooling; not part of the product
```

## How it was built

**Built with Grok Build.** Grok Build was a coding agent on this project: 25 of the 93 commits made during the event carry the `Co-authored-by: Grok Build` trailer (`git log --since=2026-12-18T11:00 --format=%b | grep -c "Grok Build"`). Its sessions followed [AGENTS.md](AGENTS.md) and used the skills linked in `.grok/skills/`.


Four AI coding sessions worked in parallel on `main`, each on one slice: incidents and escalation, profiles and briefing, station view and demo, voice and tracing. Each had a brief in [docs/sessions/](docs/sessions/) and kept a status file in [docs/coordination/](docs/coordination/) with what was done, what was blocked, requests to other sessions and additions to the shared contract. A planning session owned [docs/PLAN.md](docs/PLAN.md). [AGENTS.md](AGENTS.md) holds the sync loop: pull, build inside your own paths, `npm run check`, update the status file, commit and push.

The shared contract was [lib/types.ts](lib/types.ts), [lib/schemas.ts](lib/schemas.ts) and [lib/store.ts](lib/store.ts): sessions could add optional fields and functions but not change existing ones. Each slice replaced the inside of one seam that already had a working baseline (`runEscalation`, `generateBriefing`, `startVoiceRequest`, `withTrace`), so the loop ran end to end without a model from the start. Research behind the scope is in [docs/research/](docs/research/) (summary: [00-recommendations.md](docs/research/00-recommendations.md)); verified API notes for the installed library versions are in [docs/stack/](docs/stack/). The skills in `.agents/skills/` come from mattpocock/skills, pinned in `skills-lock.json`; `.grok/skills/` links them for Grok Build.

## Known limitations

- All data is invented, and the fall and its room are simulated. The ring is a script, not a sensor.
- One pending phone call at a time: the call row is a single key, so two simultaneous falls share it and the later script wins. Run one fall at a time.
- The first request of an incident rings one phone and every later request rings the backup phone, whoever is being asked.
- Voice is English only (Mazed Percept-1). The glasses card text is German, unlike the rest of the UI.
- The phone answer is read from the call transcript by Grok, or by keyword rules without a model key.
- Timeouts advance only when something polls `GET /api/incidents` or `GET /api/incidents/[id]` (the station every second, the glasses every 2 seconds). There is no server timer.
- No authentication. Anyone with the URL can reset, send falls, answer, take over and close. `CALLBACK_SECRET` only guards voice answers and `/api/voice/*`.
- The deployed demo state is shared by all visitors.
- Observations saved through the assistant are attributed to Anna Keller (`staff-keller`), whoever types them.
- The Python worker can dial over SIP, but the app's dispatch never includes a phone number, so that path is not reachable from the app.
