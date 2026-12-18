# Agent 2: profiles and briefing

You turn the baseline briefing into the full shift briefing: deterministic checks in code, and a Grok agent that describes what changed against each resident's own normal. Every line cites its records.

**Read first:** `AGENTS.md` (sync loop, ownership), `docs/PLAN.md` (the seed scenario table is your acceptance list), `docs/stack/nextjs-ai-sdk.md` sections 1 to 4, then `lib/agent/briefing.ts`, `data/seed.ts` and `app/api/chat/route.ts`. Background on why lines stay descriptive: `docs/research/00-recommendations.md`.

## Your paths

- `lib/agent/briefing.ts` and new files `lib/agent/briefing-*.ts`
- `lib/checks/**` (new)
- `data/**`
- `app/api/briefing/**`, `app/api/chat/**`
- `docs/coordination/agent-2.md`

## Fixed contract

- `generateBriefing(input: { since?: ISODateTime }): Promise<Briefing>` keeps its signature, stores the briefing and returns it.
- Every `BriefingLine` has at least one `SourceRef`, and every ref points at a record that exists in the store. `scripts/smoke.mjs` checks this.
- Record ids in `data/seed.ts` stay as they are; `scripts/smoke.mjs` and the plan refer to them. Adding records is fine.
- Every model run goes through `withTrace({ name: "briefing", sessionId: briefing.id }, ...)` from `lib/integrations/telemetry.ts` and passes `telemetry: { functionId: "briefing" }`.

## Checklist

Work top to bottom. Run the sync loop from `AGENTS.md` after each item.

1. **Checks in code.** In `lib/checks/`, write pure functions that take the `World` and `since` and return finished `BriefingLine` data (without `id`):
   - unsigned doses: `status === "open"` with `dueAt` in the past → section `open`, citing the dose and its order;
   - as-needed doses given without `effect` → section `not_documented`, citing the dose and its order;
   - monitoring orders with no report of the matching category since the later of `since` and the order's start → section `not_documented`, citing the order. Map "Blood pressure" to category `vitals` and "Fluid chart" to `intake`.

   Add them to `generateBriefing` next to the baseline lines.

   Done when: after `POST /api/reset` and `POST /api/briefing`, the response contains the `open` and `not_documented` lines from the seed scenario table in `docs/PLAN.md`.

2. **Grok writes the `changes` section.** Run `generateText` with `model` and `briefingOptions` from `lib/agent/models.ts`, tools, and `output: Output.object(...)`:
   - `list_reports({ residentId, hours })`: report entries, so the model can look further back than `since` for a trend;
   - `get_resident({ residentId })`: the profile with `usual`.

   The output is a list of `{ residentId, text, sourceIds }`. In code, after the run: resolve each id to a `SourceRef`, drop a line when any id does not exist, and drop a line with no report source. The instructions carry the product rules from `docs/PLAN.md`: state what was recorded and what is usual for this person, one sentence per line.

   Done when: the briefing contains a `changes` line for each of the three residents matching the seed scenario table, and `node scripts/smoke.mjs` passes.

3. **Fallback without a model.** When `XAI_API_KEY` is missing or the run throws, the `changes` section lists each report in the window as recorded, citing it.

   Done when: `node scripts/smoke.mjs` passes with `XAI_API_KEY` unset and the briefing still has `changes` lines.

4. **Chat saves observations.** In `app/api/chat/route.ts`, add a tool `record_observation({ residentId, category, text })` that calls `addReport` with `origin: "chat"`, `authorId: "staff-keller"` and the current time. Replace `system` with `instructions`. The instructions tell the model to save what the nurse observed in the nurse's words, then answer as before.

   Done when: sending "Frau Novak ate only half her lunch" in the chat adds a report with `origin: "chat"` to `GET /api/state`, and the next briefing has a line citing it.

5. **README input.** Write a section "How the briefing is built" in your status file: which lines come from code, which from the model, how sources are validated, what happens without the model. Agent 3 copies it into the README.

## Checks

- `npm run check` before every commit.
- `node scripts/smoke.mjs` against `npm run dev` after items 1, 2 and 3.

## Leave alone

Incident transitions, UI, voice and tracing internals. If a shared type lacks something, add an optional field and note it in your status file.
