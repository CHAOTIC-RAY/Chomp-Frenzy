#!/usr/bin/env bash
# Repackage a cargo-quad-apk APK so Android will install it:
# - store native libs / resources.arsc uncompressed
# - page-align (16 KiB) for Android 15+ devices
# - sign with apksigner (v2/v3)
set -euo pipefail

if [[ $# -lt 1 ]]; then
  echo "Usage: $0 <input.apk> [output.apk]" >&2
  exit 1
fi

IN="$(realpath "$1")"
OUT="${2:-}"
if [[ -z "$OUT" ]]; then
  OUT="${IN%.apk}-installable.apk"
fi
OUT_DIR="$(dirname "$OUT")"
OUT_NAME="$(basename "$OUT")"
mkdir -p "$OUT_DIR"
OUT="$(realpath -m "$OUT_DIR/$OUT_NAME")"

find_tool() {
  local name="$1"
  if command -v "$name" >/dev/null 2>&1; then
    command -v "$name"
    return
  fi
  if [[ -n "${ANDROID_HOME:-}${ANDROID_SDK_ROOT:-}" ]]; then
    local root="${ANDROID_HOME:-$ANDROID_SDK_ROOT}"
    local found
    found="$(find "$root/build-tools" -name "$name" -type f 2>/dev/null | sort -V | tail -n1 || true)"
    if [[ -n "$found" ]]; then
      echo "$found"
      return
    fi
  fi
  # Common CI / container locations
  found="$(find /opt /usr/lib /sdk /android* -name "$name" -type f 2>/dev/null | head -n1 || true)"
  if [[ -n "$found" ]]; then
    echo "$found"
    return
  fi
  echo ""
}

ZIPALIGN="$(find_tool zipalign)"
APKSIGNER="$(find_tool apksigner)"
if [[ -z "$ZIPALIGN" || -z "$APKSIGNER" ]]; then
  echo "error: need zipalign and apksigner on PATH (Android build-tools)" >&2
  exit 1
fi

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

echo "Fixing APK for install: $IN -> $OUT"

python3 - "$IN" "$WORK/repacked.apk" <<'PY'
import sys, zipfile, shutil, os
from pathlib import Path

src, dst = sys.argv[1], sys.argv[2]
tmpdir = Path(dst).with_suffix(".unpack")
if tmpdir.exists():
    shutil.rmtree(tmpdir)
tmpdir.mkdir(parents=True)

with zipfile.ZipFile(src) as zin:
    for info in zin.infolist():
        if info.is_dir():
            continue
        # Drop old signatures; we resign after zipalign.
        if info.filename.startswith("META-INF/"):
            continue
        target = tmpdir / info.filename
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(zin.read(info.filename))

def store(name: str) -> bool:
    return name.endswith(".so") or name.endswith(".arsc") or name.endswith(".png")

with zipfile.ZipFile(dst, "w") as zout:
    for path in sorted(tmpdir.rglob("*")):
        if path.is_dir():
            continue
        rel = path.relative_to(tmpdir).as_posix()
        data = path.read_bytes()
        info = zipfile.ZipInfo(rel)
        info.create_system = 0  # avoid unix extra attrs that confuse some installers
        info.compress_type = zipfile.ZIP_STORED if store(rel) else zipfile.ZIP_DEFLATED
        zout.writestr(info, data)

print(f"repacked {dst} ({Path(dst).stat().st_size} bytes)")
PY

"$ZIPALIGN" -p -f 16 "$WORK/repacked.apk" "$WORK/aligned.apk"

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
  "$WORK/aligned.apk"

"$APKSIGNER" verify --verbose "$OUT" >/dev/null
"$ZIPALIGN" -c -p 16 "$OUT" >/dev/null
echo "Installable APK ready: $OUT ($(wc -c <"$OUT") bytes)"
