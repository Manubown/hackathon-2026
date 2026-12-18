"use client";

import Link from "next/link";
import { useState, type CSSProperties, type ReactNode } from "react";
import { AskButton } from "@/components/assistant";
import { formatClock, formatWhen } from "@/components/format-time";
import { staffName } from "@/components/floor-names";
import { askCopy } from "@/lib/call-phase";
import { CheckIcon, ChevronRightIcon } from "@/components/icons";
import { useLiveState } from "@/components/live-state";
import { shiftWork, type WorkItem } from "@/components/shift-work";
import { RecordTag, SourceRecord, categoryLabel, sourceCaption } from "@/components/source-record";
import type { Incident, Resident, SourceRef, StaffMember, World } from "@/lib/types";
import styles from "./floor-plan.module.css";

const DETAILS_ID = "room-details";

type Tone = "blue" | "green" | "red";

type Room = {
  number: string;
  resident?: Resident;
  nurse?: StaffMember;
  /** The most recent active incident whose signal named this room. */
  incident?: Incident;
  items: WorkItem[];
};

/** Consecutive rooms in one row that the same nurse has. `row` is its label's grid row on phones. */
type Zone = { nurse?: StaffMember; rooms: Room[]; row: number };

type Floor = {
  rooms: Room[];
  top: Zone[];
  bottom: Zone[];
  /** Active incidents, newest first. */
  active: Incident[];
  /** Active incidents whose location is unknown or not a room on this plan. */
  unplaced: Incident[];
};

/** On phones each zone takes a label row, then one row per room. */
function zonesOf(rooms: Room[]): Zone[] {
  const zones: Zone[] = [];
  let row = 1;
  for (const room of rooms) {
    const last = zones.at(-1);
    if (last && last.nurse?.id === room.nurse?.id) last.rooms.push(room);
    else {
      if (last) row += 1 + last.rooms.length;
      zones.push({ nurse: room.nurse, rooms: [room], row });
    }
  }
  return zones;
}

/** Grid rows a wing takes on phones. */
function rowsOf(zones: Zone[]): number {
  const last = zones.at(-1);
  return last ? last.row + last.rooms.length : 0;
}

/** The floor's rooms are every room a nurse has or a resident lives in; nothing else is drawn. */
function floorOf(world: World, work: WorkItem[]): Floor {
  const numbers = [...new Set([...world.staff.flatMap((member) => member.rooms), ...world.residents.map((r) => r.room)])].sort(
    (a, b) => a.localeCompare(b, "en", { numeric: true }),
  );
  const onPlan = new Set(numbers);
  const active = world.incidents
    .filter((incident) => incident.status !== "closed")
    .sort((a, b) => b.receivedAt.localeCompare(a.receivedAt));
  const rooms = numbers.map((number) => ({
    number,
    resident: world.residents.find((resident) => resident.room === number),
    nurse: world.staff.find((member) => member.rooms.includes(number)),
    incident: active.find((incident) => incident.location.room === number),
    items: work.filter((item) => item.room === number),
  }));
  const half = Math.ceil(rooms.length / 2);
  return {
    rooms,
    top: zonesOf(rooms.slice(0, half)),
    bottom: zonesOf(rooms.slice(half)),
    active,
    unplaced: active.filter((incident) => !incident.location.room || !onPlan.has(incident.location.room)),
  };
}

function incidentState(world: World, incident: Incident): { tone: Tone; short: string; status: string } {
  switch (incident.status) {
    case "requesting": {
      const pending = incident.requests.find((request) => request.outcome === "pending");
      const name = pending ? staffName(world, pending.staffId) : "a nurse";
      const copy = askCopy(name, pending?.callPhase);
      return { tone: "blue", short: copy.short, status: copy.status };
    }
    case "accepted": {
      const name = staffName(world, incident.acceptedBy ?? "");
      return { tone: "green", short: `taken by ${name}`, status: `Taken by ${name}` };
    }
    case "escalated":
      return { tone: "red", short: "with the shift lead", status: "With the shift lead" };
    default:
      return { tone: "blue", short: "choosing who to ask", status: "Choosing who to ask" };
  }
}

function possessive(name: string): string {
  if (name.startsWith("Frau ")) return "her";
  if (name.startsWith("Herr ")) return "his";
  return "their";
}

/** Where the signal says the fall happened, and the resident's own room when that differs. */
function whereText(incident: Incident, resident: Resident | undefined, onPlan: boolean): string {
  const room = incident.location.room;
  const home = resident ? ` (${possessive(resident.name)} room is ${resident.room})` : "";
  if (!room) return `location unknown${home}`;
  if (!onPlan) return `room ${room}, not on this plan${home}`;
  if (resident?.room === room) return `room ${room}`;
  return `room ${room}${home}`;
}

function roomSpan(rooms: Room[]): string {
  if (rooms.length === 1) return `room ${rooms[0].number}`;
  return `rooms ${rooms[0].number}–${rooms[rooms.length - 1].number}`;
}

function ZoneRow({ zone, side, children }: { zone: Zone; side: "top" | "bottom"; children: ReactNode }) {
  return (
    <div className={styles.zone} data-side={side} style={{ "--len": zone.rooms.length } as CSSProperties}>
      <p className={styles.zoneLabel} style={{ "--row": zone.row } as CSSProperties}>
        <span>
          {zone.nurse ? <b>{zone.nurse.name}</b> : <b>No nurse</b>}
          <span className={styles.zoneSep}> · </span>
          <span className={styles.zoneSpan}>{roomSpan(zone.rooms)}</span>
        </span>
        <span className={styles.bracket} aria-hidden="true" />
      </p>
      {children}
    </div>
  );
}

function RoomTile({
  world,
  room,
  row,
  selected,
  onSelect,
}: {
  world: World;
  room: Room;
  row: number;
  selected: boolean;
  onSelect: () => void;
}) {
  const state = room.incident ? incidentState(world, room.incident) : null;
  const other = room.incident && room.incident.residentId !== room.resident?.id ? room.incident.residentId : null;
  const signal = other
    ? `Fall signal for ${world.residents.find((resident) => resident.id === other)?.name ?? other}`
    : "Fall signal";
  const count = room.items.length;
  const label = [
    `Room ${room.number}`,
    room.resident?.name ?? "no resident",
    state ? `${signal} (simulated), ${state.short}` : null,
    count === 0 ? "nothing open" : `${count} open`,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <button
      type="button"
      className={styles.room}
      data-tone={state?.tone ?? "none"}
      aria-pressed={selected}
      aria-controls={DETAILS_ID}
      aria-label={label}
      style={{ "--row": row } as CSSProperties}
      onClick={onSelect}
    >
      <span className={styles.number}>Room {room.number}</span>
      {room.resident ? (
        <span className={styles.name}>{room.resident.name}</span>
      ) : (
        <span className={styles.vacant}>No resident</span>
      )}
      <span className={styles.count}>{count === 0 ? "Nothing open" : `${count} open`}</span>
      {state && (
        <span className={styles.state}>
          <span className={styles.dot} aria-hidden="true" />
          <span>
            {signal} · {state.short}
          </span>
        </span>
      )}
    </button>
  );
}

/** Record labels that open their record as a sheet beneath the row. */
function Sources({
  world,
  now,
  scope,
  sources,
  open,
  onToggle,
}: {
  world: World;
  now: string;
  scope: string;
  sources: SourceRef[];
  open: string | null;
  onToggle: (key: string) => void;
}) {
  const keyOf = (source: SourceRef) => `${scope}:${source.kind}:${source.id}`;
  const opened = sources.filter((source) => keyOf(source) === open);
  return (
    <>
      <span className={`tags ${styles.tokens}`}>
        {sources.map((source) => {
          const caption = sourceCaption(world, source, now);
          return (
            <RecordTag
              key={keyOf(source)}
              kind={caption.kind}
              label={caption.label}
              open={keyOf(source) === open}
              onToggle={() => onToggle(keyOf(source))}
            />
          );
        })}
      </span>
      {opened.map((source) => (
        <div key={keyOf(source)} className="sheet">
          <SourceRecord world={world} source={source} now={now} />
        </div>
      ))}
    </>
  );
}

function IncidentBlock({
  world,
  incident,
  onPlan,
  room,
}: {
  world: World;
  incident: Incident;
  onPlan: boolean;
  room: Room;
}) {
  const state = incidentState(world, incident);
  const resident = world.residents.find((item) => item.id === incident.residentId);
  const whose = resident === room.resident ? "" : ` for ${resident?.name ?? "this resident"}`;
  const vitals = incident.vitals;
  return (
    <section className={styles.incident} data-tone={state.tone} aria-label={`Fall signal for ${resident?.name ?? "a resident"}`}>
      <p className="status" data-tone={state.tone} role="status">
        <span className="status-dot" aria-hidden="true" />
        {state.status}
      </p>
      <p>
        Fall signal (simulated){whose} · {whereText(incident, resident, onPlan)} · received{" "}
        {formatClock(incident.receivedAt)}
      </p>
      {incident.status === "accepted" && incident.acceptedBy && (
        <p className={styles.signature}>
          <CheckIcon className={styles.check} />
          <span className={styles.signatureName}>{staffName(world, incident.acceptedBy)}</span>
          <span className={styles.signatureMeta}>accepted {incident.acceptedAt ? formatClock(incident.acceptedAt) : ""}</span>
        </p>
      )}
      {vitals && (
        <p className={styles.reading}>
          Ring reading (simulated) at {formatClock(vitals.at)}: heart rate {vitals.heartRate} · SpO₂ {vitals.spo2} % ·{" "}
          {vitals.motion === 0 ? "no movement" : `movement ${vitals.motion}`} · skin {vitals.skinTempC.toFixed(1)} °C
        </p>
      )}
      <StationLink />
    </section>
  );
}

function RoomDetails({
  world,
  now,
  floor,
  room,
  open,
  onToggle,
}: {
  world: World;
  now: string;
  floor: Floor;
  room: Room;
  open: string | null;
  onToggle: (key: string) => void;
}) {
  const { resident, nurse, items } = room;
  const incidents = floor.active.filter(
    (incident) => incident === room.incident || (resident !== undefined && incident.residentId === resident.id),
  );
  const latest = resident
    ? world.reports.filter((report) => report.residentId === resident.id).sort((a, b) => b.at.localeCompare(a.at))[0]
    : undefined;
  const nurseLine = nurse ? `${nurse.name} has this room.` : "No nurse has this room on this shift.";

  return (
    <aside id={DETAILS_ID} className={`card card-pad sticky-card ${styles.details}`} aria-label={`Room ${room.number} details`}>
      <header className={styles.detailsHead}>
        <div className={styles.detailsTop}>
          <p className={styles.detailsRoom}>Room {room.number}</p>
          <h2 className={styles.detailsName}>{resident ? resident.name : "No resident"}</h2>
          <div className={styles.ask}>
            <AskButton question={`What happened in room ${room.number} today?`}>Ask about room {room.number}</AskButton>
          </div>
        </div>
        {resident ? (
          <>
            <p className={styles.meta}>
              {resident.age} years · {nurseLine}
            </p>
            <p className={styles.notes}>{resident.notes}</p>
          </>
        ) : (
          <p className={styles.meta}>
            No resident in room {room.number}. {nurseLine}
          </p>
        )}
      </header>

      {incidents.map((incident) => (
        <IncidentBlock
          key={incident.id}
          world={world}
          incident={incident}
          onPlan={!floor.unplaced.includes(incident)}
          room={room}
        />
      ))}

      <section className={styles.section}>
        <h3 className="list-title">Open this shift</h3>
        {items.length === 0 ? (
          <p className="muted">Nothing open in room {room.number}.</p>
        ) : (
          <ul className="record-list">
            {items.map((item) => (
              <li key={item.id}>
                <span className={styles.itemText}>
                  {item.tone !== "none" && <span className={styles.dot} data-tone={item.tone} aria-hidden="true" />}
                  {item.text}
                </span>
                <span className="small muted">
                  For {staffName(world, item.staffId)}
                  {item.dueAt ? ` · due ${formatWhen(item.dueAt, now)}` : ""}
                  {item.overdue && <span className={styles.overdue}> · overdue</span>}
                </span>
                <Sources world={world} now={now} scope={item.id} sources={item.sources} open={open} onToggle={onToggle} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {resident && (
        <section className={styles.section}>
          <h3 className="list-title">Latest record</h3>
          {latest ? (
            <div className={styles.latest}>
              <p>{latest.text}</p>
              <span className="small muted">
                {categoryLabel(latest.category)} · {staffName(world, latest.authorId)} · {formatWhen(latest.at, now)}
              </span>
            </div>
          ) : (
            <p className="muted">No records yet for {resident.name}.</p>
          )}
        </section>
      )}

      {resident && (
        <section className={styles.section}>
          <h3 className="list-title">Usual for {resident.name}</h3>
          <ul className="plain-list">
            {resident.usual.map((fact) => (
              <li key={fact}>{fact}</li>
            ))}
          </ul>
        </section>
      )}
    </aside>
  );
}

/** A callout for a fall signal that cannot be placed in a room: it is never drawn where it might not be. */
function Unplaced({
  world,
  incident,
  onShow,
}: {
  world: World;
  incident: Incident;
  onShow: (room: string) => void;
}) {
  const state = incidentState(world, incident);
  const resident = world.residents.find((item) => item.id === incident.residentId);
  const name = resident?.name ?? "a resident";
  return (
    <div className={styles.unplaced} data-tone={state.tone}>
      <p className={styles.unplacedText}>
        <span className={styles.dot} aria-hidden="true" />
        <span>
          Fall signal for {name} · {whereText(incident, resident, false)} ·{" "}
          <span className={styles.unplacedState}>{state.short}</span>
        </span>
      </p>
      <span className={styles.unplacedActions}>
        {resident && (
          <button type="button" className="btn btn-sm" onClick={() => onShow(resident.room)}>
            {name}&apos;s details
          </button>
        )}
        <StationLink />
      </span>
    </div>
  );
}

/** The incident itself lives on the station; tinted regions link there. */
function StationLink() {
  return (
    <Link href="/" className={styles.stationLink}>
      Open on the station
      <ChevronRightIcon size={16} />
    </Link>
  );
}

function PageHead() {
  return (
    <div className="page-head">
      <h1 className="page-title">Floor plan</h1>
      <p className="muted">Schematic of the invented floor.</p>
    </div>
  );
}

export function FloorPlan() {
  const { world, syncedAt } = useLiveState();
  const [picked, setPicked] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  if (!world || !syncedAt) {
    return (
      <>
        <PageHead />
        <div className="split">
          <div className="skeleton" aria-label="Loading the floor plan" />
          <div className={`skeleton ${styles.detailsSkeleton}`} aria-hidden="true" />
        </div>
      </>
    );
  }

  const now = syncedAt;
  const floor = floorOf(world, shiftWork(world, now));

  if (floor.rooms.length === 0) {
    return (
      <div className="stack">
        <PageHead />
        <div className="card empty">
          <h2>No rooms on this floor</h2>
          <p className="muted">Rooms appear here once a nurse has them or a resident lives in one.</p>
        </div>
      </div>
    );
  }

  const placed = floor.active.find((incident) => incident.location.room && !floor.unplaced.includes(incident));
  const fallback = placed?.location.room ?? (floor.rooms.some((room) => room.number === "2") ? "2" : floor.rooms[0].number);
  const selected = floor.rooms.find((room) => room.number === picked) ?? floor.rooms.find((room) => room.number === fallback)!;

  function select(number: string) {
    setPicked(number);
    setOpen(null);
    // One column below 1100 px: bring the details into view under the plan.
    if (window.matchMedia("(max-width: 1100px)").matches) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      document.getElementById(DETAILS_ID)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    }
  }

  const wing = (zones: Zone[], side: "top" | "bottom") => (
    <div className={styles.wing} data-side={side}>
      {zones.map((zone) => (
        <ZoneRow key={zone.rooms[0].number} zone={zone} side={side}>
          {zone.rooms.map((room, index) => (
            <RoomTile
              key={room.number}
              world={world}
              room={room}
              row={zone.row + 1 + index}
              selected={room.number === selected.number}
              onSelect={() => select(room.number)}
            />
          ))}
        </ZoneRow>
      ))}
    </div>
  );

  return (
    <>
      <PageHead />
      <div className="split">
        <section className={`card card-pad ${styles.planCard}`} aria-label="Rooms on this floor">
          {floor.unplaced.length > 0 && (
            <div className={styles.callouts} aria-label="Fall signals not placed on the plan">
              {floor.unplaced.map((incident) => (
                <Unplaced key={incident.id} world={world} incident={incident} onShow={select} />
              ))}
            </div>
          )}
          <div className={styles.plan} style={{ "--rows": Math.max(rowsOf(floor.top), rowsOf(floor.bottom)) } as CSSProperties}>
            {wing(floor.top, "top")}
            <div className={styles.hall} aria-hidden="true">
              <span>Corridor</span>
            </div>
            <div className={styles.desk}>Nurses’ station</div>
            {wing(floor.bottom, "bottom")}
          </div>
          <p className={styles.legend}>
            <span>Simulated fall signals tint the room they name:</span>
            <span className={styles.key}>
              <span className={styles.dot} data-tone="blue" aria-hidden="true" />
              asking
            </span>
            <span className={styles.key}>
              <span className={styles.dot} data-tone="green" aria-hidden="true" />
              taken
            </span>
            <span className={styles.key}>
              <span className={styles.dot} data-tone="red" aria-hidden="true" />
              with the shift lead
            </span>
            <span className={styles.scale}>Not to scale.</span>
          </p>
        </section>
        <div className="sticky">
          <RoomDetails world={world} now={now} floor={floor} room={selected} open={open} onToggle={(key) => setOpen((current) => (current === key ? null : key))} />
        </div>
      </div>
    </>
  );
}
