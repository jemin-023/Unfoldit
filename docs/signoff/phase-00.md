# Phase 0 sign-off

**Status: not signed off.** Fields marked "not run" have no result yet.

## Build

| Item | Self-test app | Pilot app |
|---|---|---|
| App ID | `com.unfoldit.app.selftest` | `com.unfoldit.app.pilot` |
| Source commit | `8333787dc9` | `78f39db770` |
| Build ID | `8333787dc9-202612292201` | `78f39db770-202612292240` |
| APK SHA-256 | `40d0361a44055b192c3eaa114b8ec39a86839d1c3d59ee7345ca71949c27e100` | `744af3ad55eba20ff379736c0e0f0b110970ef273284cda0cc752aab2c13b498` |
| Certificate SHA-256 | `61e87509db3af57cada1e6488c51f0be18758652b566f521b31e5bbc8546bd89` | `61e87509db3af57cada1e6488c51f0be18758652b566f521b31e5bbc8546bd89` |

Started from commit `05c1b09`. Phone and settings are listed under the background trials.

The pilot app was built after removing all installed packages and installing again from the lock files.
On that source, typecheck, 55 JavaScript tests, 2 API tests, the 336 file source check, the Git check, the public build check and the APK check all passed.

## Proofs

Automatic results and what the user saw or heard are separate. One app's result never fills a gap in the other.

| Proof | Self-test, automatic | Pilot, automatic | User saw or heard |
|---|---|---|---|
| First open in airplane mode | Pass | not applicable | not run |
| Four tabs | Pass on an earlier build, not repeated on this one | not applicable | not run |
| Encrypted database | Pass, 5 of 5 | not run | not applicable |
| PDF page, 20 December visible | Pass, 6 of 6 | not run | not run |
| Share, app closed | Pass | not run | not run |
| Share, app open | Pass | not run | not run |
| Cancel leaves nothing | Pass | not run | not run |
| Background job, normal | Pass, default settings | not run | not run |
| Background job, after process kill | **Pass only with Autostart on.** Blocked with default settings | not run | not applicable |
| Background job, after force stop (recorded only) | Did not run until the app was opened, as Android intends | not applicable | not applicable |
| Offline voice | Played fully in airplane mode, en-IN. No listener yet | not run | not run |

## Background trials on the self-test app

Phone: Redmi Note 14 5G, Android 16, HyperOS 3. Autostart off and battery setting unchanged, as the owner uses it.

| Trial | Settings | Result |
|---|---|---|
| Normal background | default | Pass, finished before the app was reopened |
| After process kill, first try | default | Interrupted. The phone pre-started the app after 5.5 minutes, with the job still waiting |
| After process kill, second try | default | **Blocked.** 15 undisturbed minutes, job still in Android's list, app never started |
| After process kill, third try | **Autostart on**, battery setting unchanged | Pass. Android started the app for the job 38 seconds after the kill, with no screen open |
| After force stop | Autostart on | Job did not run until the app was opened. Recorded only |

Two earlier builds showed "pass" for the process kill and force stop trials. Both were false: opening the app had started the job. The rule, the build and the watcher were corrected, and those results are not used.

## Pilot app, first check on 29 December 2026

The user reported that all steps passed. The app's own record, read afterwards on the same installed APK, shows less. It was opened once, for 46 seconds.

| Step | App's record |
|---|---|
| Encrypted database | Pass, 5 of 5 |
| PDF page | Pass, 6 of 6 |
| Normal background job, default settings | Pass. The next opening was by the test script, not the user |
| Voice | Not played |
| Share, app closed, app open, and Cancel | Nothing received |
| Export proof report | No report in Downloads |

These steps stay open until the app records them. The user's sign-off is still blank.

## Known limits

- This phase uses throwaway test data. The real vault key is designed in Phase 2.
- The Android voice flag shows only that a voice says it needs no network. It does not approve a voice for private documents.
- Fifteen minutes is our own limit for the background job. Android does not promise a time.
- The proof screen is left out of public JavaScript. The native test module must also be removed before any public build.
- The app has the internet permission, which later phases need. Phase 0 makes no network request of its own.

## User sign-off

Name and date:

Result:
