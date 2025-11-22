# Deployment & preview flow

## Vercel configuration

- Import the repository into Vercel and select the `Vite` framework preset.
- Ensure the following project settings match `vercel.json`:
  - **Build command**: `npm run build`
  - **Install command**: `npm install`
  - **Output directory**: `dist`
- Copy all environment variables listed in `docs/ENVIRONMENT.md` to the Vercel dashboard under *Settings → Environment Variables*.
- Enable preview deployments so every pull request automatically gets a shareable URL. The included GitHub Actions workflow keeps builds, linting, and tests green before Vercel runs.

## Progressive Web App checklist

- The manifest (`public/manifest.webmanifest`) defines name, short name, icons (192/512/maskable), theme/background colors, and `start_url`.
- `public/sw.js` implements cache-first handling for static assets and network-first for Firebase calls. It also trims outdated caches and respects the `SKIP_WAITING` message for seamless updates.
- `src/pwa/registerSW.ts` registers the worker after the app hydrates. The install prompt is available on Chromium browsers once served via HTTPS (Vercel preview or production).

## Running the quality gate locally

```
npm install
npm run lint
npm test
npm run build
```

Vercel uses the same commands, so parity between local and hosted deployments is guaranteed.
