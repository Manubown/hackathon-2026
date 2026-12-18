import type { Resident, StaffMember, World } from "@/lib/types";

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
