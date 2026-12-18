# Agent 3: station view and demo

You build what the jury sees: the station view that shows an incident moving from signal to acceptance, the shift briefing with a source behind every line, and the README that explains it.

**Read first:** `AGENTS.md` (sync loop, ownership), `docs/PLAN.md` (the three beats, the API table, the product rules), `docs/stack/nextjs-ai-sdk.md` section 4, then `lib/types.ts`, `components/resident-profiles.tsx` and `components/floor-chat.tsx`.

## Your paths

- `app/page.tsx`, `app/layout.tsx`, `app/globals.css`, new pages `app/**/page.tsx`
- `components/**`, `public/**`
- `README.md`
- `docs/coordination/agent-3.md`

## Fixed contract

- You read and write state only through the routes in `docs/PLAN.md`. Types come from `lib/types.ts`.
- Live data: client components that fetch with `cache: "no-store"`. The stack notes explain what Cache Components forbids in pages.
- The API works today with baseline logic, so every view can be built and tested now. Other sessions improve what the routes return; the shapes stay.

## Checklist

Work top to bottom. Run the sync loop from `AGENTS.md` after each item.

1. **Live state.** One client hook polls `GET /api/state` every second and shares the `World` with the page. The page header says the data is invented, shows `storeBackend`, and has a reset button (`POST /api/reset`).

   Done when: resetting in one browser tab updates a second tab within two seconds.

2. **Incident panel.** A control sends a fall for a chosen resident, with the room known or unknown (`POST /api/events` with a fresh `eventId`). Each incident shows: resident and room, the location source, the word "simulated", status, and the timeline. The pending request shows who is asked, the `script`, the `reason`, and Accept and Decline buttons (`POST .../responses` with `via: "dashboard"`). When the request has a `joinUrl`, show it as a link and a QR code for the nurse's phone. An `open` or `escalated` incident offers "Take over" with a staff picker; an `accepted` one offers "Close".

   Done when: you can play beat 1 in the browser: send the fall, decline as the first nurse, accept as the second, see the second nurse named as owner, then close.

3. **Briefing view.** A button starts the briefing (`POST /api/briefing`). Lines are grouped by resident, then by section in this order: `incidents`, `changes`, `orders`, `open`, `not_documented`, with plain section titles. Clicking a line opens its sources: resolve each `SourceRef` against the `World` and show the record (report text with author and time, order with prescriber and dates, dose, task, incident timeline). A staff picker and a sign-off button call `POST /api/briefing/signoff`; a signed briefing shows who signed and when.

   Done when: you can play beats 2 and 3 in the browser: start the briefing after a fall, open the source of a line, sign off.

4. **Layout.** Keep the resident profiles and the chat on the page. Order for the demo: incidents first, briefing second, profiles and chat below or in a side column. It must work on a laptop at 1280 px wide and be legible from two metres.

   Done when: the three beats fit without horizontal scrolling at 1280 px.

5. **Phone trigger.** A page `/trigger` with one large button that sends the fall for Frau Huber, room 2, and shows the result. It is opened on a phone against the Vercel URL.

   Done when: pressing it on a phone makes the incident appear on the laptop.

6. **README for the jury.** One-line pitch, links to the live URL and the demo video, then: how it runs from trigger to result, which decisions and tools the agents have, how failures are handled, where a person is in the loop, why this model, what is simulated, how Grok Build was used and the share of agent-written code. Take the agent sections from `docs/coordination/agent-1.md`, `agent-2.md` and `agent-4.md` once they exist. Keep the run instructions. Follow the product rules in `docs/PLAN.md` for wording.

   Done when: someone who has only the README can say what happens in each beat and what is simulated.

## Checks

- `npm run check` before every commit, `npm run build` after items 2 and 3.
- Open the page in a browser and play the beats after every item. `node scripts/smoke.mjs` fills the state with two incidents and a briefing if you need data.

## Leave alone

API routes and everything under `lib/`. If a view needs a field the API lacks, write a request to the owning agent in your status file and build against the field as optional.
