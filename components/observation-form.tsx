"use client";

import { useState } from "react";
import { formatWhen } from "@/components/format-time";
import { staffName } from "@/components/floor-names";
import { useLiveState } from "@/components/live-state";
import { postJson } from "@/components/post-json";
import { RecordTag, categoryLabel } from "@/components/source-record";
import type { ReportCategory } from "@/lib/types";

const CATEGORIES: ReportCategory[] = ["intake", "mobility", "behaviour", "sleep", "pain", "fall", "vitals", "other"];

/** A person writes what they saw. The model is not involved. */
export function ObservationForm() {
  const { world, syncedAt, refresh } = useLiveState();
  const residents = world?.residents ?? [];
  const staff = world?.staff ?? [];
  const [authorId, setAuthorId] = useState("");
  const [residentId, setResidentId] = useState("");
  const [category, setCategory] = useState<ReportCategory>("other");
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedFor, setSavedFor] = useState<string | null>(null);

  const writer = authorId || staff[0]?.id || "";
  const resident = residentId || residents[0]?.id || "";
  const residentName = residents.find((item) => item.id === resident)?.name ?? "";
  const recent = (world?.reports ?? [])
    .filter((report) => report.residentId === resident)
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 3);

  async function save() {
    const words = text.trim();
    if (!writer || !resident || !words) return;
    setSaving(true);
    setError(null);
    setSavedFor(null);
    const failed = await postJson("/api/reports", { residentId: resident, authorId: writer, category, text: words });
    setError(failed);
    if (!failed) {
      setText("");
      setSavedFor(residentName);
      await refresh();
    }
    setSaving(false);
  }

  return (
    <section className="card card-pad stack sticky-card" aria-label="Record what you saw">
      <div>
        <h2 className="card-title">Record what you saw</h2>
        <p className="small muted card-sub">
          Your words, as a record. Not a score and not a diagnosis. The next briefing cites it.
        </p>
      </div>
      <form
        className="stack"
        onSubmit={(event) => {
          event.preventDefault();
          void save();
        }}
      >
        <div className="form-grid">
          <label className="field">
            Who is writing
            <select className="select" value={writer} disabled={!world} onChange={(event) => setAuthorId(event.target.value)}>
              {staff.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            Resident
            <select
              className="select"
              value={resident}
              disabled={!world}
              onChange={(event) => {
                setResidentId(event.target.value);
                setSavedFor(null);
              }}
            >
              {residents.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.name}, room {person.room}
                </option>
              ))}
            </select>
          </label>
        </div>
        <fieldset className="field choice-group">
          <legend>Category</legend>
          <div className="chips">
            {CATEGORIES.map((item) => (
              <label key={item} className="choice">
                <input type="radio" name="category" value={item} checked={category === item} onChange={() => setCategory(item)} />
                {categoryLabel(item)}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="field">
          What you saw
          <textarea
            className="textarea"
            rows={3}
            value={text}
            placeholder="Frau Novak ate only half her supper."
            onChange={(event) => setText(event.target.value)}
          />
        </label>
        <div className="inline-form">
          <button type="submit" className="btn btn-ink" disabled={!world || saving || text.trim().length === 0}>
            {saving ? "Saving…" : "Save to the record"}
          </button>
        </div>
      </form>
      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}
      {savedFor && <p className="ok">Saved on {savedFor}&apos;s record. The next briefing cites it.</p>}
      {recent.length > 0 && (
        <div>
          <h3 className="list-title">
            Latest for {residentName}
          </h3>
          <ul className="record-list">
            {recent.map((report) => (
              <li key={report.id}>
                <span>{report.text}</span>
                <span className="small muted">
                  {categoryLabel(report.category)} · {staffName(world, report.authorId)} · {formatWhen(report.at, syncedAt)}{" "}
                  <RecordTag kind="report" code={report.id} />
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
