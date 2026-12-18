import { getProtocol, newId, saveProtocol } from "@/lib/store";
import type { Id, ProtocolEntry, ProtocolKind, ProtocolStatus } from "@/lib/types";

/**
 * Steps the station shows while an agent run is in progress.
 * Writes are queued in this process so two tools cannot drop each other's row.
 */

let tail: Promise<void> = Promise.resolve();

function turn<T>(work: () => Promise<T>): Promise<T> {
  const run = tail.then(work, work);
  tail = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

/** A short, key-free line safe to put on the station. */
export function redactDetail(error: unknown): string {
  const message = error instanceof Error ? error.message : "The step failed.";
  return message.replace(/xai-[A-Za-z0-9_-]+/g, "[redacted]").slice(0, 160);
}

export async function startStep(input: {
  runId: Id;
  kind: ProtocolKind;
  incidentId?: Id;
  title: string;
  detail?: string;
  status?: ProtocolStatus;
}): Promise<Id> {
  return turn(async () => {
    const now = new Date().toISOString();
    const status = input.status ?? "running";
    const entry: ProtocolEntry = {
      id: newId("step"),
      at: now,
      status,
      title: input.title,
      detail: input.detail,
      kind: input.kind,
      runId: input.runId,
      incidentId: input.incidentId,
    };
    if (status === "done" || status === "failed") entry.endedAt = now;
    const entries = await getProtocol();
    entries.push(entry);
    await saveProtocol(entries);
    return entry.id;
  });
}

export async function finishStep(
  id: Id,
  patch: { status: "done" | "failed" | "waiting"; title?: string; detail?: string },
): Promise<void> {
  await turn(async () => {
    const entries = await getProtocol();
    const step = entries.find((entry) => entry.id === id);
    if (!step || step.status === "done" || step.status === "failed") return;
    step.status = patch.status;
    if (patch.status !== "waiting") step.endedAt = new Date().toISOString();
    if (patch.title) step.title = patch.title;
    if (patch.detail !== undefined) step.detail = patch.detail;
    await saveProtocol(entries);
  });
}

/** Rename a step that is still waiting. A finished step stays as it is. */
export async function retitleWaitingStep(id: Id, title: string): Promise<void> {
  await turn(async () => {
    const entries = await getProtocol();
    const step = entries.find((entry) => entry.id === id);
    if (!step || step.status !== "waiting" || step.title === title) return;
    step.title = title;
    await saveProtocol(entries);
  });
}

/**
 * Close the open "waiting for an answer" row. Running rows stay with the code
 * that started them, so a decision still in progress can finish its own line.
 */
export async function settleOpenSteps(incidentId: Id, title: string): Promise<void> {
  await turn(async () => {
    const entries = await getProtocol();
    const now = new Date().toISOString();
    let changed = false;
    for (const step of entries) {
      if (step.incidentId !== incidentId || step.status !== "waiting") continue;
      step.title = title;
      step.status = "done";
      step.endedAt = now;
      changed = true;
    }
    if (changed) await saveProtocol(entries);
  });
}

/** Mark a crashed run's open rows as failed before the next run starts. */
export async function abandonOpenSteps(incidentId: Id): Promise<void> {
  await turn(async () => {
    const entries = await getProtocol();
    const now = new Date().toISOString();
    let changed = false;
    for (const step of entries) {
      if (step.incidentId !== incidentId) continue;
      if (step.status !== "running" && step.status !== "waiting") continue;
      step.status = "failed";
      step.endedAt = now;
      step.detail = step.detail ?? "This step did not finish.";
      changed = true;
    }
    if (changed) await saveProtocol(entries);
  });
}
