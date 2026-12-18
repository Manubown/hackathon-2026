"use client";

import { useState } from "react";
import Link from "next/link";
import { LiveStateProvider, useLiveState } from "@/components/live-state";
import { postJson } from "@/components/post-json";
import type { BriefingSection, IncidentStatus, StaffMember } from "@/lib/types";

const HUBER_ID = "res-huber";

const STATUS_LABEL: Record<IncidentStatus, string> = {
  open: "Open",
  requesting: "Asking a nurse",
  accepted: "Accepted",
  escalated: "With the shift lead",
  closed: "Closed",
};

const SECTIONS: { id: BriefingSection; title: string }[] = [
  { id: "incidents", title: "Incidents" },
  { id: "changes", title: "Changes" },
  { id: "orders", title: "Orders" },
  { id: "open", title: "Open" },
  { id: "not_documented", title: "Not documented" },
];

function staffName(staff: StaffMember[], id: string) {
  return staff.find((member) => member.id === id)?.name ?? id;
}

function TriggerScreen() {
  const { world, error: liveError, resetting, reset, refresh } = useLiveState();
  const [sending, setSending] = useState(false);
  const [writing, setWriting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const residents = world?.residents ?? [];
  const staff = world?.staff ?? [];
  const huber = residents.find((resident) => resident.id === HUBER_ID) ?? null;
  const incident = [...(world?.incidents ?? [])].sort((a, b) => (a.receivedAt < b.receivedAt ? 1 : -1))[0];
  const briefing = world?.briefing ?? null;
  const pending = incident?.requests.find((request) => request.outcome === "pending");
  const asked = pending ? staffName(staff, pending.staffId) : null;
  const owner = incident?.acceptedBy ? staffName(staff, incident.acceptedBy) : null;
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
    <>
      <header className="station-header">
        <div>
          <h1>CarePilot</h1>
          <p>Phone trigger. Invented data. Not real residents.</p>
        </div>
        <div className="tools">
          <p>
            <Link className="header-link" href="/">
              Station
            </Link>
          </p>
          <button type="button" className="btn btn-quiet" onClick={() => void reset()} disabled={busy || !world}>
            {resetting ? "Resetting…" : "Reset"}
          </button>
        </div>
      </header>
      <main className="trigger-page">
        <section className="region">
          <h2>Send the fall</h2>
          <p className="lede">
            One press stores a simulated fall for Frau Huber, room 2. The station on the laptop shows it and asks the nurse for that room.
          </p>
          <button type="button" className="btn trigger-fall" disabled={!huber || busy} onClick={() => void sendFall()}>
            {sending ? "Sending…" : huber ? `Send simulated fall · ${huber.name}, room ${huber.room}` : "Loading the floor…"}
          </button>
        </section>

        <section className="region">
          <h2>Result</h2>
          {!incident && <p className="fact">No fall in this shift yet.</p>}
          {incident && (
            <article>
              <h3 className="incident-name">
                {residents.find((resident) => resident.id === incident.residentId)?.name ?? incident.residentId}
                {" · "}
                {incident.location.room ? `Room ${incident.location.room}` : "unknown"}
              </h3>
              <p className="status-word">{STATUS_LABEL[incident.status]}</p>
              <p className="fact">This fall is simulated. Location source: {incident.location.source}.</p>
              {owner && <p className="owner">Owner: {owner}</p>}
              {pending && asked && (
                <div className="slot">
                  <h3>Asking {asked}</h3>
                  <p className="script">{pending.script}</p>
                  {pending.reason && <p className="fact">Reason: {pending.reason}</p>}
                </div>
              )}
            </article>
          )}
        </section>

        <section className="region">
          <h2>Read each resident</h2>
          <p className="lede">
            The shift briefing says what was recorded and what is usual for Frau Huber, Herr Berger and Frau Novak. It does not diagnose.
          </p>
          <button type="button" className="btn trigger-fall" disabled={!world || busy} onClick={() => void startBriefing()}>
            {writing ? "Writing the briefing…" : briefing ? "Update shift briefing" : "Start shift briefing"}
          </button>
          {!briefing && <p className="fact">No briefing yet. The station shows the record behind each line.</p>}
          {briefing &&
            residents.map((resident) => {
              const lines = briefing.lines.filter((line) => line.residentId === resident.id);
              return (
                <article key={resident.id} className="brief-block">
                  <h3>
                    {resident.name} · Room {resident.room}
                  </h3>
                  {lines.length === 0 && <p className="fact">Nothing new recorded for this resident.</p>}
                  {SECTIONS.map((section) => {
                    const sectionLines = lines.filter((line) => line.section === section.id);
                    if (sectionLines.length === 0) return null;
                    return (
                      <div key={section.id}>
                        <h4>{section.title}</h4>
                        <ul className="trigger-lines">
                          {sectionLines.map((line) => (
                            <li key={line.id}>{line.text}</li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </article>
              );
            })}
        </section>

        {notice && <p className="fact">{notice}</p>}
        {(actionError || liveError) && (
          <p className="alert" role="alert">
            {actionError ?? liveError}
          </p>
        )}
      </main>
    </>
  );
}

export function DemoTrigger() {
  return (
    <LiveStateProvider>
      <TriggerScreen />
    </LiveStateProvider>
  );
}
