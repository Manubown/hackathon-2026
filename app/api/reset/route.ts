import { reset } from "@/lib/store";

/** Wipe all state and reload the seed, timed relative to now. */
export async function POST() {
  return Response.json(await reset());
}
