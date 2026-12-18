export type Resident = {
  name: string;
  room: string;
  notes: string;
};

export type ShiftMember = {
  name: string;
  role: "nurse" | "lead";
  status: "free" | "busy";
  area: string;
};

/** Fake floor for the demo. Not real patient data. */
export const residents: Resident[] = [
  {
    name: "Frau Huber",
    room: "2",
    notes: "84. On a blood thinner. Drinks little in the morning.",
  },
  {
    name: "Herr Berger",
    room: "3",
    notes: "Walks with a frame. Hard of hearing.",
  },
  {
    name: "Frau Novak",
    room: "5",
    notes: "New confusion reported yesterday. Family visits at 16:00.",
  },
];

export const shift: ShiftMember[] = [
  { name: "Anna Keller", role: "nurse", status: "free", area: "rooms 1-3" },
  { name: "Markus Leitner", role: "nurse", status: "busy", area: "rooms 4-6" },
  { name: "Sara Demir", role: "lead", status: "free", area: "floor" },
];

export function findResidents(query: string): Resident[] {
  const q = query.trim().toLowerCase();
  return residents.filter((resident) => {
    const room = resident.room.toLowerCase();
    return (
      resident.name.toLowerCase().includes(q) ||
      room === q ||
      `room ${room}` === q ||
      `zimmer ${room}` === q
    );
  });
}
