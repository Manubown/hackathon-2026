# Agent 4: voice and tracing

You make the agent's work visible in Langfuse, and you let a nurse answer a handoff request by talking to Mazed Percept-1. Both sit behind seams that already pass through, so the loop keeps working while you build.

**Read first:** `AGENTS.md` (sync loop, ownership), `docs/PLAN.md` (seams, product rules), `docs/stack/nextjs-ai-sdk.md` section 2, all of `docs/stack/mazed-livekit.md`, then `lib/integrations/voice.ts`, `lib/integrations/telemetry.ts` and `lib/agent/escalation.ts`.

## Your paths

- `lib/integrations/**`
- `instrumentation.ts` (new, repo root)
- `src/**`, `pyproject.toml`, `uv.lock`, `.python-version`
- `.env.example`
- `docs/coordination/agent-4.md`

## Fixed contract

- `withTrace(trace, run)` and `flushTelemetry()` keep their signatures. Agents 1 and 2 call them around every model run and in `after()`.
- `startVoiceRequest({ incident, request, staff })` keeps its signature and return type. It returns `{ started: false, reason }` whenever voice cannot start: missing env vars, a dispatch error, anything thrown. It never throws.
- The voice agent reports the answer with `POST /api/incidents/<incidentId>/responses`, body `{ requestId, outcome, via: "voice" }` where outcome is `accepted`, `declined` or `unclear`, and header `x-carepilot-secret` set to `CALLBACK_SECRET` from its own environment. A 409 means the request was already answered; treat it as done.
- Python talks to the Next.js app only through that route.

## Checklist

Tracing first: it is certain and the jury scores it. Run the sync loop from `AGENTS.md` after each item.

1. **Langfuse.** Add `instrumentation.ts` as in the stack notes. Implement `withTrace` with `propagateAttributes` (trace name and `sessionId`) and `flushTelemetry` with `forceFlush` on the shared span processor. When the Langfuse keys are missing, both stay pass-through and nothing is registered.

   Done when: with keys in `.env.local`, a chat message at `http://localhost:3000` produces a trace in Langfuse showing the tool calls, and `node scripts/smoke.mjs` still passes with the keys removed.

2. **Trace per incident.** Once Agent 1 reports the Grok escalation in `docs/coordination/agent-1.md`, run the smoke script with all keys set and find the escalation runs in Langfuse grouped under one session per incident id.

   Done when: your status file holds the link to a session that shows a decline followed by a second request.

3. **Voice agent.** Write `src/hackathon_2026_agents/agent.py` from the skeleton in `docs/stack/mazed-livekit.md`, with these changes: read `incidentId`, `requestId`, `script` and `baseUrl` from the dispatch metadata; post to the responses route described above; map the model's answer to `accepted`, `declined` or `unclear`. The agent's first sentence says it is an AI assistant, then it speaks the `script` and asks whether the person takes it. It says nothing about the resident beyond the script.

   Done when: `uv run python src/hackathon_2026_agents/agent.py dev` registers the worker without errors.

4. **Dispatch from Next.js.** Implement `startVoiceRequest`: create the dispatch for agent `carepilot-alert` in room `alert-<requestId>` with the metadata above, mint the join token, return the `joinUrl`. `baseUrl` is `CAREPILOT_BASE_URL`, else `https://` plus Vercel's `VERCEL_PROJECT_PRODUCTION_URL`, else `http://localhost:3000`. Add every new env var name to `.env.example`.

   Done when: with the worker running and all keys set, sending a fall puts a `joinUrl` on the pending request in `GET /api/state`; opening it and saying "no" moves the incident to the next nurse, and saying "yes" on the second link assigns it.

5. **Decision at 15:30.** If item 4 is not done by then, leave `startVoiceRequest` returning `started: false`, say so in your status file, and spend the rest of the time on tracing quality and on helping Agent 1 verify the Vercel run. The station-view buttons carry the demo.

6. **README input.** Write a section "Voice and tracing" in your status file: what Percept-1 does in the loop, what a trace shows, what happens when either is unavailable, and that the voice agent speaks English only. Agent 3 copies it into the README.

## Checks

- `npm run check` before every commit that touches TypeScript.
- `node scripts/smoke.mjs` against `npm run dev` after items 1 and 4. With voice active, the smoke script still answers through the station-view route; it must pass.

## Leave alone

Escalation decisions, incident transitions, briefing, UI. A real phone call over SIP is out of scope. If a shared type lacks something, add an optional field and note it in your status file.
