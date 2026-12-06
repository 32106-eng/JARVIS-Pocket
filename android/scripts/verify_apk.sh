#!/usr/bin/env bash
# Fails unless the given APK is a real, installable build of JARVIS Pocket.
set -euo pipefail

APK="${1:?usage: verify_apk.sh path/to/app-debug.apk}"
PACKAGE="com.jarvis.pocket"
MIN_BYTES=$((1024 * 1024))

fail() { echo "FAIL: $*" >&2; exit 1; }

[ -f "$APK" ] || fail "$APK does not exist"
SIZE="$(stat -c %s "$APK")"
echo "APK:  $APK"
echo "Size: $SIZE bytes"
[ "$SIZE" -ge "$MIN_BYTES" ] || fail "APK is smaller than $MIN_BYTES bytes; a real Compose app is larger"

unzip -tq "$APK" > /dev/null || fail "APK is not a valid zip"
LISTING="$(unzip -l "$APK")"
grep -q 'AndroidManifest.xml' <<<"$LISTING" || fail "no AndroidManifest.xml inside the APK"
grep -q 'classes.dex' <<<"$LISTING" || fail "no classes.dex inside the APK"

AAPT2="$(find "${ANDROID_HOME:?ANDROID_HOME is not set}/build-tools" -name aapt2 | sort -V | tail -1)"
[ -x "$AAPT2" ] || fail "aapt2 not found under $ANDROID_HOME/build-tools"
BADGING="$("$AAPT2" dump badging "$APK")"
grep -E "^(package|sdkVersion|targetSdkVersion|launchable-activity)" <<<"$BADGING"

grep -q "^package: name='$PACKAGE'" <<<"$BADGING" || fail "package name is not $PACKAGE"
grep -q "^launchable-activity: name='$PACKAGE.MainActivity'" <<<"$BADGING" || fail "MainActivity is not the launcher activity"
grep -q "^sdkVersion:'26'" <<<"$BADGING" || fail "minSdk is not 26"
grep -q "^targetSdkVersion:'36'" <<<"$BADGING" || fail "targetSdk is not 36"

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
unzip -p "$APK" 'classes*.dex' > "$TMP/all.dex"
grep -aq "Lcom/jarvis/pocket/MainActivity;" "$TMP/all.dex" || fail "MainActivity is not in the dex files"
grep -aq "Lcom/jarvis/pocket/JarvisApp;" "$TMP/all.dex" || fail "JarvisApp is not in the dex files"

echo "OK: $SIZE byte debug build of $PACKAGE with our classes in the dex"
if [ -n "${GITHUB_STEP_SUMMARY:-}" ]; then
  {
    echo "### APK"
    echo
    echo "| | |"
    echo "|---|---|"
    echo "| File | \`$(basename "$APK")\` |"
    echo "| Size | $SIZE bytes |"
    echo "| Package | \`$PACKAGE\` |"
  } >> "$GITHUB_STEP_SUMMARY"
fi
