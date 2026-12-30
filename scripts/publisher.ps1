# Starts the test publisher on this PC and lets the connected phone reach it over the USB cable. Ctrl+C stops it.
# -Clock 2024-11-20T00:00:00Z holds the updates back that came later.
param([string]$Clock)
$ErrorActionPreference = 'Stop'
. "$PSScriptRoot\env.ps1"
if ($Clock) { $env:UNFOLDIT_PUBLISHER_CLOCK = $Clock } else { Remove-Item Env:UNFOLDIT_PUBLISHER_CLOCK -ErrorAction SilentlyContinue }
adb reverse tcp:8765 tcp:8765; if ($LASTEXITCODE) { 'No phone is connected. Connect it and start this again, or the phone cannot reach the publisher.' }
Push-Location "$(Split-Path $PSScriptRoot)\services\api"
try { uv run --offline python serve.py } finally { Pop-Location; adb reverse --remove tcp:8765 2>$null }
