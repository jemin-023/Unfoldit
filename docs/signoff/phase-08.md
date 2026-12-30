# Phase 8 sign-off

**Status: built and working on the test phone. Merged to `main` on the owner's word.** vivo V2437, Android 16, 30 December 2026. Build `edb9050ffa-202612301901` for push, `3106f7c91a-202612301842` for the rest (UnfoldIt Test, public and made-up papers only). Hackathon scope: moderate tests.

## Background trials
The update server was reached over the USB cable. Autostart was left as the phone had it.

| Trial | Result |
|---|---|
| App killed (`am kill`), one release waiting | **The check ran by itself and the notice came**, at the moment the phone had cooled to 38.0 °C |
| App in the background or killed, phone warmer than 38 °C | **Nothing runs.** vivo holds back the jobs of all apps ("Restricted due to: vpt_thermal"), and even a job started by hand. Kept waiting at 38 to 41.6 °C |
| App killed, with a push hint, phone at 38.6 °C | **Notice within 3 seconds of the release**, two of two. The hint is not held back by the heat |
| Background checks switched off, then a hint | No notice |
| Force stop, two releases, then opened | Nothing before the opening. Then both |
| Notifications refused | No notice. The news is there after opening, and Settings says so |
| Notice | "Updates available to check." It names no paper. A tap opens Updates |
| Swiped away from the recent apps | **Not tried** |
| Restart of the phone | **Not tried**, the owner asked that the phone stays on |
| Autostart on compared with off | **Not tried** |

So without push, a notice on this phone can be late by as long as the phone is warm. The app says so in Settings, and it always catches up when opened. The measured time from release to notice (about 8 minutes) is the cooling time of one trial, not a promise.

## Other results
| What | Result |
|---|---|
| Two Year Test on the phone | Draft A: 62% became 65%. Draft B: the 2026 edition flagged. Later corrections of the made-up survey arrived |
| Two Year Test on the PC, both branches | Passed |
| Phase 7 chain on the PC | Passed |
| Tests on the PC | 678 app and 146 server tests pass, and types, 336 source files, Git and bundle checks |
| Demo on the phone, no update server | 9 of 9 steps |
| APK check | Passed, with push and without. No private key in the app |
| On the phone | Vault 11 of 11, native 34 of 34, reader 5 of 5 pages (again with push in the app), files 5 of 5, sample vault upgraded |
| Four times ("How fresh is this?") | Shown separately on the Updates screen |
| Ten frozen linker files | Unchanged |

## Found and fixed during the trials
- A second correction published on the same day was taken for the first one, and nobody heard of it.
- Opening the app asked for news only if the last check was six hours old. Now always, with one minute in between.
- The home screen did not show news that came in while it was open.
- Push was joined only when background checks were switched on, so a phone where they were on already never joined. Now also at the start.

## Push hints
Real hints went through Google (Firebase project `unfoldit-9bd62`) to UnfoldIt Test on the phone. A hint goes to one common topic and says only "look now". Firebase does not start itself, its data collection is off, and no address of a phone is read or kept by us. The two settings files stay outside the repository. A build without `firebase-app.json` has no push code at all, and the checks about every six hours do the work alone.

Only UnfoldIt Test is registered. The pilot app needs its own entry before it can have push.

## Differences from the plan
- The worker also saves what it fetched when only the date of the list is newer.
- The newer list format is sent only when old updates are really no longer offered, so older apps keep working.
- UnfoldIt Test listens to both topics.
- **Both review roles were played by a script.** For real use they must be two people.

## Open
- **Natural change: not yet observed.** The live connection was run once, on 30 December 2026, 13:43 to 13:44 UTC: ONS article, ONS dataset and DU admissions all answered, nothing to review. That proves only that checking works. A second check after an interval, and an address that fails, were not tried live.
- **Historical replay not done.** It needs a draft about the ONS figures that the project has never seen.
- Airplane mode was not repeated: the PC was online through this phone. The demo ran without an update server instead.
- Taken over from Phase 6: the linking bar is not met, and PDF papers cannot be compared.
- Not tested: the pilot app, other phones, push after a force stop (Android does not deliver it) or over a long time.
