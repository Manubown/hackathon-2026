/**
 * Seam between the agents and tracing. Agents wrap every model run in
 * `withTrace` and call `flushTelemetry` in `after()`. When Langfuse keys are
 * missing, both pass straight through and nothing is registered.
 */

import { propagateAttributes } from "@langfuse/tracing";
import { getLangfuseSpanProcessor } from "@/instrumentation";

export type TraceInfo = {
  /** Trace name: "escalation" or "briefing". */
  name: string;
  /** Groups all runs of one case: the incident id or the briefing id. */
  sessionId: string;
};

function hasLangfuseKeys(): boolean {
  return Boolean(process.env.LANGFUSE_PUBLIC_KEY && process.env.LANGFUSE_SECRET_KEY);
}

export async function withTrace<T>(trace: TraceInfo, run: () => Promise<T>): Promise<T> {
  if (!hasLangfuseKeys()) return run();
  return propagateAttributes(
    { traceName: trace.name, sessionId: trace.sessionId, tags: ["carepilot"] },
    run,
  );
}

export async function flushTelemetry(): Promise<void> {
  if (!hasLangfuseKeys()) return;
  await getLangfuseSpanProcessor()?.forceFlush();
}
