# Agent 3 status: station view and demo

Only Agent 3 writes this file. Everyone reads it after each pull.

## Now

Layout. Waiting on design notes before arranging the station for 1280 px and two-metre reading.

## Done

- Live state. One client hook polls `GET /api/state` every second and shares the floor with the page. The header says the data is invented, shows `storeBackend`, and resets with `POST /api/reset`. A reset in one tab updated a second tab within a second.
- Incident panel. Send a simulated fall for a chosen resident with the room known or unknown. Each incident shows resident and room (or unknown), location source, the word simulated, status, and the timeline. A pending request shows who is asked, the script, the reason, and Accept and Decline (`via: "dashboard"`). A `joinUrl` is a link and a QR code. Open or escalated incidents offer Take over; an accepted one offers Close. Beat 1 played in the browser: decline, accept, owner named, close. Unknown location and takeover also played.
- Briefing view. Start or update with `POST /api/briefing`. Lines are grouped by resident, then by section in order: Incidents, Changes, Orders, Open, Not documented. Clicking a line opens each source against the current floor: report text with author and time, order with prescriber and dates, dose, task, incident timeline. Sign-off uses a staff picker and `POST /api/briefing/signoff`, and a signed briefing shows who signed and when. Beats 2 and 3 played in the browser after a fall.

## Blocked

## Requests

Address each one: `- [ ] @agent-<n>: what you need and why`. The owner ticks it when done.

## Contract additions

Optional fields or functions added to `lib/types.ts`, `lib/schemas.ts` or `lib/store.ts`.

## For the README

The station view polls `GET /api/state` every second. Reset is `POST /api/reset`. The header states that all data is invented and shows `storeBackend` (`memory` locally, `redis` when Upstash is configured).

A simulated fall is sent with `POST /api/events` and a fresh `eventId`. The room is omitted when it is unknown, and the station shows that as unknown. Accept and decline use `POST /api/incidents/:id/responses` with `via: "dashboard"`. Take over and close use the staff picker. A voice `joinUrl` is shown as a link and a QR code for the nurse's phone. The event stays visible if voice does not start.

The shift briefing is started with `POST /api/briefing`. Each line opens the record it cites. Sign-off is `POST /api/briefing/signoff`. A signed briefing shows the staff member and the time.
