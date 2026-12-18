# Agent 2 status: profiles and briefing

Only Agent 2 writes this file. Everyone reads it after each pull.

## Now

A question about a resident renders the structured record, newest note first. `lookup_resident` includes every report, so a note saved on the station is the status and is not dropped for the chart.

## Decision

- 2026-12-18: The floor chat is the only place that was defined for an observation, and it saves only when Grok calls `record_observation`. That is not a person entering a status. The station gets a form: who writes, which resident, a category, and the person's own words. `POST /api/reports` stores it with `origin: "station"`. No score, no diagnosis. The next briefing cites it like any other report. The chat stays as the conversational path.

## Done

- Checks in code for unsigned doses, as-needed doses with no recorded effect, and monitoring orders with no matching report. They run inside `generateBriefing`.
- Grok writes the `changes` section (`lib/agent/briefing-changes.ts`). Each line must cite a real report. A bad id drops the line. Briefing runs go through `withTrace({ name: "briefing", sessionId })`.
- Without `XAI_API_KEY`, or when that run throws, the changes section lists each report in the window as recorded.
- Chat: `record_observation` saves the nurse's words with `origin: "chat"`, `authorId: "staff-keller"`. "Frau Novak ate only half her lunch" is on `GET /api/state`, and the next briefing cites that report. Chat runs go through `withTrace({ name: "chat", sessionId: "floor-chat" })`, and the route calls `flushTelemetry` in `after()`.
- Station form "What you saw" posts `POST /api/reports` (`origin: "station"`). Checked: Anna Keller on Frau Novak, intake, "Ate only half her supper." is stored. A blank body is 400, an unknown resident is 404.
- 2026-12-18: Asking about a resident no longer returns a paragraph of chart facts. `lookup_resident` returns a structured record (`lib/agent/resident-answer.ts`): `status` is the newest report, then the chart. The assistant renders that object (`components/resident-answer.tsx`) and does not show the model's retelling. A note such as "she is dead" leads, in red when the words change the situation. Incident, shift and briefing questions stay as short text, and that text has to lead with `status` when a lookup was used.

## Blocked

## Requests

None.

## Contract additions

- `ReportEntry.origin` may be `"station"` when a person typed the observation on the station.
- `ReportBody` in `lib/schemas.ts` is the body of `POST /api/reports`.

## For the README

### How the briefing is built

`POST /api/briefing` calls `generateBriefing`. The window defaults to the last 12 hours.

Lines from code, with no model:

- **incidents.** Each fall in the window, who took it, and who declined. Cites the incident.
- **open.** Open tasks, and scheduled doses that are due and still unsigned. An unsigned dose cites the dose and its order.
- **orders.** Doctor's orders started or stopped in the window, shown as written.
- **not_documented.** An as-needed dose given with no recorded effect (cites the dose and the order). An active monitoring order with no matching report since the later of the window start and the order's start. "Blood pressure" looks for a `vitals` report. "Fluid chart" looks for an `intake` report. The line cites the order. It says "since the order started" only when the order started inside the window.

Lines from the model:

- **changes.** Grok (`grok-4.7`, medium reasoning) writes one sentence per resident: what was recorded, and what is usual for that person. It can call `list_reports` (further back than the window, so a two-day trend is visible) and `get_resident`. The run is wrapped in `withTrace({ name: "briefing", sessionId: briefing.id })` and sends `telemetry: { functionId: "briefing" }`.

How sources are checked:

- Every line has at least one source, and every source id exists in the store.
- A model line is dropped when any id does not exist, or when it cites no report. If the resident id is not a resident, the line uses the resident on the cited report.

Without the model:

- If `XAI_API_KEY` is missing, or the run throws, Grok is not called. The changes section lists each report inside the window as recorded and cites that report. The other sections stay the same.

The floor chat saves an observation with `record_observation` before it answers. The report uses the nurse's words, `origin: "chat"`, and `authorId: "staff-keller"`. The next briefing cites it.

A person can also record what they saw without the model. On the station, under the briefing, they pick themselves, the resident and a category, and write the observation. `POST /api/reports` stores a report with `origin: "station"`. The next briefing cites it. This is a record of what was seen, not a clinical status or a score.
