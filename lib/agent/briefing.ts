import { changesLines } from "@/lib/agent/briefing-changes";
import { finishStep, redactDetail, startStep } from "@/lib/agent/protocol";
import { asNeededWithoutEffectLines, unsignedDoseLines } from "@/lib/checks/doses";
import { missingMonitoringLines } from "@/lib/checks/monitoring";
import { getWorld, newId, saveBriefing } from "@/lib/store";
import type { Briefing, BriefingLine, ISODateTime } from "@/lib/types";

const DEFAULT_WINDOW_HOURS = 12;

/**
 * Build the shift briefing for everything after `since` and store it.
 *
 * Baseline without a model: incidents, their open follow-up tasks, and
 * doctor's orders started or stopped in the window. Deterministic checks add
 * unsigned doses, as-needed doses with no recorded effect, and monitoring
 * orders with no matching report. A model writes the changes section: what
 * was recorded against what is usual for that person. Every line cites the
 * record it came from.
 */
export async function generateBriefing(input: { since?: ISODateTime } = {}): Promise<Briefing> {
  const now = new Date();
  const nowIso = now.toISOString();
  const since =
    input.since ?? new Date(now.getTime() - DEFAULT_WINDOW_HOURS * 60 * 60 * 1000).toISOString();
  const world = await getWorld();
  const staffName = (id?: string) => world.staff.find((s) => s.id === id)?.name ?? "nobody";
  const lines: BriefingLine[] = [];
  const add = (line: Omit<BriefingLine, "id">) => lines.push({ ...line, id: newId("line") });
  const runId = newId("run");
  const reading = await startStep({ runId, kind: "briefing", title: "Reading incidents, orders and open items" });
  let open: string | null = reading;

  try {
    for (const incident of world.incidents.filter((i) => i.receivedAt >= since)) {
      const declined = incident.requests
        .filter((r) => r.outcome === "declined")
        .map((r) => staffName(r.staffId));
      const outcome =
        incident.status === "accepted" || incident.status === "closed"
          ? `Taken by ${staffName(incident.acceptedBy)}`
          : incident.status === "escalated"
            ? "Nobody accepted; with the shift lead"
            : "Not yet taken";
      add({
        residentId: incident.residentId,
        section: "incidents",
        text: `Fall signal (simulated). ${outcome}${declined.length ? ` after ${declined.join(" and ")} declined` : ""}.`,
        sources: [{ kind: "incident", id: incident.id }],
      });
    }

    for (const task of world.tasks.filter((t) => t.status === "open")) {
      add({
        residentId: task.residentId,
        section: "open",
        text: `Open: ${task.title}.`,
        sources: [{ kind: "task", id: task.id }, ...(task.from ? [task.from] : [])],
      });
    }

    for (const order of world.orders) {
      const stopped = order.stoppedAt !== undefined && order.stoppedAt >= since;
      if (!stopped && order.startedAt < since) continue;
      add({
        residentId: order.residentId,
        section: "orders",
        text: `${stopped ? "Stopped" : "New order"}: ${order.text} (${order.prescriber}).`,
        sources: [{ kind: "order", id: order.id }],
      });
    }

    await finishStep(reading, {
      status: "done",
      title: "Read incidents, orders and open items",
      detail: lines.length === 1 ? "1 line from the floor." : `${lines.length} lines from the floor.`,
    });

    const checking = await startStep({ runId, kind: "briefing", title: "Checking doses and monitoring" });
    open = checking;
    const beforeChecks = lines.length;
    for (const line of [
      ...unsignedDoseLines(world, nowIso),
      ...asNeededWithoutEffectLines(world),
      ...missingMonitoringLines(world, since, nowIso),
    ]) {
      add(line);
    }
    const found = lines.length - beforeChecks;
    await finishStep(checking, {
      status: "done",
      title: "Checked doses and monitoring",
      detail: found === 0 ? "Nothing unsigned or missing." : found === 1 ? "1 item to mention." : `${found} items to mention.`,
    });
    open = null;

    const briefingId = newId("brief");
    for (const line of await changesLines({ world, since, now, briefingId, runId })) {
      add(line);
    }

    await startStep({
      runId,
      kind: "briefing",
      status: "done",
      title: "Shift briefing is ready",
      detail: lines.length === 1 ? "1 line." : `${lines.length} lines.`,
    });

    const briefing: Briefing = { id: briefingId, generatedAt: nowIso, since, lines };
    await saveBriefing(briefing);
    return briefing;
  } catch (error) {
    if (open) await finishStep(open, { status: "failed", detail: redactDetail(error) });
    else {
      await startStep({
        runId,
        kind: "briefing",
        status: "failed",
        title: "The briefing stopped",
        detail: redactDetail(error),
      });
    }
    throw error;
  }
}
