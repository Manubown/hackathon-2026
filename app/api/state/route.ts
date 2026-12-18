import { connection } from "next/server";
import { getWorld, storeBackend } from "@/lib/store";

/** Everything the station view needs, in one read. Poll this. */
export async function GET() {
  await connection();
  return Response.json({ ...(await getWorld()), storeBackend });
}
