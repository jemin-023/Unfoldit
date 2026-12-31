#!/usr/bin/env bash
# Builds one app: debug, selftest or pilot. The last two are signed release builds with the JavaScript inside.
# Usage: scripts/build-apk.sh <debug|selftest|pilot> [--clean]
# Gradle is held to a small memory budget, because this PC is shared. Override with UNFOLDIT_GRADLE_XMX and UNFOLDIT_GRADLE_WORKERS.
set -euo pipefail
variant="${1:-}"; clean="${2:-}"
case "$variant" in debug|selftest|pilot) ;; *) echo "usage: build-apk.sh <debug|selftest|pilot> [--clean]" >&2; exit 2 ;; esac
. "$(dirname "${BASH_SOURCE[0]}")/env.sh"
repo="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
free_gb=$(df -BG --output=avail "$repo" | tail -n 1 | tr -dc 0-9); echo "free: $free_gb GB"
[ "$free_gb" -ge 4 ] || { echo "Less than 4 GB free" >&2; exit 1; }
build_id="${BUILD_ID:-$(git -C "$repo" rev-parse --short=10 HEAD)-$(date +%Y%m%d%H%M)}"
if [ "$variant" = debug ]; then type=Debug; else type=Release; [ -f "$UNFOLDIT_SIGNING" ] || { echo "Signing file missing (set UNFOLDIT_SIGNING)" >&2; exit 1; }; fi
# Where the app asks for public updates: the USB cable, or an https address without a path.
feed_host="${UNFOLDIT_FEED_HOST:-http://127.0.0.1:8765}"
[[ "$feed_host" = http://127.0.0.1:8765 || "$feed_host" =~ ^https://[a-z0-9-]+(\.[a-z0-9-]+)+$ ]] || { echo "UNFOLDIT_FEED_HOST must be https://name" >&2; exit 2; }
# The address on public labels: an https name of an own server, or nothing, and then the app has no labels.
status_host="${UNFOLDIT_STATUS_HOST:-}"
[[ -z "$status_host" || "$status_host" =~ ^https://([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$ ]] || { echo "UNFOLDIT_STATUS_HOST must be https://name" >&2; exit 2; }
export EXPO_PUBLIC_STATUS_HOST="$status_host"
agent_host="${UNFOLDIT_AGENT_HOST:-}"
if [[ "$agent_host" == http://127.0.0.1:8768 && "$variant" == selftest ]]; then
  : # The isolated app reaches a local gateway over adb reverse.
elif [[ -n "$agent_host" && ! "$agent_host" =~ ^https://([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$ ]]; then
  echo "UNFOLDIT_AGENT_HOST must be an HTTPS origin, or the local gateway for selftest" >&2; exit 2
fi
export EXPO_PUBLIC_AGENT_HOST="$agent_host"
# Push hints only if the settings of the Firebase app are there. They stay outside the repository.
push_app="${UNFOLDIT_PUSH_APP:-$HOME/Android/unfoldit-keys/firebase-app.json}"; push=()
if [ -f "$push_app" ]; then push=("-Punfoldit.pushApp=$push_app"); echo "push hints: settings found"; else echo "push hints: left out, no settings file"; fi
export EXPO_PUBLIC_BUILD_ID="$build_id"  # stamped into the JavaScript, and compared with the app's own build ID
if [ "$variant" = selftest ]; then export UNFOLDIT_SELFTEST=1; else export UNFOLDIT_SELFTEST=0; fi  # only the self-test app gets the test key and the sample vault
[ -d "$repo/apps/mobile/android" ] || { echo "No android folder: run scripts/install.sh first" >&2; exit 1; }
tasks=(":app:assemble$type"); [ "$clean" = --clean ] && tasks=(clean "${tasks[@]}")
log="$UNFOLDIT_TOOLS/temp/build-$variant.log"
xmx="${UNFOLDIT_GRADLE_XMX:-3g}"
cd "$repo/apps/mobile/android"
if ! ./gradlew "${tasks[@]}" -Punfoldit.variant="$variant" -Punfoldit.buildId="$build_id" -Punfoldit.feedHost="$feed_host" "${push[@]}" --console=plain --no-daemon \
    --max-workers="${UNFOLDIT_GRADLE_WORKERS:-2}" "-Dorg.gradle.jvmargs=-Xmx$xmx -XX:MaxMetaspaceSize=768m" "-Pkotlin.daemon.jvmargs=-Xmx1g" > "$log" 2>&1; then
  grep -E -A6 '^e: |What went wrong|FAILED' "$log" | tail -n 30 || true
  echo "Build failed. Full log: $log" >&2; exit 1
fi
mkdir -p "$repo/build-output"; lower=$(echo "$type" | tr A-Z a-z)
apk="$repo/build-output/unfoldit-$variant.apk"
cp "$repo/apps/mobile/android/app/build/outputs/apk/$lower/app-$lower.apk" "$apk"
echo "APK: $apk"; echo "Build ID: $build_id"; echo "Updates from: $feed_host"; echo "Public labels: ${status_host:-none}"; echo "SHA-256: $(sha256sum "$apk" | cut -d' ' -f1)"; echo "Size: $(du -m "$apk" | cut -f1) MB"
echo "free: $(df -BG --output=avail "$repo" | tail -n 1 | tr -dc 0-9) GB"
