import {
  CreateStartUpPageContainer,
  OsEventTypeList,
  TextContainerProperty,
  TextContainerUpgrade,
  waitForEvenAppBridge,
  type EvenAppBridge,
} from "@evenrealities/even_hub_sdk";
import {
  DEFAULT_STAFF_ID,
  REQUEST_TIMEOUT_MS,
  deviceText,
  idleText,
  linesOf,
  present,
  type Hold,
  type IncidentCard,
  type ResidentRef,
  type Screen,
  type StaffRef,
} from "./card";
import { paintIcon, paintSpark, type MarkKind } from "./draw";

const POLL_MS = 2000;
/** A double-tap arrives after the first click. Wait, then accept; a second tap cancels it. */
const TAP_HOLD_MS = 350;
const SCREEN_W = 576;
const SCREEN_H = 288;
const ICON_W = 64;
const ICON_H = 48;
const SPARK_W = 220;
const SPARK_H = 32;
const MARK_W = 72;
const MARK_H = 72;

const params = new URLSearchParams(location.search);
const api = (params.get("api") ?? "").replace(/\/$/, "");
const staffId = params.get("staff") || DEFAULT_STAFF_ID;
const timeoutArg = Number(params.get("timeout"));
const timeoutMs = Number.isFinite(timeoutArg) && timeoutArg > 0 ? timeoutArg * 1000 : REQUEST_TIMEOUT_MS;
const preview = params.get("preview");

const stage = document.querySelector<HTMLElement>("#app");
const statusEl = document.querySelector("#status");
const cardEl = document.querySelector("#card");
const iconEl = document.querySelector<HTMLCanvasElement>("#icon");
const sparkEl = document.querySelector<HTMLCanvasElement>("#spark");

let hub: EvenAppBridge | null = null;
let mounted = false;
let shownOnDevice = "";
let hold: Hold | null = null;
let screenNow: Screen = { kind: "idle", status: idleText() };
let lastIncidents: IncidentCard[] = [];
let lastResidents: ResidentRef[] = [];
let lastStaff: StaffRef[] = [];
let busy = false;
let tapTimer = 0;
let running = false;
let pending: Screen | null = null;
let logged = "";

function textContainer(content: string): TextContainerProperty {
  return new TextContainerProperty({
    xPosition: 0,
    yPosition: 0,
    width: SCREEN_W,
    height: SCREEN_H,
    borderWidth: 0,
    borderColor: 5,
    paddingLength: 4,
    containerID: 1,
    containerName: "main",
    content,
    isEventCapture: 1,
  });
}

function markKind(screen: Screen): MarkKind {
  if (screen.kind === "taken") return "ok";
  if (screen.kind === "declined") return "no";
  return "fall";
}

function sizeCanvas(canvas: HTMLCanvasElement, width: number, height: number) {
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
}

function mirror(screen: Screen) {
  const lines = linesOf(screen);
  const text = lines.join(" | ");
  if (text !== logged) {
    logged = text;
    console.log(`glasses: ${text}`);
  }
  if (stage) stage.dataset.mode = screen.kind;
  if (statusEl) statusEl.textContent = screen.kind === "idle" ? lines[0] ?? "" : "";
  if (cardEl) cardEl.textContent = screen.kind === "idle" ? "" : lines.join("\n");
  const showIcon = screen.kind !== "idle";
  const showSpark = screen.kind === "alarm" && Boolean(screen.spark && screen.spark.length > 1);
  if (iconEl) {
    iconEl.hidden = !showIcon;
    if (showIcon) {
      const width = screen.kind === "alarm" ? ICON_W : MARK_W;
      const height = screen.kind === "alarm" ? ICON_H : MARK_H;
      sizeCanvas(iconEl, width, height);
      const ctx = iconEl.getContext("2d");
      if (ctx) paintIcon(ctx, markKind(screen), width, height);
    }
  }
  if (sparkEl) {
    sparkEl.hidden = !showSpark;
    if (showSpark && screen.kind === "alarm" && screen.spark) {
      sizeCanvas(sparkEl, SPARK_W, SPARK_H);
      const ctx = sparkEl.getContext("2d");
      if (ctx) paintSpark(ctx, screen.spark, SPARK_W, SPARK_H);
    }
  }
}

/** Same startup as f558768: one text container. Alarm text is an in-place upgrade, never a rebuild. */
async function createTextPage(content: string) {
  if (!hub || mounted) return;
  try {
    const created = await hub.createStartUpPageContainer(
      new CreateStartUpPageContainer({
        containerTotalNum: 1,
        textObject: [textContainer(content)],
      }),
    );
    console.log("Page created:", created === 0 ? "success" : `failed (${created})`);
    if (created === 0) {
      mounted = true;
      shownOnDevice = content;
    }
  } catch (error) {
    console.error(error);
  }
}

async function upgradeText(content: string) {
  if (!hub || !mounted || content === shownOnDevice) return;
  try {
    const applied = await hub.textContainerUpgrade(
      new TextContainerUpgrade({ containerID: 1, containerName: "main", content }),
    );
    if (applied === false) {
      console.error("text upgrade failed");
      return;
    }
    shownOnDevice = content;
  } catch (error) {
    console.error(error);
  }
}

async function paint(screen: Screen) {
  if (!hub) return;
  const text = deviceText(screen);
  await createTextPage(text);
  await upgradeText(text);
}

async function drain() {
  running = true;
  try {
    while (pending) {
      const next = pending;
      pending = null;
      try {
        await paint(next);
      } catch (error) {
        console.error(error);
      }
    }
  } finally {
    running = false;
    if (pending) void drain();
  }
}

function enqueue(screen: Screen) {
  pending = screen;
  if (running) return;
  void drain();
}

function publish() {
  const result = present({
    incidents: lastIncidents,
    residents: lastResidents,
    staff: lastStaff,
    staffId,
    now: new Date(),
    hold,
    timeoutMs,
    images: true,
  });
  hold = result.hold;
  screenNow = result.screen;
  mirror(screenNow);
  enqueue(screenNow);
}

async function postOutcome(outcome: "accepted" | "declined") {
  if (screenNow.kind !== "alarm" || busy) return;
  const alert = screenNow;
  busy = true;
  try {
    const response = await fetch(`${api}/api/incidents/${alert.incidentId}/responses`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ requestId: alert.requestId, outcome, via: "dashboard" }),
    });
    if (!response.ok) return;
    const payload = (await response.json()) as { incident?: IncidentCard };
    if (payload.incident) {
      const index = lastIncidents.findIndex((item) => item.id === payload.incident?.id);
      if (index === -1) lastIncidents = [payload.incident, ...lastIncidents];
      else lastIncidents = lastIncidents.map((item, itemIndex) => (itemIndex === index ? payload.incident! : item));
    }
    hold =
      outcome === "accepted"
        ? { kind: "taken", incidentId: alert.incidentId, roomLabel: alert.roomLabel }
        : { kind: "declined", incidentId: alert.incidentId, requestId: alert.requestId, roomLabel: alert.roomLabel };
    publish();
    void poll();
  } catch (error) {
    console.error(error);
  } finally {
    busy = false;
  }
}

function onTap() {
  window.clearTimeout(tapTimer);
  tapTimer = window.setTimeout(() => {
    void postOutcome("accepted");
  }, TAP_HOLD_MS);
}

function onDouble() {
  window.clearTimeout(tapTimer);
  void postOutcome("declined");
}

function eventTypeOf(envelope?: { eventType?: OsEventTypeList }): OsEventTypeList | null {
  if (!envelope) return null;
  return envelope.eventType ?? OsEventTypeList.CLICK_EVENT;
}

function listen(bridge: EvenAppBridge) {
  const unsubscribe = bridge.onEvenHubEvent((event) => {
    const sysType = eventTypeOf(event.sysEvent);
    const textType = eventTypeOf(event.textEvent);
    if (sysType === OsEventTypeList.DOUBLE_CLICK_EVENT || textType === OsEventTypeList.DOUBLE_CLICK_EVENT) {
      onDouble();
      return;
    }
    if (sysType === OsEventTypeList.CLICK_EVENT || textType === OsEventTypeList.CLICK_EVENT) {
      onTap();
      return;
    }
    if (sysType === OsEventTypeList.SYSTEM_EXIT_EVENT || sysType === OsEventTypeList.ABNORMAL_EXIT_EVENT) {
      unsubscribe();
    }
  });
}

async function poll() {
  try {
    const [incidentsRes, stateRes] = await Promise.all([fetch(`${api}/api/incidents`), fetch(`${api}/api/state`)]);
    if (!incidentsRes.ok) return;
    const body = (await incidentsRes.json()) as { incidents?: IncidentCard[] };
    lastIncidents = body.incidents ?? [];
    if (stateRes.ok) {
      const state = (await stateRes.json()) as {
        residents?: { id: string; name: string; age?: number; baselineVitals?: { pulse?: number } }[];
        staff?: StaffRef[];
      };
      lastResidents = (state.residents ?? []).map((resident) => ({
        id: resident.id,
        name: resident.name,
        age: resident.age,
        pulse: resident.baselineVitals?.pulse,
      }));
      lastStaff = state.staff ?? [];
    }
    publish();
  } catch (error) {
    console.error(error);
  }
}

async function attachGlasses() {
  try {
    const bridge = await waitForEvenAppBridge();
    hub = bridge;
    listen(bridge);
  } catch (error) {
    console.error(error);
    return;
  }
  publish();
}

stage?.addEventListener("click", () => onTap());
stage?.addEventListener("dblclick", (event) => {
  event.preventDefault();
  onDouble();
});

if (preview === "fall" || preview === "taken" || preview === "declined") {
  const askedAt = new Date(Date.now() - 13_000).toISOString();
  lastResidents = [{ id: "res-huber", name: "Frau Huber", age: 84, pulse: 78 }];
  lastStaff = [
    { id: "staff-keller", name: "Anna Keller", role: "nurse" },
    { id: "staff-leitner", name: "Markus Leitner", role: "nurse" },
    { id: "staff-demir", name: "Sara Demir", role: "lead" },
  ];
  lastIncidents = [
    {
      id: "inc-preview",
      residentId: "res-huber",
      occurredAt: askedAt,
      receivedAt: askedAt,
      status: "requesting",
      source: "ring",
      vitals: { heartRate: 38, spo2: 91, motion: 0, skinTempC: 36.1, at: askedAt },
      location: { room: "2", source: "simulated" },
      requests: [{ id: "req-preview", staffId, outcome: "pending", askedAt }],
    },
  ];
  if (preview === "taken") {
    hold = { kind: "taken", incidentId: "inc-preview", roomLabel: "Zimmer 2" };
    lastIncidents[0].requests[0].outcome = "accepted";
  }
  if (preview === "declined") {
    hold = { kind: "declined", incidentId: "inc-preview", requestId: "req-preview", roomLabel: "Zimmer 2" };
    lastIncidents[0].requests[0].outcome = "declined";
    lastIncidents[0].requests.push({ id: "req-next", staffId: "staff-leitner", outcome: "pending", askedAt });
  }
}

publish();
void attachGlasses();
void poll();
window.setInterval(() => {
  void poll();
}, POLL_MS);
window.setInterval(() => {
  publish();
}, 1000);
