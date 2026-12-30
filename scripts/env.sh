# Source this file: . ./scripts/env.sh
# It points the tools at ~/Android for this shell only. Nothing outside the shell is changed.
# Override the place with UNFOLDIT_TOOLS. Fails with a plain message when a part is missing.
_unfoldit_fail() { echo "env.sh: $1" >&2; return 1 2>/dev/null || exit 1; }
_here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
_tools="${UNFOLDIT_TOOLS:-$HOME/Android}"
_sdk="${ANDROID_HOME:-$_tools/Sdk}"
_jdk=$(ls -d "$_tools"/jdk/jdk-17* 2>/dev/null | sort | tail -n 1)
[ -n "$_jdk" ] && [ -x "$_jdk/bin/java" ] || { _unfoldit_fail "JDK 17 not found under $_tools/jdk (expected jdk-17*)"; return 1 2>/dev/null || exit 1; }
for _part in platform-tools platforms/android-36 build-tools/37.0.0 ndk/27.1.12297006 cmake/3.22.1; do
  [ -d "$_sdk/$_part" ] || { _unfoldit_fail "Android SDK part missing: $_sdk/$_part"; return 1 2>/dev/null || exit 1; }
done
export JAVA_HOME="$_jdk" ANDROID_HOME="$_sdk" ANDROID_SDK_ROOT="$_sdk" UNFOLDIT_TOOLS="$_tools" EXPO_NO_TELEMETRY=1
export UNFOLDIT_SIGNING="${UNFOLDIT_SIGNING:-$_tools/unfoldit-keys/signing.properties}"  # outside the repo, never printed
case ":$PATH:" in *":$JAVA_HOME/bin:"*) ;; *) export PATH="$JAVA_HOME/bin:$ANDROID_HOME/platform-tools:$PATH" ;; esac
# pnpm may not be installed. The version in package.json is then fetched by npx.
if ! command -v pnpm >/dev/null 2>&1; then
  _pnpm_version=$(node -p "require('$_here/../package.json').packageManager.split('@')[1]")
  pnpm() { npx --yes "pnpm@$_pnpm_version" "$@"; }
fi
mkdir -p "$_tools/temp"
unset _here _tools _sdk _jdk _part
