---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: ["app/residents/page.tsx","app/layout.tsx"]
---

# Station

## Scope

Operate. The CarePilot web app: Station (incident and briefing) and Residents (profiles and what you saw), with the CarePilot assistant on every page. The video frame and the page a driver uses at 1280 px.

## Audience

Whoever watches the demo video; a live room demo is not committed. The driver sends a fall, answers, opens a source, signs off, and asks the assistant about a resident or what happened.

## Job

Make the three beats obvious: who was asked, who owns the incident, what the briefing says, which record a line came from. The assistant answers questions about residents, incidents, the shift and the briefing from the records, and cites them.

## Constraints

Invented data is said on screen. English. A fall is simulated. Unknown location is "unknown". Profiles and the observation form stay; the floor chat lives on as the assistant, visible on every page. Poll `GET /api/state` and `GET /api/incidents` every second. No horizontal scroll at 1280 px. Navigation must take more day-to-day views later (floor plan, more lists) without a redesign.

## Direction contract

THESIS: Every fact on the floor carries its label, the way each entry in the yellow vaccination booklet carries its batch sticker and a signature; the assistant answers with the same labels. Refuses the grey admin grid with status pills and a chat bubble bolted on.

OWN-WORLD: Booklet-yellow shell (top bar, assistant composer and header), warm-grey ground, white entry cards in three plies only: ground, card, sheet. Ink-black Figtree; record codes in Red Hat Mono on peel-off batch labels: white, 1 px ink rule, 4 px radius, a one-pixel lift. Ink blue for the primary action, green for accepted, vermilion for declined and the shift lead. Five-step type scale on a 4 px grid. The latest decline or accept stays tinted until the next change.

STORY: The viewer sees Frau Huber, room 2, and that Markus Leitner has not answered. They accept on his behalf. A briefing label lifts its record as a sheet while the rest dims. They ask the assistant what happened; its answer carries labels for every record it used.

FIRST VIEWPORT: Yellow bar: CarePilot, a Station/Residents segmented control, invented-data note, live time, store label, Reset. Left: send-fall row, then the incident card with the name at 34 px, status, roster of three, the open ask with Accept as the primary action, timeline. Right: the briefing, sticky, lines grouped by resident and section, labels at line ends, sign-off pinned. The Ask CarePilot composer sits bottom right on every page and opens upward into a sheet.

FORM: The yellow vaccination booklet, position 3 of the grounded list. seed:21186291c08336b2

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, and DESIGN.md.
