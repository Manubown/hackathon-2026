import { Redis } from "@upstash/redis";

/**
 * One pending Mazed outbound handoff. Shared via Upstash when configured so
 * the public CarePilot URL Mazed calls sees the same row as the station that
 * placed the call.
 */

export type VoicePending = {
  incidentId: string;
  requestId: string;
  script: string;
  phone: string;
  callId?: string;
  /** How many of the nurse's lines the judge has already read. */
  judgedTurns?: number;
  at: string;
};

const KEY = "carepilot:v1:voice-pending";

type Kv = {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown): Promise<void>;
  del(key: string): Promise<void>;
};

function memoryKv(): Kv {
  const g = globalThis as typeof globalThis & {
    carepilotVoicePending?: Map<string, unknown>;
  };
  const map = (g.carepilotVoicePending ??= new Map());
  return {
    async get<T>(key: string) {
      return map.has(key) ? (structuredClone(map.get(key)) as T) : null;
    },
    async set(key, value) {
      map.set(key, structuredClone(value));
    },
    async del(key) {
      map.delete(key);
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
    async del(key) {
      await redis.del(key);
    },
  };
}

const hasRedis = Boolean(process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL);
const kv: Kv = hasRedis ? redisKv() : memoryKv();

export async function setVoicePending(pending: VoicePending): Promise<void> {
  await kv.set(KEY, pending);
}

export async function getVoicePending(): Promise<VoicePending | null> {
  return kv.get<VoicePending>(KEY);
}

export async function clearVoicePending(): Promise<void> {
  await kv.del(KEY);
}
