# minimal

Bare Even Hub G2 starter. Vite + TypeScript + SDK + CLI + simulator, one text container that renders `Hello from G2!`.

## Run

CarePilot on port 3101, then this app. The page polls `GET /api/incidents` every 2 seconds. `?api=` overrides the API origin. `?staff=` overrides the nurse (default `staff-keller`, the first nurse in `data/seed.ts`).

```bash
npm install
npm run dev
```

Open `http://localhost:5173/glasses/`. The dev server proxies `/api` to `http://localhost:3101`.

- **Simulator:** `npm run simulate`
- **Real glasses:** `npx evenhub qr --url http://<your-ip>:5173/glasses/` and scan with the Even Hub companion app.
- **Build** into the Next app: `npm run build` writes `public/glasses/` (`base` is `/glasses/`).

## Pack for distribution

```bash
npm run pack
```

Produces an `.ehpk` file.

## What's in here

| File | Purpose |
|---|---|
| `index.html` | WebView host. Viewport meta tag locks zoom; CSS kills iOS double-tap zoom + rubber-band scroll. |
| `src/main.ts` | Creates a single full-canvas text container at app startup. |
| `app.json` | Even Hub manifest. No permissions by default. |
| `tsconfig.json` | Standard Vite vanilla-ts config. |
| `vite.config.ts` | Dev server on port 5173, host binding for LAN QR access. |

## Next steps

- Add containers, input handling, lifecycle events — see the `everything-evenhub` skill suite.
- Pick another template if you need microphone/STT (`asr`), image display (`image`), or long-form reading (`text-heavy`).
