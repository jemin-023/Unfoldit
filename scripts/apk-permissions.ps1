# The permissions a finished app must have and may have. Prints one line per problem, or nothing.
function Find-PermissionProblems([string[]]$Permissions, [string]$AppId) {
  $required = @('android.permission.USE_BIOMETRIC')  # without it Android refuses the unlock prompt
  $allowed = $required + @('android.permission.INTERNET', 'android.permission.ACCESS_NETWORK_STATE', 'android.permission.WAKE_LOCK', 'android.permission.RECEIVE_BOOT_COMPLETED', 'android.permission.FOREGROUND_SERVICE', "$AppId.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION")
  foreach ($p in $required) { if ($p -notin $Permissions) { "missing permission $p" } }
  foreach ($p in $Permissions) { if ($p -notin $allowed) { "unexpected permission $p" } }
}
