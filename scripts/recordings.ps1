# scripts/recordings.ps1 plan | samples | lines [--again ENTRY]. Only this command, typed on this PC, can cause a paid call.
$ErrorActionPreference = 'Stop'
. "$PSScriptRoot\env.ps1"
Push-Location "$(Split-Path $PSScriptRoot)\services\api"
try { uv run --offline python ..\..\scripts\make-recordings.py @args; $code = $LASTEXITCODE } finally { Pop-Location }
exit $code
