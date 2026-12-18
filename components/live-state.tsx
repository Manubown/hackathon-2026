"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { World } from "@/lib/types";

export type StoreBackend = "memory" | "redis";

export type LiveState = {
  world: World | null;
  storeBackend: StoreBackend | null;
  /** When this tab last applied a state or reset response. */
  syncedAt: string | null;
  error: string | null;
  resetting: boolean;
  reset: () => Promise<void>;
  /** Pull GET /api/state now, without waiting for the next poll. */
  refresh: () => Promise<void>;
};

const LiveStateContext = createContext<LiveState | null>(null);
const POLL_MS = 1000;
const CHANNEL = "carepilot-live";

function isWorld(value: unknown): value is World {
  if (!value || typeof value !== "object") return false;
  const world = value as World;
  return (
    Array.isArray(world.residents) &&
    Array.isArray(world.staff) &&
    Array.isArray(world.incidents) &&
    Array.isArray(world.reports) &&
    "briefing" in world
  );
}

function isStoreBackend(value: unknown): value is StoreBackend {
  return value === "memory" || value === "redis";
}

function storeBackendOf(value: object): StoreBackend | undefined {
  if (!("storeBackend" in value)) return undefined;
  return isStoreBackend(value.storeBackend) ? value.storeBackend : undefined;
}

function isIncidentList(value: unknown): value is { incidents: World["incidents"] } {
  return Boolean(value && typeof value === "object" && "incidents" in value && Array.isArray(value.incidents));
}

export function LiveStateProvider({ children }: { children: ReactNode }) {
  const [world, setWorld] = useState<World | null>(null);
  const [storeBackend, setStoreBackend] = useState<StoreBackend | null>(null);
  const [syncedAt, setSyncedAt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [resetting, setResetting] = useState(false);
  const epoch = useRef(0);
  const requestSeq = useRef(0);
  const channelRef = useRef<BroadcastChannel | null>(null);
  const inFlight = useRef(false);

  const applyWorld = useCallback((next: World, backend?: StoreBackend) => {
    setWorld(next);
    if (backend) setStoreBackend(backend);
    setSyncedAt(new Date().toISOString());
    setError(null);
  }, []);

  const load = useCallback(async () => {
    // Skip while a poll is running. Otherwise each new poll discards the slower one's
    // answer, and with requests slower than POLL_MS the screen never updates.
    if (inFlight.current) return;
    inFlight.current = true;
    const ticket = ++requestSeq.current;
    const seenEpoch = epoch.current;
    try {
      const [stateRes, incidentsRes] = await Promise.all([
        fetch("/api/state", { cache: "no-store" }),
        fetch("/api/incidents", { cache: "no-store" }),
      ]);
      if (ticket !== requestSeq.current || seenEpoch !== epoch.current) return;
      if (!stateRes.ok) {
        setError(`State request failed (${stateRes.status})`);
        return;
      }
      const body: unknown = await stateRes.json();
      if (ticket !== requestSeq.current || seenEpoch !== epoch.current) return;
      if (!isWorld(body)) {
        setError("State response was not a floor");
        return;
      }
      let incidentError: string | null = null;
      if (!incidentsRes.ok) {
        incidentError = `Incident poll failed (${incidentsRes.status}). Unanswered requests will not time out.`;
      } else {
        const listed: unknown = await incidentsRes.json();
        if (isIncidentList(listed)) body.incidents = listed.incidents;
        else incidentError = "Incident poll was not a list. Unanswered requests will not time out.";
      }
      applyWorld(body, storeBackendOf(body));
      if (incidentError) setError(incidentError);
    } catch {
      if (ticket !== requestSeq.current || seenEpoch !== epoch.current) return;
      setError("Could not reach the station");
    } finally {
      inFlight.current = false;
    }
  }, [applyWorld]);

  const reset = useCallback(async () => {
    setResetting(true);
    try {
      const res = await fetch("/api/reset", { method: "POST", cache: "no-store" });
      epoch.current += 1;
      if (!res.ok) {
        setError(`Reset failed (${res.status})`);
        return;
      }
      const body: unknown = await res.json();
      if (!isWorld(body)) {
        setError("Reset response was not a floor");
        return;
      }
      applyWorld(body);
      channelRef.current?.postMessage("reset");
    } catch {
      epoch.current += 1;
      setError("Could not reset the station");
    } finally {
      setResetting(false);
    }
  }, [applyWorld]);

  useEffect(() => {
    const channel = new BroadcastChannel(CHANNEL);
    channelRef.current = channel;
    channel.onmessage = () => {
      void load();
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") void load();
    };
    const start = window.setTimeout(() => void load(), 0);
    const id = window.setInterval(() => void load(), POLL_MS);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onVisible);
    return () => {
      epoch.current += 1;
      window.clearTimeout(start);
      window.clearInterval(id);
      channel.close();
      channelRef.current = null;
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
    };
  }, [load]);

  return (
    <LiveStateContext.Provider value={{ world, storeBackend, syncedAt, error, resetting, reset, refresh: load }}>
      {children}
    </LiveStateContext.Provider>
  );
}

export function useLiveState(): LiveState {
  const value = useContext(LiveStateContext);
  if (!value) throw new Error("useLiveState must be used inside LiveStateProvider");
  return value;
}
