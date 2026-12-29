# 12 · Mobile harness

[All chapters](../README.md) · [References](../References.md) · [PDF](../UnfoldIt_Application.pdf#page=30)

## What runs on the phone

> Persistence comes from saved work, source history and checkpoints. The operating system can stop the app between any two steps.

| Event | Android first | iOS equivalent |
| --- | --- | --- |
| File arrives | ACTION_SEND or document picker. Copy only the selected file into protected staging. Check URI grant duration. | Share extension or document picker. Transfer a short-lived protected file reference in an App Group. End extension work quickly. |
| Camera opens | CameraX analysis with a bounded queue. Drop superseded preview frames and close every image. | Vision text regions and camera capture. Record orientation and normalized coordinates before highlighting. |
| A hint arrives | FCM and one unique WorkManager catch-up job per bundle. Reserve high priority for legitimate time-sensitive visible messages. | APNs background notification as an opportunity. Submit a BGTaskScheduler request and handle expiration. |
| App resumes | Pull missing ranges, revalidate file grants, check lock and run pending work. | Same protocol. Reopen protected files only when accessible. Do not depend on an extension remaining alive. |
| User refuses | Keep file picker, paste, manual dates and in-app updates available. | Same. Ask again only in the context of a requested action. |

Android periodic work has a minimum interval of 15 minutes and remains subject to scheduling, battery restrictions and Doze. Apple can delay or drop a background notification. An earliest start is not a reservation. Never present exact detection or delivery times as guaranteed. [G61](<https://developer.android.com/reference/androidx/work/PeriodicWorkRequest>) [G62](<https://firebase.google.com/docs/cloud-messaging/android-message-priority>) [G63](<https://developer.apple.com/documentation/UserNotifications/pushing-background-updates-to-your-app>) [G64](<https://developer.apple.com/documentation/backgroundtasks/bgtaskrequest/earliestbegindate>) [M36](<https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started/define-work>) [M37](<https://developer.android.com/training/monitoring-device-state/doze-standby>) [M40](<https://developer.apple.com/documentation/UserNotifications/pushing-background-updates-to-your-app>) [M41](<https://developer.apple.com/documentation/backgroundtasks/bgtaskrequest/earliestbegindate>)

> Capture and lifecycle references · [G67](<https://developer.android.com/media/camera/camerax/analyze>) [G68](<https://developer.apple.com/documentation/vision/vnrecognizedtext/boundingbox%28for%3A%29>) [G69](<https://developer.android.com/topic/architecture/data-layer/offline-first>) [G70](<https://developer.android.com/develop/ui/compose/sharing/receive>) [G71](<https://developer.apple.com/documentation/technologyoverviews/app-extensions>) [G72](<https://developer.apple.com/documentation/xcode/configuring-app-groups?changes=l__1>) [M29](<https://developer.android.com/training/data-storage/shared/documents-files>). No Accessibility Service to operate other applications or scrape private activity. [G75](<https://support.google.com/googleplay/android-developer/answer/10964491?hl=en-GB>)


## Stop and resume without losing the case

### Native bridge contract

```text
stageInput(grant, caseId) → stagingId, pages, warnings
schedulePull(bundle, constraints) → workId
readAuthorizedBatch(vaultSession, cursor, limit) → events
commitBatch(expectedRevision, events, effects, cursor) → checkpoint
cancel(workId) → stopped | alreadyFinished | reconcile
```

Pass opaque handles through the UI bridge where possible. Stream selected pages from protected storage. A device lock invalidates the session, clears previews and stops protected reads. Unattended jobs may retrieve public changes. A generic “Updates available to check” is allowed only by preference. A personal alert waits for an authorized match.

### Interruption tests

| Interruption | Required behavior on resume |
| --- | --- |
| Killed after download | Validate version, length and integrity. Resume staged chunks or discard a partial file. Preserve the last committed cursor. |
| Killed during evaluation | Roll back the transaction or read its completed checkpoint. Run conflict detection on any simultaneous manual edit. |
| Airplane mode or provider failure | Open a dated local result. Keep pending changes visible. Retry reads with capped backoff and jitter. Do not infer success from an empty error response. |
| Permission withdrawn | Stop the provider job, clear temporary grants and reconnect only by user choice. Preserve prior evidence under its retention settings. |
| Revision, account or device changed | Recheck device authorization before network writes. Invalidate stale jobs, approvals and queued previews. Keep independent user changes for review. |

> On OS expiration, persist the last completed unit before reporting task completion. Reschedule incomplete work. Test forced closure, reboot before unlock, no push permission, low storage, time-zone changes and two offline devices editing one sentence.


## Budget the work, then measure it

### Compute once for a shared source

In an illustrative workload, 10,000 users follow 30 sources each, overlapping across 3,000 unique sources. Four checks a day would make 1.2 million individual checks or 12,000 shared checks. If 2% change and a fifth require inference, 48 jobs at 2,000 input and 250 output tokens consume 96,000 input and 12,000 output tokens. Actual spend includes source licenses, storage, bandwidth, retries, verification and human review.

### Choose a delay the user can understand

| Simulated policy | Sessions / median delay | Outcome |
| --- | --- | --- |
| Hints only | 994 / incomplete | Missed 346 of 1,400 events. |
| Every 15 minutes | 576 / 8 min | Recovered all in this simulation. |
| Hourly | 144 / 35 min | Better typical delay, more wake-ups. |
| Every six hours | 24 / 215 min | Low activity. |
| Once a day | 6 / 819 min | Suitable only for slow changes. |
| Six hours plus urgent hints | 68 / 90 min | Proposed balanced starting point. |
| Hourly plus urgent hints | 188 / 29 min | Optional active cases. |

The lab modeled seven days, a day offline and 10% hint loss. Both hybrid policies had a 1,009-minute 95th percentile. These are simulated opportunities, not OS behavior. A server can classify public urgency but cannot know personal relevance from a sealed vault.

### Power governor

Batch transfers and defer backfill, embeddings and OCR indexing to charging and unmetered periods. Under thermal or memory pressure stop optional work. Measure incremental power against the same idle workload. A proposed daily allowance of 0.5 percentage points on 15 Wh equals 270 J. Instrument real devices before choosing defaults. [M4](<https://scispace.com/papers/energy-efficient-batch-scheduling-for-background-network-3t9oqvtzp2?utm_source=chatgpt&utm_medium=tool>) [M11](<https://arxiv.org/html/2403.12844v1>) [M15](<https://www.microsoft.com/en-us/research/publication/optimizing-background-email-sync-on-smartphones/>) [M43](<https://developer.android.com/topic/performance/benchmarking/macrobenchmark-metrics>) [M44](<https://developer.apple.com/documentation/xcode/analyzing-your-app-s-battery-use>) [M46](<https://developer.android.com/topic/performance/memory/manage-app-memory>)
