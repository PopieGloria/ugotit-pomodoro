# Treehouse Presence & Chat

A Vite + React experience for collaborative focus sessions. The UI tracks member presence, contributions, and session chat in real time while remaining installable as a Progressive Web App.

## Feature highlights

- **Presence tracking**: heartbeat updates write to `presence/{userId}` with `lastSeen`, `online`, and a future `expiresAt` TTL field. Updates are mirrored to Realtime Database for instant onDisconnect handling and rendered live in the UI.
- **Participants progress**: the timer component flushes contributions in 15-second batches to `sessions/{sessionId}.participantsProgress` and, on each segment completion, atomically increments `users/{uid}.tree.wateredSeconds`.
- **Session chat & reactions**: Firestore-backed room scoped to each session that enforces client-side rate limiting, trims history to 200 messages, and uses Framer Motion for subtle interactions when messages/reactions enter.
- **PWA ready**: custom icon set, installable manifest, offline-aware service worker, and runtime registration helper to keep deployments Lighthouse-friendly.
- **Quality gate**: Jest unit tests for timer math plus an Actions workflow that runs lint ➜ test ➜ build on every push/PR.
- **Deployment docs**: `vercel.json` and `docs/DEPLOYMENT.md` describe the exact settings required to ship to Vercel previews or production.

## Getting started

```bash
npm install
cp .env.example .env # fill in with Firebase values
npm run dev
```

The Firebase configuration powers presence, chat, and progress writes. Refer to `docs/ENVIRONMENT.md` for the full list of variables and TTL guidance. Without credentials, the UI gracefully falls back to deterministic mock data so the flows stay explorable.

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite in development mode |
| `npm run lint` | ESLint across the repo |
| `npm test` | Jest + ts-jest unit suite (timer utilities) |
| `npm run build` | Type-check + build production assets |
| `npm run preview` | Preview the production bundle |

## Progressive Web App checklist

- Manifest: `public/manifest.webmanifest` declares icons (192, 512, maskable), theme colors, and metadata so the install prompt appears on Chromium.
- Service worker: `public/sw.js` precaches core assets, performs cache-first fetches for static files, and keeps Firebase calls network-first with graceful fallbacks.
- Registration: `src/pwa/registerSW.ts` registers the worker after hydration and bumps updates via a `SKIP_WAITING` message.

## Firebase presence specifics

1. Enable Firestore TTL on the `presence` collection targeting the `expiresAt` field so offline users clear automatically.
2. Allow authenticated users to write to `presence/{uid}` documents and to the Realtime Database path `presence/{uid}`.
3. Optional: point the `.env` values to a Firebase emulator if you want to test without touching production—no additional code changes are necessary.

## Deployment

- Review `docs/DEPLOYMENT.md` for the Vercel steps (framework preset, env vars, and preview strategy) and for the PWA checklist used during QA.
- The included GitHub Actions workflow (`.github/workflows/ci.yml`) must pass before merging; Vercel can then inherit the `dist` output automatically.

## Testing philosophy

Timer math is covered by deterministic Jest specs in `src/utils/__tests__/timer.test.ts`. These protect edge cases such as clamping elapsed seconds, formatting durations, and rolling up total session time, ensuring regression coverage for future timer tweaks.
