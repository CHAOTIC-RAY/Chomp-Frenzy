# Reef Rampage

Original fish-eating arcade game built in **Rust** with **macroquad**. Eat Maldivian reef species, grow through the food chain, and restore the Coral Crown — or survive forever in **Endless Reef** mode.

## Play

- **Web:** Deploy `web-release/` (see [Build](#build-web)) or use the Cloudflare Worker config in `wrangler.toml`.
- **Android:** Download the latest APK from [Releases](https://github.com/CHAOTIC-RAY/reef-rampage/releases) (prerelease tag `latest` and per-commit `apk-<sha>` assets).

### Controls

| Input | Action |
|--------|--------|
| Mouse / touch | Swim toward pointer |
| Space, right-click, or ability button | Hero ability (Dash / Ink / Shock) |
| P / Esc / pause button | Pause (includes **Reef Guide** for discovered species) |

Use landscape on phones.

## Game modes

- **Story** — 11 levels with bosses and narrative.
- **Chapters** — Level select.
- **Endless Reef** — No level end; difficulty and waves ramp up; max-size cycles grant score bonuses and new reef backgrounds; high score saved in local storage.
- **Time Attack** — 120 seconds, all hazards.

## Build (Web)

Requires [Rust](https://rustup.rs/) (stable) and the WASM target:

```bash
./scripts/build-wasm.sh
```

The web WASM build uses `--no-default-features` so it does not link `quad-storage` (Android APK builds keep persistent scores via `quad-storage`). After `mq_js_bundle.js`, you can optionally add `sapp_jsutils.js` and `quad-storage.js` and rebuild with `--features storage` once your linker setup supports those imports.

Serve `web-release/` with any static host (Worker, `python -m http.server`, etc.).

## Build (Android APK)

Recommended: Docker image `notfl3/cargo-apk`:

```bash
docker run --rm -v "$(pwd)":/root/src -w /root/src notfl3/cargo-apk cargo quad-apk build --release
```

APK output: `target/android-artifacts/release/apk/`.

### Release signing (optional)

GitHub Actions reads these repository secrets for release signing (debug keystore is used when they are absent):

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