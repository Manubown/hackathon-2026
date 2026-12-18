"use client";

import { useState } from "react";
import { AgentProtocol, briefingProtocol } from "@/components/agent-protocol";
import { AskButton } from "@/components/assistant";
import { formatWhen } from "@/components/format-time";
import { staffName } from "@/components/floor-names";
import { CheckIcon } from "@/components/icons";
import { useLiveState } from "@/components/live-state";
import { postJson } from "@/components/post-json";
import { RecordTag, SourceRecord, sourceCaption } from "@/components/source-record";
import type { Briefing, BriefingSection, World } from "@/lib/types";

const SECTIONS: { id: BriefingSection; title: string }[] = [
  { id: "incidents", title: "Incidents" },
  { id: "changes", title: "Changes" },
  { id: "orders", title: "Orders" },
  { id: "open", title: "Open" },
  { id: "not_documented", title: "Not documented" },
];

function residentOrder(world: World, briefing: Briefing): string[] {
  const ids = new Set(briefing.lines.map((line) => line.residentId));
  const known = world.residents.map((resident) => resident.id).filter((id) => ids.has(id));
  return [...known, ...[...ids].filter((id) => !known.includes(id))];
}

/** Which label is open: one line, one source at a time. */
type Opened = { lineId: string; key: string } | null;

export function BriefingView() {
  const { world, syncedAt, refresh } = useLiveState();
  const [opened, setOpened] = useState<Opened>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [writing, setWriting] = useState(false);
  const [signing, setSigning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const briefing = world?.briefing ?? null;
  const staff = world?.staff ?? [];
  const staffId = picked ?? staff[0]?.id ?? "";

  async function start() {
    setWriting(true);
    setError(null);
    setOpened(null);
    const failed = await postJson("/api/briefing", {});
    setError(failed);
    if (!failed) await refresh();
    setWriting(false);
  }

  async function signOff() {
    if (!staffId) return;
    setSigning(true);
    setError(null);
    const failed = await postJson("/api/briefing/signoff", { staffId });
    setError(failed);
    if (!failed) await refresh();
    setSigning(false);
  }

  return (
    <section className="card brief" data-focus={opened !== null} aria-label="Shift briefing">
      <header className="brief-head">
        <div>
          <h2 className="card-title">Shift briefing</h2>
          <p className="brief-sub">
            {briefing
              ? `Entries since ${formatWhen(briefing.since, syncedAt)} · written ${formatWhen(briefing.generatedAt, syncedAt)}`
              : "What changed this shift, with the record behind every line."}
          </p>
        </div>
        <button
          type="button"
          className={briefing ? "btn" : "btn btn-primary"}
          disabled={!world || writing}
          onClick={() => void start()}
        >
          {writing ? "Writing…" : briefing ? "Update briefing" : "Start briefing"}
        </button>
      </header>

      <div className="brief-body">
        {world && (
          <AgentProtocol rows={briefingProtocol(world, writing)} now={syncedAt} title="Briefing protocol" />
        )}
        {error && (
          <p className="alert" role="alert">
            {error}
          </p>
        )}

        {world && !briefing && !writing && (
          <div className="empty">
            <h3>No briefing yet</h3>
            <p className="muted">
              Start one for the incoming shift: incidents, changes against each resident&apos;s own normal, orders, open items, and
              what was not documented.
            </p>
          </div>
        )}

        {briefing &&
          world &&
          residentOrder(world, briefing).map((residentId) => {
            const resident = world.residents.find((item) => item.id === residentId);
            const lines = briefing.lines.filter((line) => line.residentId === residentId);
            return (
              <article key={residentId} className="resident-block">
                <div className="resident-row">
                  <h3 className="resident-name">
                    {resident ? resident.name : residentId}
                    {resident && <span> · Room {resident.room}</span>}
                  </h3>
                  {resident && <AskButton question={`What changed for ${resident.name} this shift, and where is it recorded?`}>Ask</AskButton>}
                </div>
                <dl className="brief-lines">
                  {SECTIONS.flatMap((section) =>
                    lines
                      .filter((line) => line.section === section.id)
                      .map((line) => {
                        const open = opened?.lineId === line.id;
                        const openSource = open ? line.sources.find((source) => `${source.kind}:${source.id}` === opened.key) : undefined;
                        return (
                          <div key={line.id} className="brief-line" data-open={open}>
                            <dt>{section.title}</dt>
                            <dd>
                              {line.text}
                              <div className="tags">
                                {line.sources.length === 0 && <span className="small muted">No source on this line.</span>}
                                {line.sources.map((source) => {
                                  const key = `${source.kind}:${source.id}`;
                                  const isOpen = open && opened.key === key;
                                  const caption = sourceCaption(world, source, syncedAt);
                                  return (
                                    <RecordTag
                                      key={key}
                                      kind={caption.kind}
                                      label={caption.label}
                                      open={isOpen}
                                      onToggle={() => setOpened(isOpen ? null : { lineId: line.id, key })}
                                    />
                                  );
                                })}
                              </div>
                              {openSource && (
                                <div className="sheet">
                                  <SourceRecord world={world} source={openSource} now={syncedAt} />
                                </div>
                              )}
                            </dd>
                          </div>
                        );
                      }),
                  )}
                </dl>
              </article>
            );
          })}
      </div>

      {briefing && (
        <footer className="brief-foot">
          {briefing.signedOffBy ? (
            <div className="signature">
              <span className="signature-name">
                <CheckIcon size={18} />
                {staffName(world, briefing.signedOffBy)}
              </span>
              <span className="signature-meta">
                signed the briefing{briefing.signedOffAt ? ` at ${formatWhen(briefing.signedOffAt, syncedAt)}` : ""}
              </span>
            </div>
          ) : (
            <span className="unsigned">Not signed yet</span>
          )}
          {!briefing.signedOffBy && (
            <form
              className="inline-form"
              onSubmit={(event) => {
                event.preventDefault();
                void signOff();
              }}
            >
              <label className="inline-form">
                <span>Sign off as</span>
                <select className="select select-inline" value={staffId} onChange={(event) => setPicked(event.currentTarget.value)}>
                  {staff.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name}
                    </option>
                  ))}
                </select>
              </label>
              <button type="submit" className="btn btn-primary" disabled={signing || !staffId}>
                {signing ? "Signing…" : "Sign off"}
              </button>
            </form>
          )}
        </footer>
      )}
    </section>
  );
}
