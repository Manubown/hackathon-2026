import type { World } from "@/lib/types";

const HOUR = 60 * 60 * 1000;

/**
 * Invented floor for the demo. Not real patient data.
 * Every timestamp is an offset from `now`, so a reset always yields a fresh shift.
 */
export function buildSeed(now: Date): World {
  const ago = (hours: number) => new Date(now.getTime() - hours * HOUR).toISOString();
  const ahead = (hours: number) => new Date(now.getTime() + hours * HOUR).toISOString();

  return {
    residents: [
      {
        id: "res-huber",
        name: "Frau Huber",
        room: "2",
        age: 84,
        diagnoses: ["Atrial fibrillation"],
        baselineVitals: { bloodPressure: "128/76", pulse: 78, respiratoryRate: 16, temperatureC: 36.6, spo2: 96 },
        usual: ["Drinks about 1 l a day", "Walks to the dining room with a cane", "Sleeps through the night"],
        notes: "On a blood thinner. Likes the window open in the morning.",
      },
      {
        id: "res-berger",
        name: "Herr Berger",
        room: "3",
        age: 79,
        diagnoses: ["Osteoarthritis", "Hearing loss"],
        baselineVitals: { bloodPressure: "132/80", pulse: 72, respiratoryRate: 16, temperatureC: 36.5, spo2: 97 },
        usual: ["Walks with a frame", "Eats full meals", "Pain usually 2 of 10 or less"],
        notes: "Hard of hearing. Speak toward his better ear.",
      },
      {
        id: "res-novak",
        name: "Frau Novak",
        room: "5",
        age: 88,
        diagnoses: ["Mild cognitive impairment"],
        baselineVitals: { bloodPressure: "140/82", pulse: 70, respiratoryRate: 18, temperatureC: 36.7, spo2: 95 },
        usual: ["Knows her room and the staff by name", "Drinks about 1.2 l a day", "Sleeps through the night"],
        notes: "Former baker, wakes early. Daughter visits in the afternoon.",
      },
    ],
    staff: [
      { id: "staff-keller", name: "Anna Keller", role: "nurse", status: "free", rooms: ["1", "2", "3"] },
      { id: "staff-leitner", name: "Markus Leitner", role: "nurse", status: "free", rooms: ["4", "5", "6"] },
      { id: "staff-demir", name: "Sara Demir", role: "lead", status: "free", rooms: [] },
    ],
    orders: [
      {
        id: "ord-huber-apixaban",
        residentId: "res-huber",
        kind: "medication",
        text: "Apixaban 5 mg",
        schedule: "twice daily (morning, evening)",
        prescriber: "Dr. Gruber",
        startedAt: ago(24 * 60),
      },
      {
        id: "ord-huber-fluid",
        residentId: "res-huber",
        kind: "monitoring",
        text: "Fluid chart every shift",
        schedule: "every shift",
        prescriber: "Dr. Gruber",
        startedAt: ago(24 * 3),
      },
      {
        id: "ord-berger-paracetamol",
        residentId: "res-berger",
        kind: "medication",
        text: "Paracetamol 500 mg",
        prn: { reason: "pain 4 of 10 or more", maxPerDay: 4, minIntervalHours: 6 },
        prescriber: "Dr. Gruber",
        startedAt: ago(24 * 30),
      },
      {
        id: "ord-berger-ibuprofen",
        residentId: "res-berger",
        kind: "medication",
        text: "Ibuprofen 400 mg",
        schedule: "three times daily",
        prescriber: "Dr. Gruber",
        startedAt: ago(24 * 6),
        stoppedAt: ago(9),
      },
      {
        id: "ord-novak-ramipril",
        residentId: "res-novak",
        kind: "medication",
        text: "Ramipril 2.5 mg",
        schedule: "once daily (morning)",
        prescriber: "Dr. Gruber",
        startedAt: ago(24 * 90),
      },
      {
        id: "ord-novak-bp",
        residentId: "res-novak",
        kind: "monitoring",
        text: "Blood pressure twice daily",
        schedule: "twice daily",
        prescriber: "Dr. Gruber",
        startedAt: ago(6),
      },
    ],
    doses: [
      {
        id: "dose-huber-apixaban-evening",
        residentId: "res-huber",
        orderId: "ord-huber-apixaban",
        dueAt: ago(4),
        status: "open",
      },
      {
        id: "dose-huber-apixaban-morning",
        residentId: "res-huber",
        orderId: "ord-huber-apixaban",
        dueAt: ago(16),
        status: "given",
        givenAt: ago(15.8),
        givenBy: "staff-keller",
      },
      {
        id: "dose-berger-paracetamol-1",
        residentId: "res-berger",
        orderId: "ord-berger-paracetamol",
        status: "given",
        givenAt: ago(3),
        givenBy: "staff-keller",
        prnReason: "knee pain 6 of 10 after walking",
      },
      {
        id: "dose-novak-ramipril-morning",
        residentId: "res-novak",
        orderId: "ord-novak-ramipril",
        dueAt: ago(16),
        status: "given",
        givenAt: ago(15.5),
        givenBy: "staff-leitner",
      },
    ],
    reports: [
      {
        id: "rep-huber-intake-1",
        residentId: "res-huber",
        at: ago(30),
        authorId: "staff-keller",
        category: "intake",
        text: "Drank about 400 ml over the day.",
        origin: "seed",
      },
      {
        id: "rep-huber-intake-2",
        residentId: "res-huber",
        at: ago(7),
        authorId: "staff-keller",
        category: "intake",
        text: "Drank about 350 ml over the day. Left most of her tea.",
        origin: "seed",
      },
      {
        id: "rep-berger-pain-1",
        residentId: "res-berger",
        at: ago(3),
        authorId: "staff-keller",
        category: "pain",
        text: "Reported knee pain 6 of 10 after walking to lunch. Paracetamol given.",
        origin: "seed",
      },
      {
        id: "rep-novak-behaviour-1",
        residentId: "res-novak",
        at: ago(8),
        authorId: "staff-leitner",
        category: "behaviour",
        text: "Did not find her room after dinner and asked twice who I was.",
        origin: "seed",
      },
      {
        id: "rep-novak-sleep-1",
        residentId: "res-novak",
        at: ago(5),
        authorId: "staff-leitner",
        category: "sleep",
        text: "Awake and walking the corridor for about 90 minutes.",
        origin: "seed",
      },
    ],
    tasks: [
      {
        id: "task-novak-daughter",
        residentId: "res-novak",
        title: "Call daughter back about tomorrow's visit",
        status: "open",
        createdAt: ago(6),
        dueAt: ahead(2),
      },
    ],
    incidents: [],
    briefing: null,
  };
}
