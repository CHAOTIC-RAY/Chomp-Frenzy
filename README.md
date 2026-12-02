# Reef Rampage

Original fish-eating arcade game built in **Rust** with **macroquad**. Eat Maldivian reef species, grow through the food chain, and restore the Coral Crown — or survive forever in **Endless Reef** mode.

## Play

- **Web:** Deploy `web-release/` (see [Build](#build-web)) or use the Cloudflare Worker config in `wrangler.toml`.
- **Android:** Download the latest APK from [Releases](https://github.com/CHAOTIC-RAY/reef-rampage/releases) (prerelease tag `latest` and per-commit `apk-<sha>` assets).

### Controls

| Input | Action |
|--------|--------|
| Mouse / touch | Swim toward pointer |
| Space, right-click, ability button, or double-tap | Hero ability (Dash / Ink / Shock) |
| P / Esc / pause button | Pause (**Reef Guide**, Stats, Settings) |
| On-screen stick (touch) | Analog swim (appears under thumb) |
| On-screen Special (touch) | Hero ability (also double-tap) |

Use landscape on phones. Default look is an ASCII/dot-matrix post-process (Settings → Visual).

## Game modes

- **Story** — 11 levels with bosses and narrative; **Continue** resumes the furthest unlocked level.
- **Chapters** — Level select (locked levels unlock as you clear story stages).
- **Endless Reef** — No level end; waves ramp up; max-size cycles grant score bonuses and new reef backgrounds.
- **Time Attack** — 120 seconds, all hazards.
- **Stats / Records** — Lifetime stats and local top-5 leaderboards.
- **Settings** — Sound, music, volume, vibration, and reset save data.

## Saved data

Progress is stored locally (versioned blob `reef_rampage_save_v1`):

| Platform | Backend |
|----------|---------|
| Web | `localStorage` via `reef_persist.js` |
| Android APK | `quad-storage` (on-device) |

Saved: story unlocks/clears, per-level best scores & stars, unlocked heroes, Endless & Time Attack top-5 boards (score + date), Reef Guide discoveries & times eaten, lifetime stats (fish eaten, play time, bosses beaten), and settings. Autosaves on level end, pause, and about every 12s during play.

## Build (Web)

Requires [Rust](https://rustup.rs/) (stable) and the WASM target:

```bash
./scripts/build-wasm.sh
```

Serve `web-release/` (includes `reef_persist.js` for saves) with any static host (Worker, `python -m http.server`, etc.).

## Build (Android APK)

Recommended: Docker image `notfl3/cargo-apk`:

```bash
docker run --rm -v "$(pwd)":/root/src -w /root/src notfl3/cargo-apk cargo quad-apk build --release
```

APK output: `target/android-artifacts/release/apk/`.

CI runs `scripts/fix-android-apk.sh` after the build so native libraries are stored uncompressed and 16 KiB-aligned (required on many Android 14/15 phones — otherwise install fails with “package appears to be invalid”).

If an older debug build is already installed, uninstall it first, then install the new APK (signing keys can differ between CI runs when no release keystore secrets are set).

### Release signing (optional)

GitHub Actions reads these repository secrets for release signing (a debug keystore is used when they are absent):

| Secret | Description |
|--------|-------------|
| `ANDROID_KEYSTORE_B64` | Base64-encoded `.keystore` or `.jks` |
| `ANDROID_KEYSTORE_PASSWORD` | Keystore password |
| `ANDROID_KEY_ALIAS` | Key alias inside the keystore |

## CI

- `.github/workflows/build-wasm.yml` — verifies WASM compile on every push.
- `.github/workflows/build-apk.yml` — builds APK in `notfl3/cargo-apk`, uploads artifact, updates GitHub Release `latest` (on `main`) plus `apk-<commit>`.

## License

Original game code and procedural art. No PopCap / Feeding Frenzy assets.