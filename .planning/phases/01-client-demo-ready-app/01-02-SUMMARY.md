# 01-02 Summary — Android APK

**Status:** Complete with one blocked check: no device/emulator was attached for an install test.

## Artifact

- `artifacts/HOT979-client-demo.apk` (9,430,414 bytes)
- SHA-256 `ce33677c53a439b1b184075edb826471a5ab48dd7d624ac4a5ff8f406b073ade`
- Package `fm.hot979.radio`, versionName `1.0` (versionCode 1), label `HOT 97.9`
- minSdk 22, target/compile SDK 34, debug certificate (Android Debug)
- Launch activity `fm.hot979.radio.MainActivity`, INTERNET permission present
- Packaged bundle `index-BQ_nvDJS.js` (matches `dist`)

### Build configuration flags

- `VITE_STREAM_URL` — optional build-time stream override (query strings preserved;
  cache-buster uses `&` when the URL already has a query).
- `VITE_API_BASE_URL` — public API origin. When unset in a native build, `NEWS_ENABLED`
  is false: The Wire disappears from the tab bar and from the Live quick actions instead
  of opening a dead screen. On the web the same-origin Express API keeps the tab visible.

## What changed

- `npx cap add android` generated the Capacitor 6 shell (AGP 8.2.1 / Gradle 8.2.1).
- Fixed `android/local.properties`: `sdk.dir=C:/Android/sdk`. The escaped Windows form was parsed as `C:Androidsdk`, causing `SdkLocator ... java.io.IOException: The filename, directory name, or volume label syntax is incorrect`.
- Generated launcher assets from `resources/icon.png` with Pillow:
  - legacy `ic_launcher.png` + circular `ic_launcher_round.png` for mdpi→xxxhdpi;
  - adaptive foreground (`62%` safe scale) + `#07070A` background via `mipmap-anydpi-v26`;
  - branded splash for every `drawable*/splash.png` bucket, cover-cropped from `resources/splash.png`;
  - `values/colors.xml`, dark window/status/nav bars in `styles.xml`.
- Built with JDK 17 (`C:\tools\jdk17`) and `C:\Android\sdk`.
- Packaged web assets confirmed: `assets/public/index.html` references `index-DEJFFbi5.js` (latest refined bundle), fonts, icons, hero image.

## Verification actually run

- `aapt2 dump badging`: package, label, SDK levels, launchable activity, icon entries.
- `apksigner verify`: valid debug signature.
- APK contents inspected with `unzip`; latest JS bundle present.
- Web UI rendered and checked in the browser (all four tabs).

## Not verified / limitations

- **No install/launch test**: `adb devices` is empty and no emulator/AVD is installed on this machine. The APK must be installed on a phone to confirm runtime, splash, icon, status bar and tab behavior.
- The hidden-Wire layout was verified in the browser by forcing `NEWS_ENABLED` false; hide-on-device relies on `Capacitor.isNativePlatform()` and was not exercised on hardware.
- `STATION.streamUrl` is still the placeholder, so playback shows the offline state until `VITE_STREAM_URL` (or the station config) is set to the real HTTPS stream.
- With no `VITE_API_BASE_URL`, The Wire is intentionally absent from the APK. Setting it plus a reachable HTTPS deployment of `server/index.ts` brings the tab back.
- Events/schedule copy is still the repo's placeholder content (some event dates have passed).
