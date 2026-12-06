#!/usr/bin/env bash
# Installs the APK on the running emulator, launches it, and fails on a crash or a missing UI.
set -euo pipefail

APK="${1:?usage: smoke_test.sh path/to/app-debug.apk [output-dir]}"
OUT="${2:-smoke-output}"
PACKAGE="com.jarvis.pocket"
mkdir -p "$OUT"

fail() {
  echo "FAIL: $*" >&2
  adb logcat -d > "$OUT/logcat.txt" || true
  exit 1
}

adb install -r "$APK"
adb logcat -c
adb shell am start -W -n "$PACKAGE/.MainActivity" | tee "$OUT/am-start.txt"
grep -q "Status: ok" "$OUT/am-start.txt" || fail "am start did not report Status: ok"
sleep 5

[ -n "$(adb shell pidof "$PACKAGE" || true)" ] || fail "process $PACKAGE is not running"

adb logcat -d > "$OUT/logcat.txt"
if grep -E "FATAL EXCEPTION|Process: $PACKAGE" "$OUT/logcat.txt"; then
  fail "the app crashed"
fi

for attempt in 1 2 3; do
  adb shell uiautomator dump /sdcard/window.xml && break
  [ "$attempt" -lt 3 ] || fail "uiautomator could not dump the window"
  sleep 3
done
adb pull /sdcard/window.xml "$OUT/window.xml"
grep -q "JARVIS Pocket" "$OUT/window.xml" || fail "the app title is not on screen"
grep -q "package=\"$PACKAGE\"" "$OUT/window.xml" || fail "the app is not in the foreground"

adb exec-out screencap -p > "$OUT/home.png"
echo "OK: $PACKAGE installed, launched and rendering"
