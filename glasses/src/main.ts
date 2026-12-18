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
  idleText,
  openAlertFor,
  takenText,
  type IncidentCard,
  type OpenAlert,
} from "./card";

const POLL_MS = 2000;
/** A double-tap arrives after the first click. Wait, then accept; a second tap cancels it. */
const TAP_HOLD_MS = 350;

const params = new URLSearchParams(location.search);
const api = (params.get("api") ?? "").replace(/\/$/, "");
const staffId = params.get("staff") || DEFAULT_STAFF_ID;
/** G2 waveguide. One line is 27px; the idle strip is a single line at the top. */
const SCREEN_W = 576;
const SCREEN_H = 288;
const STATUS_H = 32;

const stage = document.querySelector("#app");
const statusEl = document.querySelector("#status");
const cardEl = document.querySelector("#card");

let hub: EvenAppBridge | null = null;
let shownStatus = "";
let shownCard = "";
let current: OpenAlert | null = null;
let held: { roomLabel: string } | null = null;
let busy = false;
let tapTimer = 0;

function pushText(containerID: number, containerName: string, content: string) {
  if (!hub) return;
  void hub.textContainerUpgrade(new TextContainerUpgrade({ containerID, containerName, content }));
}

/** Status stays on the top edge. The card band below it is blank while idle. */
function render(status: string, card: string) {
  const body = card.trim() ? card : " ";
  if (statusEl) statusEl.textContent = status;
  if (cardEl) cardEl.textContent = body === " " ? "" : body;
  if (status === shownStatus && body === shownCard) return;
  console.log(`glasses: ${status} || ${body.replaceAll("\n", " | ")}`);
  if (status !== shownStatus) {
    shownStatus = status;
    pushText(2, "status", status);
  }
  if (body !== shownCard) {
    shownCard = body;
    pushText(3, "card", body);
  }
}

function paint(now = new Date()) {
  if (current) {
    const [first, ...rest] = current.text.split("\n");
    render(first || " ", rest.join("\n"));
    return;
  }
  render(held ? takenText(held.roomLabel) : idleText(now), " ");
}

async function postOutcome(outcome: "accepted" | "declined") {
  const alert = current;
  if (!alert || busy) return;
  busy = true;
  try {
    const response = await fetch(`${api}/api/incidents/${alert.incidentId}/responses`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ requestId: alert.requestId, outcome, via: "dashboard" }),
    });
    if (!response.ok) return;
    if (outcome === "accepted") {
      held = { roomLabel: alert.roomLabel };
      current = null;
      paint();
    } else {
      held = null;
      current = null;
      paint();
    }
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

/**
 * CLICK_EVENT is 0, and protobuf omits zero-value fields, so a tap arrives
 * with `eventType` undefined. Resolve that default only when the envelope exists.
 */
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

async function attachGlasses() {
  const bridge = await waitForEvenAppBridge();
  const status = shownStatus || idleText();
  const card = shownCard || " ";
  // The capture layer is blank. Temple taps arrive as sys events; the layer
  // only exists so a text event still has a target. It must not paint copy.
  const created = await bridge.createStartUpPageContainer(
    new CreateStartUpPageContainer({
      containerTotalNum: 3,
      textObject: [
        new TextContainerProperty({
          xPosition: 0,
          yPosition: 0,
          width: SCREEN_W,
          height: SCREEN_H,
          borderWidth: 0,
          borderColor: 0,
          paddingLength: 0,
          containerID: 1,
          containerName: "events",
          content: " ",
          isEventCapture: 1,
        }),
        new TextContainerProperty({
          xPosition: 0,
          yPosition: 0,
          width: SCREEN_W,
          height: STATUS_H,
          borderWidth: 0,
          borderColor: 5,
          paddingLength: 1,
          containerID: 2,
          containerName: "status",
          content: status,
          isEventCapture: 0,
        }),
        new TextContainerProperty({
          xPosition: 0,
          yPosition: STATUS_H,
          width: SCREEN_W,
          height: 160,
          borderWidth: 0,
          borderColor: 0,
          paddingLength: 1,
          containerID: 3,
          containerName: "card",
          content: card,
          isEventCapture: 0,
        }),
      ],
    }),
  );
  console.log("Page created:", created === 0 ? "success" : `failed (${created})`);
  hub = bridge;
  listen(bridge);
  if (shownStatus !== status) pushText(2, "status", shownStatus);
  if (shownCard !== card) pushText(3, "card", shownCard);
}

/** Outcome of the request on screen, once the list no longer shows it as pending. */
async function outcomeOf(shown: OpenAlert): Promise<string | null> {
  try {
    const response = await fetch(`${api}/api/incidents/${shown.incidentId}`);
    if (!response.ok) return null;
    const body = (await response.json()) as { incident?: IncidentCard };
    const request = body.incident?.requests.find((item) => item.id === shown.requestId);
    return request?.outcome ?? null;
  } catch (error) {
    console.error(error);
    return null;
  }
}

async function poll() {
  try {
    const [incidentsRes, stateRes] = await Promise.all([
      fetch(`${api}/api/incidents`),
      fetch(`${api}/api/state`),
    ]);
    if (!incidentsRes.ok) return;
    const body = (await incidentsRes.json()) as { incidents?: IncidentCard[] };
    let residents: { id: string; name: string }[] = [];
    if (stateRes.ok) {
      const state = (await stateRes.json()) as { residents?: { id: string; name: string }[] };
      residents = state.residents ?? [];
    }
    const alert = openAlertFor(body.incidents ?? [], residents, staffId);
    const shown = current;
    if (shown && (!alert || alert.requestId !== shown.requestId)) {
      const outcome = await outcomeOf(shown);
      if (outcome === "accepted") {
        held = { roomLabel: shown.roomLabel };
        current = null;
        paint();
        return;
      }
    }
    current = alert;
    if (alert) held = null;
    paint();
  } catch (error) {
    console.error(error);
  }
}

stage?.addEventListener("click", () => onTap());
stage?.addEventListener("dblclick", (event) => {
  event.preventDefault();
  onDouble();
});

paint();
void attachGlasses();
void poll();
window.setInterval(() => {
  void poll();
}, POLL_MS);
window.setInterval(() => {
  paint();
}, 1000);
