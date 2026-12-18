---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: ["app/residents/page.tsx","app/layout.tsx","app/today/page.tsx","app/floor/page.tsx","app/trigger/page.tsx"]
---

# Station

## Scope

Operate. The CarePilot web app: Station (incident and briefing), Today (the Dienstplan), Floor plan, Residents (profiles and what you saw), the phone trigger, and the CarePilot assistant on every page. The video frame and the page a driver uses at 1280 px.

## Audience

Whoever watches the demo video; a live room demo is not committed. The driver sends a fall, answers, opens a source, signs off, and asks the assistant about a resident or what happened.

## Job

Make the three beats obvious: who was asked, who owns the incident, what the briefing says, which record a line came from. The assistant answers questions about residents, incidents, the shift and the briefing from the records, and cites them.

## Constraints

Invented data is said on screen. English. A fall is simulated. Unknown location is "unknown". Poll `GET /api/state` and `GET /api/incidents` every second. No horizontal scroll at 1280 px. Navigation takes more day-to-day views without a redesign. Light appearance only (user's choice, tuned for the video).

## Direction contract

THESIS: CarePilot reads as an Apple app on the station laptop. Every view is the same system (sidebar, large title, inset grouped sections, one tint), so the only thing that changes from screen to screen is state: who was asked, who has it, which record a line came from. It refuses the themed booklet costume of the previous look, and the grey admin grid with coloured status pills.

OWN-WORLD: Apple HIG, light. System grouped background #F2F2F7, white inset groups with 12 px corners and hairline separators instead of borders, and a sidebar with line icons in the manner of SF Symbols. SF Pro on Apple devices, bundled Inter elsewhere, on the HIG text-style ramp (Large Title 34, Title 1 28, Title 2 22, Title 3 20, Headline and Body 17, Callout 16, Subheadline 15, Footnote 13, Caption 12). One tint, teal #008299, marks every interactive element: prominent buttons, links, record tokens, sidebar selection. System colours carry state only: orange asking, green taken, red declined, escalated or overdue. Record sources are tinted capsule tokens. Only floating things lift: the assistant capsule and inspector, and popovers.

STORY: The viewer sees Frau Huber, room 2, and an orange "Asking Markus Leitner". They accept on his behalf with the one filled button. A briefing token opens its record inline while the rest dims. They ask the assistant what happened; its answer carries a token for every record it used.

FIRST VIEWPORT: Sidebar: CarePilot app tile, Station · Today · Floor plan · Residents, and at its foot live status, store, the invented-data note and Reset. Content: Large Title "Station". Left: the send-fall row, then the incident group (name at 28 px, orange status, roster rows, the request with Accept filled, agent steps, timeline). Right: the Shift briefing group, sticky; resident sections, tokens at line ends, sign-off at the foot. The Ask CarePilot capsule sits bottom right on every page and opens into a trailing inspector.

FORM: Apple Human Interface Guidelines, iPadOS/macOS sidebar app, pinned by the user ("the direction of the apple human interface guidelines"), with sidebar, teal tint and light only confirmed in the question round. Reference products: Health, Reminders and Mail on iPad. seed: none (pinned)

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, and DESIGN.md.
