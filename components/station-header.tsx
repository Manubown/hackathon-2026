"use client";

import { useLiveState } from "@/components/live-state";

function formatTime(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function StationHeader() {
  const { world, storeBackend, syncedAt, error, resetting, reset } = useLiveState();
  const latestRecord = world?.reports.reduce<string>(
    (latest, report) => (report.at > latest ? report.at : latest),
    "",
  );

  return (
    <header className="border-b border-zinc-200 px-4 py-4 dark:border-zinc-800">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-teal-700 dark:text-teal-300">CarePilot</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Station view</h1>
          <p className="mt-1 max-w-xl text-sm leading-6 text-zinc-600 dark:text-zinc-400">
            Invented data. Not real residents. CarePilot is a documentation and communication
            assistant.
          </p>
        </div>
        <div className="flex flex-col items-start gap-2 sm:items-end">
          <p className="text-sm text-zinc-700 dark:text-zinc-300">
            storeBackend:{" "}
            <span className="font-medium">{storeBackend ?? "…"}</span>
          </p>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            {latestRecord
              ? `Latest record ${formatTime(latestRecord)}`
              : world
                ? "No records yet"
                : "Loading the floor…"}
            {syncedAt ? ` · synced ${formatTime(syncedAt)}` : ""}
          </p>
          <button
            type="button"
            className="rounded-xl bg-zinc-900 px-4 py-2 text-sm text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
            onClick={() => void reset()}
            disabled={resetting || !world}
          >
            {resetting ? "Resetting…" : "Reset"}
          </button>
        </div>
      </div>
      {error && (
        <p className="mx-auto mt-3 w-full max-w-6xl text-sm text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      )}
    </header>
  );
}
