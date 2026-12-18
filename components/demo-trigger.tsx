"use client";

import { useState } from "react";
import { staffName } from "@/components/floor-names";
import { useLiveState } from "@/components/live-state";
import { postJson } from "@/components/post-json";
import { RecordTag } from "@/components/source-record";
import type { BriefingSection, IncidentStatus } from "@/lib/types";

const HUBER_ID = "res-huber";

const STATUS: Record<IncidentStatus, { tone: string; text: string }> = {
  open: { tone: "none", text: "Stored · choosing who to ask" },
  requesting: { tone: "blue", text: "Asking a nurse" },
  accepted: { tone: "green", text: "Taken" },
  escalated: { tone: "red", text: "With the shift lead" },
  closed: { tone: "none", text: "Closed" },
};

const SECTIONS: { id: BriefingSection; title: string }[] = [
  { id: "incidents", title: "Incidents" },
  { id: "changes", title: "Changes" },
  { id: "orders", title: "Orders" },
  { id: "open", title: "Open" },
  { id: "not_documented", title: "Not documented" },
];

/** The phone page: one press sends the fall the laptop station shows. */
export function DemoTrigger() {
  const { world, resetting, refresh } = useLiveState();
  const [sending, setSending] = useState(false);
  const [writing, setWriting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const residents = world?.residents ?? [];
  const huber = residents.find((resident) => resident.id === HUBER_ID) ?? null;
  const incident = [...(world?.incidents ?? [])].sort((a, b) => b.receivedAt.localeCompare(a.receivedAt))[0];
  const briefing = world?.briefing ?? null;
  const pending = incident?.requests.find((request) => request.outcome === "pending");
  const asked = pending ? staffName(world, pending.staffId) : null;
  const owner = incident?.acceptedBy ? staffName(world, incident.acceptedBy) : null;
  const status = incident ? STATUS[incident.status] : null;
  const busy = sending || writing || resetting;

  async function sendFall() {
    if (!huber || busy) return;
    setSending(true);
    setActionError(null);
    const error = await postJson("/api/events", {
      eventId: crypto.randomUUID(),
      residentId: huber.id,
      type: "fall",
      room: huber.room,
    });
    setActionError(error);
    if (!error) {
      setNotice(`Fall stored for ${huber.name}, room ${huber.room}. The station asks the roster.`);
      await refresh();
    }
    setSending(false);
  }

  async function startBriefing() {
    if (!world || busy) return;
    setWriting(true);
    setActionError(null);
    const error = await postJson("/api/briefing", {});
    setActionError(error);
    if (!error) {
      setNotice("Shift briefing written. Each line is what was recorded, or what is usual, for that resident.");
      await refresh();
    }
    setWriting(false);
  }

  return (
    <div className="trigger-page">
      <section className="card card-pad stack">
        <div>
          <h1 className="card-title">Send the fall</h1>
          <p className="muted card-sub">
            One press stores a simulated fall for Frau Huber, room 2. The station on the laptop shows it and asks the nurse for that room.
          </p>
        </div>
        <button type="button" className="btn btn-ink btn-lg trigger-fall" disabled={!huber || busy} onClick={() => void sendFall()}>
          {sending ? "Sending…" : huber ? `Send simulated fall · ${huber.name}, room ${huber.room}` : "Loading the floor…"}
        </button>
        {notice && <p className="ok">{notice}</p>}
        {actionError && (
          <p className="alert" role="alert">
            {actionError}
          </p>
        )}
      </section>

      <section className="card card-pad stack" aria-label="Result">
        {!incident && <p className="muted">No fall in this shift yet.</p>}
        {incident && status && (
          <>
            <div>
              <h2 className="resident-title">
                {residents.find((resident) => resident.id === incident.residentId)?.name ?? incident.residentId} ·{" "}
                {incident.location.room ? `Room ${incident.location.room}` : "Room unknown"}
              </h2>
              <p className="muted">Fall signal · simulated · location source {incident.location.source}</p>
            </div>
            <p className="status" data-tone={status.tone} role="status">
              <span className="status-dot" aria-hidden="true" />
              {owner ? `Taken by ${owner}` : asked ? `Asking ${asked}` : status.text}
            </p>
            {pending && asked && (
              <div className="panel panel-ask trigger-ask">
                <p className="script">“{pending.script}”</p>
                {pending.reason && <p className="muted">Why {asked.split(" ")[0]}: {pending.reason}</p>}
              </div>
            )}
          </>
        )}
      </section>

      <section className="card card-pad stack" aria-label="Shift briefing">
        <div>
          <h2 className="card-title">Read each resident</h2>
          <p className="muted card-sub">
            The shift briefing says what was recorded and what is usual for each resident. It does not diagnose.
          </p>
        </div>
        <button type="button" className="btn btn-lg" disabled={!world || busy} onClick={() => void startBriefing()}>
          {writing ? "Writing the briefing…" : briefing ? "Update shift briefing" : "Start shift briefing"}
        </button>
        {briefing &&
          residents.map((resident) => {
            const lines = briefing.lines.filter((line) => line.residentId === resident.id);
            return (
              <article key={resident.id} className="resident-block">
                <h3 className="resident-name">
                  {resident.name} <span>· Room {resident.room}</span>
                </h3>
                {lines.length === 0 && <p className="muted">Nothing new recorded for this resident.</p>}
                <dl className="brief-lines">
                  {SECTIONS.flatMap((section) =>
                    lines
                      .filter((line) => line.section === section.id)
                      .map((line) => (
                        <div key={line.id} className="brief-line">
                          <dt>{section.title}</dt>
                          <dd>
                            {line.text}
                            <div className="tags">
                              {line.sources.map((source) => (
                                <RecordTag key={`${source.kind}:${source.id}`} kind={source.kind} code={source.id} />
                              ))}
                            </div>
                          </dd>
                        </div>
                      )),
                  )}
                </dl>
              </article>
            );
          })}
      </section>
    </div>
  );
}
