import {
  CreateStartUpPageContainer,
  ImageContainerProperty,
  ImageRawDataUpdate,
  OsEventTypeList,
  RebuildPageContainer,
  TextContainerProperty,
  TextContainerUpgrade,
  waitForEvenAppBridge,
  type EvenAppBridge,
} from "@evenrealities/even_hub_sdk";
import {
  DEFAULT_STAFF_ID,
  REQUEST_TIMEOUT_MS,
  idleText,
  linesOf,
  present,
  type Hold,
  type IncidentCard,
  type ResidentRef,
  type Screen,
  type StaffRef,
} from "./card";
import { paintIcon, paintSpark, pngBlank, pngIcon, pngSpark, type MarkKind } from "./draw";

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

type PageSpec = {
  containerTotalNum: number;
  textObject: TextContainerProperty[];
  imageObject?: ImageContainerProperty[];
};

let hub: EvenAppBridge | null = null;
let mounted = false;
let layoutKey = "";
let imagesOk = true;
let drawnFor = "";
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
const sent = new Map<string, string>();
let imageChain: Promise<void> = Promise.resolve();

function textBox(fields: {
  x: number;
  y: number;
  w: number;
  h: number;
  id: number;
  name: string;
  content: string;
  capture?: boolean;
}): TextContainerProperty {
  return new TextContainerProperty({
    xPosition: fields.x,
    yPosition: fields.y,
    width: fields.w,
    height: fields.h,
    borderWidth: 0,
    borderColor: 0,
    paddingLength: 0,
    containerID: fields.id,
    containerName: fields.name,
    content: fields.content,
    isEventCapture: fields.capture ? 1 : 0,
  });
}

function imageBox(id: number, name: string, x: number, y: number, w: number, h: number): ImageContainerProperty {
  return new ImageContainerProperty({
    xPosition: x,
    yPosition: y,
    width: w,
    height: h,
    containerID: id,
    containerName: name,
  });
}

function eventsLayer(): TextContainerProperty {
  return textBox({ x: 0, y: 0, w: SCREEN_W, h: SCREEN_H, id: 1, name: "events", content: " ", capture: true });
}

function idleSpec(status: string): PageSpec {
  return {
    containerTotalNum: 2,
    textObject: [
      eventsLayer(),
      textBox({ x: 0, y: 0, w: SCREEN_W, h: 32, id: 2, name: "status", content: status }),
    ],
  };
}

function alarmImageSpec(screen: Extract<Screen, { kind: "alarm" }>): PageSpec {
  const copy = screen.copy;
  return {
    containerTotalNum: 9,
    textObject: [
      eventsLayer(),
      textBox({ x: 76, y: 0, w: 492, h: 32, id: 2, name: "title", content: copy.title }),
      textBox({ x: 76, y: 32, w: 492, h: 32, id: 3, name: "name", content: copy.name }),
      textBox({ x: 4, y: 64, w: 568, h: 32, id: 4, name: "vitals", content: copy.vitals || " " }),
      textBox({ x: 4, y: 96, w: 250, h: 32, id: 5, name: "motion", content: copy.motion || " " }),
      textBox({ x: 4, y: 128, w: 420, h: 32, id: 6, name: "bar", content: copy.bar }),
      textBox({ x: 4, y: 160, w: 568, h: 64, id: 7, name: "hint", content: copy.hint }),
    ],
    imageObject: [
      imageBox(8, "icon", 4, 4, ICON_W, ICON_H),
      imageBox(9, "spark", 280, 96, SPARK_W, SPARK_H),
    ],
  };
}

function alarmTextSpec(screen: Extract<Screen, { kind: "alarm" }>): PageSpec {
  const copy = screen.copy;
  const rows: [number, string, string][] = [
    [2, "title", copy.title],
    [3, "name", copy.name],
    [4, "vitals", copy.vitals || " "],
    [5, "motion", copy.motion || " "],
    [6, "spark", copy.sparkLine || " "],
    [7, "bar", copy.bar],
    [8, "hint", copy.hint],
  ];
  return {
    containerTotalNum: 8,
    textObject: [
      eventsLayer(),
      ...rows.map(([id, name, content], index) =>
        textBox({
          x: 4,
          y: index === 6 ? 192 : index * 32,
          w: 568,
          h: index === 6 ? 64 : 32,
          id,
          name,
          content,
        }),
      ),
    ],
  };
}

function confirmSpec(lines: string[], withImage: boolean): PageSpec {
  const textObject = [
    eventsLayer(),
    textBox({ x: withImage ? 100 : 24, y: 140, w: withImage ? 460 : 528, h: 32, id: 2, name: "line1", content: lines[0] ?? " " }),
    textBox({ x: withImage ? 100 : 24, y: 172, w: withImage ? 460 : 528, h: 32, id: 3, name: "line2", content: lines[1] ?? " " }),
  ];
  if (!withImage) return { containerTotalNum: 3, textObject };
  return {
    containerTotalNum: 4,
    textObject,
    imageObject: [imageBox(4, "mark", 16, 124, MARK_W, MARK_H)],
  };
}

function bareSpec(lines: string[]): PageSpec {
  const content = lines.map((line) => line.trim()).filter(Boolean).join("\n") || " ";
  const height = Math.min(SCREEN_H, Math.max(32, content.split("\n").length * 32));
  return {
    containerTotalNum: 1,
    textObject: [textBox({ x: 0, y: 0, w: SCREEN_W, h: height, id: 1, name: "bare", content, capture: true })],
  };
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
  const showIcon = imagesOk && screen.kind !== "idle";
  const showSpark = imagesOk && screen.kind === "alarm" && Boolean(screen.spark && screen.spark.length > 1);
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

async function ensure(key: string, spec: PageSpec): Promise<boolean> {
  if (!hub) return false;
  if (layoutKey === key) return true;
  let ok = false;
  if (!mounted) {
    const created = await hub.createStartUpPageContainer(
      new CreateStartUpPageContainer({
        containerTotalNum: spec.containerTotalNum,
        textObject: spec.textObject,
        imageObject: spec.imageObject,
      }),
    );
    ok = created === 0;
    if (ok) mounted = true;
  } else {
    ok = Boolean(
      await hub.rebuildPageContainer(
        new RebuildPageContainer({
          containerTotalNum: spec.containerTotalNum,
          textObject: spec.textObject,
          imageObject: spec.imageObject,
        }),
      ),
    );
  }
  if (!ok) {
    console.error("glasses page failed", key);
    return false;
  }
  layoutKey = key;
  drawnFor = "";
  sent.clear();
  for (const item of spec.textObject) {
    if (item.containerID != null) sent.set(`${key}:${item.containerID}`, item.content ?? "");
  }
  return true;
}

async function setText(key: string, containerID: number, containerName: string, content: string) {
  const slot = `${key}:${containerID}`;
  if (sent.get(slot) === content) return;
  if (!hub || layoutKey !== key) return;
  const applied = await hub.textContainerUpgrade(new TextContainerUpgrade({ containerID, containerName, content }));
  if (applied === false) {
    console.error("text upgrade failed", containerName);
    return;
  }
  sent.set(slot, content);
}

function imageAccepted(result: unknown): boolean {
  return result === 0 || result === "success" || result === "0" || result === "ImageRawDataUpdateResult.success";
}

async function pushImage(containerID: number, containerName: string, imageData: Uint8Array): Promise<boolean> {
  const run = imageChain.then(async () => {
    if (!hub) return false;
    const result: unknown = await hub.updateImageRawData(
      new ImageRawDataUpdate({ containerID, containerName, imageData }),
    );
    if (!imageAccepted(result)) {
      console.error("image update", containerName, result);
      return false;
    }
    return true;
  });
  imageChain = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

async function pushAlarmImages(screen: Extract<Screen, { kind: "alarm" }>): Promise<boolean> {
  const key = `${screen.incidentId}:${screen.spark?.[0] ?? "x"}:${screen.spark?.at(-1) ?? "x"}`;
  if (drawnFor === key) return true;
  try {
    const icon = await pngIcon("fall", ICON_W, ICON_H);
    if (!(await pushImage(8, "icon", icon))) return false;
    const spark = screen.spark && screen.spark.length > 1 ? await pngSpark(screen.spark, SPARK_W, SPARK_H) : await pngBlank(SPARK_W, SPARK_H);
    if (!(await pushImage(9, "spark", spark))) return false;
  } catch (error) {
    console.error(error);
    return false;
  }
  drawnFor = key;
  return true;
}

async function pushMark(kind: MarkKind): Promise<boolean> {
  if (drawnFor === kind) return true;
  try {
    const bytes = await pngIcon(kind, MARK_W, MARK_H);
    if (!(await pushImage(4, "mark", bytes))) return false;
  } catch (error) {
    console.error(error);
    return false;
  }
  drawnFor = kind;
  return true;
}

function dropImages() {
  imagesOk = false;
  publish();
}

async function writeSlots(key: string, slots: [number, string, string][]) {
  for (const [id, name, content] of slots) {
    await setText(key, id, name, content);
  }
}

async function paint(screen: Screen) {
  if (!hub) return;
  if (screen.kind === "idle") {
    const ok = await ensure("idle", idleSpec(screen.status));
    if (!ok) {
      await ensure("bare", bareSpec(linesOf(screen)));
      await setText("bare", 1, "bare", linesOf(screen).join("\n"));
      return;
    }
    await setText("idle", 2, "status", screen.status);
    return;
  }

  if (screen.kind === "alarm") {
    if (imagesOk) {
      const ok = await ensure("alarm-img", alarmImageSpec(screen));
      if (!ok) {
        dropImages();
        return;
      }
      const copy = screen.copy;
      await writeSlots("alarm-img", [
        [2, "title", copy.title],
        [3, "name", copy.name],
        [4, "vitals", copy.vitals || " "],
        [5, "motion", copy.motion || " "],
        [6, "bar", copy.bar],
        [7, "hint", copy.hint],
      ]);
      if (!(await pushAlarmImages(screen))) dropImages();
      return;
    }
    const ok = await ensure("alarm-text", alarmTextSpec(screen));
    if (!ok) {
      await ensure("bare", bareSpec(linesOf(screen)));
      await setText("bare", 1, "bare", linesOf(screen).join("\n"));
      return;
    }
    const copy = screen.copy;
    await writeSlots("alarm-text", [
      [2, "title", copy.title],
      [3, "name", copy.name],
      [4, "vitals", copy.vitals || " "],
      [5, "motion", copy.motion || " "],
      [6, "spark", copy.sparkLine || " "],
      [7, "bar", copy.bar],
      [8, "hint", copy.hint],
    ]);
    return;
  }

  const lines = screen.lines;
  if (imagesOk) {
    const ok = await ensure("confirm-img", confirmSpec(lines, true));
    if (!ok) {
      dropImages();
      return;
    }
    await writeSlots("confirm-img", [
      [2, "line1", lines[0] ?? " "],
      [3, "line2", lines[1] ?? " "],
    ]);
    if (!(await pushMark(markKind(screen)))) dropImages();
    return;
  }
  const ok = await ensure("confirm-text", confirmSpec(lines, false));
  if (!ok) {
    await ensure("bare", bareSpec(lines));
    await setText("bare", 1, "bare", lines.join("\n"));
    return;
  }
  await writeSlots("confirm-text", [
    [2, "line1", lines[0] ?? " "],
    [3, "line2", lines[1] ?? " "],
  ]);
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
        if (imagesOk && next.kind !== "idle") dropImages();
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
    images: imagesOk,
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
