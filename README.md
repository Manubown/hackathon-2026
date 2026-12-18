# Hackathon 2026

CarePilot demo: a Next.js chat agent that calls Grok (`grok-4.7`) on the server. Each resident has a profile (diagnoses, medication, baseline vitals). The model can look up that profile and the people on shift. It does not diagnose.

## Run

```bash
cp .env.example .env.local
# put your key in .env.local as XAI_API_KEY
npm install
npm run dev
```

Open http://localhost:3000. The key stays on the server. `.env.local` is gitignored.
