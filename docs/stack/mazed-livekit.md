# Mazed Percept-1 + LiveKit: verified facts for CarePilot

Checked 2026-12-18 against the unzipped wheel `livekit_plugins_mazed-0.1.0` (paths below are inside it), `livekit-agents 1.9.5` + `livekit-api 2.0.1` (what `~=1.8` resolves to in `uv.lock`; installed in a temp venv), `livekit-server-sdk 2.21.0` (npm, type-checked), `percept.mazed.ai` and `docs.livekit.io`. `www.mazed.ai/docs` only says "Documentation is coming soon". The skeleton imports cleanly and the route passes `tsc --strict`; neither ran against a live room, because we have no keys `[UNVERIFIED end to end]`.

## Blockers first
- **English only.** "During the beta Percept-1 understands and speaks English only, and other languages aren't supported, even if your instructions ask for them" ([FAQ](https://percept.mazed.ai/#faq), [limitations](https://percept.mazed.ai/#limitations)). German-speaking staff will not be understood reliably.
- **No console mode.** "`python agent.py console` (terminal audio, no room) won't work" ([quickstart](https://percept.mazed.ai/#quickstart)). Percept-1 joins `LIVEKIT_URL` from Mazed's servers, so that URL must be reachable from the internet. LiveKit Cloud works; `localhost` does not.
- **Beta key.** Mazed issues the `MAZED_API_KEY` (`mzd_…`) by hand. Each key has its own concurrency limit; going over it returns HTTP 429 `concurrency_limit` ([HTTP API](https://percept.mazed.ai/#ref-http)). Our probe of `GET https://percept.mazed.ai/v1/health` returned `{"ok":true,"model":"percept-1"}` today.
- **Phone calls are beta.** On SIP, Mazed says: "Telephony is part of the beta; tell us how it works for you." Phone audio is narrowband, so vision does not apply ([FAQ](https://percept.mazed.ai/#faq)).
- **Fictional data only.** Mazed's Terms forbid health data. See `docs/research/06-voice-alerting-and-mazed.md`.

## What the plugin is (from the wheel source)
- **Exports** (`livekit/plugins/mazed/__init__.py`): `realtime.RealtimeModel`, `realtime.RealtimeSession`, `PerceptSession`, `PerceptError`, `__version__`.
- **`RealtimeModel`** (`realtime/realtime_model.py`), which Mazed recommends and we use: `RealtimeModel(*, voice="derek", api_key=None, base_url=None, participant_identity=None, keyterms=None, room=None, livekit_url=None, livekit_api_key=None, livekit_api_secret=None)`. Pass it as `AgentSession(llm=...)`, with no `stt`, `tts`, `vad` or turn detector. It sends `"greet": False`, so call `session.generate_reply()` to make it speak first.
- **`PerceptSession`** (`session.py`) replaces `AgentSession`: `PerceptSession(*, instructions, tools=None, voice="derek", greet=True, chat_ctx=None, participant_identity=None, keyterms=None, api_key=None, base_url=None, livekit_url=None, livekit_api_key=None, livekit_api_secret=None)`. Methods: `start(room)`, `wait_closed()`, `aclose()`, `generate_reply()`, `update_instructions()`, `update_tools()`, `interrupt()`. Its tools get no `RunContext`.
- **Voices:** `derek` (default) and `sophie`. **Modalities:** audio in and out, plus the user's camera or screen share. Percept-1 subscribes to the user's tracks itself, so `push_audio`/`push_video` are no-ops. It talks to the first user participant unless you set `participant_identity`.
- **Env vars** (`_connection.py`): required `MAZED_API_KEY`, `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET` (a missing one raises `PerceptError`); optional `MAZED_API_URL` (default `https://percept.mazed.ai`). `MAZED_AGENT` is marked "Mazed's own testing only".
- **Wire protocol** (`_connection.py`, `_protocol.py`): the plugin mints a 6 h, single-room join token locally (the LiveKit secret is never sent to Mazed). It then calls `POST https://percept.mazed.ai/v1/sessions` with `{livekit_url, token, worker_identity, mode}` and `Authorization: Bearer <key>`. Percept-1 joins as `percept-1-xxxxxxxx` (kind agent, `lk.publish_on_behalf` = our agent). Control runs over streams on topics `percept.control`, `percept.event`, `percept.audio` and `percept.text`; tool calls arrive over RPC method `percept.tool`.
- **Limits** ([limits](https://percept.mazed.ai/#ref-limits) + source): join usually 1–3 s (the plugin gives up after 30 s); tool call 55 s; tool result ~14 KB; `generate_reply` must start within 20 s; session 6 h. No session resumption, no `metrics_collected` event.

## Agent skeleton (`src/hackathon_2026_agents/agent.py`)
```python
import json, os
from typing import Literal

import aiohttp
from dotenv import load_dotenv
from livekit import api
from livekit.agents import (Agent, AgentServer, AgentSession, JobContext, RunContext,
                            ToolError, cli, function_tool, utils)
from livekit.plugins import mazed

load_dotenv(".env.local")
OUTCOME_URL = os.environ["CAREPILOT_OUTCOME_URL"]  # e.g. http://localhost:3000/api/alerts/outcome


class AlertAgent(Agent):
    def __init__(self, request_id: str, briefing: str) -> None:
        super().__init__(instructions=(
            "You are CarePilot, an AI assistant calling a care worker. Say you are an AI first. "
            f"Alert: {briefing}. Ask whether they accept the task. As soon as the answer is clear, "
            "call record_outcome once (unclear if you still cannot tell after two tries), then say goodbye."))
        self.request_id, self.reported = request_id, False

    async def post_outcome(self, outcome: str) -> None:
        async with utils.http_context.http_session().post(
            OUTCOME_URL, json={"requestId": self.request_id, "outcome": outcome},
            timeout=aiohttp.ClientTimeout(total=10),
        ) as resp:
            if resp.status >= 300:
                raise ToolError(f"CarePilot rejected the outcome ({resp.status})")
        self.reported = True

    @function_tool()
    async def record_outcome(self, context: RunContext,
                             outcome: Literal["accept", "decline", "unclear"]) -> str:
        """Record the care worker's answer to the alert.

        Args:
            outcome: accept if they take it, decline if they refuse, unclear otherwise
        """
        context.disallow_interruptions()
        await self.post_outcome(outcome)
        return "Recorded. Say goodbye."


server = AgentServer()


@server.rtc_session(agent_name="carepilot-alert")
async def entrypoint(ctx: JobContext):
    meta = json.loads(ctx.job.metadata or "{}")  # {"requestId", "briefing", "phone"?}
    agent = AlertAgent(meta.get("requestId", "demo"), meta.get("briefing", "test alert, room 1"))

    async def report_if_silent() -> None:  # job ended without a recorded answer
        if not agent.reported:
            await agent.post_outcome("unclear")

    ctx.add_shutdown_callback(report_if_silent)
    await ctx.connect()

    if phone := meta.get("phone"):  # path (a) only: needs an outbound SIP trunk
        try:
            await ctx.api.sip.create_sip_participant(api.CreateSIPParticipantRequest(
                room_name=ctx.room.name, sip_trunk_id=os.environ["SIP_OUTBOUND_TRUNK_ID"],
                sip_call_to=phone, participant_identity="callee", wait_until_answered=True))
        except api.SipCallError:
            ctx.shutdown()  # busy / no answer / rejected -> callback reports "unclear"
            return

    staff = await ctx.wait_for_participant()  # web user, SIP callee or Twilio connector
    session = AgentSession(
        llm=mazed.realtime.RealtimeModel(voice="sophie", participant_identity=staff.identity))
    session.on("close", lambda _ev: ctx.shutdown())  # staff hung up / left -> end the job
    await session.start(agent=agent, room=ctx.room)
    await session.generate_reply(instructions="Introduce yourself as an AI and give the alert.")


if __name__ == "__main__":
    cli.run_app(server)
```
- **Run it** from the repo root, so it finds `.env.local` (the same file Next.js reads): `uv run python src/hackathon_2026_agents/agent.py dev`.
- **Tool schema Percept-1 receives:** we checked the output of the plugin's `_tools.tool_schemas()` for this agent. It is `record_outcome` with `outcome` as an enum of `accept`, `decline`, `unclear`.
- **HTTP pattern:** `utils.http_context.http_session()`, `ToolError` on failure and `disallow_interruptions()` for calls that change state all come from [tools/definition](https://docs.livekit.io/agents/logic/tools/definition.md).
- **Fallback report is safe:** the job runs shutdown callbacks (`_shutdown_job`) before it closes the HTTP session (`_cleanup_job`), in `livekit/agents/ipc/job_proc_lazy_main.py`.
- **Percept-1 is never picked as "staff":** `wait_for_participant()` waits by default for kinds CONNECTOR, SIP and STANDARD (`job.py`); Percept-1 has kind AGENT.
- **Outcome URL must be reachable from the agent:** `localhost` works when both run on one laptop. An agent deployed to LiveKit Cloud needs the public URL. The route receives `{requestId, outcome}` and should add its own shared-secret header check `[INFERENCE]`.

## Next.js route: start a session for one incident (explicit dispatch with metadata)
- **Explicit dispatch only:** an agent with `agent_name` set joins only when explicitly dispatched. A dispatch creates the room if it does not exist. Metadata is a string of at most 512 KiB, read in the agent as `ctx.job.metadata` ([agent-dispatch](https://docs.livekit.io/agents/server/agent-dispatch.md), [job](https://docs.livekit.io/agents/server/job.md)).
- **Install:** `npm i livekit-server-sdk`. We checked `LiveKitAPI`, `agentDispatch.createDispatch(room, agentName, {metadata})` and `AccessToken` against its `dist/*.d.ts`.
```ts
// app/api/alerts/call/route.ts
import { AccessToken, LiveKitAPI } from "livekit-server-sdk";

export async function POST(req: Request) {
  const { requestId, staffId, briefing, phone } = (await req.json()) as {
    requestId: string; staffId: string; briefing: string; phone?: string;
  };
  const room = `alert-${requestId}`;
  const lk = new LiveKitAPI(); // LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET
  await lk.agentDispatch.createDispatch(room, "carepilot-alert", {
    metadata: JSON.stringify({ requestId, briefing, phone }),
  });
  if (phone) return Response.json({ room }); // path (a): the agent dials

  const at = new AccessToken(undefined, undefined, { identity: staffId, ttl: "15m" });
  at.addGrant({ roomJoin: true, room, canPublish: true, canSubscribe: true });
  const joinUrl =
    "https://meet.livekit.io/custom?liveKitUrl=" + encodeURIComponent(process.env.LIVEKIT_URL!) +
    "&token=" + encodeURIComponent(await at.toJwt());
  return Response.json({ room, joinUrl }); // path (b): send joinUrl to the staff phone
}
```
- **Join link:** LiveKit Meet's `/custom` page reads the `liveKitUrl` and `token` query parameters, then calls `enableCameraAndMicrophone()` (`app/custom/page.tsx` and `VideoConferenceClientImpl.tsx` in [livekit-examples/meet](https://github.com/livekit-examples/meet)). With the camera on, Percept-1 can also see the staff member.
- **Same dispatch, other tools:**
  - CLI: `lk dispatch create --room alert-r1 --agent-name carepilot-alert --metadata '{"requestId":"r1","briefing":"Room 214, suspected fall"}'`.
  - Python: `await lkapi.agent_dispatch.create_dispatch(api.CreateAgentDispatchRequest(agent_name=..., room=..., metadata=...))`. It also accepts the fields `deployment` and `restart_policy`.
- **Gotcha: which worker gets the dispatch.** A dispatch without `deployment` goes to production (deployment `""`).
  - `python agent.py dev` leaves `LIVEKIT_AGENT_DEPLOYMENT` unset. The worker then registers as `""` (`livekit/agents/worker.py:371`) and **receives** these dispatches.
  - `lk agent dev` sets a random `dev-…` id ([server options](https://docs.livekit.io/agents/server/options.md)). It then needs `{deployment}` in `createDispatch`.
  - So run the agent with the Python CLI.

## Running the agent
- **CLI commands in 1.9.5** (`livekit/agents/cli/_legacy.py`): `dev` registers a local worker with LiveKit Cloud (debug logs, auto-reload); `start` is production mode; `connect --room X` joins one room directly (no job metadata, so the skeleton uses its defaults); `download-files`; `console` is not usable with Percept-1.
- **No deploy needed for the demo:** a local `dev` worker serves dispatches from LiveKit Cloud.
- **Optional Cloud deploy:** `lk cloud auth` → `lk agent create` (writes `livekit.toml`, creates a `Dockerfile` if missing) → `lk agent update-secrets --secrets "MAZED_API_KEY=mzd_..."` (add `CAREPILOT_OUTCOME_URL` too) → `lk agent status` / `lk agent logs` ([deploy quickstart](https://docs.livekit.io/deploy/agents/quickstart.md), [Mazed install](https://percept.mazed.ai/#install)). The `lk` CLI is not installed on this machine.

## Outbound phone calls (LiveKit SIP)
- **How the agent dials:** `create_sip_participant` with `wait_until_answered=True`. If the call is busy, rejected or unanswered, it raises `api.SipCallError` with `.sip_status_code` and `.sip_status` ([outbound-calls](https://docs.livekit.io/telephony/making-calls/outbound-calls.md)). We checked the fields in `CreateSIPParticipantRequest`.
- **A SIP trunk from a provider is required** (Twilio Elastic SIP, Telnyx, Plivo and others). There are two ways to configure it:
  - **Stored trunk:** `lk sip outbound create outbound-trunk.json`, where the JSON has `address` and `numbers`. This returns an `ST_…` id.
  - **Inline:** `trunk=SIPOutboundConfig(hostname, auth_username, auth_password, destination_country)` plus `sip_number`, on every request ([outbound-trunk](https://docs.livekit.io/telephony/making-calls/outbound-trunk.md)).
- **Twilio setup:** create an Elastic SIP trunk, set its Termination SIP URI, attach a credential list, and assign a number to the trunk ([providers/twilio](https://docs.livekit.io/telephony/start/providers/twilio.md)).
- **LiveKit's own numbers cannot call out:** LiveKit Phone Numbers are US-only, and "currently only supports inbound calling" ([phone-numbers](https://docs.livekit.io/telephony/start/phone-numbers.md)). So there is no outbound call to an Austrian mobile without our own provider.
- **No-trunk alternative: Twilio Connector.** It is LiveKit Cloud only and still needs a Twilio account and number ([connectors/twilio](https://docs.livekit.io/telephony/connectors/twilio.md)).
  1. Call `connector.connectTwilioCall({twilioCallDirection: OUTBOUND, roomName, agents: [new RoomAgentDispatch({agentName, metadata})]})`. It returns a `connect_url`.
  2. Have Twilio create the call with `--url` set to the `https://` form of `connect_url`.

  Whether Percept-1 works with a CONNECTOR participant is `[UNVERIFIED]`.
- **Twilio trial limits:** a trial account can call only verified numbers and plays a trial message first. `[UNVERIFIED here]`: the help page did not render. These come from `docs/research/06`.

## Feasibility of the three demo paths
Step counts are our estimate `[INFERENCE]`. Every path also needs a LiveKit Cloud project, its keys and `MAZED_API_KEY` in `.env.local`.

| Path | Feasible? | Setup steps | Main risks |
|---|---|---|---|
| **(a) Real outbound call to a mobile** | Only with our own SIP provider. LiveKit numbers are inbound-only and US-only. | About 10: everything in (b), plus a Twilio account (upgraded, or the target mobile verified), a number, an Elastic SIP trunk with termination URI and credential list, the `lk` CLI, `lk sip outbound create`, `SIP_OUTBOUND_TRUNK_ID`, and `phone` in the metadata | Percept-1 on SIP is untested beta; English only on a narrowband line; Austrian destination and geo permissions `[UNVERIFIED]` |
| **(b) Staff opens a web link on their phone** | **Yes. This is the recommended path.** | About 5: (1) keys in `.env.local`; (2) `uv sync`, add `agent.py`, set `CAREPILOT_OUTCOME_URL`; (3) `uv run python …/agent.py dev`; (4) `npm i livekit-server-sdk`, add the dispatch route and the outcome route; (5) POST the route and open `joinUrl` on the phone (QR code or message) | Mic permission prompt (Meet is HTTPS, so it works); English only; wait for Percept-1 to join (usually 1–3 s) |
| **(c) Local console mode on a laptop** | **No.** Mazed says console mode is not supported. | The laptop equivalent is (b) with `joinUrl` opened in the laptop browser, about 4 steps. A second option is the Agent Console in the LiveKit Cloud dashboard; whether it can dispatch a locally running named agent is `[UNVERIFIED]` | Same as (b) |
