import { Redis } from "@upstash/redis";
import { buildSeed } from "@/data/seed";
import type {
  Briefing,
  DoseRecord,
  Id,
  Incident,
  Order,
  ProtocolEntry,
  ReportEntry,
  Resident,
  StaffMember,
  Task,
  World,
} from "@/lib/types";

/**
 * The only place that reads or writes state. Upstash Redis when its env vars
 * are set (Vercel), otherwise memory (local dev). One key per collection.
 * Incident writes go through `withIncidentLock`: a voice attach and a person's
 * answer otherwise overwrite each other.
 */

type Kv = {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown): Promise<void>;
};

const PREFIX = "carepilot:v1:";
const COLLECTIONS = [
  "residents",
  "staff",
  "orders",
  "doses",
  "reports",
  "tasks",
  "incidents",
  "briefing",
  "protocol",
] as const satisfies readonly (keyof World)[];

function memoryKv(): Kv {
  const g = globalThis as typeof globalThis & { carepilotMemory?: Map<string, unknown> };
  const map = (g.carepilotMemory ??= new Map());
  return {
    async get<T>(key: string) {
      return map.has(key) ? (structuredClone(map.get(key)) as T) : null;
    },
    async set(key, value) {
      map.set(key, structuredClone(value));
    },
  };
}

function redisKv(): Kv {
  const redis = Redis.fromEnv();
  return {
    get: <T>(key: string) => redis.get<T>(key),
    async set(key, value) {
      await redis.set(key, value);
    },
  };
}

const hasRedis = Boolean(process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL);
const kv: Kv = hasRedis ? redisKv() : memoryKv();

/** Which backend is in use. Shown by GET /api/state so a broken setup is visible. */
export const storeBackend: "redis" | "memory" = hasRedis ? "redis" : "memory";

const RELEASE_INCIDENT_LOCK = `
if redis.call("get", KEYS[1]) == ARGV[1] then
  return redis.call("del", KEYS[1])
else
  return 0
end
`;

type MemoryLock = { tail: Promise<void> };

function memoryLock(): MemoryLock {
  const g = globalThis as typeof globalThis & { carepilotIncidentLock?: MemoryLock };
  return (g.carepilotIncidentLock ??= { tail: Promise.resolve() });
}

/**
 * One writer at a time for the incident list. Memory queues in this process.
 * Redis uses a short lock so two serverless isolates cannot clobber a decline
 * with a stale voice update. The lock is not re-entrant.
 */
export async function withIncidentLock<T>(fn: () => Promise<T>): Promise<T> {
  if (!hasRedis) {
    const state = memoryLock();
    let release: () => void = () => {};
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const previous = state.tail;
    state.tail = gate;
    await previous;
    try {
      return await fn();
    } finally {
      release();
    }
  }

  const redis = Redis.fromEnv();
  const key = PREFIX + "lock:incidents";
  const token = crypto.randomUUID();
  const deadline = Date.now() + 8_000;
  let acquired = false;
  while (Date.now() < deadline) {
    const result = await redis.set(key, token, { nx: true, px: 8_000 });
    if (result === "OK") {
      acquired = true;
      break;
    }
    await new Promise((resolve) => setTimeout(resolve, 25));
  }
  if (!acquired) throw new Error("Timed out waiting for the incident lock");
  try {
    return await fn();
  } finally {
    await redis.eval(RELEASE_INCIDENT_LOCK, [key], [token]);
  }
}

/** Short unique id with a readable prefix: newId("inc") -> "inc-3f9a1c2e". */
export function newId(prefix: string): Id {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

/** Wipe everything and load the seed, timed relative to `now`. */
export async function reset(now: Date = new Date()): Promise<World> {
  const world = buildSeed(now);
  await Promise.all(COLLECTIONS.map((name) => kv.set(PREFIX + name, world[name])));
  await kv.set(PREFIX + "seeded", true);
  return world;
}

async function read<K extends keyof World>(name: K): Promise<World[K]> {
  if (!(await kv.get<boolean>(PREFIX + "seeded"))) return (await reset())[name];
  return (await kv.get<World[K]>(PREFIX + name)) as World[K];
}

async function write<K extends keyof World>(name: K, value: World[K]): Promise<void> {
  await kv.set(PREFIX + name, value);
}

export async function getWorld(): Promise<World> {
  if (!(await kv.get<boolean>(PREFIX + "seeded"))) return reset();
  const values = await Promise.all(COLLECTIONS.map((name) => kv.get(PREFIX + name)));
  const world = Object.fromEntries(COLLECTIONS.map((name, i) => [name, values[i]])) as World;
  // Floors seeded before the protocol existed have no key yet.
  if (!Array.isArray(world.protocol)) world.protocol = [];
  return world;
}

const PROTOCOL_LIMIT = 80;

export async function getProtocol(): Promise<ProtocolEntry[]> {
  const value = await read("protocol");
  return Array.isArray(value) ? value : [];
}

/** Replace the protocol. Keeps the newest entries when the log grows. */
export async function saveProtocol(entries: ProtocolEntry[]): Promise<void> {
  await write("protocol", entries.length > PROTOCOL_LIMIT ? entries.slice(-PROTOCOL_LIMIT) : entries);
}

export const getResidents = (): Promise<Resident[]> => read("residents");
export const getStaff = (): Promise<StaffMember[]> => read("staff");
export const getOrders = (): Promise<Order[]> => read("orders");
export const getDoses = (): Promise<DoseRecord[]> => read("doses");
export const getReports = (): Promise<ReportEntry[]> => read("reports");
export const getTasks = (): Promise<Task[]> => read("tasks");
export const getIncidents = (): Promise<Incident[]> => read("incidents");
export const getBriefing = (): Promise<Briefing | null> => read("briefing");

/** Match by name fragment or room: "Huber", "2", "room 2", "zimmer 2". */
export async function findResidents(query: string): Promise<Resident[]> {
  const q = query.trim().toLowerCase();
  return (await getResidents()).filter((resident) => {
    const room = resident.room.toLowerCase();
    return (
      resident.name.toLowerCase().includes(q) ||
      room === q ||
      `room ${room}` === q ||
      `zimmer ${room}` === q
    );
  });
}

export async function addReport(entry: Omit<ReportEntry, "id">): Promise<ReportEntry> {
  const report = { ...entry, id: newId("rep") };
  await write("reports", [...(await getReports()), report]);
  return report;
}

export async function addTask(task: Omit<Task, "id">): Promise<Task> {
  const created = { ...task, id: newId("task") };
  await write("tasks", [...(await getTasks()), created]);
  return created;
}

/** Insert or replace by id. */
export async function saveTask(task: Task): Promise<void> {
  const tasks = await getTasks();
  await write("tasks", [...tasks.filter((t) => t.id !== task.id), task]);
}

/** Insert or replace by id. */
export async function saveDose(dose: DoseRecord): Promise<void> {
  const doses = await getDoses();
  await write("doses", [...doses.filter((d) => d.id !== dose.id), dose]);
}

export async function getIncident(id: Id): Promise<Incident | null> {
  return (await getIncidents()).find((incident) => incident.id === id) ?? null;
}

/** Insert or replace by id. Newest incident first. */
export async function saveIncident(incident: Incident): Promise<void> {
  const incidents = await getIncidents();
  const rest = incidents.filter((i) => i.id !== incident.id);
  await write(
    "incidents",
    [incident, ...rest].sort((a, b) => b.receivedAt.localeCompare(a.receivedAt)),
  );
}

export async function saveBriefing(briefing: Briefing): Promise<void> {
  await write("briefing", briefing);
}
