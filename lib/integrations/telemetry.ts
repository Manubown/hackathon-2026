/**
 * Seam between the agents and tracing. Agents wrap every model run in
 * `withTrace` and call `flushTelemetry` in `after()`. Until Langfuse is wired
 * in (docs/stack/nextjs-ai-sdk.md, section 2), both pass straight through.
 */

export type TraceInfo = {
  /** Trace name: "escalation" or "briefing". */
  name: string;
  /** Groups all runs of one case: the incident id or the briefing id. */
  sessionId: string;
};

export async function withTrace<T>(trace: TraceInfo, run: () => Promise<T>): Promise<T> {
  void trace;
  return run();
}

export async function flushTelemetry(): Promise<void> {}
