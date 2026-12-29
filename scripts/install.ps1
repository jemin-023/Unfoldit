# Installs everything the code needs, from the lock files, on drive D.
$ErrorActionPreference = 'Stop'
. "$PSScriptRoot\env.ps1"
Set-Location (Split-Path $PSScriptRoot)
pnpm install --frozen-lockfile; if ($LASTEXITCODE) { throw 'pnpm install failed' }
Push-Location services\api; try { uv sync --locked; if ($LASTEXITCODE) { throw 'uv sync failed' } } finally { Pop-Location }
Push-Location apps\mobile; try { pnpm run prebuild; if ($LASTEXITCODE) { throw 'prebuild failed' } } finally { Pop-Location }
'Ready. Run: pnpm typecheck, pnpm test, and in services/api: uv run pytest'
