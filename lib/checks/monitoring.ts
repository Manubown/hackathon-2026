import type { BriefingLineDraft } from "@/lib/checks/doses";
import type { ISODateTime, ReportCategory, World } from "@/lib/types";

const MONITORING_RULES: {
  match: string;
  category: ReportCategory;
  sinceOrder: string;
  inWindow: string;
}[] = [
  {
    match: "blood pressure",
    category: "vitals",
    sinceOrder: "No blood pressure reading recorded since the order started.",
    inWindow: "No blood pressure reading recorded in this briefing window.",
  },
  {
    match: "fluid chart",
    category: "intake",
    sinceOrder: "No fluid chart recorded since the order started.",
    inWindow: "No fluid chart recorded in this briefing window.",
  },
];

/**
 * Active monitoring orders with no report of the matching category since the
 * later of `since` and the order's start. Cites the order.
 */
export function missingMonitoringLines(
  world: World,
  since: ISODateTime,
  now: ISODateTime,
): BriefingLineDraft[] {
  const nowMs = Date.parse(now);
  const sinceMs = Date.parse(since);
  return world.orders.flatMap((order) => {
    if (order.kind !== "monitoring" || order.stoppedAt !== undefined) return [];
    const startedMs = Date.parse(order.startedAt);
    if (startedMs > nowMs) return [];
    const rule = MONITORING_RULES.find((item) => order.text.toLowerCase().includes(item.match));
    if (!rule) return [];
    const windowStart = Math.max(sinceMs, startedMs);
    const sinceOrderStart = startedMs >= sinceMs;
    const documented = world.reports.some(
      (report) =>
        report.residentId === order.residentId &&
        report.category === rule.category &&
        Date.parse(report.at) >= windowStart,
    );
    if (documented) return [];
    return [
      {
        residentId: order.residentId,
        section: "not_documented" as const,
        text: sinceOrderStart ? rule.sinceOrder : rule.inWindow,
        sources: [{ kind: "order" as const, id: order.id }],
      },
    ];
  });
}
