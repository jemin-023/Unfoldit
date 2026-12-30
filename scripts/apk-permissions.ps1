# The permissions a finished app must have and may have. Prints one line per problem, or nothing.
# The list itself lives in apk-rules.ts, so that Windows and Linux builds use the same one. (Not tested on Windows.)
function Find-PermissionProblems([string[]]$Permissions, [string]$AppId) {
  node "$PSScriptRoot\apk-rules.ts" $AppId @Permissions
}
