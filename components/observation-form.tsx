"use client";

import { useState } from "react";
import { formatTime } from "@/components/format-time";
import { useLiveState } from "@/components/live-state";
import { postJson } from "@/components/post-json";
import type { ReportCategory } from "@/lib/types";

const CATEGORIES: { id: ReportCategory; label: string }[] = [
  { id: "intake", label: "Intake" },
  { id: "mobility", label: "Mobility" },
  { id: "behaviour", label: "Behaviour" },
  { id: "sleep", label: "Sleep" },
  { id: "pain", label: "Pain" },
  { id: "fall", label: "Fall" },
  { id: "vitals", label: "Vitals" },
  { id: "other", label: "Other" },
];

const fieldClass =
  "mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-2 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950";

/** A person writes what they saw. The model is not involved. */
export function ObservationForm() {
  const { world, refresh } = useLiveState();
  const residents = world?.residents ?? [];
  const staff = world?.staff ?? [];
  const [authorId, setAuthorId] = useState("");
  const [residentId, setResidentId] = useState("");
  const [category, setCategory] = useState<ReportCategory>("other");
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  const writer = authorId || staff[0]?.id || "";
  const resident = residentId || residents[0]?.id || "";
  const recent = (world?.reports ?? [])
    .filter((report) => report.residentId === resident)
    .slice()
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 4);

  async function save() {
    const words = text.trim();
    if (!writer || !resident || !words) return;
    setSaving(true);
    setError(null);
    setSaved(null);
    const failed = await postJson("/api/reports", {
      residentId: resident,
      authorId: writer,
      category,
      text: words,
    });
    setError(failed);
    if (!failed) {
      setText("");
      setSaved(words);
      await refresh();
    }
    setSaving(false);
  }

  return (
    <section>
      <h2 className="text-sm font-medium text-teal-700 dark:text-teal-300">What you saw</h2>
      <p className="mt-1 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
        Write what you observed, in your words. This is a record, not a score and not a diagnosis.
        The next briefing cites it.
      </p>
      <form
        className="mt-4 grid gap-3 rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800"
        onSubmit={(event) => {
          event.preventDefault();
          void save();
        }}
      >
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-sm">
            Who is writing
            <select
              className={fieldClass}
              value={writer}
              disabled={!world}
              onChange={(event) => setAuthorId(event.target.value)}
            >
              {staff.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            Resident
            <select
              className={fieldClass}
              value={resident}
              disabled={!world}
              onChange={(event) => setResidentId(event.target.value)}
            >
              {residents.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.name}, room {person.room}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            Category
            <select
              className={fieldClass}
              value={category}
              onChange={(event) => setCategory(event.target.value as ReportCategory)}
            >
              {CATEGORIES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="text-sm">
          Observation
          <textarea
            className={fieldClass}
            rows={3}
            value={text}
            placeholder="Frau Novak ate only half her supper."
            onChange={(event) => setText(event.target.value)}
          />
        </label>
        <div>
          <button
            type="submit"
            className="rounded-xl bg-teal-700 px-4 py-2 text-sm text-white disabled:opacity-50"
            disabled={!world || saving || text.trim().length === 0}
          >
            {saving ? "Saving…" : "Save observation"}
          </button>
        </div>
      </form>
      {error && (
        <p className="mt-2 text-sm text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      )}
      {saved && (
        <p className="mt-2 text-sm text-zinc-700 dark:text-zinc-300">Saved: {saved}</p>
      )}
      {recent.length > 0 && (
        <ul className="mt-4 flex flex-col gap-2">
          {recent.map((report) => (
            <li key={report.id} className="text-sm leading-6 text-zinc-700 dark:text-zinc-300">
              <span className="text-zinc-500">{formatTime(report.at)} · {report.category}</span>
              {" · "}
              {report.text}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
