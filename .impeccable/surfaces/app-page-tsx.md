---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: []
---

# Station view

## Scope

Operate. The video frame of the station, and the page a driver uses at 1280 px.

## Audience

Whoever watches the demo video. A live room demo is not committed. The driver sends a fall, answers, opens a source, and signs off.

## Job

Make the three beats obvious: who was asked, who owns the incident, what the briefing says, which record a line came from.

## Constraints

Invented data is said on screen. English. A fall is simulated. Unknown location is "unknown". Profiles and chat stay. Poll `GET /api/state` and `GET /api/incidents` every second. No horizontal scroll at 1280 px.

## Direction contract

THESIS: The incident is a column of stamps, and the unanswered ask is an empty slot. Refuses the teal card grid with a status pill.

OWN-WORLD: Violet ink pad as the shell, blue card as the ground, black-violet type. Rules are full borders, not side bars. Status is a size step. The signature is the measured punch column: time, actor, text. Pending is a dashed empty slot in full ink. Completed stamps are quieter violet, not grey. Resident facts stay the card colour.

STORY: The viewer sees Frau Huber, room 2, and that Markus has not answered. They accept or decline in that slot. A briefing line opens the record, with a code they can point at.

FIRST VIEWPORT: Violet header across the width: CarePilot, invented-data line, storeBackend, Reset. Below, two columns. Left, the incident name at display size, ASKING at the next size, then the punch column and the empty slot with Accept and Decline. Right, the briefing, lines with codes. Profiles and chat sit under that, smaller. Primary action is Accept in the empty slot.

FORM: Time card, position 7 of the grounded list, built as a modern station rather than a clock costume. seed:abe4137e72621731

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.
