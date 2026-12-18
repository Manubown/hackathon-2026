import { z } from "zod";

/** Request bodies of the API in docs/PLAN.md. Parse with these in every route. */

/** Simulated ring reading. All five fields arrive together. */
export const RingVitalsBody = z.object({
  heartRate: z.number(),
  spo2: z.number(),
  motion: z.number(),
  skinTempC: z.number(),
  at: z.iso.datetime(),
});
export type RingVitalsBody = z.infer<typeof RingVitalsBody>;

export const EventBody = z.object({
  /** Idempotency key chosen by the sender. */
  eventId: z.string().min(1),
  residentId: z.string().min(1),
  type: z.literal("fall"),
  /** Defaults to the time the server received the event. */
  occurredAt: z.iso.datetime().optional(),
  /** Last known room. Omit when unknown. */
  room: z.string().min(1).optional(),
  /** Simulated ring. Absent for a fall sent by hand. */
  source: z.literal("ring").optional(),
  /** Simulated ring reading. Omit when the fall was not sent by the ring. */
  vitals: RingVitalsBody.optional(),
});
export type EventBody = z.infer<typeof EventBody>;

export const ResponseBody = z.object({
  requestId: z.string().min(1),
  outcome: z.enum(["accepted", "declined", "unclear", "no_answer"]),
  via: z.enum(["voice", "dashboard"]),
});
export type ResponseBody = z.infer<typeof ResponseBody>;

export const StaffActionBody = z.object({ staffId: z.string().min(1) });
export type StaffActionBody = z.infer<typeof StaffActionBody>;

export const ReportBody = z.object({
  residentId: z.string().min(1),
  authorId: z.string().min(1),
  category: z.enum(["intake", "mobility", "behaviour", "sleep", "pain", "fall", "vitals", "other"]),
  /** What the person saw, in their words. */
  text: z.string().trim().min(1),
});
export type ReportBody = z.infer<typeof ReportBody>;

export const BriefingBody = z.object({
  /** Cover entries after this moment. Defaults to 12 hours before now. */
  since: z.iso.datetime().optional(),
});
export type BriefingBody = z.infer<typeof BriefingBody>;

/** Parse a JSON body. Returns a 400 response when it does not match. */
export async function parseBody<S extends z.ZodType>(
  req: Request,
  schema: S,
): Promise<{ data: z.infer<S> } | { error: Response }> {
  const json: unknown = await req.json().catch(() => undefined);
  const parsed = schema.safeParse(json ?? {});
  if (parsed.success) return { data: parsed.data };
  return { error: Response.json({ error: z.prettifyError(parsed.error) }, { status: 400 }) };
}
