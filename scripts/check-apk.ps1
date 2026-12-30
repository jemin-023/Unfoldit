# Checks a finished signed APK: identity, permissions, backup rules, contents. Prints its facts as JSON.
param([Parameter(Mandatory)][string]$Apk, [Parameter(Mandatory)][string]$AppId)
$ErrorActionPreference = 'Stop'
. "$PSScriptRoot\env.ps1"
. "$PSScriptRoot\apk-permissions.ps1"
$bt = "$env:ANDROID_HOME\build-tools\37.0.0"
$bad = @()
$badging = & "$bt\aapt2.exe" dump badging $Apk
$manifest = (& "$bt\aapt2.exe" dump xmltree $Apk --file AndroidManifest.xml) -join "`n"
$pkg = [regex]::Match($badging -join "`n", "package: name='([^']+)' versionCode='(\d+)'")
if ($pkg.Groups[1].Value -ne $AppId) { $bad += "app ID is $($pkg.Groups[1].Value)" }
if ($manifest -match 'android:debuggable\([^)]*\)=true') { $bad += 'debuggable' }
if ($manifest -notmatch 'android:allowBackup\([^)]*\)=false') { $bad += 'cloud backup is not off' }
if ($manifest -notmatch 'android:dataExtractionRules') { $bad += 'no phone transfer rules' }
$rules = ((& "$bt\aapt2.exe" dump resources $Apk) -join "`n")
$rulesFile = [regex]::Match($rules, 'xml/unfoldit_data_extraction\s+\(\)?[^\n]*\(file\) (\S+)').Groups[1].Value
if (-not $rulesFile) { $rulesFile = [regex]::Match($rules, 'xml/unfoldit_data_extraction[^\n]*\n[^\n]*\(file\) (\S+)').Groups[1].Value }
$tree = if ($rulesFile) { (& "$bt\aapt2.exe" dump xmltree $Apk --file $rulesFile) -join "`n" } else { '' }
if (([regex]::Matches($tree, 'E: exclude')).Count -ne 18 -or $tree -notmatch 'E: cloud-backup' -or $tree -notmatch 'E: device-transfer') { $bad += 'phone transfer rules incomplete' }
if ($manifest -notmatch 'android:networkSecurityConfig') { $bad += 'no network limit' }
if ($manifest -match 'android:usesCleartextTraffic\([^)]*\)=true') { $bad += 'plain HTTP is allowed everywhere' }
$netFile = [regex]::Match($rules, 'xml/unfoldit_network\s+\(\)?[^\n]*\(file\) (\S+)').Groups[1].Value
if (-not $netFile) { $netFile = [regex]::Match($rules, 'xml/unfoldit_network[^\n]*\n[^\n]*\(file\) (\S+)').Groups[1].Value }
$net = if ($netFile) { (& "$bt\aapt2.exe" dump xmltree $Apk --file $netFile) -join "`n" } else { '' }
if (([regex]::Matches($net, 'E: domain ')).Count -ne 1 -or $net -notmatch "T: '127\.0\.0\.1'" -or $net -notmatch 'E: base-config[^\n]*\n\s*A: cleartextTrafficPermitted="?false') { $bad += 'the network limit is not the expected one' }
$permissions = @($badging | Where-Object { $_ -match "^uses-permission: name='([^']+)'" } | ForEach-Object { $Matches[1] })
$bad += @(Find-PermissionProblems -Permissions $permissions -AppId $AppId)
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [IO.Compression.ZipFile]::OpenRead((Resolve-Path $Apk).Path)
try {
  $names = $zip.Entries.FullName
  if ('assets/index.android.bundle' -notin $names) { $bad += 'no JavaScript bundle' }
  foreach ($n in 'assets/2026-12-15_extension.pdf', 'assets/2026-11-16_extension.pdf', 'assets/2026-11-27_extension.pdf') { if ($n -notin $names) { $bad += "missing $n" } }
  $abis = @($names | Where-Object { $_ -match '^lib/([^/]+)/' } | ForEach-Object { $_.Split('/')[1] } | Sort-Object -Unique)
  if (($abis -join ',') -ne 'arm64-v8a') { $bad += "ABIs: $($abis -join ', ')" }
  $entry = $zip.GetEntry('assets/index.android.bundle')
  $js = if ($entry) { $r = New-Object IO.StreamReader($entry.Open(), [Text.Encoding]::GetEncoding(28591)); $r.ReadToEnd(); $r.Dispose() }
  $lib = $zip.Entries | Where-Object FullName -eq 'lib/arm64-v8a/libexpo-sqlite.so'
  if (-not $lib) { $bad += 'no SQLite library' } else {
    $ms = New-Object IO.MemoryStream; $st = $lib.Open(); $st.CopyTo($ms); $st.Dispose()
    if ([Text.Encoding]::ASCII.GetString($ms.ToArray()) -notmatch 'cipher_version') { $bad += 'SQLCipher is not in the SQLite library' }
  }
} finally { $zip.Dispose() }
$hosts = @()
$zip = [IO.Compression.ZipFile]::OpenRead((Resolve-Path $Apk).Path)
try { foreach ($d in $zip.Entries | Where-Object FullName -match '^classes\d*\.dex$') { $ms = New-Object IO.MemoryStream; $st = $d.Open(); $st.CopyTo($ms); $st.Dispose(); if ([Text.Encoding]::ASCII.GetString($ms.ToArray()) -match 'http://127\.0\.0\.1:8765') { $hosts += $d.FullName } } } finally { $zip.Dispose() }
if ($hosts.Count -ne 1) { $bad += 'the fixed publisher address is missing' }
$buildId = [regex]::Match($manifest, 'com\.unfoldit\.BUILD_ID"[^\n]*\n[^\n]*android:value\([^)]*\)="([^"]+)"').Groups[1].Value
if ($js -and -not $js.Contains($buildId)) { $bad += 'the JavaScript is from another build' }
$isTest = $AppId.EndsWith('.selftest')
if ($js) { foreach ($w in 'phase-02-sample', 'Start the lock trial') { if ($js.Contains($w) -ne $isTest) { $bad += if ($isTest) { "the self-test app has no '$w'" } else { "self-test content in this app: '$w'" } } } }
$cert = (& "$bt\apksigner.bat" verify --print-certs $Apk) -join "`n"
if ($LASTEXITCODE) { $bad += 'signature not valid' }
if ($cert -match 'Android Debug') { $bad += 'signed with the debug key' }
[ordered]@{
  ok = $bad.Count -eq 0; problems = @($bad); appId = $pkg.Groups[1].Value; versionCode = [int]$pkg.Groups[2].Value
  buildId = $buildId
  apkSha256 = (Get-FileHash $Apk).Hash.ToLower(); certSha256 = [regex]::Match($cert, 'SHA-256 digest: ([0-9a-f]{64})').Groups[1].Value
  permissions = $permissions; bytes = (Get-Item $Apk).Length
} | ConvertTo-Json
if ($bad.Count) { exit 1 }
