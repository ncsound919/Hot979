# Phase 01: Client-Ready UI & Android Demo — Context

**Gathered:** 2026-11-19
**Status:** Ready for planning
**Source:** Direct request (`upgrade the UI and make an android build to show a client`)

> No `.planning/PROJECT.md` or `ROADMAP.md` exists in this workspace (and the folder is not a git repository), so this phase plan is self-contained. Adopt it into a roadmap later if the GSD workflow is initialized.

<domain>
## Phase Boundary

Deliver two things:

1. A visibly upgraded, mobile-first HOT 97.9 app UI (Live player, on-air guide, The Wire, events) that runs as the existing Vite/React web shell.
2. An installable **Android debug APK** of that UI, built locally, that can be handed to a client on a phone.

Out of scope: real stream hosting, production release signing / Play Store submission, push notifications, native-only features, new content types.

</domain>

<state>
## Current State (already on disk, unverified)

The UI rewrite is written but has never been type-checked, built, or run:

- `apps/web/src/App.tsx` — full-height app shell, ambient glows, error boundary.
- `apps/web/src/components/MPCPlayer.tsx` — audio engine (unchanged reconnect / wake-lock / Media Session logic), header, 4-tab dock, mini player.
- `apps/web/src/components/LiveView.tsx` — on-air hero (generated art), play control, volume, request/text/news quick actions, upcoming shows, promo marquee.
- `apps/web/src/components/ScheduleView.tsx` — "Today's Guide" from `packages/shared/content/schedule.ts`, current show highlighted.
- `apps/web/src/components/EventsView.tsx` — ticket giveaways from `packages/shared/content/events.ts`.
- `apps/web/src/components/NewsView.tsx` — The Wire restyled; fetch/cache logic preserved; `apiUrl()` indirection for native.
- `apps/web/src/lib/schedule.ts`, `lib/api.ts`, `types.ts`, `vite-env.d.ts`.
- `apps/web/src/index.css` — Tailwind v4 tokens (`ink`, `hot`, `gold`, `violet`, `mint`), display/mono fonts, equalizer/marquee/fade animations, custom volume slider.
- `apps/web/index.html` — removed invalid preconnect placeholder, added mobile-web-app meta.
- `public/manifest.webmanifest`, `public/icons/{icon-192,icon-512,apple-touch-icon}.png`, `public/favicon-32x32.png`, `public/images/hero.jpg`.
- `capacitor.config.ts` — `fm.hot979.radio` / `HOT 97.9` / `webDir: dist`.
- `package.json` — Capacitor 6 deps + `build:web`, `android:sync`, `android:apk` scripts.
- `tsconfig.json` — `include` corrected to `apps/web/src`.
- Deleted obsolete broken components: `LCDScreen.tsx`, `PadBank.tsx`.

**Blocking failures observed:**

- `npm install` fails while building `sharp` (`node-gyp`/`prebuild-install`) under Node 26.13. `sharp` is not in `package.json` or `package-lock.json`; it comes from a stale `node_modules` hidden lock left by the interrupted `@capacitor/assets` install. That dependency has since been removed.
- No `android/` project exists yet; `npx cap add android` has not been run.
- The APK has **not** been built.

</state>

<decisions>
## Implementation Decisions

### Android toolchain
- **Capacitor 6**, not 7: this machine has JDK 17 (`C:\tools\jdk17`) and SDK platforms 34/36/37, which matches Capacitor 6's Java 17 / compileSdk 34 baseline. Capacitor 7 expects JDK 21.
- **Local native build**: Gradle wrapper from the Capacitor template; `ANDROID_HOME=C:\Android\sdk`, `JAVA_HOME=C:\tools\jdk17`. Gradle wrapper distribution must download once (network required).
- **Debug APK is the deliverable** for a client demo. Release signing, versioning and Play Store packaging are deferred.

### Icons / splash
- `@capacitor/assets` was removed because its `sharp` dependency fails to compile on Node 26. Android launcher/splash assets will be generated with **Python 3.15 + Pillow** (installed) from `resources/icon.png` and `resources/splash.png`.
- Use adaptive icons (`mipmap-anydpi-v26`) on Android 8+, legacy PNG mipmaps for older devices, foreground safe zone respected (66dp of 108dp).

### UI / brand
- Palette: ink `#07070A`, hot red `#FF2E4C`, gold `#FFC24B`, violet `#A855F7`, mint `#22D3A5`.
- Type: Space Grotesk (display), Inter (body), JetBrains Mono (labels).
- Navigation: persistent 4-tab bottom dock (Live / Guide / The Wire / Events) plus a mini player on non-Live tabs; safe-area insets honored.

### Integration seams
- `VITE_API_BASE_URL` (see `apps/web/src/lib/api.ts`) points The Wire at the Express server. Default empty = same origin (web). The Android WebView origin is `https://localhost`, so news needs a reachable server URL baked at build time.
- `STATION.streamUrl` is still the placeholder. The UI handles the failed play gracefully (error state + retry); a real stream URL is required for audio in the client demo.

### User setup (not automatable)
- Real Icecast/Azuracast stream URL in `packages/shared/content/station.ts`.
- Reachable API origin for `/api/news` and `/api/proxy` (plus news API keys server-side) if The Wire must work in the demo.

</decisions>

<canonical_refs>
## Canonical References

- `README.md` — monorepo layout, run/build commands, roadmap.
- `hot979-audit-checklist.md` — production readiness items relevant to stream config and deployment.
- `packages/shared/content/station.ts` — station identity, contact/social handles, stream URL.
- `packages/shared/content/{schedule,events,djs}.ts` — content consumed by Guide and Events.
- `vite.config.ts` — root `apps/web`, `outDir` `../../dist`, `@shared` alias.
- `apps/web/index.html` — PWA meta/manifest links.

</canonical_refs>

---

*Phase: 01-client-demo-ready-app*
*Context gathered: 2026-11-19*
