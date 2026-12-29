# Makes the pilot signing key once, outside the repo. It is not the key for public release.
param([string]$Folder = 'D:\UnfoldIt-keys')
$ErrorActionPreference = 'Stop'
. "$PSScriptRoot\env.ps1"
$store = "$Folder\pilot.p12"; $props = "$Folder\signing.properties"
if ((Test-Path $store) -or (Test-Path $props)) { "Pilot key already exists in $Folder"; return }
$bytes = New-Object byte[] 24
[Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
$env:PILOT_PASS = ([BitConverter]::ToString($bytes) -replace '-').ToLower()
& keytool -genkeypair -storetype PKCS12 -keystore $store -alias pilot -keyalg RSA -keysize 3072 -validity 10000 -dname 'CN=UnfoldIt pilot' -storepass:env PILOT_PASS -keypass:env PILOT_PASS
if ($LASTEXITCODE) { throw 'keytool failed' }
[IO.File]::WriteAllText($props, "storeFile=$($store -replace '\\','/')`nstorePassword=$env:PILOT_PASS`nkeyAlias=pilot`n")
Remove-Item Env:PILOT_PASS
"Pilot key created in $Folder. Keep a copy somewhere safe."
