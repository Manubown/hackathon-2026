# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

The certain audience is whoever watches the demo video. A live demo in the room may happen later and is not committed.

The person in the video drives the station: send a simulated fall, decline, accept, open a briefing line, sign off. The role the video has to make readable is a nurse on a care-home floor, including the incoming nurse reading the shift briefing.

## Product Purpose

CarePilot keeps the next shift informed and closes the loop on a simulated incident. Success for this build is a video in which each beat is obvious without the narration carrying the screen: who was asked, who took the incident, what the briefing says, and which record a line came from.

## Positioning

A documentation and communication assistant. It does not diagnose, score, or recommend treatment. It asks the roster in order. Only that person's own accept assigns the incident. Every briefing line cites the record it came from.

## Operating Context

Hackathon build, four sessions on one Next.js app. The station view is the video frame. All resident data is invented. State is memory locally and Upstash Redis on Vercel when configured. Voice, when it starts, is a phone call placed through Mazed; a LiveKit link with a QR code is the fallback when Mazed is not configured. The station buttons always work. A phone handoff says Calling while the phone rings, and Talking with once that person is on the line with the agent. An unanswered handoff times out only when `GET /api/incidents` or `GET /api/incidents/[id]` runs.

## Capabilities and Constraints

- Three beats: escalation, briefing, proof. Nothing else in the demo.
- English in the UI.
- The screen says the data is invented. A fall is marked simulated. An unknown location is shown as "unknown".
- The station polls `GET /api/state` and `GET /api/incidents` every second. The incidents poll is what advances an unanswered request.
- The session brief still requires the page at 1280 px with no horizontal scroll, and status that can be read from about two metres if a live demo happens. The certain viewing context is the video frame.
- Resident profiles and the floor chat stay on the page.
- The phone trigger page is `/trigger`.
- Open: whether a live room demo happens.

## Brand Commitments

The name is CarePilot. Call it a documentation and communication assistant.

The user asked for a from-scratch visual system, for consistency and clarity. Nothing on the page is live. The current look is not a commitment.

Shared working agreement, not a new rule from this session: the plan in `docs/PLAN.md` is what the four sessions are already building to. The user asked that we stay on that page, and did not add or strike a rule.

## Evidence on Hand

Invented floor in `data/seed.ts`: Frau Huber (room 2), Herr Berger (room 3), Frau Novak (room 5). Staff: Anna Keller, Markus Leitner, Sara Demir.

Research and the build plan: `docs/research/00-recommendations.md`, `docs/PLAN.md`.

No real residents, no testimonials, no demo video file yet. The live URL is in `docs/vercel-url.txt`. Do not invent the rest.

## Product Principles

- The incident is on screen before any model, voice, or trace runs.
- A person assigns the incident, and a person closes it.
- A line on the briefing points at the record it came from.
- Say what was recorded and what is usual for that resident. Do not diagnose.
- The video frame has to make the beat obvious.

## Accessibility & Inclusion

English. The certain context is a recorded frame. If a live demo happens, status still has to be readable from about two metres at 1280 px. No other standard was set.
