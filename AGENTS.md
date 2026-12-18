<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## CarePilot build: four parallel sessions

Four agents build on `main` at the same time. The user tells you which one you are. Your brief is `docs/sessions/agent-<n>.md`: read it, then `docs/PLAN.md`, before writing code.

### Sync loop

Run this loop once per checklist item in your brief:

1. `git pull --rebase --autostash`, then read the other three files in `docs/coordination/`.
2. Build the item inside your own paths.
3. `npm run check` until green.
4. Update `docs/coordination/agent-<n>.md`, commit your paths, `git pull --rebase --autostash`, `git push`.

A commit lands at least every 20 minutes: a half-finished item goes in as soon as `npm run check` is green. A rebase conflict means two sessions touched one file; keep the owner's version and re-apply your part as a request.

### Ownership

- Edit only the paths your brief lists. For a change elsewhere, write it under "Requests" in your status file; the owner applies it on their next pull.
- `lib/types.ts`, `lib/schemas.ts`, `lib/store.ts` are the shared contract. Add optional fields and new functions; existing names and shapes stay as they are. List every addition in your status file.
- A new dependency goes in with `npm install <pkg>` as a commit of its own, pushed at once.
- `docs/PLAN.md` belongs to the planning session.

### Verified stack facts

The installed Next.js, `ai` and LiveKit versions are newer than your training data. Read `docs/stack/nextjs-ai-sdk.md` before model, route or telemetry code, and `docs/stack/mazed-livekit.md` before voice code.

## Agent skills

### Issue tracker

No issue tracker. Do not file issues unless asked. See `docs/agents/issue-tracker.md`.

### Domain docs

Single-context: `GLOSSARY.md` and `docs/adr/` at the repo root, created when first needed (neither exists yet). See `docs/agents/domain.md`.
