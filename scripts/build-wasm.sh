#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
rustup target add wasm32-unknown-unknown 2>/dev/null || true
# quad-storage's WASM linkage currently conflicts with rust-lld on stable; persistence is enabled on Android APK builds.
cargo build --release --target wasm32-unknown-unknown --no-default-features
cp -f target/wasm32-unknown-unknown/release/reef_rampage.wasm web-release/reef.wasm
echo "Wrote web-release/reef.wasm"