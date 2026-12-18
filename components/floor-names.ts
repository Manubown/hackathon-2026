import type { Resident, StaffMember, TimelineEntry, World } from "@/lib/types";

export function staffName(world: World | null, id: string): string {
  return world?.staff.find((member) => member.id === id)?.name ?? id;
}

/** Timeline actors are "system", "agent" (CarePilot) or a staff id. */
export function actorName(world: World | null, actor: string): string {
  if (actor === "system") return "system";
  if (actor === "agent") return "CarePilot";
  return staffName(world, actor);
}

export function isStaffActor(actor: string): boolean {
  return actor !== "system" && actor !== "agent";
}

/** A staff entry says the person's name once: in its "by" column, not again in the text. */
export function entryText(world: World | null, entry: TimelineEntry): string {
  if (!isStaffActor(entry.actor)) return entry.text;
  const name = staffName(world, entry.actor);
  if (!entry.text.startsWith(name)) return entry.text;
  const rest = entry.text.slice(name.length).replace(/^:?\s+/, "");
  return rest ? rest[0].toUpperCase() + rest.slice(1) : entry.text;
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .slice(0, 2)
    .join("");
}

export function residentTitle(resident: Resident): string {
  return `${resident.name} · Room ${resident.room}`;
}

/** "Rooms 1–3", "Room 4", or the lead's role. */
export function staffRooms(member: StaffMember): string {
  if (member.role === "lead") return "Shift lead";
  if (member.rooms.length === 0) return "No rooms";
  if (member.rooms.length === 1) return `Room ${member.rooms[0]}`;
  return `Rooms ${member.rooms[0]}–${member.rooms[member.rooms.length - 1]}`;
}
