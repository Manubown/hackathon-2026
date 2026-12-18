import { runBaselineEscalation } from "@/lib/agent/escalation-baseline";
import { decideWithModel } from "@/lib/agent/escalation-decide";
import { appendTimeline, IncidentError } from "@/lib/incidents";
import { withTrace } from "@/lib/integrations/telemetry";
import { getIncident } from "@/lib/store";
import type { Id, Incident } from "@/lib/types";

const MODEL_DECIDED = "The model decided the next step.";

function safeError(error: unknown): string {
  const message = error instanceof Error ? error.message : "unknown error";
  return message.replace(/xai-[A-Za-z0-9_-]+/g, "[redacted]").slice(0, 200);
}

/**
 * Decide the next step for one incident and take it. Runs after the event
 * arrives and after every answer that was not an acceptance.
 *
 * Makes at most one handoff request per run and then returns. The next answer
 * starts the next run. The model decides when `XAI_API_KEY` is set. The roster
 * picker decides when the key is missing, the run throws, or the incident is
 * still open afterwards.
 */
export async function runEscalation(incidentId: Id): Promise<Incident> {
  const incident = await getIncident(incidentId);
  if (!incident) throw new IncidentError(404, `No incident ${incidentId}`);
  if (incident.status !== "open") return incident;

  if (!process.env.XAI_API_KEY) {
    return runBaselineEscalation(
      incidentId,
      "No model key, so baseline rules decided the next step.",
    );
  }

  try {
    await withTrace({ name: "escalation", sessionId: incident.id }, () => decideWithModel(incident.id));
  } catch (error) {
    console.error(`escalation ${incidentId}: model run failed: ${safeError(error)}`);
    const current = await getIncident(incidentId);
    if (current && current.status !== "open") return appendTimeline(incidentId, "agent", MODEL_DECIDED);
    return runBaselineEscalation(
      incidentId,
      "The model run failed, so baseline rules decided the next step.",
    );
  }

  const updated = await getIncident(incidentId);
  if (!updated) throw new IncidentError(404, `No incident ${incidentId}`);
  if (updated.status === "open") {
    return runBaselineEscalation(
      incidentId,
      "The model left the incident open, so baseline rules decided the next step.",
    );
  }
  return appendTimeline(incidentId, "agent", MODEL_DECIDED);
}
