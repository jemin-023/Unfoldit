# install: record the signed APK and a session code on the PC, then install without opening it.
# check:   copy the exported report from Downloads and check it against that record.
param([Parameter(Mandatory)][ValidateSet('install', 'check')][string]$Step, [Parameter(Mandatory)][ValidateSet('selftest', 'pilot')][string]$Variant, [string]$Run, [switch]$ReplaceSelfTest)
$ErrorActionPreference = 'Stop'
. "$PSScriptRoot\env.ps1"
$repo = Split-Path $PSScriptRoot; $apk = "$repo\build-output\unfoldit-$Variant.apk"; $appId = "com.unfoldit.app.$Variant"
$folder = "$tools\proof"; New-Item -ItemType Directory -Force $folder | Out-Null
$record = "$folder\$Variant.manifest.json"
$phones = @(adb devices | Select-Object -Skip 1 | Where-Object { $_ -match '\tdevice$' })
if ($phones.Count -ne 1) { throw "Connect exactly one phone with USB debugging allowed (found $($phones.Count))" }
if ($Step -eq 'install') {
  $facts = & "$PSScriptRoot\check-apk.ps1" -Apk $apk -AppId $appId | ConvertFrom-Json
  if (-not $facts.ok) { throw "APK check failed: $($facts.problems -join '; ')" }
  if (adb shell pm list packages $appId | Where-Object { $_.Trim() -eq "package:$appId" }) {
    if ($Variant -eq 'pilot' -or -not $ReplaceSelfTest) { throw "$appId is already on the phone. Ask before removing it." }
    adb uninstall $appId | Out-Null
  }
  $letters = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; $b = New-Object byte[] 6; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b)
  $code = -join ($b | ForEach-Object { $letters[$_ % $letters.Length] })
  $json = [ordered]@{ sessionCode = $code; appId = $facts.appId; buildId = $facts.buildId; versionCode = $facts.versionCode; apkSha256 = $facts.apkSha256; certSha256 = $facts.certSha256; installedAt = (Get-Date).ToUniversalTime().ToString('o') } | ConvertTo-Json
  [IO.File]::WriteAllText($record, $json)
  adb install $apk; if ($LASTEXITCODE) { throw 'Install failed. On Xiaomi turn on Install via USB.' }
  "Installed, not opened. Session code: $code"
} else {
  $code = (Get-Content $record -Raw | ConvertFrom-Json).sessionCode
  # Android's save window remembers the last folder, so the report can be in a subfolder of Downloads.
  $name = adb shell "find /sdcard/Download -name 'unfoldit-proof-$code-*' -exec ls -t {} + | head -1"
  if (-not $name) { throw "No report for session $code in Downloads" }
  $local = "$folder\$Variant.report.json"
  adb pull $name.Trim() $local | Out-Null; if ($LASTEXITCODE) { throw 'Could not copy the report' }
  $more = @(); if ($Variant -eq 'selftest') { $more += '--self-test' }; if ($Run) { $more += '--run', $Run }
  node "$PSScriptRoot\check-report.ts" $record $local "$folder\used-runs.json" @more
  exit $LASTEXITCODE
}
