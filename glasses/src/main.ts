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
const screen = document.querySelector("#app");

let hub: EvenAppBridge | null = null;
let shown = idleText();
let current: OpenAlert | null = null;
let held: { roomLabel: string } | null = null;
let busy = false;
let tapTimer = 0;

function pushToGlasses(text: string) {
  if (!hub) return;
  void hub.textContainerUpgrade(
    new TextContainerUpgrade({ containerID: 1, containerName: "main", content: text }),
  );
}

function render(text: string) {
  if (screen) screen.textContent = text;
  if (text === shown) return;
  shown = text;
  console.log(`glasses: ${text.replaceAll("\n", " | ")}`);
  pushToGlasses(text);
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
      render(takenText(alert.roomLabel));
    } else {
      held = null;
      current = null;
      render(idleText());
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
  const content = shown;
  const created = await bridge.createStartUpPageContainer(
    new CreateStartUpPageContainer({
      containerTotalNum: 1,
      textObject: [
        new TextContainerProperty({
          xPosition: 0,
          yPosition: 0,
          width: 576,
          height: 288,
          borderWidth: 0,
          borderColor: 5,
          paddingLength: 4,
          containerID: 1,
          containerName: "main",
          content,
          isEventCapture: 1,
        }),
      ],
    }),
  );
  console.log("Page created:", created === 0 ? "success" : `failed (${created})`);
  hub = bridge;
  listen(bridge);
  if (shown !== content) pushToGlasses(shown);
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
    current = alert;
    if (alert) {
      held = null;
      render(alert.text);
      return;
    }
    render(held ? takenText(held.roomLabel) : idleText());
  } catch (error) {
    console.error(error);
  }
}

screen?.addEventListener("click", () => onTap());
screen?.addEventListener("dblclick", (event) => {
  event.preventDefault();
  onDouble();
});

void attachGlasses();
void poll();
window.setInterval(() => {
  void poll();
}, POLL_MS);
