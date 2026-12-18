---
name: CarePilot
description: The yellow booklet for a care-home floor. Every fact carries its label.
colors:
  yellow: "#f5cb2e"
  on-yellow: "#3b3510"
  ink: "#1c1b18"
  ink-hover: "#36342e"
  ink-2: "#55524a"
  ink-3: "#6b675d"
  ground: "#eeede8"
  card: "#ffffff"
  well: "#f6f5f1"
  rule: "#e3e1da"
  rule-strong: "rgba(28, 27, 24, 0.22)"
  blue: "#2d4fd6"
  blue-hover: "#2442b8"
  blue-tint: "#ecf0fd"
  green: "#1d7a49"
  green-tint: "#e4f3ea"
  red: "#b83a1c"
  red-tint: "#fbeae5"
typography:
  display:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "34px"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "24px"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  card-title:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "24px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 700
    lineHeight: 1.5
    letterSpacing: "-0.01em"
  script:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 500
    lineHeight: 1.4
  body:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "tnum"
  body-strong:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1.5
    fontFeature: "tnum"
  label:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1.5
    fontFeature: "tnum"
  record-code:
    fontFamily: "Red Hat Mono, ui-monospace, monospace"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1.5
  record-kind:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1
rounded:
  label: "4px"
  field: "10px"
  control: "12px"
  panel: "14px"
  card: "18px"
  dock: "22px"
  pill: "999px"
spacing:
  hair: "4px"
  label-gap: "6px"
  tight: "8px"
  inline: "10px"
  cluster: "12px"
  stack: "16px"
  panel: "20px"
  gutter: "24px"
  card-inset: "28px"
  gutter-phone: "14px"
components:
  top-bar:
    backgroundColor: "{colors.yellow}"
    textColor: "{colors.ink}"
    height: "64px"
    padding: "0 24px"
  nav-segmented:
    backgroundColor: "rgba(28, 27, 24, 0.1)"
    rounded: "{rounded.control}"
    padding: "3px"
  nav-segment:
    backgroundColor: "transparent"
    textColor: "{colors.on-yellow}"
    rounded: "9px"
    padding: "6px 20px"
  nav-segment-hover:
    backgroundColor: "rgba(255, 255, 255, 0.45)"
    textColor: "{colors.ink}"
  nav-segment-active:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
  button:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "40px"
  button-hover:
    backgroundColor: "{colors.well}"
  button-primary:
    backgroundColor: "{colors.blue}"
    textColor: "{colors.card}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "40px"
  button-primary-hover:
    backgroundColor: "{colors.blue-hover}"
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.card}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "40px"
  button-ink-hover:
    backgroundColor: "{colors.ink-hover}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
  button-ghost-hover:
    backgroundColor: "{colors.well}"
  button-lg:
    rounded: "{rounded.panel}"
    padding: "0 22px"
    height: "48px"
  button-sm:
    typography: "{typography.label}"
    rounded: "{rounded.field}"
    padding: "0 12px"
    height: "32px"
  button-icon:
    rounded: "{rounded.pill}"
    size: "36px"
  input:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.field}"
    padding: "0 12px"
    height: "40px"
  textarea:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.field}"
    padding: "10px 12px"
    height: "104px"
  switch:
    backgroundColor: "#cfccc3"
    rounded: "13px"
    width: "42px"
    height: "26px"
  switch-on:
    backgroundColor: "{colors.green}"
  record-label:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    typography: "{typography.record-code}"
    rounded: "{rounded.label}"
    padding: "1px 7px"
  record-label-open:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.card}"
  record-label-room:
    rounded: "{rounded.label}"
    padding: "3px 9px"
  choice-chip:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "6px 12px"
  choice-chip-selected:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.card}"
  suggestion-chip:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "7px 12px"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "24px 28px"
  panel-ask:
    backgroundColor: "{colors.blue-tint}"
    rounded: "{rounded.panel}"
    padding: "20px"
  panel-owner:
    backgroundColor: "{colors.green-tint}"
    rounded: "{rounded.panel}"
    padding: "20px"
  panel-lead:
    backgroundColor: "{colors.red-tint}"
    rounded: "{rounded.panel}"
    padding: "20px"
  panel-wait:
    backgroundColor: "{colors.well}"
    rounded: "{rounded.panel}"
    padding: "20px"
  roster-person:
    backgroundColor: "{colors.well}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "10px 12px"
  roster-person-asking:
    backgroundColor: "{colors.blue-tint}"
    textColor: "{colors.blue}"
  roster-person-accepted:
    backgroundColor: "{colors.green-tint}"
    textColor: "{colors.green}"
  roster-person-declined-latest:
    backgroundColor: "{colors.red-tint}"
    textColor: "{colors.red}"
  avatar:
    backgroundColor: "#e2e0d8"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    size: "38px"
  sheet:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "14px 16px"
  signature:
    textColor: "{colors.ink}"
    typography: "{typography.body-strong}"
    padding: "0 0 8px"
  signature-meta:
    textColor: "{colors.ink-2}"
    typography: "{typography.label}"
  signature-signed:
    textColor: "{colors.green}"
  timeline-actor:
    textColor: "{colors.ink-2}"
    typography: "{typography.label}"
    width: "112px"
  vital:
    backgroundColor: "{colors.well}"
    rounded: "{rounded.field}"
    padding: "8px 10px"
  alert:
    backgroundColor: "{colors.red-tint}"
    textColor: "{colors.red}"
    rounded: "{rounded.field}"
    padding: "10px 14px"
  confirmation:
    backgroundColor: "{colors.green-tint}"
    textColor: "{colors.green}"
    rounded: "{rounded.field}"
    padding: "10px 14px"
  banner:
    backgroundColor: "{colors.red-tint}"
    textColor: "{colors.red}"
    padding: "10px 24px"
  assistant-dock:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.dock}"
    width: "460px"
    height: "64px"
  assistant-header:
    backgroundColor: "{colors.yellow}"
    textColor: "{colors.ink}"
    padding: "16px 16px 14px 20px"
  composer:
    backgroundColor: "{colors.yellow}"
    height: "64px"
    padding: "10px 12px"
  composer-field:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.pill}"
    padding: "0 4px 0 16px"
    height: "44px"
  message-question:
    textColor: "{colors.ink}"
    typography: "{typography.body-strong}"
    padding: "14px 0 0"
  message-answer:
    textColor: "{colors.ink}"
    typography: "{typography.body}"
---

# Design System: CarePilot

## Overview

**Creative North Star: "The Yellow Booklet"**

CarePilot is drawn after the yellow vaccination booklet: a warm yellow cover, plain white pages, and every entry carrying a peel-off batch sticker and a signature. The system turns that object into a tool for a care-home floor. The shell is booklet yellow, the work sits on white cards over a warm-grey ground, and every recorded fact on screen (an incident, a briefing line, an assistant answer) carries a small label naming the record it came from. The label is the system's mark, and it opens the record it names. Where a person acts (taking an incident, signing a briefing), their name stands on a ruled line, the way a signature does in the booklet.

The feel is welcoming, friendly and card-based, Apple-adjacent in its softness: big nested radii, a segmented control, a pill-shaped composer, one quiet family of warm neutrals. It is never glossy. Depth has three plies only, colour is reserved for state, and yellow is the cover, never the content. Density is calm: a five-step type scale, generous card insets, and status set large enough to read from about two metres at 1280 px.

The user rejected cold grey hospital software and AI hype (glows, gradients, sparkles). The direction also refused the grey admin grid with status pills and a chat bubble bolted on: the assistant belongs to the booklet, with a yellow composer on every page and labels in its answers.

**Key Characteristics:**
- Booklet-yellow shell (top bar, assistant header and composer) over a warm-grey ground with white cards.
- A batch label on every record code: sentence-case kind and mono code, 1 px ink rule, 4 px corners, a one-pixel lift.
- A signature row where a person takes or signs: the name on a ruled line.
- Three plies: ground, card, sheet.
- Colour is state: blue asks, green takes, vermilion declines or escalates.
- Figtree in five steps; Red Hat Mono only for record codes.
- The assistant docks bottom right on every page and opens upward into a sheet.
- Motion is short and settling (ease-out), and collapses entirely under reduced motion.

## Colors

Warm paper and ink under a yellow cover, with three state colours that each mean one thing.

### Primary
- **Booklet Yellow** (yellow): the cover. The top bar, the assistant header, the composer band, and text selection. Primary text on it is Booklet Ink.
- **Cover Olive** (on-yellow): secondary text on yellow: the brand tagline, top-bar meta, inactive segments, the assistant subtitle.

### Secondary
- **Ask Blue** (blue): the action colour. The open ask (status line, asked roster tile, its avatar), the one button that answers it, links, the 3 px focus ring and the text caret. Hover deepens to **Ask Blue Pressed** (blue-hover).
- **Ask Wash** (blue-tint): the open-ask panel, the asked roster tile, and the default notice row on a resident profile.

### Tertiary
- **Accept Green** (green): taken and done. The accepted roster tile and its avatar, the "Taken by" status, the signature and rule of a signed briefing, the Live dot, a switch that is on, a saved confirmation.
- **Accept Wash** (green-tint): the owner panel, the accepted roster tile, the latest accept in the timeline, the confirmation box.
- **Vermilion** (red): declined, escalated to the shift lead, offline, and errors.
- **Vermilion Wash** (red-tint): the escalation panel, the latest decline in the roster and timeline, alerts and the error banner.

### Neutral
- **Booklet Ink** (ink): warm near-black for all primary text, the ink button, the selected choice chip, an opened label. Hover lifts to **Ink Hover** (ink-hover).
- **Faded Ink** (ink-2): secondary text: meta lines, field labels, briefing section names, timeline actors, signature meta, record meta, muted sentences.
- **Pencil Grey** (ink-3): tertiary text: placeholders, timeline times, a label's kind, the room after a resident's name, the thinking dots.
- **Desk Grey** (ground): the warm grey the cards sit on.
- **Page White** (card): cards, sheets, controls, labels, the assistant dock.
- **Well Paper** (well): inset fills inside a card: roster tiles, vitals, the waiting panel, the briefing sign-off band, hover fills.
- **Page Rule** (rule): hairlines between briefing lines, timeline rows and records.
- **Control Rule** (rule-strong): the 1 px border of buttons, inputs, selects and chips; it darkens to 36 to 40 % ink on hover.

### Named Rules
**The Cover Rule.** Yellow is the booklet's cover: the top bar, the assistant header and composer, text selection. It never fills a card, a button, a panel or a state.

**The One Meaning Rule.** Blue is a question waiting and the one action that answers it; green is taken; vermilion is declined or escalated. No state colour decorates, and no two share a meaning.

**The Latest Answer Rule.** The most recent decline or accept stays washed (Vermilion Wash or Accept Wash) in the roster and the timeline until the next change; earlier answers return to plain rows.

## Typography

**Display Font:** Figtree (self-hosted variable, 300 to 900, with system-ui)
**Body Font:** Figtree
**Label/Mono Font:** Red Hat Mono (self-hosted variable, 300 to 700, with ui-monospace), record codes only

**Character:** Figtree is round and open, friendly without being cute; it is set tight and heavy at the top (800, negative tracking) and plain in the body. Red Hat Mono is the printed batch code, and appears only where a record is named. Tabular figures are on everywhere, so clocks and counts hold still.

### Hierarchy
- **Display** (800, 34px, 1.1, -0.025em): the incident title, "Frau Huber · Room 2". One per page.
- **Headline** (800, 24px, 1.2, -0.02em): page titles and resident names on profiles. Card titles ("Shift briefing", "Record what you saw") take the same size at 700.
- **Title** (700, 19px, -0.01em): panel titles, resident names in the briefing, the status line, empty-state headings. The brand name uses 19px at 800. The ask script ("Room 2, Frau Huber: fall signal. Can you take it?") uses 19px at 500 with 1.4 leading, so it reads as speech rather than as a heading.
- **Body** (400, 16px, 1.5): briefing lines (1.45), timeline text, record text, inputs. **Body strong** (600, 16px, no tracking) carries button and segment text, the signature name and the assistant's questions: proof, not a headline.
- **Label** (600, 13px): field labels, meta lines, top-bar meta, small buttons, chips, times, briefing section names, timeline actors, signature meta.
- **Record code** (Red Hat Mono 500, 13px, 1.5) after its **record kind** (Figtree 600, 13px, sentence case, Pencil Grey): inside the batch label only. The "/" key hint uses the same 13px mono.

### Named Rules
**The Five Steps Rule.** Every size is 13, 16, 19, 24 or 34 px, in both faces. The batch label and the key hint sit on the 13 px step; nothing is set off the scale.

**The Mono Means Record Rule.** Red Hat Mono appears only on the record code inside a batch label and on the "/" key hint. Names, actors, times and numbers in sentences stay in Figtree with tabular figures.

**The Sentence Case Rule.** All text is in sentence case, the record kind included. There is no uppercase or tracked-out text anywhere in the system.

## Layout

The shell is a sticky 64 px yellow top bar, an error banner that sticks beneath it when the floor is offline, and the assistant docked bottom right on every page. The page is centred at up to 1600 px with a 24 px gutter, 20 px of top padding, and bottom padding of the dock's height plus 40 px, so the dock never covers the last row.

Work and reference sit side by side in a 7 : 5 split with a 20 px gap. The left column is a stack of cards with 16 px between them: the work in progress (the send-fall row, the incident, closed incidents; on Residents, the page head of title and count, then the profiles). The page head sits inside the left column, so the sticky card on the right starts level with it. The right column is the reference card (the shift briefing; the observation form), sticky 20 px under the bar and capped to the viewport minus the bar, the dock and margins, so its footer (sign-off, save) stays visible above the dock while its body scrolls.

Inside cards: 24 px top and bottom, 28 px sides; panels 20 px; list rows 9 to 10 px tall padding with a hairline between. Fixed columns carry the record structure: a briefing line is a 112 px section-name column and the text; a timeline row is 72 px time, a 112 px actor name, then the text; the roster auto-fits tiles of at least 190 px; profile facts run in two columns, vitals in five, the observation form in two.

Spacing runs on 4 / 8 / 12 / 16 / 20 / 24 / 28 px for layout, with 6, 10 and 14 px half-steps inside rows and controls. The direction asked for a 4 px grid; the build settled on these half-steps for label gaps, inline actions and control padding, and the build is the record.

**Responsive.** At 1100 px and below, the split becomes one column, the reference card stops being sticky and loses its height cap, and the brand tagline hides. At 720 px and below, the gutter drops to 14 px; the top bar wraps, with its meta on a row of its own (the live clock and store label hide; the invented-data note and Reset stay); the send-fall card moves below the incident; ask panels, facts, form grids and briefing lines go to one column (a briefing line's section name sits 2 px above its text); timeline rows keep time and actor on one line with the text beneath; vitals go to three columns. The dock is never wider than the viewport minus 32 px. Nothing scrolls sideways at 1280 px.

### Named Rules
**The One More Segment Rule.** A new day-to-day view (Today / Dienstplan, Floor plan) joins as one more segment in the top bar's segmented control, not as a new navigation pattern. At 1280 px the bar has about 120 px of free space after two segments, so let the brand tagline yield earlier (it already hides at 1100 px) before the segments shrink.

**The Work Left, Reference Right Rule.** The column you act in is on the left; the card you read from or write into is on the right and stays in view.

## Elevation & Depth

A hybrid: soft ambient shadows for exactly three plies, and flat tonal washes for everything inside a card. Cards have no border; their shadow is barely there and does the separating against Desk Grey. Inside a card, depth is a wash (Well Paper or a state wash), never a shadow. The one thing that rises is a record: when a label opens, its record lifts as a sheet.

### Shadow Vocabulary
- **Card ply** (`box-shadow: 0 1px 2px rgba(28, 27, 24, 0.06), 0 4px 14px rgba(28, 27, 24, 0.05)`): every card on the ground.
- **Sheet ply** (`box-shadow: 0 2px 6px rgba(28, 27, 24, 0.08), 0 14px 36px rgba(28, 27, 24, 0.16)`): a record lifted out of a briefing line or an assistant answer, and the assistant dock.
- **Label lift** (`box-shadow: 0 1px 0 rgba(28, 27, 24, 0.2)`; on hover `0 2px 0 rgba(28, 27, 24, 0.28)` with a 1 px rise): the batch label's paper edge.
- **Control hardware** (`box-shadow: 0 1px 3px rgba(28, 27, 24, 0.16)` on the current segment; `0 1px 3px rgba(28, 27, 24, 0.3)` on the switch knob): small parts that sit on a track.
- **State ring** (`box-shadow: inset 0 0 0 2px` in Ask Blue or Accept Green): the asked or accepting person in the roster. A ring, not elevation.

### Named Rules
**The Three Plies Rule.** Ground, card, sheet. Panels and rows inside a card are washes, not shadows, and nothing stacks a fourth ply.

**The One-Pixel Lift Rule.** The batch label stands 1 px off the page (2 px on hover) with a hard edge. It is the only hard-edged shadow in the system, it never grows past 2 px, and it never appears on cards or buttons.

## Shapes

Soft corners that shrink as you go inward: the assistant dock (22 px), cards (18 px), panels, roster tiles and large buttons (14 px), buttons, sheets and the segment track (12 px), fields, small buttons, alerts, vitals and washed timeline rows (10 px), the current segment (9 px). Things you pick or type a sentence into are pills: choice chips, suggestion chips, the composer field. Avatars, icon buttons, the status dot and the assistant mark are circles. The assistant's conversation has no bubbles: exchanges are ruled entries on the page.

Cards carry no border. Controls carry a 1 px Control Rule; the batch label carries a 1 px Booklet Ink rule; a signature stands on a 1 px rule of 30 % ink (Accept Green once a briefing is signed). Icons are drawn strokes on a 20 px grid (1.75 stroke, round caps and joins, currentColor), and the mark is an open booklet with a label on its right page.

### Named Rules
**The Sticker Corner Rule.** Only the batch label gets 4 px corners and an ink border. It is the one near-square shape among soft paper; give either to anything else and it starts pretending to be a record.

## Components

### Buttons
Plain, solid and quiet; the button's colour says how much is at stake.
- **Shape:** gently curved (12 px), 40 px tall, 16 px sides, Figtree 600. Large is 48 px tall at 14 px corners and 22 px sides; small is 32 px at 10 px corners with 13 px text; icon buttons are 36 px circles.
- **Default:** Page White with a 1 px Control Rule and Booklet Ink text: Decline, Update briefing, Reset demo, Clear.
- **Primary (Ask Blue):** only the action that answers the open ask ("Accept as Markus Leitner"), at the large size.
- **Ink:** the committing action of a card: Send simulated fall, Close incident, Sign off, Save, Start briefing (Update briefing drops back to default), and the send and stop buttons in the composer.
- **Ghost:** transparent until hover; the "Ask CarePilot" buttons, small, with the booklet icon, which open the assistant with the question already asked.
- **Hover / Focus:** fills deepen (Well Paper, Ask Blue Pressed, Ink Hover) and borders darken in 0.15 s; a press moves the button down 1 px in 0.1 s; focus is the global 3 px Ask Blue ring at 2 px offset. Disabled is 50 % opacity, no press.

**The One Blue Button Rule.** Blue fills only the button that answers the question being asked right now. Every other commit is ink; everything else is white.

### Chips
- **Choice chips** (the observation category on Residents, a radio group under the legend "Category"): pills of Page White with a Control Rule, 13 px at 600. Hover fills Well Paper; the selected chip turns Booklet Ink with white text. They are radios underneath, and the focus ring sits on the chip.
- **Suggestion chips** (the assistant's opening questions): the same pill at 7 / 12 px padding with left-aligned text; hover fills Well Paper and darkens the border. They act, they hold no state.

### Cards / Containers
- **Corner Style:** 18 px.
- **Background:** Page White on Desk Grey.
- **Shadow Strategy:** the card ply (see Elevation & Depth).
- **Border:** none.
- **Internal Padding:** 24 px top and bottom, 28 px sides (20 px all round for the incident card on phones).
- **Panels** inside a card are flat 14 px washes with 20 px padding, toned by state. The open ask in Ask Wash leads with the script quote (its title is for screen readers only), then the reason, Accept and Decline, and the voice QR when voice is on. The owner panel in Accept Wash is a signature row, "Only a person closes it.", then "Close as". The escalation to the shift lead is in Vermilion Wash, waiting in Well Paper.
- **Empty states** set a 19 px heading and a Faded Ink sentence naming the next step ("Start one for the incoming shift: ..."); loading is a 320 px block of white at 55 % on the ground.

### Inputs / Fields
- **Style:** 40 px tall, 10 px corners, Page White, 1 px Control Rule, 16 px Figtree at 400, 12 px sides. Selects draw their own ink chevron 12 px from the right. Textareas start at 104 px and resize vertically.
- **Labels:** 13 px at 600 in Faded Ink, 6 px above the control. Inline forms read as a sentence: "Close as [Markus Leitner] [Close incident]".
- **Focus:** the border turns Ask Blue under the 3 px Ask Blue ring; the caret is Ask Blue; placeholders are Pencil Grey.
- **Hover / Disabled:** the border darkens to 40 % ink; disabled is 55 % opacity.
- **Switch:** a 42 x 26 px track, warm grey when off and Accept Green when on, with a 20 px white knob that slides 16 px (0.2 s track, 0.25 s knob, ease-out). Its label sits to the right at 500.

### Navigation
- **Segmented control** in the yellow bar: a 3 px track of 10 % ink with 12 px corners. Segments are 16 px Figtree at 600 in Cover Olive with 6 / 20 px padding. Hover lays a 45 % white wash and turns the text Booklet Ink; the current page is a white thumb with Booklet Ink text and the control-hardware shadow. Colour changes take 0.15 s.
- **Brand** on the left: the booklet mark at 26 px, "CarePilot" at 19 px and 800, the tagline at 13 px in Cover Olive.
- **Meta** on the right, 13 px at 600: the invented-data note, the Live dot and clock (Accept Green; Vermilion when offline), the store as a batch label, and Reset as a small button.
- **Phones:** the bar wraps; see Layout.

### Batch Label
The signature. Every record reference on the page is a label, the way every booklet entry carries its batch sticker.
- **Anatomy:** the kind (Figtree 13 px, 600, sentence case, Pencil Grey) then the code (Red Hat Mono 13 px, 500, 1.5 leading), 1 / 7 px padding, 6 px between them, a 1 px Booklet Ink rule, 4 px corners, Page White, the label lift. Long codes end in an ellipsis inside their container.
- **Static or live:** a plain label when it only names a record; a button when it opens one. Hovering a live label raises it 1 px and deepens the lift (0.2 s, ease-out). Open, it turns Booklet Ink with a white code and a light warm-grey kind.
- **Room label:** on profiles, the room is a label with roomier 3 / 9 px padding.
- **Where it appears:** incident meta (location, incident), every briefing line (report, dose, order, incident), the assistant's answers (the tools it used above, citations inline), and the store in the top bar. People, actors and times are never labels; they are plain text.

**The Every Fact Labelled Rule.** A line that states a recorded fact carries the label of the record behind it. A line without a source says so in words ("No source on this line.").

### Signature
The booklet's signature line: who took or signed, and when.
- **Anatomy:** the name in body strong (16 px, 600, no tracking), then the meta at 13 px, 600 in Faded Ink ("accepted 15:15:11", "signed the briefing at 15:20"), wrapping with 4 / 12 px gaps, 8 px above a 1 px rule of 30 % ink.
- **Signed:** on a signed briefing the name (with a check) and the rule turn Accept Green.
- **Where it appears:** the incident owner panel and the briefing sign-off. Before anyone signs, the sign-off shows "Not signed yet" in Faded Ink at 600.

**The Signed Entry Rule.** A person's act (taking an incident, signing a briefing) is their name on a ruled line, not a badge and not a label.

### Incident Status and Roster
- **Status line:** a 12 px dot in the current colour and the sentence at 19 px, 700: "Asking Markus Leitner" in Ask Blue, "Taken by Markus Leitner" in Accept Green, declines and escalation in Vermilion, everything else in Faded Ink.
- **Roster:** the people asked, in roster order, as Well Paper tiles with 14 px corners, a 38 px initials avatar, the name at 700 and a 13 px note. The person being asked gets Ask Wash, a 2 px inset Ask Blue ring, a blue avatar and a running "Asking · 0:04". The person who took it gets the same treatment in Accept Green, with the note "Took it" and no time (the time belongs to the owner's signature). A decline turns the avatar and note Vermilion; the latest decline also washes the whole tile. Tiles change in 0.3 s, ease-out.

### Briefing Line and Source Sheet
- **Grouping:** by resident (name at 19 px, 700; the room after it at 500 in Pencil Grey; a ghost "Ask" on the same row), then line by line, each above a hairline.
- **Line:** the section name (Incidents, Changes, Open) at 13 px, 600 in a 112 px column; the text at 16 px with 1.45 leading; its labels in a wrapping row beneath, 6 px apart.
- **Opening a source:** the label turns ink; the record rises under the line as a sheet (Page White, Page Rule border, 12 px corners, the sheet ply, 14 / 16 px padding) over 0.32 s, from 6 px below and transparent; every other line and resident row dims to 38 % (0.3 s). Inside the sheet: the record text at 16 px, meta and steps at 13 px in Faded Ink.
- **Sign-off:** pinned to the bottom of the card on a Well Paper band under a hairline: "Not signed yet" in Faded Ink with "Sign off as [name] [Sign off]", or once signed, the signature row in Accept Green.
- **Phones:** at 720 px and below, each line is one column, the section name 2 px above the text.

### Timeline
Ordered rows of time (13 px, Pencil Grey), the actor's name as plain text (13 px, 600, Faded Ink) and the text, with hairlines between. Rows bleed 10 px past the card's inset so a wash has room; the latest decline or accept is washed in Vermilion or Accept Green with 10 px corners, fading in over 0.4 s.

### Assistant
The CarePilot assistant is part of the booklet, not a chat widget.
- **Dock:** fixed 16 px from the bottom and one gutter from the right on every page, up to 460 px wide, 22 px corners, Page White, the sheet ply. Closed, it is only the composer (64 px). Open, it grows upward to the viewport height minus the bar and 32 px, over 0.5 s, ease-out.
- **Composer:** a Booklet Yellow band holding the mark (a 36 px Booklet Ink circle with the booklet drawn in yellow), a 44 px white pill field ("Ask about a resident or what happened"), a "/" key hint while closed, and an ink icon button to send (stop while an answer streams). The field's focus is the 3 px Ask Blue ring at 1 px offset.
- **Header** (open): Booklet Yellow, the mark, "Ask CarePilot" at 19 px and 800, a 13 px Cover Olive line saying it answers from this floor's records, that the data is invented and that it does not diagnose; Clear and close on the right.
- **Conversation:** ruled entries, not chat bubbles. The opening shows a Faded Ink sentence and suggestion chips. Each question is a head in Booklet Ink at 600, with a Page Rule hairline and 14 px above every question after the first. The answer follows as plain body text with no fill: the records it read as labels above, every cited record as an inline label that opens its sheet beneath. While it reads, three 7 px Pencil Grey dots blink in turn (1.2 s, 0.15 s apart), with no backing.
- **Ask buttons** elsewhere ("Ask CarePilot about this incident", "Ask" on a resident) are small ghost buttons with the booklet icon; they open the dock with the question asked.

### Feedback
- **Alert:** Vermilion Wash, Vermilion text at 600, 10 px corners, 10 / 14 px padding; a retry is a small default button.
- **Confirmation:** the same box in Accept Wash and Accept Green ("Saved on Frau Huber's record. The next briefing cites it.").
- **Notice rows** on profiles carry the resident's open incident in its state's wash and colour: Ask Blue while a nurse is being asked or chosen, Accept Green once taken, Vermilion with the shift lead, with a link to open it on the station.
- **Offline banner:** full width under the bar, Vermilion Wash and Vermilion text at 600.

## Do's and Don'ts

### Do:
- **Do** put a batch label on every recorded fact, and make it a button whenever the record can be opened.
- **Do** keep Booklet Yellow on the shell: the top bar, the assistant header and composer.
- **Do** say state in words beside its colour: a dot and a sentence ("Taken by Markus Leitner"), a washed panel that leads with words (the script, the signature), a washed row with its text.
- **Do** show who took or signed as a signature row: the name on a ruled line, with the time beside it.
- **Do** keep the latest decline or accept washed until the next change, in both the roster and the timeline.
- **Do** add a new view (Today / Dienstplan, Floor plan) as one more segment in the top bar.
- **Do** keep card insets at 24 / 28 px and panels at 20 px; the calm comes from the room around the facts.
- **Do** draw icons as strokes on a 20 px grid (1.75 stroke, round caps, currentColor).
- **Do** keep motion short and settling on the ease-out curve (`cubic-bezier(0.16, 1, 0.3, 1)`), and let reduced motion collapse every transition and animation.

### Don't:
- **Don't** cool the neutrals. Every grey here leans warm; a blue-grey or flat #f0f0f0 ground is the cold hospital software the user rejected.
- **Don't** use gradients, glows, or sparkle iconography for the assistant or anything else; the user rejected AI hype. The assistant's mark is the booklet on ink.
- **Don't** show state as a coloured pill badge in a grey grid; the direction refused it.
- **Don't** float the assistant as a chat bubble beside the page; it is the yellow composer docked on every page, opening upward into a sheet.
- **Don't** give the label's 4 px ink-ruled shape or its mono code to anything that is not a record code; people, actors and times stay plain text.
- **Don't** set the assistant's conversation in bubbles or fills; exchanges are ruled entries.
- **Don't** set text in uppercase or tracked-out caps, labels included.
- **Don't** add a fourth ply, or a shadow to a panel or row inside a card.
- **Don't** use a hard-edged shadow beyond the label's 1 to 2 px lift.
- **Don't** fill a second button with Ask Blue on the same screen.
- **Don't** reach outside this palette for a hue; the earlier violet look is gone and nothing from it returns.
