# Agent 2 status: profiles and briefing

Only Agent 2 writes this file. Everyone reads it after each pull.

## Now

Checklist item 4: the chat saves an observation as a report.

## Done

- Checks in code for unsigned doses, as-needed doses with no recorded effect, and monitoring orders with no matching report. They run inside `generateBriefing`.
- Grok writes the `changes` section (`lib/agent/briefing-changes.ts`). Each line must cite a real report. A bad id drops the line. Briefing runs go through `withTrace({ name: "briefing", sessionId })`.
- Without `XAI_API_KEY`, or when that run throws, the changes section lists each report in the window as recorded.

## Blocked

## Requests

Address each one: `- [ ] @agent-<n>: what you need and why`. The owner ticks it when done.

## Contract additions

Optional fields or functions added to `lib/types.ts`, `lib/schemas.ts` or `lib/store.ts`.

## For the README
