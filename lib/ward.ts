export type Medication = {
  name: string;
  dose: string;
  schedule: string;
};

export type BaselineVitals = {
  bloodPressure: string;
  pulse: number;
  respiratoryRate: number;
  temperatureC: number;
  spo2: number;
};

/** Invented chart for the demo. Not a real patient record. */
export type Resident = {
  name: string;
  room: string;
  age: number;
  diagnoses: string[];
  medications: Medication[];
  baselineVitals: BaselineVitals;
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
    age: 84,
    diagnoses: ["Atrial fibrillation"],
    medications: [
      { name: "Apixaban", dose: "5 mg", schedule: "08:00 and 20:00" },
    ],
    baselineVitals: {
      bloodPressure: "128/76",
      pulse: 78,
      respiratoryRate: 16,
      temperatureC: 36.6,
      spo2: 96,
    },
    notes: "On a blood thinner. Usual morning intake is a few sips.",
  },
  {
    name: "Herr Berger",
    room: "3",
    age: 79,
    diagnoses: ["Osteoarthritis", "Hearing loss"],
    medications: [
      { name: "Paracetamol", dose: "500 mg", schedule: "as needed, max 4/day" },
    ],
    baselineVitals: {
      bloodPressure: "132/80",
      pulse: 72,
      respiratoryRate: 16,
      temperatureC: 36.5,
      spo2: 97,
    },
    notes: "Walks with a frame. Hard of hearing. Speak toward his better ear.",
  },
  {
    name: "Frau Novak",
    room: "5",
    age: 88,
    diagnoses: ["Mild cognitive impairment"],
    medications: [
      { name: "Ramipril", dose: "2.5 mg", schedule: "08:00" },
    ],
    baselineVitals: {
      bloodPressure: "140/82",
      pulse: 70,
      respiratoryRate: 18,
      temperatureC: 36.7,
      spo2: 95,
    },
    notes: "New confusion reported yesterday. Daughter visits at 16:00.",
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
