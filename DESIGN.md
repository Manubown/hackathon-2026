---
name: CarePilot
description: A documentation and communication assistant for a care-home floor, drawn as a native Apple sidebar app. Only state changes.
colors:
  tint: "#007a8f"
  tint-pressed: "#00687a"
  tint-text: "#006e82"
  tint-fill: "rgba(0, 122, 143, 0.12)"
  on-tint: "#ffffff"
  asking: "#c93400"
  asking-fill: "rgba(255, 149, 0, 0.14)"
  taken: "#1e7b34"
  taken-fill: "rgba(52, 199, 89, 0.14)"
  alert: "#d70015"
  alert-fill: "rgba(255, 59, 48, 0.1)"
  switch-on: "#34c759"
  bg: "#f2f2f7"
  surface: "#ffffff"
  sidebar: "#f9f9fb"
  well: "#f2f2f7"
  label: "#1d1d1f"
  label-2: "#6e6e73"
  fill: "rgba(118, 118, 128, 0.12)"
  fill-strong: "rgba(118, 118, 128, 0.2)"
  separator: "rgba(60, 60, 67, 0.16)"
  field-border: "rgba(60, 60, 67, 0.24)"
typography:
  large-title:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, 'Segoe UI', system-ui, sans-serif"
    fontSize: "34px"
    fontWeight: 700
    lineHeight: "41px"
    letterSpacing: "-0.02em"
  title-1:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, 'Segoe UI', system-ui, sans-serif"
    fontSize: "28px"
    fontWeight: 700
    lineHeight: "34px"
    letterSpacing: "-0.015em"
  title-2:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, 'Segoe UI', system-ui, sans-serif"
    fontSize: "22px"
    fontWeight: 700
    lineHeight: "28px"
    letterSpacing: "-0.01em"
  title-3:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, 'Segoe UI', system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: "25px"
  headline:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, 'Segoe UI', system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 600
    lineHeight: "22px"
  callout:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, 'Segoe UI', system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: "21px"
  subhead:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, 'Segoe UI', system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: "20px"
  subhead-emphasized:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, 'Segoe UI', system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: "20px"
  footnote:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, 'Segoe UI', system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: "18px"
  footnote-emphasized:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, 'Segoe UI', system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: "18px"
  caption:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, 'Segoe UI', system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: "16px"
rounded:
  small: "8px"
  control: "10px"
  group: "12px"
  sheet: "16px"
  capsule: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  section: "16px"
  columns: "20px"
  group-inset: "24px"
  gutter: "28px"
  gutter-compact: "16px"
  page-bottom: "96px"
  sidebar-width: "248px"
components:
  button:
    backgroundColor: "{colors.fill}"
    textColor: "{colors.tint-text}"
    typography: "{typography.subhead-emphasized}"
    rounded: "{rounded.control}"
    padding: "0 14px"
    height: "36px"
  button-hover:
    backgroundColor: "{colors.fill-strong}"
  button-primary:
    backgroundColor: "{colors.tint}"
    textColor: "{colors.on-tint}"
    typography: "{typography.subhead-emphasized}"
    rounded: "{rounded.control}"
    padding: "0 14px"
    height: "36px"
  button-primary-hover:
    backgroundColor: "{colors.tint-pressed}"
  button-plain:
    backgroundColor: "transparent"
    textColor: "{colors.tint}"
    typography: "{typography.subhead-emphasized}"
    rounded: "{rounded.control}"
    padding: "0 14px"
    height: "36px"
  button-plain-hover:
    backgroundColor: "{colors.fill}"
  button-sm:
    typography: "{typography.footnote-emphasized}"
    rounded: "{rounded.small}"
    padding: "0 10px"
    height: "30px"
  button-lg:
    typography: "{typography.headline}"
    rounded: "{rounded.control}"
    padding: "0 20px"
    height: "44px"
  button-icon:
    backgroundColor: "{colors.fill}"
    textColor: "{colors.label-2}"
    rounded: "{rounded.capsule}"
    size: "32px"
  field:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.label}"
    typography: "{typography.callout}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "40px"
  field-label:
    textColor: "{colors.label-2}"
    typography: "{typography.footnote-emphasized}"
  textarea:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.label}"
    typography: "{typography.callout}"
    rounded: "{rounded.control}"
    padding: "10px 12px"
    height: "104px"
  switch:
    backgroundColor: "{colors.fill-strong}"
    rounded: "13px"
    width: "44px"
    height: "26px"
  switch-on:
    backgroundColor: "{colors.switch-on}"
  group:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.label}"
    rounded: "{rounded.group}"
    padding: "20px 24px"
  group-title:
    textColor: "{colors.label}"
    typography: "{typography.title-2}"
  section-header:
    textColor: "{colors.label-2}"
    typography: "{typography.subhead-emphasized}"
  well:
    backgroundColor: "{colors.well}"
    textColor: "{colors.label}"
    rounded: "{rounded.control}"
    padding: "12px 14px"
  state-region-asking:
    backgroundColor: "{colors.asking-fill}"
    textColor: "{colors.label}"
    rounded: "{rounded.control}"
    padding: "16px 18px"
  state-region-taken:
    backgroundColor: "{colors.taken-fill}"
    textColor: "{colors.label}"
    rounded: "{rounded.control}"
    padding: "16px 18px"
  state-region-alert:
    backgroundColor: "{colors.alert-fill}"
    textColor: "{colors.label}"
    rounded: "{rounded.control}"
    padding: "16px 18px"
  alert:
    backgroundColor: "{colors.alert-fill}"
    textColor: "{colors.alert}"
    rounded: "{rounded.control}"
    padding: "10px 14px"
  record-token:
    backgroundColor: "{colors.fill}"
    textColor: "{colors.label}"
    typography: "{typography.footnote}"
    rounded: "{rounded.capsule}"
    padding: "0 10px"
    height: "26px"
  record-token-interactive:
    backgroundColor: "color-mix(in srgb, #007a8f 12%, #ffffff)"
    textColor: "{colors.tint-text}"
  record-token-open:
    backgroundColor: "{colors.tint}"
    textColor: "{colors.on-tint}"
  status:
    textColor: "{colors.label-2}"
    typography: "{typography.subhead-emphasized}"
  status-asking:
    textColor: "{colors.asking}"
  status-taken:
    textColor: "{colors.taken}"
  status-alert:
    textColor: "{colors.alert}"
  avatar:
    backgroundColor: "{colors.fill-strong}"
    textColor: "{colors.label}"
    typography: "{typography.footnote-emphasized}"
    rounded: "{rounded.capsule}"
    size: "36px"
  avatar-asking:
    backgroundColor: "{colors.asking}"
    textColor: "{colors.on-tint}"
  avatar-taken:
    backgroundColor: "{colors.taken}"
    textColor: "{colors.on-tint}"
  avatar-alert:
    backgroundColor: "{colors.alert}"
    textColor: "{colors.on-tint}"
  choice:
    backgroundColor: "{colors.fill}"
    textColor: "{colors.label}"
    rounded: "{rounded.capsule}"
    padding: "0 14px"
    height: "32px"
  choice-selected:
    backgroundColor: "{colors.tint}"
    textColor: "{colors.on-tint}"
  suggestion-chip:
    backgroundColor: "{colors.fill}"
    textColor: "{colors.tint-text}"
    rounded: "{rounded.capsule}"
    padding: "8px 14px"
    height: "36px"
  sidebar:
    backgroundColor: "{colors.sidebar}"
    textColor: "{colors.label}"
    width: "{spacing.sidebar-width}"
    padding: "12px"
  sidebar-row:
    backgroundColor: "transparent"
    textColor: "{colors.label}"
    rounded: "{rounded.small}"
    padding: "0 10px"
    height: "40px"
  sidebar-row-hover:
    backgroundColor: "{colors.fill}"
  sidebar-row-selected:
    backgroundColor: "{colors.tint}"
    textColor: "{colors.on-tint}"
  app-tile:
    backgroundColor: "{colors.tint}"
    textColor: "{colors.on-tint}"
    rounded: "7px"
    size: "30px"
  segmented-track:
    backgroundColor: "{colors.fill}"
    rounded: "9px"
    padding: "2px"
  segmented-selected:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.label}"
    typography: "{typography.footnote-emphasized}"
    rounded: "7px"
    height: "30px"
  composer-capsule:
    backgroundColor: "rgba(255, 255, 255, 0.8)"
    rounded: "26px"
    width: "420px"
    height: "52px"
  inspector:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.sheet}"
    width: "420px"
  question-bubble:
    backgroundColor: "{colors.tint}"
    textColor: "{colors.on-tint}"
    rounded: "18px"
    padding: "8px 14px"
  toast:
    backgroundColor: "{colors.alert-fill}"
    textColor: "{colors.alert}"
    typography: "{typography.subhead-emphasized}"
    rounded: "20px"
    padding: "10px 18px"
  vital:
    backgroundColor: "{colors.well}"
    textColor: "{colors.label}"
    typography: "{typography.headline}"
    rounded: "{rounded.control}"
    padding: "10px 12px"
  room:
    backgroundColor: "{colors.well}"
    textColor: "{colors.label}"
    rounded: "{rounded.control}"
    padding: "10px 12px 12px"
  room-selected:
    backgroundColor: "{colors.tint-fill}"
    textColor: "{colors.tint-text}"
---

# Design System: CarePilot

## Overview

**Creative North Star: "The Native Station App"**

CarePilot is drawn as an Apple app on the station laptop, after the Human Interface Guidelines for an iPadOS or macOS sidebar app. The reference products are Health, Reminders and Mail on iPad: with the name covered, a screen should pass for one of them. Every view is the same system: a sidebar, one Large Title, white inset groups on the grouped background, hairlines between rows, and one teal tint. Because the frame never changes, the only thing that changes from screen to screen is state: who was asked, who has the incident, which record a line came from.

The light appearance is the only appearance; the system is tuned for the video frame at 1280 px. Density is calm and native: the HIG text-style ramp, groups that sit flat, and colour kept scarce enough to mean something. Teal means "you can press this". Orange, green and red mean "something is in a state". Nothing else on the page is coloured. Depth is reserved for the few things that float over the content: the Ask CarePilot capsule, the inspector it opens into, and the error toast. Motion is native and short: 0.2s for controls, 0.45s for the inspector and the toast, all on one iOS-style ease, and none under reduced motion.

This system replaced the themed "Yellow Booklet" costume, which the user found tacky, and it refuses the grey admin grid with coloured status pills. It carries no AI hype: no gradients, no glow, no sparkle. The assistant is a speech bubble, the same glyph as every Ask button.

**Key Characteristics:**
- A fixed sidebar with SF Symbols-style line icons; under 760 px it becomes a top bar with an iOS segmented control.
- One Large Title per page, with a secondary subtitle beneath it.
- White inset groups (12px corners) flat on the grouped background (#f2f2f7), sections split by 1px hairlines.
- One tint, teal (#007a8f), on every interactive element, never on state.
- State colours on state only, as a tinted region plus coloured text or dot; the data's `blue` tone renders as orange.
- Record sources are capsule tokens (kind, then label) that open their record inline.
- SF Pro on Apple devices, self-hosted Inter elsewhere, on the HIG text-style ramp.
- Only floating things lift; light appearance only.

## Colors

A neutral Apple palette of greys and white, one teal accent for everything pressable, and three system state colours that appear only when something is in a state.

### Primary
- **Station Teal** (#007a8f): the tint. Prominent buttons, the text of gray and plain buttons, links, interactive record tokens, the selected sidebar row, the app tile, the selected category toggle, the question bubble, the send circle, the caret, the focus ring (45% mix) and the running-step spinner. It is a touch darker than the direction contract's #008299 so it holds 5.0:1 on white; the build wins.
- **Pressed Teal** (#00687a): hover and pressed for every teal-filled control.
- **Readable Teal** (#006e82): teal text sitting on any fill: the gray button, suggestion chips, interactive tokens, links inside state regions and on state rows.
- **Teal Wash** (rgba(0, 122, 143, 0.12)): text selection, the field focus ring, and the selected room on the floor plan. Interactive tokens use the same 12% teal, mixed opaque over white so they keep contrast on a state-tinted row.
- **On Teal** (#ffffff): text and icons on teal.

### Secondary: state
State colours never decorate, never categorise and never mark a control. Each has a text colour and a wash.
- **Asking Orange** (#c93400) with **Asking Wash** (rgba(255, 149, 0, 0.14)): a nurse is being asked; a request is waiting; a step is waiting. The text step is a deep red-orange because the system orange fails 4.5:1 as text.
- **Taken Green** (#1e7b34) with **Taken Wash** (rgba(52, 199, 89, 0.14)): accepted, taken, done, signed, live.
- **Alert Red** (#d70015) with **Alert Wash** (rgba(255, 59, 48, 0.1)): declined, escalated to the shift lead, overdue, offline, error, and the current-time line on Today.
- **Switch Green** (#34c759): the on track of a switch, nowhere else.

### Neutral
- **Grouped Background** (#f2f2f7): the page behind every group (systemGroupedBackground).
- **Group White** (#ffffff): inset groups, fields, the inspector, white cells on a well.
- **Sidebar Mist** (#f9f9fb): the sidebar and nothing else.
- **Well Grey** (#f2f2f7): an inset inside a group: an opened record, a vital cell, a room on the plan, the waiting panel, the answer card. Same value as the background, separate role.
- **Label** (#1d1d1f): primary text.
- **Secondary Label** (#6e6e73): subtitles, meta lines, section headers, placeholders, field labels, the time column.
- **System Fill** (rgba(118, 118, 128, 0.12)) and **Pressed Fill** (rgba(118, 118, 128, 0.2)): gray buttons, static tokens, chips, toggles, row and room hover; pressed, the switch's off track, the neutral avatar.
- **Hairline** (rgba(60, 60, 67, 0.16)): 1px separators between rows and sections, the sidebar's edge, the corridor and brackets on the plan.
- **Field Edge** (rgba(60, 60, 67, 0.24)): the 1px border of text fields, selects and the open composer.

### Named Rules
**The One Tint Rule.** Teal marks every interactive element: if it can be pressed, it carries teal in its fill, its text or its icon. Beyond controls, teal appears only where the user speaks or the app itself is at work (the question bubble, the app tile, the running step, the caret, selection and focus). It never marks state and never decorates.

**The State-Only Rule.** Orange, green and red appear only to say what state something is in: as a wash behind the region or row, and as the colour of its status text, dot or avatar. The words of the content stay in Label on a wash.

**The Tone Map Rule.** The data's tone vocabulary is `"blue" | "green" | "red" | "none"`, emitted by `lib/agent/resident-answer.ts` and carried on `data-tone`. CSS maps `blue` to asking (orange), `green` to taken, `red` to alert, and `none` to no state. Never rename a tone value, and never style `blue` in blue.

**The Darker Step Rule.** On a fill, teal text takes Readable Teal and secondary grey takes Label. Body, meta and placeholder text stay at or above 4.5:1; no new greys.

## Typography

**Display Font:** SF Pro (via `-apple-system`, `BlinkMacSystemFont`, "SF Pro Text") on Apple devices
**Body Font:** the same stack; elsewhere, self-hosted Inter (variable, 100 to 900, latin and latin-ext), then Segoe UI and system-ui

**Character:** One family, the system's own. Hierarchy comes from the HIG text styles, size and weight only: bold titles tightened slightly, semibold headlines, regular reading text. Nothing is set in caps, tracked out or in a second family.

### Hierarchy
- **Large Title** (700, 34px, 41px line, -0.02em): the page title, one per page, with a Subheadline subtitle in Secondary Label 4px beneath.
- **Title 1** (700, 28px, 34px line, -0.015em): the incident's name on the Station.
- **Title 2** (700, 22px, 28px line, -0.01em): a group's title, a resident's name heading a group or the room details.
- **Title 3** (600, 20px, 25px line): a state region's title (the request script), an empty state's heading, the answer card's name.
- **Headline** (600, 17px, 22px line): row titles and person names, sub-section titles, the sidebar's app name, vital values, large buttons.
- **Callout** (400, 16px, 21px line): the default text of the app: briefing lines, record text, timeline text, field values, sidebar rows (at 500).
- **Subheadline** (400 or 600, 15px, 20px line): subtitles and secondary lines at 400; buttons, section headers, status text and timeline actors at 600.
- **Footnote** (400 or 600, 13px, 18px line): meta under a row, record tokens, captions at 400; field labels, briefing line labels, small buttons and avatar initials at 600.
- **Caption** (500, 12px, 16px line): the `/` keycap only.

### Named Rules
**The Text-Style Rule.** Every size is a HIG text-style token with its paired line height. Weight belongs to the rule, not the token. No in-between sizes.

**The Sentence-Case Rule.** No uppercase, no tracked caps, no eyebrow above a title. A section header is Subheadline 600 in Secondary Label, in sentence case.

**The Still Numbers Rule.** Times and values that sit in columns or tick live (every `time`, the timeline, due times, vitals, counts, status) use tabular numerals.

## Layout

A sidebar app. The sidebar is fixed at the left edge (248px, full height, 12px inner padding) with a 1px hairline on its right; the content area starts after it. Content padding is 24px at the top, 28px at the sides, and 96px at the bottom so the floating composer never covers the last row.

Each page opens with its page head (Large Title, subtitle, 20px below). Two-pane pages (Station, Floor plan, Residents) use a 7:5 split with a 20px gap; the right pane is sticky 24px from the top and scrolls inside itself to the viewport's height. Today lays out one group per person in auto-fit columns no narrower than 280px, 20px apart. Within a column, groups stack 16px apart.

Inside a group the rhythm is 24px horizontal inset, 16 to 20px vertical, 16px between sections split by inset hairlines, and about 10px of padding per row. Hairlines between rows are inset to the text column and run to the group's edge, as in iOS lists.

At 1100px and below the split becomes one column and nothing is sticky. Under 760px the gutter drops to 16px, the sidebar becomes a sticky top bar (app tile and name, the live dot and time, Reset) with the four views as a full-width segmented control beneath, and the page loses its left margin. Parts that must survive a narrow column read their own width with container queries (the send-a-fall row, the vitals, the floor plan, which turns a quarter under 380px). Nothing scrolls horizontally at 1280 or 390.

## Elevation & Depth

Flat by default, tonal inside, lifted only when floating. Groups sit on the grouped background with no shadow and no border; the white against #f2f2f7 is the whole edge. Inside a group, depth is tonal: a well or a state wash, never a box. Three things float over the content and only they lift: the Ask CarePilot capsule, the inspector it opens into, and the error toast. Native control thumbs keep the small shadow they have on iOS (the switch knob, the selected segment of the compact navigation); that is the control's material, not elevation of content.

### Shadow Vocabulary
- **Float** (`box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08), 0 8px 28px rgba(0, 0, 0, 0.12)`): the composer capsule and the toast.
- **Sheet** (`box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08), 0 24px 56px rgba(0, 0, 0, 0.18)`): the open assistant inspector.
- **Knob** (`box-shadow: 0 2px 4px rgba(0, 0, 0, 0.16), 0 0 1px rgba(0, 0, 0, 0.2)`): the switch thumb.
- **Segment thumb** (`box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12), 0 1px 1px rgba(0, 0, 0, 0.04)`): the selected segment in the compact navigation.
- **Focus ring** (`outline: 3px solid color-mix(in srgb, #007a8f 45%, transparent); outline-offset: 2px`): every focus-visible element. Fields instead take a teal border and a 3px Teal Wash ring.

### Named Rules
**The Flat Group Rule.** Groups sit flat. Only floating things lift: the composer capsule, the inspector and the toast.

**The No-Nesting Rule.** A region inside a group is a tint or a well with a 10px corner. A shadowed or bordered box inside a group is never right.

## Shapes

Rounded rectangles for content, capsules for small tappable or floating things, circles for people and marks. Corners step down as they nest: a group is 12px, a control or region inside it 10px, a small button, sidebar row or tinted timeline row 8px; the inspector is 16px. Buttons are rounded rectangles, as on iPad and macOS, never capsules. Record tokens, category toggles, suggestion chips, the composer, the question bubble (18px) and the toast are capsules. Avatars, status dots, agent-step marks and the icon button are circles. The app tile is a 30px rounded square at 7px, like a small app icon. Borders exist in two places only: the 1px Field Edge on text fields and the 1px Hairline that separates. Selection inside a group is a 2px inset teal ring, never an outer border.

## Components

### Buttons
Native and quiet: one filled button per decision, everything else gray or plain.
- **Shape:** rounded rectangle (10px); small buttons 8px.
- **Prominent:** teal fill, white Subheadline 600, 36px tall, 14px side padding. Hover and press go to Pressed Teal. The one action the screen wants next: Accept, Send simulated fall, Save, Start briefing (before there is one).
- **Gray:** System Fill with Readable Teal text; hover Pressed Fill. The alternative beside a prominent button (Decline, Take over, Update briefing once a briefing exists, Try again).
- **Plain:** no fill, teal text, System Fill on hover. Ask buttons (with the speech-bubble icon), New chat, Done, Reset demo. Its text lines up with the content edge by a negative margin, as in a navigation bar.
- **Sizes:** small is 30px with Footnote 600; large is 44px with Headline, 20px padding (the request's Accept and Decline; the phone trigger's full-width 56px button).
- **Icon button:** a 32px circle on System Fill with a Secondary Label icon. The send button is that circle in teal with a white arrow; Stop is the same circle in Label.
- **States:** pressed is 0.7 opacity; disabled is 0.35 opacity with no hover; focus is the shared ring. Transitions are 0.2s.

### Chips and toggles
- **Suggestion chips:** capsules on System Fill, Readable Teal Subheadline 500, 36px tall, left-aligned text; hover Pressed Fill. They sit above the assistant's field before the first question.
- **Category toggles:** capsule radios, 32px, System Fill with Label text; checked is teal with white text. The capsule carries the focus ring because the radio is hidden.

### Groups and containers
- **Corner Style:** 12px.
- **Background:** Group White on the Grouped Background.
- **Shadow Strategy:** none (see Elevation & Depth).
- **Border:** none. Sections inside a group are split by 1px hairlines inset by the group's padding.
- **Internal Padding:** 20px by 24px; the incident and briefing groups inset each section 24px.
- **Header:** Title 2, with a Subheadline or Footnote secondary line 2px beneath and the group's action at the right.
- **Section header:** Subheadline 600 in Secondary Label, 8px above its content.
- **Well:** Well Grey at 10px, 12 by 14px padding; an opened record appears in one beneath its line, sliding in over 0.2s.
- **State region:** a wash at 10px, 16 by 18px padding, its title in Title 3 and its words in Label (the request, the owner, the shift lead, an unplaced fall, a resident's incident row).
- **Empty state:** Title 3 heading and secondary text, left-aligned, 28px padding.
- **Skeleton:** a System Fill block at 12px with a slow opacity pulse.

### Inputs and fields
- **Style:** white, 1px Field Edge, 10px corners, 40px tall, Callout text; the label sits above in Footnote 600 Secondary Label, 6px apart. Textareas are 104px tall and resize vertically.
- **Select:** the macOS pop-up button: the same field with an up-and-down chevron at the right.
- **Focus:** the border turns teal and a 3px Teal Wash ring appears, over 0.2s.
- **Disabled:** 0.5 opacity.
- **Switch:** the iOS switch, 44 by 26 with a 22px white knob; off is Pressed Fill, on is Switch Green.

### Navigation
- **Sidebar:** Sidebar Mist, full height. At the top, the brand: a 30px teal app tile with the white clipboard glyph, "CarePilot" in Headline, and the descriptor in Footnote Secondary Label.
- **Rows:** 40px, 8px corners, a 20px teal line icon and the label in Callout 500 Label. Hover is System Fill. The current page is filled teal with white icon and text, as on iPadOS.
- **Foot:** pinned to the bottom: the live status (a green dot and the tabular time; red when offline, grey while connecting), the store, the invented-data note, all in Footnote Secondary Label, and Reset demo as a small plain button.
- **Compact (under 760px):** a sticky top bar with the brand and live dot at the left and Reset at the right; the four views become an iOS segmented control on a System Fill track with a white selected thumb and Label text, icons hidden.

### Record tokens (signature)
The mark of the system: every recorded fact names the record it came from.
- **Shape:** a 26px capsule, Footnote, the kind in 600 then the label, truncated with an ellipsis at 240px.
- **Static:** System Fill with Label text.
- **Interactive:** 12% teal mixed opaque over white, Readable Teal text; hover deepens to 20%. Open (`aria-expanded`) is filled teal with white text, and the rest of the list steps back to 0.4 opacity while the record shows in a well beneath its line.
- **Rows of tokens** wrap with a 6px gap; inside running assistant text a token sits inline on a 26px line.

### Status, avatars and people
- **Status:** an 8px dot and Subheadline 600 text in the state colour (Secondary Label when there is no state). A live status pulses its dot.
- **Avatar:** a 36px circle with initials in Footnote 600 on Pressed Fill; inside a toned element it fills with the state colour and white initials.
- **Roster person:** avatar, name in Headline, note in Footnote. State shows through the avatar fill and the note's colour; the latest answer keeps its wash behind the person until the next one replaces it.
- **Signature:** the signer's name in Headline with a Taken Green check, then Footnote meta.

### Agent steps
A vertical list of what the agent did, in HIG status marks: done is a 16px Taken Green circle with a white check; running is a 14px teal spinner; waiting is an Asking Orange ring that pulses; failed is an Alert Red circle with a white cross. A 1px hairline connects the marks; the step is Subheadline 600, its detail Footnote, and its time and state sit right-aligned in Footnote Secondary Label. A new run starts below a hairline.

### Assistant
- **Capsule (closed):** a floating material at the bottom right on every page, 420 by 52px: 80% white with a 20px blur and saturation, Float shadow. It holds a teal speech-bubble icon, the field, a `/` keycap (Caption on System Fill, 5px corners; hidden on phones) and the teal send circle. Focus rings the whole capsule.
- **Inspector (open):** a trailing sheet 12px from the top, right and bottom, 420px wide, Group White, 16px corners, Sheet shadow. Header: "CarePilot" in Headline, the subtitle in Footnote, then New chat and Done as plain buttons. The log scrolls; the field at its foot is a bordered capsule with the field focus treatment. Opening and closing scale and fade from the bottom right over 0.45s; nothing animates under reduced motion.
- **Messages:** the question is a right-aligned teal bubble (18px corners, white text, at most 85% wide). The answer is full-width Callout with record tokens inline, preceded by the compact agent steps. The resident answer card is a well at 12px with white vital cells, three to a row.

### Today rows
Rows share two columns, the due time (Subheadline 600, tabular) and the work (Callout text, Footnote meta, then tokens), so the text column lines up down the group. Plain rows are split by hairlines inset to the text column. A row in a state takes its wash and an 8px corner and sits inside the group's edge, as in Reminders; its words stay in Label. The current time is Calendar's line: a 1px Alert Red rule with an 8px dot, labelled "Now" plus the time in Footnote 600 Alert Red.

### Floor plan rooms
A room is a well inside the plan group (10px corners): the room number and open count in Footnote Secondary Label, the resident in Headline. Hover lays System Fill beneath the text. Selected is Teal Wash with a 2px inset teal ring. A fall tints the room with its state wash, its dot and state text in the state colour, and one soft 1.2s wash of the state colour when the state changes. The corridor, nurse brackets and the nurses' station are drawn with hairlines and Footnote labels.

### Toast
A capsule at the top centre of the content (20px corners), Alert Wash over white so it reads over anything, Alert Red Subheadline 600, Float shadow; it drops in over 0.45s.

### Icons
Line icons in the manner of SF Symbols: a 20 by 20 box, 1.6 stroke, round caps and joins, drawn in `currentColor` from `components/icons.tsx`. Teal where they mark an action or a view, white on teal, Secondary Label in an icon button. The speech bubble is the assistant and every Ask; the clipboard with a check is the app.

## Do's and Don'ts

### Do:
- **Do** give every interactive element the teal tint (#007a8f), and keep teal off state and decoration.
- **Do** use one prominent (filled teal) button per decision; its alternative is gray.
- **Do** show state as a wash behind the region or row plus the state colour on its status text, dot or avatar, with the content's words in Label.
- **Do** map `data-tone` `blue` to Asking Orange, `green` to Taken Green and `red` to Alert Red, and keep the tone values as they are.
- **Do** use Readable Teal (#006e82) for teal text on any fill, and Label for secondary text on a state wash.
- **Do** open every page with one Large Title and a Subheadline subtitle in Secondary Label.
- **Do** split rows and sections with 1px hairlines inset to the text column.
- **Do** set times and live values in tabular numerals.
- **Do** animate controls over 0.2s and the inspector and toast over 0.45s on `cubic-bezier(0.32, 0.72, 0, 1)`, and drop animation under reduced motion.
- **Do** take icons from `components/icons.tsx`, 20px line icons at 1.6 stroke.

### Don't:
- **Don't** set anything in uppercase or tracked caps, and don't put an eyebrow or kicker above a title.
- **Don't** use gradients, glows, sparkles or any AI iconography; the assistant is a speech bubble.
- **Don't** give a group a shadow or a border, and don't nest a shadowed or bordered box inside a group.
- **Don't** lift anything that does not float over the content; the capsule, the inspector and the toast are the whole list.
- **Don't** use a state colour to decorate, to categorise, or to colour a button.
- **Don't** mark state with a coloured stripe down one side of a row or region; state is a wash.
- **Don't** add a dark appearance; the system is light only.
- **Don't** use monospace, a second typeface, or a size outside the text-style tokens.
- **Don't** introduce a new grey; text is Label or Secondary Label.
- **Don't** use emoji or unicode glyphs as icons.
