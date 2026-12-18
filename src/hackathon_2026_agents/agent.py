"""CarePilot voice handoff agent: Mazed Percept-1 asks a nurse to take an incident.

Supports (a) outbound SIP when metadata includes `phone` and SIP_OUTBOUND_TRUNK_ID
is set, and (b) LiveKit Meet joinUrl when a web/SIP participant joins the room.
"""

from __future__ import annotations

import json
import logging
import os
from typing import Literal

import aiohttp
from dotenv import load_dotenv
from livekit import api
from livekit.agents import (
    Agent,
    AgentServer,
    AgentSession,
    JobContext,
    RunContext,
    ToolError,
    cli,
    function_tool,
    utils,
)
from livekit.plugins import mazed

load_dotenv(".env.local")

logger = logging.getLogger("carepilot-alert")
Outcome = Literal["accepted", "declined", "unclear"]


class AlertAgent(Agent):
    def __init__(self, *, incident_id: str, request_id: str, script: str, base_url: str) -> None:
        super().__init__(
            instructions=(
                "You are CarePilot, an AI assistant calling a care worker on the phone. "
                "Your first sentence must say that you are an AI assistant. "
                "Then deliver exactly this handoff script and ask whether they take the case. "
                "Do not add any resident details beyond the script. "
                "As soon as the answer is clear, call record_outcome once "
                "(use unclear if you still cannot tell after two tries), then say goodbye.\n\n"
                f"Script: {script}"
            )
        )
        self.incident_id = incident_id
        self.request_id = request_id
        self.base_url = base_url.rstrip("/")
        self.reported = False

    async def post_outcome(self, outcome: Outcome, *, raise_on_error: bool = True) -> None:
        url = f"{self.base_url}/api/incidents/{self.incident_id}/responses"
        headers: dict[str, str] = {"content-type": "application/json"}
        secret = os.environ.get("CALLBACK_SECRET")
        if secret:
            headers["x-carepilot-secret"] = secret
        body = {"requestId": self.request_id, "outcome": outcome, "via": "voice"}
        async with utils.http_context.http_session().post(
            url,
            json=body,
            headers=headers,
            timeout=aiohttp.ClientTimeout(total=10),
        ) as resp:
            if resp.status in (404, 409):
                self.reported = True
                return
            if resp.status >= 300:
                text = await resp.text()
                message = f"CarePilot rejected the outcome ({resp.status}): {text}"
                if raise_on_error:
                    raise ToolError(message)
                logger.warning(message)
                return
        self.reported = True

    @function_tool()
    async def record_outcome(
        self,
        context: RunContext,
        outcome: Outcome,
    ) -> str:
        """Record the care worker's answer to the handoff request.

        Args:
            outcome: accepted if they take it, declined if they refuse, unclear otherwise
        """
        context.disallow_interruptions()
        await self.post_outcome(outcome)
        return "Recorded. Say goodbye."


server = AgentServer()


async def dial_outbound(ctx: JobContext, phone: str) -> bool:
    """Place an outbound SIP call into this room. Returns False if the call did not connect."""
    trunk_id = os.environ.get("SIP_OUTBOUND_TRUNK_ID", "").strip()
    if not trunk_id:
        logger.error("phone=%s in metadata but SIP_OUTBOUND_TRUNK_ID is not set", phone)
        return False
    try:
        await ctx.api.sip.create_sip_participant(
            api.CreateSIPParticipantRequest(
                room_name=ctx.room.name,
                sip_trunk_id=trunk_id,
                sip_call_to=phone,
                participant_identity="callee",
                participant_name="Care worker",
                wait_until_answered=True,
            )
        )
        logger.info("outbound SIP answered phone=%s trunk=%s", phone, trunk_id)
        return True
    except api.SipCallError as exc:
        logger.warning(
            "outbound SIP failed phone=%s status=%s %s",
            phone,
            getattr(exc, "sip_status_code", None),
            getattr(exc, "sip_status", exc),
        )
        return False
    except Exception:
        logger.exception("outbound SIP unexpected error phone=%s", phone)
        return False


@server.rtc_session(agent_name="carepilot-alert")
async def entrypoint(ctx: JobContext) -> None:
    meta = json.loads(ctx.job.metadata or "{}")
    incident_id = str(meta.get("incidentId") or "unknown")
    request_id = str(meta.get("requestId") or "demo")
    script = str(meta.get("script") or "Test alert. Can you take it?")
    base_url = str(
        meta.get("baseUrl") or os.environ.get("CAREPILOT_BASE_URL") or "http://localhost:3000"
    )
    phone = meta.get("phone")
    if isinstance(phone, str):
        phone = phone.strip() or None
    else:
        phone = None

    agent = AlertAgent(
        incident_id=incident_id,
        request_id=request_id,
        script=script,
        base_url=base_url,
    )

    async def report_if_silent() -> None:
        if agent.reported:
            return
        try:
            await agent.post_outcome("unclear", raise_on_error=False)
        except Exception:
            logger.exception("failed to report silent handoff as unclear")

    ctx.add_shutdown_callback(report_if_silent)
    await ctx.connect()

    if phone:
        connected = await dial_outbound(ctx, phone)
        if not connected:
            # Station joinUrl may still bring someone in; otherwise end as unclear via shutdown.
            logger.warning("dial failed; waiting briefly for a web participant as fallback")

    try:
        staff = await ctx.wait_for_participant()
    except RuntimeError as exc:
        logger.warning("no staff joined before the room closed: %s", exc)
        ctx.shutdown()
        return

    session = AgentSession(
        llm=mazed.realtime.RealtimeModel(voice="sophie", participant_identity=staff.identity)
    )
    session.on("close", lambda _ev: ctx.shutdown())
    await session.start(agent=agent, room=ctx.room)
    await session.generate_reply(
        instructions=(
            "Introduce yourself as an AI assistant in the first sentence, "
            "then speak the handoff script and ask whether they take it."
        )
    )


if __name__ == "__main__":
    cli.run_app(server)
