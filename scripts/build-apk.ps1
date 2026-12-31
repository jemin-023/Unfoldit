# Builds one app: debug, selftest or pilot. The last two are signed release builds with the JavaScript inside.
param([Parameter(Mandatory)][ValidateSet('debug', 'selftest', 'pilot')][string]$Variant, [string]$BuildId, [switch]$Clean)
$ErrorActionPreference = 'Stop'
. "$PSScriptRoot\env.ps1"
$repo = Split-Path $PSScriptRoot
foreach ($d in 'C', 'D') { $free = [math]::Round((Get-PSDrive $d).Free / 1GB, 1); "$d free: $free GB"; if ($d -eq 'D' -and $free -lt 4) { throw 'Less than 4 GB free on D' } }
if (-not $BuildId) { $BuildId = "$(git -C $repo rev-parse --short=10 HEAD)-$(Get-Date -Format yyyyMMddHHmm)" }
$type = if ($Variant -eq 'debug') { 'Debug' } else { 'Release' }
if ($type -eq 'Release') { $env:UNFOLDIT_SIGNING = 'D:\UnfoldIt-keys\signing.properties'; if (-not (Test-Path $env:UNFOLDIT_SIGNING)) { throw 'Pilot key missing' } }
$env:EXPO_PUBLIC_BUILD_ID = $BuildId  # stamped into the JavaScript, and compared with the app's own build ID
$env:UNFOLDIT_SELFTEST = if ($Variant -eq 'selftest') { '1' } else { '0' }  # only the self-test app gets the test key and the sample vault
$agentHost = $env:UNFOLDIT_AGENT_HOST
if ($agentHost -and $agentHost -notmatch '^https://([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$' -and
    -not ($Variant -eq 'selftest' -and $agentHost -eq 'http://127.0.0.1:8768')) {
  throw 'UNFOLDIT_AGENT_HOST must be an HTTPS origin, or the local gateway for selftest'
}
$env:EXPO_PUBLIC_AGENT_HOST = $agentHost
$tasks = @(); if ($Clean) { $tasks += 'clean' }; $tasks += ":app:assemble$type"
Push-Location "$repo\apps\mobile\android"
$log = "$tools\temp\build-$Variant.log"
try {
  # cmd writes the log, because PowerShell 5 turns ordinary warnings on stderr into errors.
  cmd /c ".\gradlew.bat $($tasks -join ' ') -Punfoldit.variant=$Variant -Punfoldit.buildId=$BuildId --console=plain > $log 2>&1"
  if ($LASTEXITCODE) { Select-String -Path $log -Pattern '^e: |What went wrong|FAILED|^> ' -Context 0, 6 | Select-Object -Last 6 | Out-String -Width 300; throw "Build failed ($LASTEXITCODE). Full log: $log" }
} finally { Pop-Location }
$out = "$repo\build-output"; New-Item -ItemType Directory -Force $out | Out-Null
$apk = "$out\unfoldit-$Variant.apk"
Copy-Item "$repo\apps\mobile\android\app\build\outputs\apk\$($type.ToLower())\app-$($type.ToLower()).apk" $apk -Force
"APK: $apk"; "Build ID: $BuildId"; "SHA-256: $((Get-FileHash $apk).Hash.ToLower())"; "Size: $([math]::Round((Get-Item $apk).Length / 1MB, 1)) MB"
foreach ($d in 'C', 'D') { "$d free: $([math]::Round((Get-PSDrive $d).Free / 1GB, 1)) GB" }
