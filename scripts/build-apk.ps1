# Builds one app: debug, selftest or pilot. The last two are signed release builds with the JavaScript inside.
param([Parameter(Mandatory)][ValidateSet('debug', 'selftest', 'pilot')][string]$Variant, [string]$BuildId, [switch]$Clean)
$ErrorActionPreference = 'Stop'
. "$PSScriptRoot\env.ps1"
$repo = Split-Path $PSScriptRoot
foreach ($d in 'C', 'D') { $free = [math]::Round((Get-PSDrive $d).Free / 1GB, 1); "$d free: $free GB"; if ($d -eq 'D' -and $free -lt 4) { throw 'Less than 4 GB free on D' } }
if (-not $BuildId) { $BuildId = "$(git -C $repo rev-parse --short=10 HEAD)-$(Get-Date -Format yyyyMMddHHmm)" }
$type = if ($Variant -eq 'debug') { 'Debug' } else { 'Release' }
if ($type -eq 'Release') { $env:UNFOLDIT_SIGNING = 'D:\UnfoldIt-keys\signing.properties'; if (-not (Test-Path $env:UNFOLDIT_SIGNING)) { throw 'Pilot key missing' } }
$tasks = @(); if ($Clean) { $tasks += 'clean' }; $tasks += ":app:assemble$type"
Push-Location "$repo\apps\mobile\android"
try { & .\gradlew.bat @tasks "-Punfoldit.variant=$Variant" "-Punfoldit.buildId=$BuildId" --console=plain; if ($LASTEXITCODE) { throw "Build failed ($LASTEXITCODE)" } } finally { Pop-Location }
$out = "$repo\build-output"; New-Item -ItemType Directory -Force $out | Out-Null
$apk = "$out\unfoldit-$Variant.apk"
Copy-Item "$repo\apps\mobile\android\app\build\outputs\apk\$($type.ToLower())\app-$($type.ToLower()).apk" $apk -Force
"APK: $apk"; "Build ID: $BuildId"; "SHA-256: $((Get-FileHash $apk).Hash.ToLower())"; "Size: $([math]::Round((Get-Item $apk).Length / 1MB, 1)) MB"
foreach ($d in 'C', 'D') { "$d free: $([math]::Round((Get-PSDrive $d).Free / 1GB, 1)) GB" }
