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

export function LiveStateProvider({ children }: { children: ReactNode }) {
  const [world, setWorld] = useState<World | null>(null);
  const [storeBackend, setStoreBackend] = useState<StoreBackend | null>(null);
  const [syncedAt, setSyncedAt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [resetting, setResetting] = useState(false);
  const epoch = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const channelRef = useRef<BroadcastChannel | null>(null);

  const applyWorld = useCallback((next: World, backend?: StoreBackend) => {
    setWorld(next);
    if (backend) setStoreBackend(backend);
    setSyncedAt(new Date().toISOString());
    setError(null);
  }, []);

  const load = useCallback(async () => {
    const ticket = epoch.current;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const res = await fetch("/api/state", { cache: "no-store", signal: controller.signal });
      if (ticket !== epoch.current) return;
      if (!res.ok) {
        setError(`State request failed (${res.status})`);
        return;
      }
      const body: unknown = await res.json();
      if (ticket !== epoch.current) return;
      if (!isWorld(body)) {
        setError("State response was not a floor");
        return;
      }
      applyWorld(body, storeBackendOf(body));
    } catch (caught) {
      if (caught instanceof DOMException && caught.name === "AbortError") return;
      if (ticket !== epoch.current) return;
      setError("Could not reach the station");
    }
  }, [applyWorld]);

  const reset = useCallback(async () => {
    setResetting(true);
    abortRef.current?.abort();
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
      abortRef.current?.abort();
      window.clearTimeout(start);
      window.clearInterval(id);
      channel.close();
      channelRef.current = null;
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
    };
  }, [load]);

  return (
    <LiveStateContext.Provider value={{ world, storeBackend, syncedAt, error, resetting, reset }}>
      {children}
    </LiveStateContext.Provider>
  );
}

export function useLiveState(): LiveState {
  const value = useContext(LiveStateContext);
  if (!value) throw new Error("useLiveState must be used inside LiveStateProvider");
  return value;
}
