import type { BriefingLine, ISODateTime, World } from "@/lib/types";

/** A briefing line before it is given an id. */
export type BriefingLineDraft = Omit<BriefingLine, "id">;

/**
 * Scheduled doses that are due and still unsigned.
 * Cites the dose and its order. An open dose stays on the list until someone
 * signs it, including when it was due before the briefing window.
 */
export function unsignedDoseLines(world: World, now: ISODateTime): BriefingLineDraft[] {
  const nowMs = Date.parse(now);
  return world.doses.flatMap((dose) => {
    if (dose.status !== "open" || dose.dueAt === undefined) return [];
    if (Date.parse(dose.dueAt) >= nowMs) return [];
    const order = world.orders.find((item) => item.id === dose.orderId);
    if (!order) return [];
    return [
      {
        residentId: dose.residentId,
        section: "open" as const,
        text: `${order.text} due, not signed off.`,
        sources: [
          { kind: "dose" as const, id: dose.id },
          { kind: "order" as const, id: order.id },
        ],
      },
    ];
  });
}

/**
 * As-needed doses that were given with no recorded effect.
 * Cites the dose and its order.
 */
export function asNeededWithoutEffectLines(world: World): BriefingLineDraft[] {
  return world.doses.flatMap((dose) => {
    if (dose.status !== "given" || dose.effect) return [];
    const order = world.orders.find((item) => item.id === dose.orderId);
    if (!order) return [];
    const asNeeded = dose.prnReason !== undefined || order.prn !== undefined;
    if (!asNeeded) return [];
    return [
      {
        residentId: dose.residentId,
        section: "not_documented" as const,
        text: `${order.text} given as needed; effect not recorded.`,
        sources: [
          { kind: "dose" as const, id: dose.id },
          { kind: "order" as const, id: order.id },
        ],
      },
    ];
  });
}
