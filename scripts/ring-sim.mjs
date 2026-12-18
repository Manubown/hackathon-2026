/**
 * Simulated patient ring. Prints one quiet reading, then posts a fall for
 * Frau Huber in room 2 with the abnormal reading. Everything is simulated.
 *
 * Usage: node scripts/ring-sim.mjs <url>
 */

const url = process.argv[2];
if (!url) {
  console.error("usage: node scripts/ring-sim.mjs <url>");
  process.exit(1);
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

console.log("simulated ring data: heart rate 76, SpO2 97, motion 2, skin 36.5°C (Frau Huber, room 2)");
await sleep(2000);

const vitals = {
  heartRate: 38,
  spo2: 91,
  motion: 0,
  skinTempC: 36.1,
  at: new Date().toISOString(),
};
console.log("simulated ring data: heart rate 38, SpO2 91, motion 0, skin 36.1°C — posting fall");

const response = await fetch(new URL("/api/events", url), {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({
    eventId: `evt-ring-${Date.now()}`,
    residentId: "res-huber",
    type: "fall",
    room: "2",
    source: "ring",
    vitals,
  }),
});

const text = await response.text();
console.log(`${response.status} ${text.slice(0, 600)}`);
if (!response.ok) process.exit(1);
