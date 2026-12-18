"use client";

import { Component, useState, type ReactNode } from "react";
import { QRCodeSVG } from "qrcode.react";
import { formatTime } from "@/components/format-time";
import { useLiveState } from "@/components/live-state";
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

async function postJson(url: string, body: unknown): Promise<string | null> {
  try {
    const res = await fetch(url, {
      method: "POST",
      cache: "no-store",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) return null;
    const payload: unknown = await res.json().catch(() => null);
    if (payload && typeof payload === "object" && "error" in payload && typeof payload.error === "string") {
      return payload.error;
    }
    return `Request failed (${res.status})`;
  } catch {
    return "Could not reach the station";
  }
}

class QrBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return <p className="text-sm text-zinc-600 dark:text-zinc-400">This link is too long for a QR code. Use the link.</p>;
    }
    return this.props.children;
  }
}

function JoinCode({ url }: { url: string }) {
  return (
    <div className="mt-3 flex flex-wrap items-start gap-3">
      <a className="break-all text-sm text-teal-700 underline dark:text-teal-300" href={url} target="_blank" rel="noreferrer">
        {url}
      </a>
      <QrBoundary>
        <div className="bg-white p-2">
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
    <article className="rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-lg font-semibold">
          {residentName} · {room}
        </h3>
        <p className="text-sm font-medium">{STATUS_LABEL[incident.status]}</p>
      </header>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Location source: {incident.location.source}. This fall is simulated.
      </p>
      {owner && (
        <p className="mt-2 text-base font-medium">
          Owner: {owner}
          {incident.closedBy ? ` · Closed by ${staffName(staff, incident.closedBy)}` : ""}
        </p>
      )}

      {pending && asked && (
        <div className="mt-4 rounded-xl bg-zinc-50 p-3 dark:bg-zinc-900">
          <p className="text-sm font-medium">Asking {asked}</p>
          <p className="mt-1 text-sm leading-6">{pending.script}</p>
          {pending.reason && <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">Reason: {pending.reason}</p>}
          {pending.joinUrl && <JoinCode url={pending.joinUrl} />}
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="rounded-xl bg-teal-700 px-4 py-2 text-sm text-white disabled:opacity-50" disabled={busy} onClick={() => onAccept(pending.id)}>
              Accept as {asked}
            </button>
            <button type="button" className="rounded-xl border border-zinc-300 px-4 py-2 text-sm disabled:opacity-50 dark:border-zinc-700" disabled={busy} onClick={() => onDecline(pending.id)}>
              Decline as {asked}
            </button>
          </div>
        </div>
      )}

      {incident.requests
        .filter((request) => request.joinUrl && request.id !== pending?.id)
        .map((request) => (
          <div key={request.id} className="mt-3">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Voice link for {staffName(staff, request.staffId)}
            </p>
            {request.joinUrl && <JoinCode url={request.joinUrl} />}
          </div>
        ))}

      {waiting && <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">Stored. Waiting for the next request.</p>}

      {canTakeOver && staff.length > 0 && (
        <form
          className="mt-4 flex flex-wrap items-center gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            onTakeOver(staffId);
          }}
        >
          <label className="text-sm">
            Take over as
            <select
              className="ml-2 rounded-lg border border-zinc-300 bg-white px-2 py-1 dark:border-zinc-700 dark:bg-zinc-950"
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
          <button type="submit" className="rounded-xl border border-zinc-300 px-4 py-2 text-sm disabled:opacity-50 dark:border-zinc-700" disabled={busy}>
            Take over
          </button>
        </form>
      )}

      {incident.status === "accepted" && staff.length > 0 && (
        <form
          className="mt-4 flex flex-wrap items-center gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            onClose(staffId);
          }}
        >
          <label className="text-sm">
            Close as
            <select
              className="ml-2 rounded-lg border border-zinc-300 bg-white px-2 py-1 dark:border-zinc-700 dark:bg-zinc-950"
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
          <button type="submit" className="rounded-xl bg-zinc-900 px-4 py-2 text-sm text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900" disabled={busy}>
            Close
          </button>
        </form>
      )}

      <ol className="mt-4 flex flex-col gap-1 border-t border-zinc-200 pt-3 text-sm dark:border-zinc-800">
        {incident.timeline.map((entry, index) => (
          <li key={`${entry.at}-${index}`}>
            <time dateTime={entry.at}>{formatTime(entry.at)}</time>
            {" · "}
            {entry.actor === "system" ? "System" : entry.actor === "agent" ? "Agent" : staffName(staff, entry.actor)}
            {" — "}
            {entry.text}
          </li>
        ))}
      </ol>
      {error && (
        <p className="mt-2 text-sm text-red-600 dark:text-red-400" role="alert">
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
    <section>
      <h2 className="text-sm font-medium text-teal-700 dark:text-teal-300">Incidents</h2>
      <p className="mt-1 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
        A simulated fall is stored before anyone is asked. Only an explicit accept assigns an owner. Only a person closes it.
      </p>

      <form
        className="mt-4 flex flex-wrap items-end gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          void sendFall();
        }}
      >
        <label className="text-sm">
          Resident
          <select
            className="mt-1 block rounded-lg border border-zinc-300 bg-white px-2 py-2 dark:border-zinc-700 dark:bg-zinc-950"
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
        <label className="flex items-center gap-2 pb-2 text-sm">
          <input type="checkbox" checked={roomKnown} onChange={(event) => setRoomKnown(event.currentTarget.checked)} />
          Room known{resident && roomKnown ? ` (room ${resident.room})` : ""}
        </label>
        <button type="submit" className="rounded-xl bg-teal-700 px-4 py-2 text-sm text-white disabled:opacity-50" disabled={!resident || sending}>
          {sending ? "Sending…" : "Send simulated fall"}
        </button>
      </form>
      {resident && !roomKnown && (
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">Location will be sent as unknown.</p>
      )}
      {sendError && (
        <p className="mt-2 text-sm text-red-600 dark:text-red-400" role="alert">
          {sendError}
        </p>
      )}

      <div className="mt-4 flex flex-col gap-3">
        {!world && <p className="text-sm text-zinc-600 dark:text-zinc-400">Loading the floor…</p>}
        {world && incidents.length === 0 && (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">No incidents on this floor.</p>
        )}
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
