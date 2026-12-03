# 01-01 Summary — UI & Web Build

**Status:** Complete (2026-11-19)

## What changed

- Repaired the dependency tree: removed the partial `node_modules` left by the cancelled install (stale hidden lock pointed at `sharp` via `@capacitor/assets`).
- Installed with `--ignore-scripts` because this machine's first `node` on PATH is a shim that cmd cannot execute (`...\Asus\bin\node`), which breaks every lifecycle script (`esbuild`, `sharp`). No dependency here needs a native postinstall. Build commands run with `C:\tools\node` first on PATH.
- Bundled Inter, Space Grotesk and JetBrains Mono as local woff2 (`public/fonts`, `apps/web/src/fonts.css`) so the APK has correct typography offline.
- Refined the UI for a high-end, low-noise look:
  - Compact now-playing hero (7:5) with real artwork, live pill, on-air show, elapsed slot and equalizer.
  - Single accent hierarchy (crimson primary, gold time/live details, violet only for news, mint only for calls).
  - Continuous divided lists for Coming up / Guide / Events instead of stacked bordered cards.
  - Local-font editorial type scale, quieter borders (`white/6`), larger tap targets.
  - Header, mini player and tab dock restyled; tab identity now carried by a red icon rather than pills/glows.
- Corrected idle copy: the always-live station no longer reads "OFF AIR".

## Verification

- `npm run lint` (`tsc --noEmit`) → exit 0.
- `npm run build:web` → exit 0, `dist/index.html` + hashed CSS/JS (237 kB / 73 kB gzip).
- Dev server serves HTTP 200 at `http://localhost:3000`.
- Rendered checks: Live (hero, volume, quick actions), Guide (current show highlighted), The Wire (graceful offline card; no API keys configured), Events (three giveaways) all render with no React errors.

## Notes

- `PORT` is set to `0` in this environment; the dev script must be started with `PORT=3000`.
- News requires the Express API; without news keys/origin it shows the designed retry card rather than failing.

## Post-review changes

- `VITE_STREAM_URL` build-time override added; the stream cache-buster now preserves existing query strings.
- `NEWS_ENABLED` hides The Wire tab and its Live quick action in native builds when `VITE_API_BASE_URL` is unset.
- Removed the unused `motion` dependency, unused theme token, unused Android template vectors, and the dead `/sw.js` service-worker registration.
- News cache access is now a guarded `readCache()` helper, so a corrupt localStorage entry cannot crash the view.
