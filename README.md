# Hackathon 2026

CarePilot demo: a Next.js chat agent that calls Grok (`grok-4.7`) on the server. Each resident has a profile (diagnoses, medication, baseline vitals). The model can look up that profile and the people on shift. It does not diagnose.

## Run (Next.js)

```bash
cp .env.example .env.local
# put your key in .env.local as XAI_API_KEY
npm install
npm run dev
```

Open http://localhost:3000. The phone trigger is at http://localhost:3000/trigger: it sends the simulated fall for Frau Huber and starts the shift briefing. The key stays on the server. `.env.local` is gitignored.

## Mazed Percept-1 (LiveKit)

Python agent deps (including `livekit-plugins-mazed`) live in `pyproject.toml`. Sync with:

```bash
uv sync
```

Set `MAZED_API_KEY`, `LIVEKIT_URL`, `LIVEKIT_API_KEY`, and `LIVEKIT_API_SECRET` in `.env.local`. Use `mazed.realtime.RealtimeModel` or `mazed.PerceptSession` from `livekit.plugins.mazed` in your agent.
