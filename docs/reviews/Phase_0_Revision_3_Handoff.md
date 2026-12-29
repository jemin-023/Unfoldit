# UnfoldIt Phase 0, revision 3 — implementation handoff

**Plan review complete. Phase 0 execution and phone acceptance remain open.** Keep revision 3 as written and use the implementation decisions below when building the proof runner. The plan now addresses both issues from the [revision 2 review](UnfoldIt_Phase_0_Revision_2_Review.md). A signed release can export a limited report, and an early return ends the original background trial permanently. The pilot has its own application ID.

## One source of truth for acceptance

The core type in line 77 lists four proof states. Line 108 also requires an interrupted attempt. Keep two separate fields.

- **Trial outcome** — pending, passed, interrupted or blocked. Each attempt has a unique ID. Preserve its first foreground return, even after a later retry succeeds.
- **Proof status** — pass, pending, blocked or unavailable. A required background trial interrupted by the user leaves the overall proof pending until a new valid trial completes. Unavailable is allowed only for missing usable offline speech with a verified readable fallback.
- **Phase sign-off** — the device report is only part of acceptance. A valid report cannot supply the user's confirmation, and a previous app variant cannot fill in missing results on a different build.

### Test cases for the proof runner

| Event | Required outcome |
| --- | --- |
| The app returns before the job finishes. It finishes while the screen is open. | Trial interrupted. Reject this trial even if the app is subsequently closed again. |
| The user starts a new attempt with a new ID and the correct event order. | Count the new attempt. Preserve the interrupted one in history. Do not reject an otherwise valid report just because it retains retry history. |
| The only successful trial is ordinary background operation. | The process-death check remains outstanding. Force-stop is a separate observation. |
| The two trials come from different application IDs. | Store results separately. Never claim both were performed on the same APK. |
| A report from yesterday has the correct APK hash. | Reject it unless the current pre-recorded session ID matches and the report is unused. |
| The offline engine reports completion without an audible confirmation. | Automated playback evidence only. Listener confirmation remains outstanding. |
| No local voice is available and the fallback is readable. | Voice may be unavailable. A crash or a broken playback path remains blocking. |

## Assign each observation to the right run

1. **Before installation** record a fresh session ID on the PC alongside the exact signed APK hash, package, certificate, build and version. Pass the session ID into the proof screen after the untouched first launch, for example by entering a short displayed code. Have the app include that value in its report. Do not accept an expected ID learned only from the report being validated. This checks freshness, not device attestation.
2. **Self-test** can establish automated playback completion, PDF rendering, receipt of both shares, and normal and process-death worker trials. Do not require a microphone or treat UI automation as a human listener. Enable the diagnostic UI in both self-test and pilot variants. Keep it absent from public builds.
3. **Pilot** starts with the user's unplugged first open. The phone checklist explicitly runs ordinary background work only. If both trials are required on the pilot APK, complete the process-death trial after reconnection on that same APK, then export and validate the additional evidence. Preserve the first-launch results. The user confirms the visible date and audible sentence or readable fallback.
4. **Export** with a unique filename per session. Validate the actual report contents against the pre-recorded host manifest. The Android save dialog may append a number when a name already exists. [Android document creation](https://developer.android.com/training/data-storage/shared/documents-files)
5. **Timing** uses elapsed time within one boot. A reboot invalidates the timing comparison. The 30-second wait is a minimum. Fifteen minutes is the team's observation limit. [Android elapsed time](https://developer.android.com/reference/android/os/SystemClock) · [WorkManager scheduling](https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started/define-work)

## Local preflight

The source checkout remains at `05c1b09` on main. All 336 archived files matched their recorded SHA-256 values. The source checkout contains the three untracked development reviews. The master plan, this phase brief and the two prior Phase 0 reviews are outside that checkout. Account for all seven inputs when preparing the separate working copy.

The last check found about 1.19 GiB free on C and 19.31 GiB on D. None of the proposed D directories existed. The configured Java executable was missing. Android platforms 36 and 36.1 and Build Tools 37.0.0 were present. Android platform 37 was absent. Expo SDK 58 specifies compile SDK 37. [Expo version table](https://docs.expo.dev/versions/v58.0.0/)

**Current status** — C is below the plan's four-gigabyte threshold. No cleanup was authorized by this review. No packages were installed, no signing key or APK was created, no phone was accessed, and no repository change was made. The actual storage, build, device and user sign-off gates remain open.
