import { after } from "next/server";
import { runEscalation } from "@/lib/agent/escalation";
import { expirePendingRequests } from "@/lib/incidents";
import { flushTelemetry } from "@/lib/integrations/telemetry";
import { getIncident } from "@/lib/store";

const continuing = new Set<string>();

/**
 * Expire stale handoffs and start the next escalation run after the response.
 * The set stops two polls of the same incident from starting two runs.
 */
export async function expireAndContinue(): Promise<void> {
  const ids = await expirePendingRequests();
  const start = ids.filter((id) => {
    if (continuing.has(id)) return false;
    continuing.add(id);
    return true;
  });
  if (start.length === 0) return;

  after(async () => {
    try {
      for (const id of start) {
        try {
          const incident = await getIncident(id);
          if (incident?.status === "open") await runEscalation(id);
        } catch (error) {
          const message = error instanceof Error ? error.message : "unknown error";
          console.error(`escalation ${id}: follow-up after timeout failed: ${message.slice(0, 200)}`);
        }
      }
      await flushTelemetry();
    } finally {
      for (const id of start) continuing.delete(id);
    }
  });
}
