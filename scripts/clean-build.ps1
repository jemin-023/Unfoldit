# Proves the lock files are enough: removes installed packages and generated projects, installs again, tests, builds the pilot app.
$ErrorActionPreference = 'Stop'
. "$PSScriptRoot\env.ps1"
$repo = Split-Path $PSScriptRoot; Set-Location $repo
if (git status --porcelain) { throw 'Commit first, so the build ID names the real source' }
if (Test-Path "$repo\apps\mobile\android\gradlew.bat") { Push-Location apps\mobile\android; cmd /c ".\gradlew.bat --stop >nul 2>&1"; Pop-Location }
foreach ($p in 'node_modules', 'apps\mobile\node_modules', 'apps\mobile\android', 'apps\mobile\modules\native-proof\android\build', 'apps\mobile\modules\vault\android\build', 'apps\mobile\modules\office\android\build', 'packages\store\node_modules', 'services\api\.venv') { $full = Join-Path $repo $p; if (Test-Path $full) { cmd /c "rmdir /s /q `"$full`""; if (Test-Path $full) { throw "Could not remove $full" } } }
& "$PSScriptRoot\install.ps1"
& "$PSScriptRoot\build-apk.ps1" -Variant pilot
if (git status --porcelain) { throw 'The clean install changed tracked files' }
