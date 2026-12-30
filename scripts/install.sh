#!/usr/bin/env bash
# Installs everything the code needs from the lock files, then makes the Android project.
set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/env.sh"
cd "$(dirname "${BASH_SOURCE[0]}")/.."
pnpm install --frozen-lockfile
if command -v uv >/dev/null 2>&1; then (cd services/api && uv sync --locked); else echo "uv not found: skipping services/api"; fi
(cd apps/mobile && pnpm run prebuild)
echo 'Ready. Run: pnpm typecheck, pnpm test, and scripts/build-apk.sh selftest'
