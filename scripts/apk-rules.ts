// The permissions a finished app must have and may have. One list, used by check-apk.mjs and by the PowerShell check.
const REQUIRED = ['android.permission.USE_BIOMETRIC']; // without it Android refuses the unlock prompt
export const ALLOWED = [...REQUIRED, 'android.permission.INTERNET', 'android.permission.ACCESS_NETWORK_STATE', 'android.permission.WAKE_LOCK', 'android.permission.RECEIVE_BOOT_COMPLETED', 'android.permission.FOREGROUND_SERVICE', 'android.permission.CAMERA', 'android.permission.RECORD_AUDIO', 'com.google.android.c2dm.permission.RECEIVE', 'android.permission.POST_NOTIFICATIONS']; // CAMERA: pictures are taken inside the app and stay in memory. RECORD_AUDIO: a spoken question, asked for on the first tap of the microphone, and it stays in memory too

/** One sentence per problem, or an empty list. */
export function permissionProblems(permissions: readonly string[], appId: string): string[] {
  const allowed = [...ALLOWED, `${appId}.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`];
  return [
    ...REQUIRED.filter((p) => !permissions.includes(p)).map((p) => `missing permission ${p}`),
    ...permissions.filter((p) => !allowed.includes(p)).map((p) => `unexpected permission ${p}`),
  ];
}

// Called from PowerShell: node apk-rules.ts <appId> <permission>...  Prints one line per problem.
if (process.argv[1] === import.meta.filename) {
  const [appId = '', ...permissions] = process.argv.slice(2);
  for (const line of permissionProblems(permissions, appId)) console.log(line);
}
