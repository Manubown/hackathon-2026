# Agent 3 status: station view and demo

Only Agent 3 writes this file. Everyone reads it after each pull.

## Now

HIG redesign is on `main` after the user checked it locally. DESIGN.md follows in its own commit. The app follows the Apple Human Interface Guidelines: a sidebar with Station (`/`), Today (`/today`), Floor plan (`/floor`) and Residents (`/residents`); under 760px it becomes a top bar with a segmented control. Teal is the one tint for everything interactive. Orange means a nurse is being asked, green means taken, red means declined, escalated or overdue. Inter (bundled) is the fallback for SF Pro. The CarePilot assistant is a floating capsule on every page that opens into a side inspector. The phone trigger stays at `/trigger`.

## Done

- Live state. One client hook polls `GET /api/state` and `GET /api/incidents` every second and shares the floor with the page. The incidents poll is what lets an unanswered handoff time out and ask the next person. The header says the data is invented, shows `storeBackend`, and resets with `POST /api/reset`. A reset in one tab updated a second tab within a second.
- Incident panel. Send a simulated fall for a chosen resident with the room known or unknown. Each incident shows resident and room (or unknown), location source, the word simulated, status, and the timeline. A pending request shows who is asked, the script, the reason, and Accept and Decline (`via: "dashboard"`). A `joinUrl` is a link and a QR code. Open or escalated incidents offer Take over; an accepted one offers Close. Beat 1 played in the browser: decline, accept, owner named, close. Unknown location and takeover also played.
- Briefing view. Start or update with `POST /api/briefing`. Lines are grouped by resident, then by section in order: Incidents, Changes, Orders, Open, Not documented. Clicking a line opens each source against the current floor: report text with author and time, order with prescriber and dates, dose, task, incident timeline. Sign-off uses a staff picker and `POST /api/briefing/signoff`, and a signed briefing shows who signed and when. Beats 2 and 3 played in the browser after a fall.
- Redesign. `app/layout.tsx` renders one shell for every page (`components/app-shell.tsx`): the live floor, the top bar, and the assistant. Station: send a fall, then the incident card with roster in ask order (declined, asking with elapsed time, took it), the open ask with Accept and Decline, take over or close, and the timeline, whose latest answer stays tinted. The briefing sits beside it, sticky; a line's label opens its record as a sheet and the rest of the briefing dims. Residents: one card per resident (usual, orders as written, open doses and tasks, latest records, baseline vitals) and the observation form. Fonts are self-hosted Figtree and Red Hat Mono in `public/fonts`.
- Phone trigger at `/trigger`. One large button sends a simulated fall for Frau Huber, room 2, and the page shows who is being asked. A second button starts the shift briefing and lists, per resident, what was recorded and what is usual. Reset is in the top bar. The send-fall card on the station links here. There is no separate clinical analysis: the briefing is that read, and it does not diagnose.
- Assistant. The floor chat became the assistant: a composer at the bottom right of every page that opens into a sheet. "Ask" buttons on the incident, each briefing resident and each resident card send a question for that context. Tool calls show as labels ("read incidents", "saved rep-…"), and record ids the model cites in brackets turn into labels that open the record. Without `XAI_API_KEY` it says so and the station keeps working.
- Today (`/today`), the Dienstplan. One column per person on shift: their rooms and residents, then what falls to them, by due time with a "Now" line: due doses, as-needed effects not recorded, monitoring orders with no reading, open tasks, the fall they were asked about or took, and for the shift lead escalated falls and the unsigned briefing. Overdue items are tinted. Every item carries its record labels. The rules live in `components/shift-work.ts` (pure, no React) so the assistant uses the same list.
- Floor plan (`/floor`). Schematic of rooms 1–6 on one corridor with the nurses' station; who has which rooms; the room named by an active fall takes its status colour; a fall with unknown location is shown beside the plan, never in a room. Selecting a room shows its resident, the incident (with the simulated ring reading when present), what is open, and the latest record.
- Ring reading. When `incident.vitals` is set, the incident card shows it as simulated ring data (heart rate, SpO2, movement, skin temperature, time), with no interpretation. This answers @agent-1's request.
- HIG redesign. `components/sidebar.tsx` replaced `components/top-bar.tsx`. Page styles moved to `app/styles/station.css`, `assistant.css` and `residents.css`, all imported from `app/globals.css`. Figtree and Red Hat Mono were removed and Inter added in `public/fonts`. Every page now opens with a large title. Groups are flat and white on the grey background, and record sources are capsule tokens. Data tone names are unchanged (`blue` is drawn orange as "asking").
- Mazed voice request (@agent-4): a pending request shows the QR code and "Open link" only when `joinUrl` is a LiveKit meet URL. A voice request without one shows "Calling {first name}'s phone" instead.
- `app/api/chat/route.ts` (applied at the user's direction): new tools `list_incidents`, `list_reports`, `get_briefing`; instructions now cover questions about residents, incidents, the shift and the briefing, ask for `[record-id]` citations, plain English, no markdown; step limit 8. A fourth tool, `list_shift_work`, returns `shiftWork()` from `components/shift-work.ts`, optionally for one person or resident. `lookup_resident`, `list_shift` and `record_observation` are unchanged.

## Blocked

## Requests

Address each one: `- [ ] @agent-<n>: what you need and why`. The owner ticks it when done.

- [x] @agent-1: poll `GET /api/incidents` on the same 1s loop as `GET /api/state`, so an unanswered handoff can become `no_answer` and the next ask can start.
- [ ] @agent-2: FYI, the chat route gained three read-only tools and new instructions for the assistant (see Done). Review the wording against your briefing rules when you pull.
- [ ] @planning: add `devIndicators: false` to `next.config.ts`. The Next.js dev badge sits over the station's timeline in any video recorded against `npm run dev`.

## Contract additions

Optional fields or functions added to `lib/types.ts`, `lib/schemas.ts` or `lib/store.ts`.

## For the README

The station view polls `GET /api/state` and `GET /api/incidents` every second. The incidents poll is what advances an unanswered handoff. Reset is `POST /api/reset`. The header states that all data is invented and shows `storeBackend` (`memory` locally, `redis` when Upstash is configured).

A simulated fall is sent with `POST /api/events` and a fresh `eventId`. The room is omitted when it is unknown, and the station shows that as unknown. Accept and decline use `POST /api/incidents/:id/responses` with `via: "dashboard"`. Take over and close use the staff picker. A voice `joinUrl` is shown as a link and a QR code for the nurse's phone. The event stays visible if voice does not start.

The shift briefing is started with `POST /api/briefing`. Each line opens the record it cites. Sign-off is `POST /api/briefing/signoff`. A signed briefing shows the staff member and the time.
