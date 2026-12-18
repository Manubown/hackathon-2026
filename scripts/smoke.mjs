// End-to-end check of the incident loop and the briefing against a running app.
// Usage: node scripts/smoke.mjs [baseUrl]     (default http://localhost:3000)
// It resets the demo state first. Exits non-zero on the first failed expectation.

const base = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const WAIT_MS = 45_000;

async function call(method, path, body) {
  const res = await fetch(base + path, {
    method,
    headers: { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });
  return { status: res.status, json: await res.json().catch(() => null) };
}

function expect(condition, message) {
  if (!condition) {
    console.error(`FAIL  ${message}`);
    process.exit(1);
  }
  console.log(`ok    ${message}`);
}

/** Poll the incident until `done(incident)` holds. */
async function waitFor(id, done, what) {
  const deadline = Date.now() + WAIT_MS;
  for (;;) {
    const { json } = await call("GET", `/api/incidents/${id}`);
    if (json?.incident && done(json.incident)) return json.incident;
    if (Date.now() > deadline) expect(false, `${what} within ${WAIT_MS / 1000} s`);
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
}

const pending = (incident) => incident.requests.find((r) => r.outcome === "pending");
const answer = (id, requestId, outcome) =>
  call("POST", `/api/incidents/${id}/responses`, { requestId, outcome, via: "dashboard" });

const reset = await call("POST", "/api/reset");
expect(reset.status === 200 && reset.json.incidents.length === 0, "reset loads the seed");

expect((await call("POST", "/api/events", { eventId: "x" })).status === 400, "malformed event is rejected");

// Beat 1: fall, first nurse declines, second accepts.
const eventId = `smoke-${Date.now()}`;
const event = { eventId, residentId: "res-huber", type: "fall", room: "2" };
const first = await call("POST", "/api/events", event);
expect(first.status === 201 && first.json.created, "fall event creates an incident");
const id = first.json.incident.id;
const again = await call("POST", "/api/events", event);
expect(again.status === 200 && again.json.incident.id === id, "same eventId returns the same incident");

let incident = await waitFor(id, pending, "a first person is asked");
const firstAsked = pending(incident);
expect(firstAsked.script.length > 0, `first request goes to ${firstAsked.staffId}`);
expect((await answer(id, firstAsked.id, "declined")).status === 200, "first person declines");
expect((await answer(id, firstAsked.id, "accepted")).status === 409, "an answered request cannot be answered again");

incident = await waitFor(id, pending, "a second person is asked");
const secondAsked = pending(incident);
expect(secondAsked.staffId !== firstAsked.staffId, `second request goes to someone else (${secondAsked.staffId})`);
expect(
  (await call("POST", `/api/incidents/${id}/close`, { staffId: secondAsked.staffId })).status === 409,
  "an incident cannot be closed before someone has taken it",
);
const accepted = await answer(id, secondAsked.id, "accepted");
expect(
  accepted.json.incident.status === "accepted" && accepted.json.incident.acceptedBy === secondAsked.staffId,
  "second person accepts and owns the incident",
);

// Beat 2: briefing with sources.
const briefing = (await call("POST", "/api/briefing", {})).json.briefing;
const world = (await call("GET", "/api/state")).json;
const known = {
  report: world.reports,
  order: world.orders,
  dose: world.doses,
  incident: world.incidents,
  task: world.tasks,
  resident: world.residents,
};
expect(briefing.lines.length > 0, `briefing has ${briefing.lines.length} lines`);
expect(
  briefing.lines.every(
    (line) =>
      line.sources.length > 0 &&
      line.sources.every((s) => known[s.kind]?.some((record) => record.id === s.id)),
  ),
  "every briefing line cites records that exist",
);
expect(
  briefing.lines.some((line) => line.sources.some((s) => s.kind === "incident" && s.id === id)),
  "the briefing includes the fall",
);
const signed = await call("POST", "/api/briefing/signoff", { staffId: "staff-keller" });
expect(signed.json.briefing.signedOffBy === "staff-keller", "the briefing can be signed off");
expect(
  (await call("POST", `/api/incidents/${id}/close`, { staffId: secondAsked.staffId })).json.incident.status === "closed",
  "the person who took it can close the incident",
);

// Nobody accepts: the case reaches the shift lead.
const second = await call("POST", "/api/events", {
  eventId: `${eventId}-b`,
  residentId: "res-novak",
  type: "fall",
});
expect(second.json.incident.location.room === null, "an event without a room is stored as location unknown");
const id2 = second.json.incident.id;
incident = await waitFor(id2, (i) => pending(i) || i.status === "escalated", "the second incident is handled");
while (incident.status !== "escalated") {
  const asked = pending(incident);
  await answer(id2, asked.id, "declined");
  incident = await waitFor(
    id2,
    (i) => i.status === "escalated" || (pending(i) && pending(i).id !== asked.id),
    "the next step after a decline",
  );
}
expect(incident.status === "escalated", "when everyone declines the incident goes to the shift lead");
const taken = await call("POST", `/api/incidents/${id2}/takeover`, { staffId: "staff-demir" });
expect(taken.json.incident.acceptedBy === "staff-demir", "the shift lead can take over from the station view");

console.log("\nAll checks passed.");
