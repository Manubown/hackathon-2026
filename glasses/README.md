# CarePilot on Even G2

With nothing pending, the top row reads `◉ CarePilot · Station 1 · keine Alarme` plus the local time; when this nurse has a pending fall request, the newest one shows as `STURZ – <resident> – Zimmer <room>`, the fall time and source, the simulated ring vitals if the incident has them, and `Tippen = Uebernehmen · Doppeltippen = Ablehnen`. A tap accepts it and the row then reads `Uebernommen – Zimmer <room>` until the next alert, while a double tap declines it and returns to idle (click and double-click on the frame do the same in a browser).

## Data

- Every 2 seconds (`POLL_MS`) the page fetches `GET /api/incidents` and `GET /api/state`. The state call only supplies resident names; if it fails, the seed names in `src/card.ts` are used.
- It shows the newest incident (by `receivedAt`) that has a request for this nurse with outcome `pending`. The card goes away once that request is no longer pending.
- A tap waits 350 ms (`TAP_HOLD_MS`) so a double tap can cancel it, then posts `{ requestId, outcome: "accepted", via: "dashboard" }` to `POST /api/incidents/<id>/responses`. A double tap posts `outcome: "declined"`.
- `?staff=<id>` picks the nurse. Default `staff-keller` (Anna Keller, the first nurse in `data/seed.ts`); the other nurse is `staff-leitner`.
- `?api=<origin>` is prefixed to every API path, with one trailing slash removed. The default is empty, so calls go to the page's own origin. The API sends no CORS headers, so use the same origin or the dev proxy.

## Run locally

Start CarePilot on port 3101 from the repo root (the root `dev` script is plain `next dev`, which uses port 3000):

```bash
npm run dev -- -p 3101
```

Then, in `glasses/`:

```bash
npm install
npm run dev
```

Open `http://localhost:5173/glasses/?staff=staff-keller`. Vite listens on port 5173 on all interfaces (`host: true`) and proxies `/api` to `http://localhost:3101`.

- **Simulator:** `npm run simulate` opens `http://localhost:5173/glasses/` in the Even Hub simulator. The dev server must be running.
- **Real glasses:** `npx evenhub qr --url http://<your-ip>:5173/glasses/` and scan the code with the Even app in dev mode. For the deployed app, use `--url https://snappy-summit-9oeczfr.vercel.app/glasses/`.

## Build

`npm run build` runs `tsc --noEmit && vite build` and writes to `../public/glasses/` (emptied first, asset base `/glasses/`). The root build is only `next build`, so this committed folder is what the deployed app serves: Next serves `public/` as static files and `next.config.ts` rewrites `/glasses` to `/glasses/index.html`. After changing `src/` or `index.html`, run `npm run build` and commit `public/glasses/`.

`npm run pack` does not work as written: it runs the build, then `evenhub pack app.json dist`, but the build writes to `../public/glasses/`, not `dist/`.

## What's in here

| File | Purpose |
|---|---|
| `index.html` | WebView host. A black 576×288 frame like the G2 display, with a `#status` row and a `#card` block so a browser shows the same text. Zoom is locked; double-tap zoom and overscroll are off. |
| `src/main.ts` | Reads `?api=` and `?staff=`, polls the API, creates the three glasses text containers (blank full-screen tap capture, 32 px status row, card band), and maps tap and double tap to accept and decline. |
| `src/card.ts` | Text only: default staff id, idle line, fallback resident names, and the choice and wording of the pending alert. |
| `app.json` | Even Hub manifest: `com.carepilot.glasses`, name CarePilot, no permissions, languages `de` and `en`. |
| `package.json` | Scripts `dev`, `build`, `preview`, `pack`, `simulate`; Even Hub SDK, CLI and simulator. |
| `tsconfig.json` | Strict TypeScript for `src/`, no emit (Vite bundles). |
| `vite.config.ts` | Base `/glasses/`, dev server on port 5173 with `host: true`, `/api` proxy to `http://localhost:3101`, build output `../public/glasses`. |
