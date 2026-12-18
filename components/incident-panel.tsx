"use client";

import Link from "next/link";
import { Component, useState, type ReactNode } from "react";
import { QRCodeSVG } from "qrcode.react";
import { AgentProtocol, incidentProtocol } from "@/components/agent-protocol";
import { AskButton } from "@/components/assistant";
import { formatClock, formatElapsed, formatWhen } from "@/components/format-time";
import { actorName, entryText, initials, isStaffActor, staffName, staffRooms } from "@/components/floor-names";
import { askCopy } from "@/lib/call-phase";
import { CheckIcon } from "@/components/icons";
import { useLiveState } from "@/components/live-state";
import { postJson } from "@/components/post-json";
import type { HandoffOutcome, HandoffRequest, Incident, StaffMember, World } from "@/lib/types";

type Tone = "blue" | "green" | "red" | "none";

class QrBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  render() {
    if (this.state.failed) return <p className="small">This link is too long for a QR code. Use the link.</p>;
    return this.props.children;
  }
}

const ANSWER: Record<Exclude<HandoffOutcome, "pending" | "accepted">, string> = {
  declined: "Declined",
  no_answer: "No answer",
  unclear: "Unclear answer",
};

function residentLine(world: World, incident: Incident): { name: string; title: string } {
  const name = world.residents.find((item) => item.id === incident.residentId)?.name ?? incident.residentId;
  const room = incident.location.room ? `Room ${incident.location.room}` : "Room unknown";
  return { name, title: `${name} · ${room}` };
}

function statusOf(world: World, incident: Incident, pending: HandoffRequest | undefined): { tone: Tone; text: string } {
  switch (incident.status) {
    case "requesting":
      return {
        tone: "blue",
        text: pending ? askCopy(staffName(world, pending.staffId), pending.callPhase).status : "Asking a nurse",
      };
    case "accepted":
      return { tone: "green", text: `Taken by ${staffName(world, incident.acceptedBy ?? "")}` };
    case "escalated":
      return { tone: "red", text: "With the shift lead" };
    case "closed":
      return { tone: "none", text: `Closed by ${staffName(world, incident.closedBy ?? "")}` };
    default:
      return { tone: "none", text: "Choosing who to ask" };
  }
}

type RosterEntry = { member: StaffMember; tone: Tone; note: string; latest: boolean };

/** Everyone on shift in the order they were asked, then the rest of the roster. */
function rosterFor(world: World, incident: Incident, now: string | null): RosterEntry[] {
  const asked = [...incident.requests].sort((a, b) => a.askedAt.localeCompare(b.askedAt));
  const order: StaffMember[] = [];
  for (const request of asked) {
    const member = world.staff.find((item) => item.id === request.staffId);
    if (member && !order.includes(member)) order.push(member);
  }
  const rest = world.staff.filter((member) => !order.includes(member));
  order.push(...rest.filter((member) => member.role === "nurse"), ...rest.filter((member) => member.role !== "nurse"));

  const answered = asked.filter((request) => request.answeredAt);
  const latestAnswer = answered.sort((a, b) => (a.answeredAt ?? "").localeCompare(b.answeredAt ?? "")).at(-1);

  return order.map((member) => {
    const request = asked.filter((item) => item.staffId === member.id).at(-1);
    const latest = Boolean(request && request.id === latestAnswer?.id);
    if (incident.acceptedBy === member.id) {
      return { member, tone: "green", note: "Took it", latest };
    }
    if (request?.outcome === "pending") {
      const copy = askCopy(member.name, request.callPhase);
      return { member, tone: "blue", note: `${copy.roster} · ${formatElapsed(request.askedAt, now)}`, latest };
    }
    if (request && request.outcome !== "accepted") {
      const when = request.answeredAt ? ` ${formatClock(request.answeredAt)}` : "";
      return { member, tone: "red", note: `${ANSWER[request.outcome]}${when}`, latest };
    }
    if (member.role === "lead" && incident.status === "escalated") {
      return { member, tone: "red", note: "Shift lead · has it now", latest };
    }
    return { member, tone: "none", note: `${staffRooms(member)} · not asked`, latest };
  });
}

/** The latest answer on the timeline stays tinted until the next answer replaces it. */
function latestAnswerIndex(incident: Incident): { index: number; tone: Tone } {
  for (let index = incident.timeline.length - 1; index >= 0; index -= 1) {
    const entry = incident.timeline[index];
    const isAnswer = isStaffActor(entry.actor) || entry.text.startsWith("No answer from");
    if (!isAnswer) continue;
    if (/closed the incident/i.test(entry.text)) return { index, tone: "none" };
    const positive = /accepted|took over/i.test(entry.text) && !/already taken/i.test(entry.text);
    return { index, tone: positive ? "green" : "red" };
  }
  return { index: -1, tone: "none" };
}

function StaffForm({
  label,
  action,
  staff,
  defaultId,
  busy,
  primary,
  onSubmit,
}: {
  label: string;
  action: string;
  staff: StaffMember[];
  defaultId: string;
  busy: boolean;
  primary?: boolean;
  onSubmit: (staffId: string) => void;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  const staffId = picked ?? defaultId;
  return (
    <form
      className="inline-form"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(staffId);
      }}
    >
      <label className="inline-form">
        <span>{label}</span>
        <select className="select select-inline" value={staffId} onChange={(event) => setPicked(event.currentTarget.value)}>
          {staff.map((member) => (
            <option key={member.id} value={member.id}>
              {member.name} ({member.role})
            </option>
          ))}
        </select>
      </label>
      <button type="submit" className={primary ? "btn btn-primary" : "btn"} disabled={busy}>
        {action}
      </button>
    </form>
  );
}

function IncidentCard({
  world,
  incident,
  now,
  busy,
  error,
  onRespond,
  onTakeOver,
  onClose,
}: {
  world: World;
  incident: Incident;
  now: string | null;
  busy: boolean;
  error: string | null;
  onRespond: (requestId: string, outcome: "accepted" | "declined") => void;
  onTakeOver: (staffId: string) => void;
  onClose: (staffId: string) => void;
}) {
  const pending = incident.requests.find((request) => request.outcome === "pending");
  const asked = pending ? staffName(world, pending.staffId) : "";
  const askedFirst = asked.split(" ")[0];
  /** Only a LiveKit meet link is something a phone can scan. A Mazed call rings the phone itself. */
  const meetUrl = pending?.joinUrl?.includes("meet.livekit") ? pending.joinUrl : undefined;
  const owner = staffName(world, incident.acceptedBy ?? "");
  const { name, title } = residentLine(world, incident);
  const status = statusOf(world, incident, pending);
  const roster = rosterFor(world, incident, now);
  const highlight = latestAnswerIndex(incident);
  const lead = world.staff.find((member) => member.role === "lead")?.id ?? world.staff[0]?.id ?? "";

  return (
    <article className="card incident" aria-label={`Incident for ${title}`}>
      <header className="incident-head">
        <div className="incident-heading">
          <h2 className="incident-title">{title}</h2>
          <p className="incident-meta">Fall signal · simulated · received {formatClock(incident.receivedAt)}</p>
          {incident.vitals && (
            <p className="incident-meta">
              Ring reading (simulated) at {formatClock(incident.vitals.at)}: heart rate {incident.vitals.heartRate} · SpO₂{" "}
              {incident.vitals.spo2} % · {incident.vitals.motion === 0 ? "no movement" : `movement ${incident.vitals.motion}`} · skin{" "}
              {incident.vitals.skinTempC.toFixed(1)} °C
            </p>
          )}
        </div>
        <p className="status" data-tone={status.tone} data-live={status.tone === "blue" ? "true" : undefined} role="status">
          <span className="status-dot" aria-hidden="true" />
          {status.text}
        </p>
      </header>

      <div className="incident-people">
        <ol className="roster" aria-label="Who was asked, in roster order">
          {roster.map((entry) => (
            <li key={entry.member.id} className="person" data-tone={entry.tone} data-latest={entry.latest}>
              <span className="avatar" aria-hidden="true">
                {initials(entry.member.name)}
              </span>
              <span className="person-text">
                <span className="person-name">{entry.member.name}</span>
                <span className="person-note">{entry.note}</span>
              </span>
            </li>
          ))}
        </ol>

        {pending && (
          <section className="panel panel-ask panel-request" aria-label={`Request to ${asked}`}>
            <div className="panel-main">
              <h3 className="sr-only">{askCopy(asked, pending.callPhase).heading}</h3>
              <p className="script">“{pending.script}”</p>
              {pending.reason && (
                <p className="panel-text">
                  Why {askedFirst}: {pending.reason}
                </p>
              )}
              <div className="actions">
                <button type="button" className="btn btn-primary btn-lg" disabled={busy} onClick={() => onRespond(pending.id, "accepted")}>
                  Accept as {asked}
                </button>
                <button type="button" className="btn btn-lg" disabled={busy} onClick={() => onRespond(pending.id, "declined")}>
                  Decline
                </button>
              </div>
            </div>
            {meetUrl ? (
              <div className="voice">
                <QrBoundary>
                  <div className="voice-qr">
                    <QRCodeSVG value={meetUrl} size={96} level="L" marginSize={0} fgColor="#1d1d1f" title={`Voice link for ${asked}`} />
                  </div>
                </QrBoundary>
                <span>Voice link for {askedFirst}&apos;s phone</span>
                <a href={meetUrl} target="_blank" rel="noreferrer">
                  Open link
                </a>
              </div>
            ) : (
              pending.channel === "voice" && <p className="voice voice-call">Calling {askedFirst}&apos;s phone</p>
            )}
          </section>
        )}

        {incident.status === "accepted" && (
          <section className="panel panel-owner">
            <h3 className="sr-only">{owner} has this incident</h3>
            <div className="signature">
              <span className="signature-name">
                <CheckIcon size={18} />
                {owner}
              </span>
              <span className="signature-meta">accepted {incident.acceptedAt ? formatClock(incident.acceptedAt) : ""}</span>
            </div>
            <p className="panel-text">Only a person closes it.</p>
            <div className="actions">
              <StaffForm
                label="Close as"
                action="Close incident"
                staff={world.staff}
                defaultId={incident.acceptedBy ?? lead}
                busy={busy}
                primary
                onSubmit={onClose}
              />
            </div>
          </section>
        )}

        {(incident.status === "open" || incident.status === "escalated") && !pending && (
          <section className={incident.status === "escalated" ? "panel panel-lead" : "panel panel-wait"}>
            <h3 className="panel-title">
              {incident.status === "escalated" ? "Nobody on the roster accepted" : "Stored. Choosing who to ask next"}
            </h3>
            <p className="panel-text">
              {incident.status === "escalated"
                ? "The incident is with the shift lead. Anyone on shift can take it over."
                : "The fall is on record before anyone is asked. You can take it over now."}
            </p>
            <div className="actions">
              <StaffForm label="Take over as" action="Take over" staff={world.staff} defaultId={lead} busy={busy} onSubmit={onTakeOver} />
            </div>
          </section>
        )}

        {error && (
          <p className="alert" role="alert">
            {error}
          </p>
        )}
      </div>

      <AgentProtocol rows={incidentProtocol(world, incident)} now={now} />

      <ol className="timeline" aria-label="Timeline">
        {incident.timeline.map((entry, index) => (
          <li key={`${entry.at}-${index}`} data-tone={index === highlight.index ? highlight.tone : undefined}>
            <time dateTime={entry.at}>{formatClock(entry.at)}</time>
            <span className="timeline-by">{actorName(world, entry.actor)}</span>
            <span className="timeline-text">{entryText(world, entry)}</span>
          </li>
        ))}
      </ol>

      <footer className="incident-foot">
        <AskButton question={`What happened with ${name}'s fall, and who has it now?`}>Ask CarePilot about this incident</AskButton>
      </footer>
    </article>
  );
}

function ClosedIncidents({ world, incidents, now }: { world: World; incidents: Incident[]; now: string | null }) {
  return (
    <section className="card card-pad closed" aria-label="Closed incidents">
      <h2 className="card-title">Closed this shift</h2>
      <ul className="closed-list">
        {incidents.map((incident) => (
          <li key={incident.id} className="closed-row">
            <p className="closed-name">{residentLine(world, incident).title}</p>
            <p className="closed-meta">
              Taken by {staffName(world, incident.acceptedBy ?? "")} · closed by {staffName(world, incident.closedBy ?? "")}
              {incident.closedAt ? ` at ${formatWhen(incident.closedAt, now)}` : ""}
            </p>
            <AgentProtocol compact rows={incidentProtocol(world, incident)} now={now} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export function IncidentColumn() {
  const { world, syncedAt, refresh } = useLiveState();
  const [residentId, setResidentId] = useState("res-huber");
  const [roomKnown, setRoomKnown] = useState(true);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const residents = world?.residents ?? [];
  const resident = residents.find((item) => item.id === residentId) ?? residents[0];
  const incidents = [...(world?.incidents ?? [])].sort((a, b) => b.receivedAt.localeCompare(a.receivedAt));
  const active = incidents.filter((incident) => incident.status !== "closed");
  const closed = incidents.filter((incident) => incident.status === "closed");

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
    const failed = await postJson("/api/events", body);
    setSendError(failed);
    if (!failed) await refresh();
    setSending(false);
  }

  async function act(incidentId: string, url: string, body: unknown) {
    setBusyId(incidentId);
    const failed = await postJson(url, body);
    setErrors((current) => {
      const next = { ...current };
      if (failed) next[incidentId] = failed;
      else delete next[incidentId];
      return next;
    });
    if (!failed) await refresh();
    setBusyId(null);
  }

  return (
    <div className="stack">
      <form
        className="card sender"
        aria-label="Send a simulated fall"
        onSubmit={(event) => {
          event.preventDefault();
          void sendFall();
        }}
      >
        <div className="sender-head">
          <h2 className="sender-title">Send a simulated fall</h2>
          <p className="sender-sub">
            Stored first, then the roster is asked in order. <Link href="/trigger">Or send it from a phone</Link>
          </p>
        </div>
        <div className="sender-row">
          <label className="sender-pick">
            <span className="sr-only">Resident</span>
            <select
              className="select"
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
          <label className="switch">
            <input type="checkbox" role="switch" checked={roomKnown} onChange={(event) => setRoomKnown(event.currentTarget.checked)} />
            {roomKnown ? "Room known" : "Room unknown"}
          </label>
          <button type="submit" className="btn btn-primary" disabled={!resident || sending}>
            {sending ? "Sending…" : "Send simulated fall"}
          </button>
        </div>
        {sendError && (
          <p className="alert" role="alert">
            {sendError}
          </p>
        )}
      </form>

      {!world && <div className="skeleton" aria-label="Loading the floor" />}

      {world && active.length === 0 && (
        <section className="card empty">
          <h2>No open incidents</h2>
          <p className="muted">Send a simulated fall above. CarePilot stores it, then asks the nurse responsible for the room.</p>
        </section>
      )}

      {world &&
        active.map((incident) => (
          <IncidentCard
            key={incident.id}
            world={world}
            incident={incident}
            now={syncedAt}
            busy={busyId === incident.id}
            error={errors[incident.id] ?? null}
            onRespond={(requestId, outcome) =>
              void act(incident.id, `/api/incidents/${incident.id}/responses`, { requestId, outcome, via: "dashboard" })
            }
            onTakeOver={(staffId) => void act(incident.id, `/api/incidents/${incident.id}/takeover`, { staffId })}
            onClose={(staffId) => void act(incident.id, `/api/incidents/${incident.id}/close`, { staffId })}
          />
        ))}

      {world && closed.length > 0 && <ClosedIncidents world={world} incidents={closed} now={syncedAt} />}
    </div>
  );
}
