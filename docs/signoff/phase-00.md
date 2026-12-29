# Phase 0 sign-off

**Status: not signed off.** Fields marked "not run" have no result yet.

## Build

| Item | Self-test app | Pilot app |
|---|---|---|
| App ID | `com.unfoldit.app.selftest` | `com.unfoldit.app.pilot` |
| Source commit | not run | not run |
| Build ID | not run | not run |
| APK SHA-256 | not run | not run |
| Certificate SHA-256 | not run | not run |

Started from commit `05c1b09`. Phone and settings are listed under the background trials.

## Proofs

Automatic results and what the user saw or heard are separate. One app's result never fills a gap in the other.

| Proof | Self-test, automatic | Pilot, automatic | User saw or heard |
|---|---|---|---|
| First open in airplane mode | not run | not applicable | not run |
| Four tabs | not run | not applicable | not run |
| Encrypted database | not run | not run | not applicable |
| PDF page, 20 December visible | not run | not run | not run |
| Share, app closed | not run | not run | not run |
| Share, app open | not run | not run | not run |
| Cancel leaves nothing | not run | not run | not run |
| Background job, normal | not run | not run | not run |
| Background job, after process kill | not run | not run | not applicable |
| Background job, after force stop (recorded only) | not run | not applicable | not applicable |
| Offline voice | not run | not run | not run |

## Background trials on the self-test app

Phone: Redmi Note 14 5G, Android 16, HyperOS 3. Autostart off and battery setting unchanged, as the owner uses it.

| Trial | Settings | Result |
|---|---|---|
| Normal background | default | Pass, finished before the app was reopened |
| After process kill, first try | default | Interrupted. The phone pre-started the app after 5.5 minutes, with the job still waiting |
| After process kill, second try | default | **Blocked.** 15 undisturbed minutes, job still in Android's list, app never started |

Two earlier builds showed "pass" for the process kill and force stop trials. Both were false: opening the app had started the job. The rule, the build and the watcher were corrected, and those results are not used.

## Known limits

- This phase uses throwaway test data. The real vault key is designed in Phase 2.
- The Android voice flag shows only that a voice says it needs no network. It does not approve a voice for private documents.
- Fifteen minutes is our own limit for the background job. Android does not promise a time.
- The proof screen is left out of public JavaScript. The native test module must also be removed before any public build.
- The app has the internet permission, which later phases need. Phase 0 makes no network request of its own.

## User sign-off

Name and date:

Result:
