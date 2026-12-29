# Dot-source this file: . ./scripts/env.ps1
# It points every tool at drive D for this window only. No Windows setting is changed.
$tools = if ($env:UNFOLDIT_TOOLS) { $env:UNFOLDIT_TOOLS } else { 'D:\UnfoldIt-tools' }
if (-not (Test-Path $tools)) { throw "Tools folder not found: $tools" }

$jdk = Get-ChildItem "$tools\jdk" -Directory -Filter 'jdk-17*' | Sort-Object Name | Select-Object -Last 1
if (-not $jdk) { throw "JDK 17 not found under $tools\jdk" }

$env:JAVA_HOME = $jdk.FullName
$env:ANDROID_HOME = "$tools\sdk"
$env:ANDROID_SDK_ROOT = "$tools\sdk"
$env:ANDROID_USER_HOME = "$tools\android-home"
$env:GRADLE_USER_HOME = "$tools\gradle"
$env:UV_CACHE_DIR = "$tools\uv-cache"
$env:UV_PYTHON_INSTALL_DIR = "$tools\python"
$env:UV_PYTHON_PREFERENCE = 'only-managed'
$env:npm_config_cache = "$tools\npm-cache"
$env:pnpm_config_store_dir = "$tools\pnpm-store"
$env:pnpm_config_cache_dir = "$tools\pnpm-cache"
$env:pnpm_config_state_dir = "$tools\pnpm-state"
$env:XDG_CACHE_HOME = "$tools\cache"
$env:TEMP = "$tools\temp"
$env:TMP = "$tools\temp"
$env:EXPO_NO_TELEMETRY = '1'
$env:NODE_COMPILE_CACHE = "$tools\cache\node"
foreach ($d in $env:ANDROID_USER_HOME, $env:TEMP, $env:XDG_CACHE_HOME) { New-Item -ItemType Directory -Force $d | Out-Null }
if ($env:PATH -notlike "$($env:JAVA_HOME)\bin*") {
  $env:PATH = "$($env:JAVA_HOME)\bin;$tools\sdk\platform-tools;$env:PATH"
}
