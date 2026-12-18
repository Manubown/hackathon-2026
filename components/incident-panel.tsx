"use client";

import { Component, useState, type ReactNode } from "react";
import { QRCodeSVG } from "qrcode.react";
import { formatTime } from "@/components/format-time";
import { useLiveState } from "@/components/live-state";
import { postJson } from "@/components/post-json";
import type { Incident, IncidentStatus, StaffMember } from "@/lib/types";

const STATUS_LABEL: Record<IncidentStatus, string> = {
  open: "Open",
  requesting: "Asking a nurse",
  accepted: "Accepted",
  escalated: "With the shift lead",
  closed: "Closed",
};

function staffName(staff: StaffMember[], id: string) {
  return staff.find((member) => member.id === id)?.name ?? id;
}

class QrBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return <p className="fact">This link is too long for a QR code. Use the link.</p>;
    }
    return this.props.children;
  }
}

function JoinCode({ url }: { url: string }) {
  return (
    <div className="join">
      <a href={url} target="_blank" rel="noreferrer">
        {url}
      </a>
      <QrBoundary>
        <div className="qr">
          <QRCodeSVG value={url} size={168} level="L" marginSize={4} title="Voice link for the nurse's phone" />
        </div>
      </QrBoundary>
    </div>
  );
}

function IncidentCard({
  incident,
  staff,
  residentName,
  busy,
  error,
  onAccept,
  onDecline,
  onTakeOver,
  onClose,
}: {
  incident: Incident;
  staff: StaffMember[];
  residentName: string;
  busy: boolean;
  error: string | null;
  onAccept: (requestId: string) => void;
  onDecline: (requestId: string) => void;
  onTakeOver: (staffId: string) => void;
  onClose: (staffId: string) => void;
}) {
  const pending = incident.requests.find((request) => request.outcome === "pending");
  const asked = pending ? staffName(staff, pending.staffId) : null;
  const owner = incident.acceptedBy ? staffName(staff, incident.acceptedBy) : null;
  const room = incident.location.room ? `Room ${incident.location.room}` : "unknown";
  const canTakeOver = incident.status === "open" || incident.status === "escalated";
  const [picked, setPicked] = useState<string | null>(null);
  const staffId = picked ?? incident.acceptedBy ?? staff.find((member) => member.role === "lead")?.id ?? staff[0]?.id ?? "";
  const waiting = !pending && (incident.status === "open" || incident.status === "requesting");

  return (
    <article>
      <h3 className="incident-name">
        {residentName} · {room}
      </h3>
      <p className="status-word">{STATUS_LABEL[incident.status]}</p>
      <p className="fact">Location source: {incident.location.source}. This fall is simulated.</p>
      {owner && (
        <p className="owner">
          Owner: {owner}
          {incident.closedBy ? ` · Closed by ${staffName(staff, incident.closedBy)}` : ""}
        </p>
      )}

      <table className="stamps">
        <tbody>
          {incident.timeline.map((entry, index) => (
            <tr key={`${entry.at}-${index}`} className="quiet">
              <td>
                <time dateTime={entry.at}>{formatTime(entry.at)}</time>
              </td>
              <td>{entry.actor === "system" ? "System" : entry.actor === "agent" ? "Agent" : staffName(staff, entry.actor)}</td>
              <td>{entry.text}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {pending && asked && (
        <div className="slot">
          <h3>Empty slot · {asked}</h3>
          <p className="script">{pending.script}</p>
          {pending.reason && <p className="fact">Reason: {pending.reason}</p>}
          {pending.joinUrl && <JoinCode url={pending.joinUrl} />}
          <div className="actions">
            <button type="button" className="btn" disabled={busy} onClick={() => onAccept(pending.id)}>
              Accept as {asked}
            </button>
            <button type="button" className="btn btn-quiet" disabled={busy} onClick={() => onDecline(pending.id)}>
              Decline as {asked}
            </button>
          </div>
        </div>
      )}

      {incident.requests
        .filter((request) => request.joinUrl && request.id !== pending?.id)
        .map((request) => (
          <div key={request.id} className="mt-3">
            <p className="fact">
              Voice link for {staffName(staff, request.staffId)}
            </p>
            {request.joinUrl && <JoinCode url={request.joinUrl} />}
          </div>
        ))}

      {waiting && <p className="fact">Stored. Waiting for the next request.</p>}

      {canTakeOver && staff.length > 0 && (
        <form
          className="picker"
          onSubmit={(event) => {
            event.preventDefault();
            onTakeOver(staffId);
          }}
        >
          <label>
            Take over as
            <select
              value={staffId}
              onChange={(event) => setPicked(event.currentTarget.value)}
            >
              {staff.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name} ({member.role})
                </option>
              ))}
            </select>
          </label>
          <button type="submit" className="btn btn-quiet" disabled={busy}>
            Take over
          </button>
        </form>
      )}

      {incident.status === "accepted" && staff.length > 0 && (
        <form
          className="picker"
          onSubmit={(event) => {
            event.preventDefault();
            onClose(staffId);
          }}
        >
          <label>
            Close as
            <select
              value={staffId}
              onChange={(event) => setPicked(event.currentTarget.value)}
            >
              {staff.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name} ({member.role})
                </option>
              ))}
            </select>
          </label>
          <button type="submit" className="btn" disabled={busy}>
            Close
          </button>
        </form>
      )}

      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}
    </article>
  );
}

export function IncidentPanel() {
  const { world, refresh } = useLiveState();
  const [residentId, setResidentId] = useState("res-huber");
  const [roomKnown, setRoomKnown] = useState(true);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const residents = world?.residents ?? [];
  const staff = world?.staff ?? [];
  const resident = residents.find((item) => item.id === residentId) ?? residents[0];
  const incidents = [...(world?.incidents ?? [])].sort((a, b) => (a.receivedAt < b.receivedAt ? 1 : -1));

  async function sendFall() {
    if (!resident || sending) return;
    setSending(true);
    setSendError(null);
    const body: { eventId: string; residentId: string; type: "fall"; room?: string } = {
      eventId: crypto.randomUUID(),
      residentId: resident.id,
      type: "fall",
    };
    if (roomKnown) body.room = resident.room;
    const error = await postJson("/api/events", body);
    setSendError(error);
    if (!error) await refresh();
    setSending(false);
  }

  async function act(incidentId: string, url: string, body: unknown) {
    setBusyId(incidentId);
    const error = await postJson(url, body);
    setErrors((current) => {
      const next = { ...current };
      if (error) next[incidentId] = error;
      else delete next[incidentId];
      return next;
    });
    if (!error) await refresh();
    setBusyId(null);
  }

  return (
    <section className="region">
      <h2>Incidents</h2>
      <p className="lede">
        A simulated fall is stored before anyone is asked. Only an explicit accept assigns an owner. Only a person closes it.
      </p>

      <form
        className="toolbar"
        onSubmit={(event) => {
          event.preventDefault();
          void sendFall();
        }}
      >
        <label>
          Resident
          <select
            value={resident?.id ?? ""}
            disabled={!resident}
            onChange={(event) => setResidentId(event.currentTarget.value)}
          >
            {residents.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}, room {item.room}
              </option>
            ))}
          </select>
        </label>
        <label>
          <input type="checkbox" checked={roomKnown} onChange={(event) => setRoomKnown(event.currentTarget.checked)} />
          Room known{resident && roomKnown ? ` (room ${resident.room})` : ""}
        </label>
        <button type="submit" className="btn" disabled={!resident || sending}>
          {sending ? "Sending…" : "Send simulated fall"}
        </button>
      </form>
      {resident && !roomKnown && <p className="fact">Location will be sent as unknown.</p>}
      {sendError && (
        <p className="alert" role="alert">
          {sendError}
        </p>
      )}

      <div>
        {!world && <p className="fact">Loading the floor…</p>}
        {world && incidents.length === 0 && <p className="fact">No incidents on this floor.</p>}
        {incidents.map((incident) => (
          <IncidentCard
            key={incident.id}
            incident={incident}
            staff={staff}
            residentName={residents.find((item) => item.id === incident.residentId)?.name ?? incident.residentId}
            busy={busyId === incident.id}
            error={errors[incident.id] ?? null}
            onAccept={(requestId) =>
              void act(incident.id, `/api/incidents/${incident.id}/responses`, {
                requestId,
                outcome: "accepted",
                via: "dashboard",
              })
            }
            onDecline={(requestId) =>
              void act(incident.id, `/api/incidents/${incident.id}/responses`, {
                requestId,
                outcome: "declined",
                via: "dashboard",
              })
            }
            onTakeOver={(staffId) => void act(incident.id, `/api/incidents/${incident.id}/takeover`, { staffId })}
            onClose={(staffId) => void act(incident.id, `/api/incidents/${incident.id}/close`, { staffId })}
          />
        ))}
      </div>
    </section>
  );
}
