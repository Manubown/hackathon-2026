import { generateText, isStepCount, Output, tool } from "ai";
import { z } from "zod";
import { briefingOptions, model } from "@/lib/agent/models";
import { finishStep, redactDetail, startStep } from "@/lib/agent/protocol";
import type { BriefingLineDraft } from "@/lib/checks/doses";
import { withTrace } from "@/lib/integrations/telemetry";
import type { Id, ISODateTime, SourceKind, SourceRef, World } from "@/lib/types";

const CONTEXT_HOURS = 48;

const ChangesSchema = z.object({
  lines: z.array(
    z.object({
      residentId: z.string(),
      text: z.string(),
      sourceIds: z.array(z.string()),
    }),
  ),
});

const INSTRUCTIONS = `You write the changes section of a shift briefing for a nursing home.
Rules:
- State what was recorded and what is usual for this person. One sentence per line.
- Keep the numbers that were recorded, such as millilitres, pain out of 10, and minutes.
- Descriptive only. No diagnosis, no score, no treatment advice, no recommendation.
- One line per resident who has a report inside the briefing window, other than a fall signal. A fall is already in the incidents section. Do not restate it.
- Cite every non-fall report inside the window that the sentence uses. A sentence may cover more than one report.
- residentId is the resident's id (for example res-huber), never the display name.
- sourceIds are record ids you used. Include every report id the sentence relies on, including a report from before the window when you use it as context for a trend.
- Every line needs at least one report id. You may also include that resident's id. Do not invent ids. Do not put the word "usual" in sourceIds.
- Call list_reports and get_resident before you answer, so you read the chart rather than guessing. Use hours larger than the window when a recent report continues an earlier one.
- All of this data is invented.`;

const COLLECTIONS: { kind: SourceKind; key: keyof World }[] = [
  { kind: "report", key: "reports" },
  { kind: "order", key: "orders" },
  { kind: "dose", key: "doses" },
  { kind: "incident", key: "incidents" },
  { kind: "task", key: "tasks" },
  { kind: "resident", key: "residents" },
];

function findSource(world: World, id: string): SourceRef | undefined {
  for (const collection of COLLECTIONS) {
    const records = world[collection.key];
    if (Array.isArray(records) && records.some((record) => record.id === id)) {
      return { kind: collection.kind, id };
    }
  }
  return undefined;
}

/** Keep a model line only when every cited id exists and at least one is a report. */
export function acceptChangeLines(
  world: World,
  lines: { residentId: string; text: string; sourceIds: string[] }[],
): BriefingLineDraft[] {
  const drafts: BriefingLineDraft[] = [];
  for (const line of lines) {
    const sources: SourceRef[] = [];
    let missing = false;
    for (const id of line.sourceIds) {
      const ref = findSource(world, id);
      if (!ref) {
        missing = true;
        break;
      }
      if (!sources.some((source) => source.kind === ref.kind && source.id === ref.id)) {
        sources.push(ref);
      }
    }
    const text = line.text.trim();
    if (missing || !text || !sources.some((source) => source.kind === "report")) continue;
    const reportResident = sources
      .filter((source) => source.kind === "report")
      .map((source) => world.reports.find((report) => report.id === source.id)?.residentId)
      .find((id) => id !== undefined);
    const residentId = world.residents.some((resident) => resident.id === line.residentId)
      ? line.residentId
      : reportResident;
    if (!residentId) continue;
    drafts.push({
      residentId,
      section: "changes",
      text: text.endsWith(".") ? text : `${text}.`,
      sources,
    });
  }
  return drafts;
}

function changesPrompt(world: World, since: ISODateTime, now: Date): string {
  const contextSince = new Date(now.getTime() - CONTEXT_HOURS * 60 * 60 * 1000).toISOString();
  const residents = world.residents
    .map(
      (resident) =>
        `- ${resident.id} ${resident.name}, room ${resident.room}. Usual: ${resident.usual.join("; ")}.`,
    )
    .join("\n");
  const reports = world.reports
    .filter((report) => report.at >= contextSince)
    .map((report) => {
      const place =
        report.origin === "incident"
          ? "fall signal, already covered, do not restate"
          : report.at >= since
            ? "inside the window"
            : "before the window, context only";
      return `- ${report.id} resident ${report.residentId} at ${report.at} (${place}), category ${report.category}: ${report.text}`;
    })
    .join("\n");
  return `The briefing window starts at ${since}. Now is ${now.toISOString()}.
Residents and what is usual for each of them:
${residents}

Reports from the last ${CONTEXT_HOURS} hours:
${reports || "- none"}

Write the changes lines.`;
}

/** Each report inside the window, cited as recorded, with no model in the loop. */
export function recordedChangeLines(world: World, since: ISODateTime): BriefingLineDraft[] {
  const sinceMs = Date.parse(since);
  return world.reports
    .filter((report) => Date.parse(report.at) >= sinceMs)
    .map((report) => ({
      residentId: report.residentId,
      section: "changes" as const,
      text: `Recorded: ${report.text}`,
      sources: [{ kind: "report" as const, id: report.id }],
    }));
}

/**
 * Changes against each resident's own normal. Without a key, or when the run
 * throws, each report in the window is listed as recorded.
 */
export async function changesLines(input: {
  world: World;
  since: ISODateTime;
  now: Date;
  briefingId: string;
  /** When set, each read shows up on the station protocol while the model runs. */
  runId?: Id;
}): Promise<BriefingLineDraft[]> {
  const { world, since, now, briefingId, runId } = input;
  const writing = runId
    ? await startStep({ runId, kind: "briefing", title: "Writing what changed" })
    : null;

  async function note(title: string, detail: string, work: () => Promise<unknown>) {
    if (!runId) return work();
    const step = await startStep({ runId, kind: "briefing", title });
    try {
      const value = await work();
      await finishStep(step, { status: "done", title, detail });
      return value;
    } catch (error) {
      await finishStep(step, { status: "failed", title, detail: redactDetail(error) });
      throw error;
    }
  }

  if (!process.env.XAI_API_KEY) {
    if (writing) {
      await finishStep(writing, {
        status: "done",
        title: "Listed what was recorded",
        detail: "No model key, so each report in the window is listed as recorded.",
      });
    }
    return recordedChangeLines(world, since);
  }

  try {
    const lines = await withTrace({ name: "briefing", sessionId: briefingId }, async () => {
      const result = await generateText({
        model,
        providerOptions: briefingOptions,
        instructions: INSTRUCTIONS,
        prompt: changesPrompt(world, since, now),
        stopWhen: isStepCount(4),
        prepareStep: ({ stepNumber }) => (stepNumber >= 1 ? { activeTools: [] } : {}),
        tools: {
          list_reports: tool({
            description:
              "Report entries for one resident over the last N hours, including entries older than the briefing window.",
            inputSchema: z.object({
              residentId: z.string(),
              hours: z.number().positive(),
            }),
            execute: async ({ residentId, hours }) => {
              const who = world.residents.find((resident) => resident.id === residentId)?.name ?? residentId;
              const cutoff = now.getTime() - hours * 60 * 60 * 1000;
              const reports = world.reports
                .filter((report) => report.residentId === residentId && Date.parse(report.at) >= cutoff)
                .map((report) => ({
                  id: report.id,
                  at: report.at,
                  category: report.category,
                  text: report.text,
                }));
              await note(
                `Read reports for ${who}`,
                reports.length === 1 ? "1 report." : `${reports.length} reports.`,
                async () => undefined,
              );
              return { reports };
            },
          }),
          get_resident: tool({
            description: "The resident profile, including what is usual for them.",
            inputSchema: z.object({ residentId: z.string() }),
            execute: async ({ residentId }) => {
              const resident = world.residents.find((item) => item.id === residentId);
              const who = resident?.name ?? residentId;
              await note(
                `Read ${who}'s chart`,
                resident ? "Opened the chart, including what is usual." : "No resident with that id.",
                async () => undefined,
              );
              return resident ? { found: true, resident } : { found: false };
            },
          }),
        },
        output: Output.object({ name: "BriefingChanges", schema: ChangesSchema }),
        telemetry: { functionId: "briefing" },
      });
      return acceptChangeLines(world, result.output.lines);
    });
    if (writing) {
      await finishStep(writing, {
        status: "done",
        title: "Wrote what changed",
        detail: lines.length === 0 ? "No change to record." : lines.length === 1 ? "1 line, cited to a report." : `${lines.length} lines, each cited to a report.`,
      });
    }
    return lines;
  } catch {
    if (writing) {
      await finishStep(writing, {
        status: "failed",
        title: "Could not write what changed",
        detail: "Each report in the window is listed as recorded.",
      });
    }
    return recordedChangeLines(world, since);
  }
}
