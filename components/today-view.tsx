"use client";

import Link from "next/link";
import { useState } from "react";
import { AskButton } from "@/components/assistant";
import { formatWhen } from "@/components/format-time";
import { initials, residentTitle, staffRooms } from "@/components/floor-names";
import { useLiveState } from "@/components/live-state";
import { shiftWork, type WorkItem } from "@/components/shift-work";
import { RecordTag, SourceRecord, sourceCaption } from "@/components/source-record";
import type { StaffMember, World } from "@/lib/types";
import styles from "./today-view.module.css";

/** Which label is open: one item, one source at a time, across the page. */
type Opened = { itemId: string; key: string } | null;

/** "Friday, 18 December" */
function formatDay(iso: string): string {
  const date = new Date(iso);
  const weekday = date.toLocaleDateString("en-GB", { weekday: "long" });
  return `${weekday}, ${date.toLocaleDateString("en-GB", { day: "numeric", month: "long" })}`;
}

function WorkRow({
  world,
  item,
  now,
  opened,
  onOpen,
}: {
  world: World;
  item: WorkItem;
  now: string;
  opened: Opened;
  onOpen: (next: Opened) => void;
}) {
  const resident = item.residentId ? world.residents.find((entry) => entry.id === item.residentId) : undefined;
  const open = opened?.itemId === item.id;
  const openSource = open ? item.sources.find((source) => `${source.kind}:${source.id}` === opened.key) : undefined;
  const briefing = item.kind === "briefing" ? world.briefing : null;

  return (
    <li className={styles.item} data-kind={item.kind} data-tone={item.tone} data-open={open}>
      {item.dueAt ? (
        <time className={styles.due} dateTime={item.dueAt}>
          {formatWhen(item.dueAt, now)}
        </time>
      ) : (
        <span className={styles.dash}>
          <span aria-hidden="true">–</span>
          <span className="sr-only">No due time</span>
        </span>
      )}
      <div className={styles.body}>
        <p className={styles.text}>{item.text}</p>
        <p className={styles.meta}>
          {resident && <span>{residentTitle(resident)}</span>}
          {briefing && <span>Shift briefing, written {formatWhen(briefing.generatedAt, now)}</span>}
          {item.overdue && <span className={styles.overdue}>Overdue</span>}
          {(item.kind === "incident" || item.kind === "briefing") && <Link href="/">Open on the station</Link>}
        </p>
        {item.sources.length > 0 && (
          <div className="tags">
            {item.sources.map((source) => {
              const key = `${source.kind}:${source.id}`;
              const isOpen = open && opened.key === key;
              const caption = sourceCaption(world, source, now);
              return (
                <RecordTag
                  key={key}
                  kind={caption.kind}
                  label={caption.label}
                  open={isOpen}
                  onToggle={() => onOpen(isOpen ? null : { itemId: item.id, key })}
                />
              );
            })}
          </div>
        )}
        {openSource && (
          <div className="sheet">
            <SourceRecord world={world} source={openSource} now={now} />
          </div>
        )}
      </div>
    </li>
  );
}

function StaffColumn({
  world,
  member,
  items,
  now,
  opened,
  onOpen,
}: {
  world: World;
  member: StaffMember;
  items: WorkItem[];
  now: string;
  opened: Opened;
  onOpen: (next: Opened) => void;
}) {
  const residents = world.residents.filter((resident) => member.rooms.includes(resident.room));
  const overdue = items.filter((item) => item.overdue).length;
  // Incidents and overdue items sit above the line; everything still to come below it.
  const nowAt = items.findIndex((item) => item.kind !== "incident" && !item.overdue);
  const split = nowAt === -1 ? items.length : nowAt;
  const focus = items.some((item) => item.id === opened?.itemId);
  const headingId = `today-${member.id}`;

  return (
    <section className={`card ${styles.group}`} data-focus={focus} aria-labelledby={headingId}>
      <header className={styles.head}>
        <div className={styles.who}>
          <span className="avatar" aria-hidden="true">
            {initials(member.name)}
          </span>
          <div className={styles.whoText}>
            <h2 id={headingId} className={styles.name}>
              {member.name}
            </h2>
            <p className={styles.role}>{member.role === "lead" ? "Shift lead · no rooms" : `Nurse · ${staffRooms(member)}`}</p>
          </div>
        </div>
        <p className={styles.residents}>
          {member.role === "lead"
            ? "Signals nobody accepted and the briefing sign-off fall to the shift lead."
            : residents.length > 0
              ? residents.map(residentTitle).join(", ")
              : "No residents in these rooms."}
        </p>
        <div className={styles.summary}>
          {items.length === 0 ? (
            <p className={styles.empty}>Nothing open for {member.name}.</p>
          ) : (
            <p className={styles.count}>
              {items.length} open
              {overdue > 0 && (
                <>
                  {" · "}
                  <span className={styles.overdueCount}>{overdue} overdue</span>
                </>
              )}
            </p>
          )}
          <AskButton question={`What does ${member.name} have to do this shift?`}>
            Ask<span className="sr-only"> what {member.name} has to do this shift</span>
          </AskButton>
        </div>
      </header>

      {items.length > 0 && (
        <ol className={styles.list}>
          {items.slice(0, split).map((item) => (
            <WorkRow key={item.id} world={world} item={item} now={now} opened={opened} onOpen={onOpen} />
          ))}
          <li className={styles.now}>
            <span>Now {formatWhen(now, now)}</span>
          </li>
          {items.slice(split).map((item) => (
            <WorkRow key={item.id} world={world} item={item} now={now} opened={opened} onOpen={onOpen} />
          ))}
        </ol>
      )}
    </section>
  );
}

export function TodayView() {
  const { world, syncedAt } = useLiveState();
  const [opened, setOpened] = useState<Opened>(null);
  const work = world && syncedAt ? shiftWork(world, syncedAt) : [];
  const staff = world ? [...world.staff].sort((a, b) => Number(a.role === "lead") - Number(b.role === "lead")) : [];

  return (
    <div className="stack">
      <div className="page-head">
        <h1 className="page-title">Today</h1>
        <p className="muted">
          {world && syncedAt ? `${formatDay(syncedAt)} · ${work.length} open on the floor.` : "Loading the roster…"} Invented
          roster.
        </p>
      </div>
      {world && syncedAt ? (
        <div className={styles.board}>
          {staff.map((member) => (
            <StaffColumn
              key={member.id}
              world={world}
              member={member}
              items={work.filter((item) => item.staffId === member.id)}
              now={syncedAt}
              opened={opened}
              onOpen={setOpened}
            />
          ))}
        </div>
      ) : (
        <div className="skeleton" aria-label="Loading the roster" />
      )}
    </div>
  );
}
