#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
if ! command -v gradle >/dev/null 2>&1; then
  echo "ERROR: Gradle is not installed. Install Gradle 8.9+ and JDK 17." >&2
  exit 1
fi
if [[ -z "${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}" ]]; then
  echo "ERROR: Set ANDROID_HOME (or ANDROID_SDK_ROOT) to your Android SDK." >&2
  exit 1
fi
gradle --no-daemon assembleDebug
APK="app/build/outputs/apk/debug/app-debug.apk"
if [[ ! -f "$APK" ]]; then
  echo "ERROR: Gradle finished but APK was not found at $APK" >&2
  exit 1
fi
echo "APK: $PWD/$APK"
