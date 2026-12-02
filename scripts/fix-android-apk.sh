#!/usr/bin/env bash
# Repackage a cargo-quad-apk APK so Android will install it:
# - store native libs / resources.arsc uncompressed
# - page-align (16 KiB) for Android 15+ devices
# - sign with apksigner (v2/v3)
#
# No Python required (cargo-apk CI container has zip/unzip + build-tools).
set -euo pipefail

if [[ $# -lt 1 ]]; then
  echo "Usage: $0 <input.apk> [output.apk]" >&2
  exit 1
fi

IN="$1"
if [[ ! -f "$IN" ]]; then
  echo "error: input APK not found: $IN" >&2
  exit 1
fi
IN="$(cd "$(dirname "$IN")" && pwd)/$(basename "$IN")"

OUT="${2:-}"
if [[ -z "$OUT" ]]; then
  OUT="${IN%.apk}-installable.apk"
fi
OUT_DIR="$(cd "$(dirname "$OUT")" && pwd)"
OUT="$OUT_DIR/$(basename "$OUT")"

find_tool() {
  local name="$1" found="" root
  if command -v "$name" >/dev/null 2>&1; then
    command -v "$name"
    return
  fi
  root="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
  if [[ -n "$root" && -d "$root/build-tools" ]]; then
    found="$(find "$root/build-tools" -name "$name" -type f 2>/dev/null | sort | tail -n1 || true)"
    if [[ -n "$found" ]]; then
      echo "$found"
      return
    fi
  fi
  found="$(find /opt /usr/lib /sdk -name "$name" -type f 2>/dev/null | head -n1 || true)"
  echo "${found:-}"
}

need_cmd() {
  if ! command -v "$1" >/dev/null 2>&1; then
    echo "error: required command not found: $1" >&2
    exit 1
  fi
}

need_cmd unzip
need_cmd zip
need_cmd keytool

ZIPALIGN="$(find_tool zipalign)"
APKSIGNER="$(find_tool apksigner)"
if [[ -z "$ZIPALIGN" || -z "$APKSIGNER" ]]; then
  echo "error: need zipalign and apksigner (Android build-tools)" >&2
  exit 1
fi

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

echo "Fixing APK for install: $IN -> $OUT"

UNPACK="$WORK/unpack"
mkdir -p "$UNPACK"
unzip -q "$IN" -d "$UNPACK"
rm -rf "$UNPACK"/META-INF

REPACKED="$WORK/repacked.apk"
rm -f "$REPACKED"

(
  cd "$UNPACK"
  # Pack everything (deflated). -X omits extra unix attrs that confuse some installers.
  zip -q -r -X -9 "$REPACKED" .
  # zip -u won't rewrite same-CRC entries, so delete then re-add as STORED.
  STORED_LIST="$WORK/stored.list"
  find . -type f \( -name '*.so' -o -name '*.arsc' -o -name '*.png' \) | sed 's|^\./||' | sort > "$STORED_LIST"
  if [[ -s "$STORED_LIST" ]]; then
    # shellcheck disable=SC2046
    zip -q -d "$REPACKED" $(cat "$STORED_LIST") || true
    # shellcheck disable=SC2046
    zip -q -X -0 "$REPACKED" $(cat "$STORED_LIST")
  fi
)

ALIGNED="$WORK/aligned.apk"
"$ZIPALIGN" -p -f 16 "$REPACKED" "$ALIGNED"

KEYSTORE="${ANDROID_KEYSTORE_PATH:-}"
KS_PASS="${ANDROID_KEYSTORE_PASSWORD:-}"
KEY_PASS="${ANDROID_KEY_PASSWORD:-${ANDROID_KEYSTORE_PASSWORD:-}}"
ALIAS="${ANDROID_KEY_ALIAS:-}"

if [[ -n "${ANDROID_KEYSTORE_B64:-}" ]]; then
  KEYSTORE="$WORK/release.keystore"
  echo "$ANDROID_KEYSTORE_B64" | base64 -d > "$KEYSTORE"
  KS_PASS="${ANDROID_KEYSTORE_PASSWORD:?ANDROID_KEYSTORE_PASSWORD required with ANDROID_KEYSTORE_B64}"
  KEY_PASS="${ANDROID_KEY_PASSWORD:-$KS_PASS}"
  ALIAS="${ANDROID_KEY_ALIAS:?ANDROID_KEY_ALIAS required with ANDROID_KEYSTORE_B64}"
fi

if [[ -z "$KEYSTORE" || ! -f "$KEYSTORE" ]]; then
  KEYSTORE="$WORK/debug.keystore"
  ALIAS="androiddebugkey"
  KS_PASS="android"
  KEY_PASS="android"
  keytool -genkeypair -keystore "$KEYSTORE" -storepass "$KS_PASS" -keypass "$KEY_PASS" \
    -alias "$ALIAS" -keyalg RSA -keysize 2048 -validity 10000 \
    -dname "CN=Android Debug,O=Android,C=US" >/dev/null
  echo "Signed with ephemeral debug keystore (set ANDROID_KEYSTORE_* for a stable release key)"
fi

"$APKSIGNER" sign \
  --ks "$KEYSTORE" \
  --ks-pass "pass:$KS_PASS" \
  --key-pass "pass:$KEY_PASS" \
  --ks-key-alias "$ALIAS" \
  --out "$OUT" \
  "$ALIGNED"

"$APKSIGNER" verify "$OUT" >/dev/null
"$ZIPALIGN" -c -p 16 "$OUT" >/dev/null
echo "Installable APK ready: $OUT ($(wc -c <"$OUT") bytes)"
