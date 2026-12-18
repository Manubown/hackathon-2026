"use client";

import Link from "next/link";
import { AskButton } from "@/components/assistant";
import { formatWhen } from "@/components/format-time";
import { staffName } from "@/components/floor-names";
import { useLiveState } from "@/components/live-state";
import { ObservationForm } from "@/components/observation-form";
import { RecordTag, categoryLabel } from "@/components/source-record";
import type { Incident, Resident, World } from "@/lib/types";

function incidentNote(world: World, incident: Incident): { tone: string; text: string } {
  const pending = incident.requests.find((request) => request.outcome === "pending");
  switch (incident.status) {
    case "requesting":
      return { tone: "blue", text: `Fall signal (simulated) · asking ${pending ? staffName(world, pending.staffId) : "a nurse"}` };
    case "accepted":
      return { tone: "green", text: `Fall signal (simulated) · taken by ${staffName(world, incident.acceptedBy ?? "")}` };
    case "escalated":
      return { tone: "red", text: "Fall signal (simulated) · with the shift lead" };
    default:
      return { tone: "blue", text: "Fall signal (simulated) · choosing who to ask" };
  }
}

function ResidentCard({ world, resident, now }: { world: World; resident: Resident; now: string | null }) {
  const vitals = resident.baselineVitals;
  const orders = world.orders.filter((order) => order.residentId === resident.id && !order.stoppedAt);
  const nurse = world.staff.find((member) => member.rooms.includes(resident.room));
  const incident = world.incidents.find((item) => item.residentId === resident.id && item.status !== "closed");
  const reports = world.reports
    .filter((report) => report.residentId === resident.id)
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 3);
  const openTasks = world.tasks.filter((task) => task.residentId === resident.id && task.status === "open");
  const dueDoses = world.doses.filter((dose) => dose.residentId === resident.id && dose.status === "open");
  const note = incident ? incidentNote(world, incident) : null;

  return (
    <article className="card resident-card" aria-label={`${resident.name}, room ${resident.room}`}>
      <div className="resident-intro">
        <div className="resident-top">
          <span className="tag tag-room">
            <span className="tag-kind">room</span>
            {resident.room}
          </span>
          <h2 className="resident-title">{resident.name}</h2>
          <AskButton question={`Tell me about ${resident.name}: what is usual, and what was recorded recently?`}>
            Ask about {resident.name}
          </AskButton>
        </div>
        <p className="muted">
          {resident.age} years · {resident.diagnoses.join(", ")}
          {nurse ? ` · ${nurse.name} has this room` : ""}
        </p>
        <p>{resident.notes}</p>
      </div>

      {incident && note && (
        <div className="alert-row" data-tone={note.tone}>
          <span>{note.text}</span>
          <Link href="/">Open on the station</Link>
        </div>
      )}

      <dl className="facts">
        <div>
          <dt>Usual for this resident</dt>
          <dd>
            <ul className="plain-list">
              {resident.usual.map((fact) => (
                <li key={fact}>{fact}</li>
              ))}
            </ul>
          </dd>
        </div>
        <div>
          <dt>Doctor&apos;s orders, as written</dt>
          <dd>
            <ul className="plain-list">
              {orders.map((order) => (
                <li key={order.id}>
                  {order.text}
                  <span className="muted">
                    {order.prn ? `, as needed for ${order.prn.reason}` : order.schedule ? `, ${order.schedule}` : ""}
                  </span>{" "}
                  <RecordTag kind="order" code={order.id} />
                </li>
              ))}
            </ul>
          </dd>
        </div>
        <div>
          <dt>Open for this shift</dt>
          <dd>
            {openTasks.length === 0 && dueDoses.length === 0 ? (
              <span className="muted">Nothing open.</span>
            ) : (
              <ul className="plain-list">
                {dueDoses.map((dose) => (
                  <li key={dose.id}>
                    {world.orders.find((order) => order.id === dose.orderId)?.text ?? "Dose"} due
                    {dose.dueAt ? ` ${formatWhen(dose.dueAt, now)}` : ""}, not signed off <RecordTag kind="dose" code={dose.id} />
                  </li>
                ))}
                {openTasks.map((task) => (
                  <li key={task.id}>
                    {task.title}
                    {task.dueAt ? `, due ${formatWhen(task.dueAt, now)}` : ""} <RecordTag kind="task" code={task.id} />
                  </li>
                ))}
              </ul>
            )}
          </dd>
        </div>
        <div>
          <dt>Latest records</dt>
          <dd>
            {reports.length === 0 ? (
              <span className="muted">No records yet.</span>
            ) : (
              <ul className="record-list">
                {reports.map((report) => (
                  <li key={report.id}>
                    <span>{report.text}</span>
                    <span className="small muted">
                      {categoryLabel(report.category)} · {staffName(world, report.authorId)} · {formatWhen(report.at, now)}{" "}
                      <RecordTag kind="report" code={report.id} />
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </dd>
        </div>
      </dl>

      <div className="vitals" aria-label="Baseline vitals">
        <div className="vital">
          <small>Blood pressure</small>
          <b>{vitals.bloodPressure}</b>
        </div>
        <div className="vital">
          <small>Pulse</small>
          <b>{vitals.pulse}</b>
        </div>
        <div className="vital">
          <small>Breathing</small>
          <b>{vitals.respiratoryRate}/min</b>
        </div>
        <div className="vital">
          <small>Temperature</small>
          <b>{vitals.temperatureC.toFixed(1)} °C</b>
        </div>
        <div className="vital">
          <small>SpO₂</small>
          <b>{vitals.spo2} %</b>
        </div>
      </div>
    </article>
  );
}

export function ResidentsView() {
  const { world, syncedAt } = useLiveState();
  const residents = world?.residents ?? [];

  return (
    <>
      <div className="page-head">
        <h1 className="page-title">Residents</h1>
        <p className="muted">
          {world ? `${residents.length} residents on this floor.` : "Loading the floor…"} Invented charts; the assistant reads the same
          records.
        </p>
      </div>
      <div className="split">
        <div className="stack">
          {!world && <div className="skeleton" aria-label="Loading residents" />}
          {world && residents.map((resident) => <ResidentCard key={resident.id} world={world} resident={resident} now={syncedAt} />)}
        </div>
        <div className="sticky">
          <ObservationForm />
        </div>
      </div>
    </>
  );
}
