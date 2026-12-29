# Reports tools, free space, and which cache folders on C changed recently.
param([int]$Hours = 2)
. "$PSScriptRoot\env.ps1"
$sdk = $env:ANDROID_HOME
"Node      $(node -v)"; "pnpm      $(pnpm -v)"; "uv        $((uv --version) -replace ' \(.*')"
"JDK       $((Get-Content "$env:JAVA_HOME\release" | Where-Object { $_ -like 'JAVA_VERSION=*' }) -replace '.*=')"
$ninja = & "$sdk\cmake\3.22.1\bin\ninja.exe" --version
"ninja     $ninja$(if ([version]$ninja -lt [version]'1.12') { '  TOO OLD: cannot handle long Windows paths, use 1.13.2' })"
foreach ($p in 'platforms\android-37.0', 'build-tools\37.0.0', 'build-tools\36.0.0', 'ndk\27.1.12297006', 'cmake\3.22.1', 'platform-tools\adb.exe') { "{0,-26} {1}" -f $p, $(if (Test-Path "$sdk\$p") { 'found' } else { 'MISSING' }) }
foreach ($d in 'C', 'D') { "$d free: $([math]::Round((Get-PSDrive $d).Free / 1GB, 1)) GB" }
"Written on C in the last $Hours hours (known tool folders):"
$since = (Get-Date).AddHours(-$Hours); $any = $false
foreach ($p in "$HOME\.gradle", "$HOME\.android", "$HOME\.expo", "$HOME\.cache", "$env:LOCALAPPDATA\pnpm", "$env:LOCALAPPDATA\uv", "$env:LOCALAPPDATA\Android", "$env:APPDATA\uv", "$HOME\.m2", "$HOME\.konan") {
  if (-not (Test-Path $p)) { continue }
  $new = Get-ChildItem $p -Recurse -File -Force -ErrorAction SilentlyContinue | Where-Object LastWriteTime -gt $since | Measure-Object Length -Sum
  if ($new.Count) { $any = $true; "  $p  $($new.Count) files, $([math]::Round($new.Sum / 1MB, 1)) MB" }
}
if (-not $any) { '  none' }
