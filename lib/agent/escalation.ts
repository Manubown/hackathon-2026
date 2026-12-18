import { decideWithModel } from "@/lib/agent/escalation-decide";
import { IncidentError } from "@/lib/incidents";
import { withTrace } from "@/lib/integrations/telemetry";
import { getIncident } from "@/lib/store";
import type { Id, Incident } from "@/lib/types";

/**
 * Decide the next step for one incident and take it. Runs after the event
 * arrives and after every answer that was not an acceptance.
 *
 * Makes at most one handoff request per run and then returns. The next answer
 * starts the next run. The model run is traced as "escalation" for this incident.
 */
export async function runEscalation(incidentId: Id): Promise<Incident> {
  const incident = await getIncident(incidentId);
  if (!incident) throw new IncidentError(404, `No incident ${incidentId}`);
  if (incident.status !== "open") return incident;

  await withTrace({ name: "escalation", sessionId: incident.id }, () => decideWithModel(incident.id));

  const updated = await getIncident(incidentId);
  if (!updated) throw new IncidentError(404, `No incident ${incidentId}`);
  return updated;
}
