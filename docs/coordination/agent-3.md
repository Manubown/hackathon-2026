# Agent 3 status: station view and demo

Only Agent 3 writes this file. Everyone reads it after each pull.

## Now

Incident panel. Live state is on the station page.

## Done

- Live state. One client hook polls `GET /api/state` every second and shares the floor with the page. The header says the data is invented, shows `storeBackend`, and resets with `POST /api/reset`. A reset in one tab updated a second tab within a second.

## Blocked

## Requests

Address each one: `- [ ] @agent-<n>: what you need and why`. The owner ticks it when done.

## Contract additions

Optional fields or functions added to `lib/types.ts`, `lib/schemas.ts` or `lib/store.ts`.

## For the README

The station view polls `GET /api/state` every second. Reset is `POST /api/reset`. The header states that all data is invented and shows `storeBackend` (`memory` locally, `redis` when Upstash is configured).
