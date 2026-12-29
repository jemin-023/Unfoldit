# Phase 2 sign-off

**Status: waiting for the user's phone check. Not merged, tagged or pushed.**

## Build

| Item | Self-test app | Pilot app |
|---|---|---|
| App ID | `com.unfoldit.app.selftest` | `com.unfoldit.app.pilot` |
| Source commit | SELFTEST_COMMIT | PILOT_COMMIT |
| Build ID | SELFTEST_BUILD | PILOT_BUILD |
| APK SHA-256 | SELFTEST_SHA | PILOT_SHA |
| Certificate SHA-256 | `61e87509db3af57cada1e6488c51f0be18758652b566f521b31e5bbc8546bd89` | the same |

CHECKS_LINE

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

PROOFS_TABLE

## Failed on the way, and what changed

- **An early build stopped** because drive D fell below 4 GB. The user freed space.
- **The first kill test proved nothing:** its text was so slow to link that the app was stopped before anything was saved. It now uses a realistic text and starts only after a case was saved.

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

Name and date:

Result:
