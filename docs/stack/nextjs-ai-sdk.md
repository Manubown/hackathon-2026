# Stack facts: Next.js 16.5.3 · ai 7.1.14 · @ai-sdk/xai 5.0.67 · Langfuse · Upstash

Verified 2026-12-18 against installed `node_modules` (ai 7.1.14, @ai-sdk/xai 5.0.67, next 16.5.3, zod 4.6.7) and the first-party URLs cited. `AI_DTS` = `node_modules/ai/dist/index-DkhrJIJo.d.ts`. Snippets marked **[tsc ✓]** compiled in §6.

## 1. `ai` v7: agent run, results, structured output, tool errors

- Step limit: `stopWhen: isStepCount(n)` (`AI_DTS:3862`). `stepCountIs` was renamed to `isStepCount` (`node_modules/ai/CHANGELOG.md`, 3debdb7) and survives only as an export alias (`dist/index.d.ts`). **The default is `isStepCount(1)`** (`AI_DTS:6297-6303`), so without `stopWhen` the model never sees a tool result. An array stops on any match (e.g. `hasToolCall('name')`).
- `system` is deprecated; use `instructions` (`AI_DTS:1066-1076`). Portable `reasoning: 'none'|'minimal'|'low'|'medium'|'high'|'xhigh'|'max'|'provider-default'`; a reasoning option in `providerOptions.<provider>` wins (`node_modules/ai/docs/03-ai-sdk-core/26-reasoning.mdx`).

```ts
// [tsc ✓] core/check-ai.ts
import { xai } from "@ai-sdk/xai";
import { generateText, isStepCount, tool } from "ai";
import { z } from "zod";

const tools = {
  lookup_resident: tool({
    description: "Look up a resident by name or room.",
    inputSchema: z.object({ query: z.string() }),
    execute: async ({ query }) => ({ found: true, query }),
  }),
};
const result = await generateText({
  model: xai("grok-4.7"), instructions: "You are CarePilot.", prompt: "Who should I call for room 2?",
  tools, stopWhen: isStepCount(5),
});
result.text;                 // text of the FINAL step only ("" if it had no text)
for (const c of result.toolCalls)   // all steps
  if (!c.dynamic && c.toolName === "lookup_resident") c.input.query;      // typed
for (const r of result.toolResults) // all steps
  if (!r.dynamic && r.toolName === "lookup_resident") r.output.found;     // typed
result.steps; result.finalStep; result.stoppedBy; result.finishReason; result.usage; result.responseMessages;
```

- Result fields come from `AI_DTS:5907-6040`. `totalUsage`, `reasoningText`, `request`, `response` and `providerMetadata` are deprecated (use `usage` / `finalStep.*`). **Without the `!c.dynamic` check, `input` and `output` are typed `unknown`** (tsc error TS18046 seen in §6; the docs pattern is in `docs/03-ai-sdk-core/15-tools-and-tool-calling.mdx:770`).
- **Structured output**: pass `generateText({ output: Output.object({ name?, description?, schema }) })` and read `result.output`. `generateObject`/`streamObject` are deprecated and say "Use `generateText` with an `output` setting instead" (`AI_DTS:9617`, `:10043`). Also available: `Output.array({ element })`, `Output.choice({ options })`, `Output.json()`. Generating the output **counts as one step**, so leave room in `stopWhen` when you combine it with tools (`docs/03-ai-sdk-core/10-generating-structured-data.mdx`).

```ts
// [tsc ✓]
import { generateText, NoObjectGeneratedError, Output } from "ai";
const Triage = z.object({ urgency: z.enum(["low", "medium", "high"]), reason: z.string() });
try {
  const { output } = await generateText({ model: xai("grok-4.20-non-reasoning"),
    prompt: "Classify: resident fell, conscious.", output: Output.object({ name: "Triage", schema: Triage }) });
  output.urgency; // "low" | "medium" | "high"
} catch (e) {
  if (NoObjectGeneratedError.isInstance(e)) console.error(e.text, e.cause); // parse/validation failed
  throw e;
}
```

- In the same doc, §Error Handling: if the response fails to parse or fails the schema, the call rejects with `NoObjectGeneratedError`. Reading `result.output` (a getter, and destructuring counts) throws `NoOutputGeneratedError` when the final step ended with something other than `stop`, for example `tool-calls`.
- **Errors thrown by a tool's `execute` do not throw out of `generateText`.** They become `{ type: 'tool-error', toolName, toolCallId, input, error: unknown }` content parts (`AI_DTS:1630-1641`), and the loop continues so the model sees the error. Collect them with `result.steps.flatMap(s => s.content.filter(p => p.type === "tool-error"))` [tsc ✓]. `NoSuchToolError`, `InvalidToolInputError` and `ToolCallRepairError` **are** thrown (`15-tools-and-tool-calling.mdx:1195-1243`). In `streamText`, tool errors appear as `tool-error` stream parts and other errors as `error` parts.

## 2. Telemetry (v7) and Langfuse on Vercel

- The option is **`telemetry`**. `experimental_telemetry` is a deprecated alias (`AI_DTS:6304-6312`). Shape (`AI_DTS:1343-1390`): `{ isEnabled?, recordInputs?, recordOutputs?, functionId?, includeRuntimeContext?, includeToolsContext?, integrations? }`.
- **There is no `metadata` field.** `telemetry: { metadata }` is a type error (verified with `@ts-expect-error`, §6). For metadata, pass `runtimeContext: {...}` and whitelist keys with `telemetry.includeRuntimeContext: { key: true }`. Keys you don't whitelist are never sent (`docs/03-ai-sdk-core/60-telemetry.mdx` §Telemetry Metadata).
- Telemetry is **opt-out once an integration is registered** with `registerTelemetry(...)` (`AI_DTS:11960`). Before that, global integrations receive nothing. To opt one call out, pass `telemetry: { isEnabled: false }`. Plain OTel without Langfuse uses `@ai-sdk/otel` → `registerTelemetry(new OpenTelemetry())` (same doc).
- **Langfuse (first-party, for AI SDK 7)**: the `@langfuse/vercel-ai-sdk` integration plus `LangfuseSpanProcessor` ([langfuse.com/integrations/frameworks/vercel-ai-sdk](https://langfuse.com/integrations/frameworks/vercel-ai-sdk) §AI SDK 7; npm README of `@langfuse/vercel-ai-sdk`). It requires **Node ≥ 22** (`engines`). Vercel's default is 26.x ([vercel.com/docs/.../node-js-versions](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)).
- **Packages to add** (none are installed): `npm install @langfuse/otel @langfuse/vercel-ai-sdk @langfuse/tracing @opentelemetry/sdk-trace-node @opentelemetry/api`. Versions resolved 2026-12-18: 6.2.0 / 6.2.0 / 6.2.0 / 2.12.2 / 1.9.1. This pulls in `@ai-sdk/otel@1.0.205`, which pins `ai: 7.1.14` exactly, the same as the repo. Env vars: `LANGFUSE_PUBLIC_KEY`, `LANGFUSE_SECRET_KEY`, `LANGFUSE_BASE_URL` (EU `https://cloud.langfuse.com`, US `https://us.cloud.langfuse.com`).
- The `instrumentation.ts` below follows Langfuse's own Next.js + AI SDK 7 example ([langfuse-examples/applications/user-feedback/instrumentation.ts](https://github.com/langfuse/langfuse-examples/blob/main/applications/user-feedback/instrumentation.ts), [PR #38](https://github.com/langfuse/langfuse-examples/pull/38)). The `globalThis` singleton is required: Next bundles `instrumentation.ts` separately from route handlers, so without it `forceFlush()` runs on a second processor instance and does nothing.

```ts
// instrumentation.ts (REPO ROOT, next to app/)  [tsc ✓] obs/instrumentation.ts
import { LangfuseSpanProcessor } from "@langfuse/otel";
import { LangfuseVercelAiSdkIntegration } from "@langfuse/vercel-ai-sdk";
import { NodeTracerProvider } from "@opentelemetry/sdk-trace-node";
import { registerTelemetry } from "ai";

const g = globalThis as typeof globalThis & { langfuseSpanProcessor?: LangfuseSpanProcessor };
export const langfuseSpanProcessor = (g.langfuseSpanProcessor ??= new LangfuseSpanProcessor());

export function register() {
  const tracerProvider = new NodeTracerProvider({ spanProcessors: [langfuseSpanProcessor] });
  tracerProvider.register();
  registerTelemetry(new LangfuseVercelAiSdkIntegration());
}
```

```ts
// app/api/triage/route.ts  [tsc ✓] obs/route.ts
import { propagateAttributes } from "@langfuse/tracing";
import { after } from "next/server";
import { langfuseSpanProcessor } from "@/instrumentation";

const result = await propagateAttributes(
  { traceName: "triage", sessionId: caseId, tags: ["carepilot"], metadata: { ward: "2" } }, // trace-level attrs
  () => generateText({
    model: xai("grok-4.7"), prompt: note,
    runtimeContext: { caseId },
    telemetry: { functionId: "triage", includeRuntimeContext: { caseId: true } }, // → observation metadata
  }),
);
after(async () => await langfuseSpanProcessor.forceFlush()); // required on serverless
// Whitelisted runtimeContext keys → observation metadata; `langfusePrompt` links a prompt version instead (@langfuse/vercel-ai-sdk README).
```

## 3. `@ai-sdk/xai` v5

- `xai(id)` uses the **Responses API by default since AI SDK 7**, the same as `xai.responses(id)`. The key comes from `XAI_API_KEY` (`node_modules/@ai-sdk/xai/docs/01-xai.mdx:46,238`; `dist/index.d.ts:844-853`).
- Language model ids in the types (`dist/index.d.ts:168-229`, `languageModelDefinitions`): `grok-4.7`, `grok-4.6`, `grok-4.5`, `grok-4.20-reasoning`, `grok-4.20-non-reasoning`, `grok-4-1`, `grok-4`, `grok-3-mini`, and the undocumented `grok-4.3` and `grok-latest`. Any other string is also accepted. **No `*-fast` id exists in the types.**
- **Strong: `grok-4.7`.** xAI calls it "the most capable model we've built" ($2 / $6 per 1M tokens under 200k; [docs.x.ai/developers/models](https://docs.x.ai/developers/models)).
- **Fast and cheap: `grok-4.20-non-reasoning`.** It has no reasoning phase and costs $1.25 / $2.50. The types don't label any model "fast"; picking it for latency is [INFERENCE] from "no reasoning". An alternative is `grok-4.7` with `reasoningEffort: 'low'`, which the docs describe as "still fast. Good for general agentic use and tool calling" (`01-xai.mdx:155`).
- `providerOptions.xai` (`XaiLanguageModelResponsesOptions`, `dist/index.d.ts:309-324`):
  - Accepted keys: `reasoningEffort: 'none'|'low'|'medium'|'high'|'xhigh'`, `reasoningSummary`, `parallelToolCalls`, `serviceTier: 'default'|'priority'`, `store`, `previousResponseId`, `promptCacheKey`, `maxTurns`, `user`, `safetyIdentifier`, `include`, `logprobs`, `topLogprobs`, `minP`.
  - Accepted efforts (`01-xai.mdx:166-175`, `.d.ts:168-229`): 4.7/4.6/4.5 low–xhigh and **reject `'none'`**; `grok-4.20-*` take no `reasoningEffort`; `grok-4`/`grok-3-mini` none–xhigh; `grok-4-1`/`grok-4.3` none–high.
  - **The types don't enforce any of this.** `reasoningEffort: 'none'` on grok-4.7 and even a misspelled key both compile (§6). Write `{ reasoningEffort: "low" } satisfies XaiLanguageModelResponsesOptions`, which catches typos and invalid enum values [tsc ✓].
- Server-side xAI tools (`xai.tools.webSearch` etc.) cannot be mixed with your own function `tool()`s in one request (`01-xai.mdx` §Provider Options note).

## 4. Next.js 16.5.3 (`node_modules/next/dist/docs/`)

- **`params` is a Promise** (`app/api-reference/file-conventions/route.md` §context): `export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) { const { id } = await params }` [tsc ✓]. The global `RouteContext<'/api/cases/[id]'>` helper works only after `next dev`/`build`/`typegen` generated its types.
- **Cache Components is on in this repo; unsupported in pages, layouts and route handlers:** `dynamic`, `dynamicParams`, `revalidate`, `fetchCache`, `runtime` (`route.md:707`, `route-segment-config/index.md`). Delete any `export const dynamic = 'force-dynamic'` (`guides/migrating-to-cache-components.md:137`). `maxDuration` **is** supported: `export const maxDuration = 60` (seconds) [tsc ✓] (`route-segment-config/maxDuration.md`).
- **GET handlers** follow the page model: prerendered at build time unless they touch uncached or runtime data. Prerendering stops at network or DB access, request properties (`req.url`, headers, body), `cookies()`, `headers()`, `connection()`, or random/time values (`getting-started/route-handlers.md:98-155`). For live data, make `await connection()` (`next/server`) the first line of `GET` [tsc ✓]: explicitly per-request, and the Redis/AI call stays out of the build. `'use cache'` only works in helpers, never on the handler. POST and other methods are never cached.
- **Pages**: a server component that reads uncached or runtime data must sit inside `<Suspense fallback>`, else the "blocking-route" insight/error (`getting-started/caching.md:103-201`). For `Date`/`Math.random` there, `await io()` (`next/cache`) or `await connection()` first (`functions/io.md`, `functions/connection.md`). Polling page: `"use client"` component, `fetch(url, { cache: "no-store" })` in `useEffect` + `setInterval` [tsc ✓]. Its static shell prerenders fine; data comes from the per-request GET.
- **`after(cb)`** (`next/server`, `functions/after.md`): runs after the response is sent, in Route Handlers, Server Functions, Server Components and Proxy. On Vercel it uses `waitUntil`; bounded by `maxDuration`; best-effort, no retry. Runs even when the handler throws; does not make a route dynamic.
- **`instrumentation.ts`** goes in the project root, or in `src/` only if `app/` lives in `src/` (`file-conventions/instrumentation.md`, `src-folder.md:31`). **Here: repo root** (`app/` is at the root; `src/` is the Python package). `export function register()` runs once per server instance, may be async; `process.env.NEXT_RUNTIME` is `nodejs` or `edge`.

## 5. Upstash Redis on Vercel

- Package: `@upstash/redis` (latest 1.41.1; **not installed**, so add it with `npm install @upstash/redis`).
- **The Vercel Marketplace integration sets** `KV_REST_API_URL`, `KV_REST_API_TOKEN`, `KV_REST_API_READ_ONLY_TOKEN`, `KV_URL`, `REDIS_URL` ([upstash.com/docs/redis/howto/vercelintegration](https://upstash.com/docs/redis/howto/vercelintegration) §Environment variable names).
- `Redis.fromEnv()` (Node entry) reads `UPSTASH_REDIS_REST_URL`/`_TOKEN` **and falls back to `KV_REST_API_URL`/`KV_REST_API_TOKEN`** (verified in `@upstash/redis@1.41.1/nodejs.mjs:290-306`), so it works with the Marketplace names as-is. Redeploy after you connect the integration.
- Its fetch defaults to `cache: "no-store"` (`nodejs.mjs:258`). JSON (de)serialization is automatic: `automaticDeserialization` defaults to `true`.

```ts
// app/api/cases/[id]/route.ts  [tsc ✓] obs/redis.ts
import { Redis } from "@upstash/redis";
import { connection } from "next/server";
const redis = Redis.fromEnv();
type CaseState = { id: string; status: "open" | "accepted"; updatedAt: number };

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const state = await redis.get<CaseState>(`case:${id}`); // CaseState | null
  return state ? Response.json(state) : Response.json({ error: "not found" }, { status: 404 });
}
export async function PUT(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const state: CaseState = { id, status: "accepted", updatedAt: Date.now() };
  await redis.set(`case:${id}`, state, { ex: 60 * 60 * 24 }); // TTL seconds; also px/exat/pxat/keepTtl, nx/xx
  return Response.json(state);
}
```

## 6. Verification run

- **Setup**: `npm install` (node_modules was missing). It rewrote `package-lock.json`: the root `name` changed `hackathon-next`→`hackathon-2026` and some `libc` fields were dropped (npm-version drift only). Restored with `git checkout -- package-lock.json`; `package.json` was unchanged. npm also warned that `eslint-plugin-react@7.37.5` has a peer-dependency range of eslint ≤9 while eslint 10 is installed. This is harmless for lint.
- **Items 1 & 4**: scratch project `%TEMP%\carepilot-tscheck\core` (tsconfig: `moduleResolution: bundler`, `strict`, `paths` → `…/Hackathon/node_modules/*` + `@types/*`; files `check-ai.ts`, `check-next-route.ts`, `check-next-page.tsx`, `check-negative.ts`, `check-neg2.ts`). `Hackathon/node_modules/.bin/tsc -p tsconfig.json --noEmit` → **exit 0**. Before adding the `!c.dynamic` guard it reported `TS18046 'call.input'/'r.output' is of type 'unknown'`. Negative probes: `@ts-expect-error` confirms `telemetry.metadata` is rejected and `satisfies` catches typos/bad enums; unguarded `providerOptions` typos compile.
- **Items 2 & 5**: scratch project `%TEMP%\carepilot-tscheck\obs`. It has `@langfuse/*@6.2.0`, `@opentelemetry/sdk-trace-node@2.12.2` and `@upstash/redis@1.41.1` installed locally, and `ai`/`next`/`zod`/`@ai-sdk/xai` mapped to the repo. `tsc -p tsconfig.json --noEmit` → **exit 0**. This was a type-check only; nothing was run against live Langfuse or Upstash.
- **Repo as-is**: `npm run lint` → **exit 0, clean**. `npx tsc --noEmit` on a fresh checkout → **exit 2**: `app/layout.tsx(20,50): Cannot find name 'LayoutProps'` (global generated into `.next/types`). After `npx next typegen` (writes only the git-ignored `.next/`), `npx tsc --noEmit` → **exit 0**. Run `next typegen` (or `next dev`/`build`) before `tsc`.
- **Existing code**: `app/api/chat/route.ts` still passes the deprecated `system:` (use `instructions`); it compiles and lints clean.
