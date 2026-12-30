# Phase 2 sign-off

**Status: signed off by the user on 30 December 2026.**

## Build

| Item | Self-test app | Pilot app |
|---|---|---|
| App ID | `com.unfoldit.app.selftest` | `com.unfoldit.app.pilot` |
| Source commit | `f07e9ff3bd` | `7f0614d32b` |
| Build ID | `f07e9ff3bd-202612300524` | `7f0614d32b-202612300539` |
| APK SHA-256 | `a8f28f8be76a023d2c151b64838972439acf3de1c6735347df19db46828243f4` | `e8f5d37feebf68eb8ea757d20a348b8645b7afe93d7d5670992af5ce3ef4ac93` |
| Certificate SHA-256 | `61e87509db3af57cada1e6488c51f0be18758652b566f521b31e5bbc8546bd89` | the same |

The pilot app was built after removing all installed packages and installing again from the lock files. On that source, typecheck, 264 JavaScript tests, 2 API tests, the 336 file source check, the Git check, the bundle check and the pilot APK check passed.

The pilot has one change that the self-test app does not: a cancel while a case is being saved leaves no case. That change was tested on the PC only.

## What was built

- **Encrypted vault.** A random vault key, wrapped by an Android key. With app lock on, it is wrapped by a key that needs your fingerprint or phone PIN every time, and by a recovery code.
- **Saved cases.** Every change is a new version, and History shows each result as it was shown then.
- **Home, Cases, Add and the case screen** with Answer, Evidence, Plan and History, in English and Hindi.
- **Exact lines.** All 60 lines of the three DU notices are typed in, with their place on the page and a plain meaning in both languages.
- **An unread date no longer gives a wrong answer.** On the page with the made-up cover, the app says more evidence is needed and shows no percentage.
- **Link choices belong to one place in the text.** Yes A, Yes B, No B leaves nothing confirmed, "Reset link" goes back to not sure, and the same sentence elsewhere is not touched.
- **The linker is unchanged.** A test compares the ten frozen files with `freeze-9.json` and with commit `002b6c1`.

## Proofs on the phone

Self-test app, Redmi Note 14 5G, Android 16, HyperOS 3, 30 December 2026.

Each row passed. Some rows were run on earlier builds of the same day, before small later changes to labels, page order and scripts.

| Check | Result |
|---|---|
| Keys: published derivation values, changed bytes, wrong code, a crash after each step | 21 of 21 |
| Lock trial by the user: fingerprint, cancel, PIN, simulated key loss, recovery code, lock off | Passed |
| Database on Android's SQLCipher: Hindi search, odd input, secure delete, rollback, simulated full storage, wrong key, newer version, closing | 11 of 11 |
| App stopped twice while saving | Every saved case whole |
| Date change, "what if", source line, History, old version, Plan, force stop | Passed |
| Covered page | Passed, after one fix (below) |
| Yes, No, Reset link and a repeated sentence, each after a restart | Passed |
| Search, delete, unfinished text, Cancel | Passed |
| A made-up marker in the app's files and the phone log, with a planted control | Not found, control found |
| Recent-apps picture | Blank |
| Hindi at 200% text: Home, Add, page review, case views, ONS draft, top of Settings | Nothing cut off |
| Traffic, from Android's counters for this app since the phone started (17 hours, all of this day's use, Wi-Fi on) | Received 0, sent 0. A control request was then counted (6,532 and 1,655 bytes) |

Zero bytes supports only "no traffic seen in that time".

**Older screens:** the Engine check screen opens and the four tabs work. Its answers and the Phase 0 proof screen were not read again on the phone, because the scripts lost their place there. Their logic is covered by the PC tests.

## Failed on the way, and what changed

- **An early build stopped** because drive D fell below 4 GB. The user freed space.
- **The first kill test proved nothing:** its text was so slow to link that the app was stopped before anything was saved. It now uses a realistic text and starts only after a case was saved.

- **Figures beside "needs evidence".** On the covered page the national rule still showed "80% or 90%". Now no percentage is shown when there is no answer.
- **The long traffic run stopped halfway,** because the script did not find a field. It was replaced by one reading of Android's running total, which covers more.
- Several script faults (scrolling too far, typing "62%%") looked like app failures at first.

## Known limits

- **Very dense text is slow.** Normal text is fast (60 figures: 1.0 seconds to link, 0.3 seconds to save). One paragraph with 240 figures and no source did not finish in 18 seconds, and the app does not react while it works. The linker is frozen, so this was not changed. While it works, an Android cover keeps the old screen hidden if the app is left.
- **The database key is in memory while the vault is open.** The database library takes it from JavaScript, so it cannot be wiped for certain.
- **The recovery code is not a backup.** A lost phone or a removed app means lost cases until Phase 10.
- **Deleting is not physical erasure.** The app removes the data and its search entries. It cannot promise what the phone's storage chip keeps.
- **Face unlock on this phone cannot open the vault.** Android rates it as weak. Fingerprint and PIN work.
- The keyboard's own memory and the clipboard are outside the app's control. Settings says so.
- Search finds whole words only, so "वापस" does not find "वापसी".
- The linker does not read texts that are mainly in Hindi. The app is in Hindi, but that is not the same thing.
- Passing this phase shows that cases are saved and that the user controls the review. **It does not show reliable automatic linking on any paper.**

## Not tested

- **The locked screens of the finished app by script.** The user checks them in step 10. That a closed database refuses reads was tested on the phone, and quick unlocking was tested on the PC.
- Hindi at 200% on the pasted-text screens, the lower part of Settings, and the unlock and code screens.
- Sharing a PDF into the app. Its temporary copy is now encrypted, but the share steps were not repeated.
- **Real removal of the phone's screen lock, and changed fingerprints.** No spare phone or virtual phone was available. Loss of the key was simulated by deleting it.
- **"Authentication unavailable" on a real phone.** It was tested with a stand-in only.
- **Android 10 and older, and any other phone model.** App lock needs Android 11.
- A phone that is really full. The full state was simulated with a size limit on the database.
- The owner's review file and baseline probe were not supplied, so nothing was compared with them. See [phase-02-inputs.md](../reviews/phase-02-inputs.md).
- TalkBack was not used by a person. Labels were checked from the screen's own description.

## Before any public release

- The DU notices and the ONS example are now part of the app. Whether those files may be published has to be settled in Phase 14.
- The native test module is still in every build. The public JavaScript has no check or proof screens.

## User sign-off

Name and date: Tarun Ahuja, 30 December 2026

Result: The 13-step phone check on the pilot app passed, as reported by the user. Given in chat: "Yes, all passed", after being told what was not tested and the known limits.
