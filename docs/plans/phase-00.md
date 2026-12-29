# UnfoldIt Phase 0: setup and compatibility proof (revision 3)

## Context

The specification and master plan (revision 2.1) are ready, but there is no app code. Phase 0 proves that this PC can build the app and that your Xiaomi phone can run the five risky parts: encrypted database, PDF page, share, background job and offline voice. Nothing from Phase 1 is built. I stop for your phone check. No merge, tag or push before you say it passed.

Revision 3 applies both of your readiness reviews. The scope is the same. It adds a way to read results from a signed release app, a stricter background rule, and a separate pilot app ID.

## What approving this plan allows

### 1. Clearing space on C (permanent, cannot be undone)

You asked me to clear C (0.5 to 1.35 GB free today, it moves). **The pip cache goes first, then I measure.** If C has 4 GB or more, the other nine folders are left alone. Otherwise I go down the list one at a time and stop at 4 GB. I will consider **only** these ten folders:

| Folder | Size by file name |
|---|---|
| `C:/Users/TARUN/AppData/Local/pip/cache` | 2.9 GB |
| In `C:/Users/TARUN/AppData/Local/Temp/claude/s/`: | 2.4 GB together |
| `414113175419/scratchpad/venv` and `/whl` | |
| `548339650975/scratchpad/uvcache`, `/uvc` and `/v` | |
| `211120702091/scratchpad/venv_dir` and `/rep/uvc` | |
| `265552593340/scratchpad/deck/node_modules` | |
| `670721308083/scratchpad/deck/node_modules` | |

- Your review found that many files are shared copies, so the real gain is about 4.8 GB or less.
- **Right before deleting each folder** I check that it belongs to you, that no running program uses it, that it has no links leading outside it, and that every file came from an installed package or download. A folder with edited or unknown files is skipped and reported.
- The list never grows without asking you. PDFs, images, notes, `Downloads` and `.unsloth` (Unsloth Studio, installed 26 December) are not touched.
- I measure C again afterwards. If it is still below 4 GB, I stop and ask before any heavy step. I also measure C and D after each big build step.

### 2. Downloads (all to D)

| File | Source | Size |
|---|---|---|
| Microsoft JDK 17.0.21.1 | microsoft.com | 188 MB |
| Android command line tools | dl.google.com | about 150 MB (estimate) |
| Android platform 37.0 | dl.google.com | 67 MB |
| Gradle 9.4.1 | services.gradle.org | about 130 MB (estimate) |
| Android build libraries | Google Maven, Maven Central | 1 to 1.5 GB (estimate) |
| App packages | npm registry | about 0.4 GB (estimate) |
| Python 3.13 and API packages | uv, PyPI | about 0.1 GB (estimate) |
| DU notice 27 Nov | admission.uod.ac.in | 0.69 MB |
| DU notice 15 Dec | admission.uod.ac.in | 0.26 MB |
| ONS correction, page and PDF | ons.gov.uk | not published |

Published checksums are checked where they exist. Automatic Android SDK downloads are switched off, so nothing extra arrives silently. Anything not listed, I ask first. If Google shows a new licence, you accept it, not me.

### 3. Folders and a signing key on D

`D:/UnfoldIt` (working copy), `D:/UnfoldIt-tools` (SDK, JDK, caches, temp), `D:/UnfoldIt-keys` (a **pilot** signing key I create, never in Git). Expected use is about 10 GB of 19 GB. I stop if D falls below 4 GB. The key for public release is a separate, later decision.

## Facts checked

- Expo 58.1.5 is the stable release: React Native 0.88.2, React 19.3.0, compile SDK 37, target 36, AGP 9.2.1, Gradle 9.4.1, JDK 17.
- React Native 0.88.2 names NDK 27.1.12297006, which is already on C. But AGP 9.2 defaults to **28.2.13676358**, so a module that names no NDK may ask for that. I check the generated project first. If 28.2 is really needed (748 MB), I ask you.
- NDK 27.1, CMake 3.22.1, Build Tools 36 and 37, and `adb` are **copied** from C to D (2.6 GB). Your SDK on C stays as it is.
- `expo-sqlite` 58.0.20 has a `useSQLCipher` switch. Without it, setting a key silently does nothing.
- SDK 58 shrinks release code by default, which can break native parts. So the signed release build is what counts.
- Both DU notices and both ONS links answer today. The 16 November link did not, so the archived copy is used if its contents match.

## Task list, in order

Saved as `docs/plans/phase-00.md`. Tests are written before the code they check. Small local commits go on `phase-00` only.

1. **Space and folders.** As above, then request access to the three D folders.
2. **Clone.** Clone the local repo, record source commit `05c1b09`, set `origin` to GitHub, create `phase-00`. The OneDrive copy is not changed.
3. **`.gitignore` before any commit.** Ignores only the two root zips, `/UnfoldIt_Final.zip` and `/evidence.zip`. The archived zips stay tracked. Also `.env*` (except `.env.example`), keys, `node_modules` and build output in the new code folders. The rule `UnfoldIt_Final/Sources/** -text` stays, and raw fixtures get the same rule.
4. **Tools on D.** `scripts/env.ps1` sets paths for its own window only and changes no Windows settings. `scripts/doctor.ps1` reports versions, free space and anything still writing to C.
5. **Documents.**
   - A clone does not contain the plan and review files, so I copy them all: the master plan to `docs/DEVELOPMENT_PLAN.md`, this plan to `docs/plans/phase-00.md`, and the three reviews to `docs/reviews/`. Contents are compared after copying, then relative links are repaired. Your three Phase 0 reviews (preflight, revision 2, revision 3 handoff) are saved there too, from the text you gave me here.
   - Chapters 02, 03, 05, 07, 13, 15, 17 and 18: F21 voice, three explanation levels, voice routes. Private Sarvam voice is "proposed, disabled".
   - README: the PDF is edition 1.0 and does not contain these changes.
   - `scripts/check-source-hashes.mjs` checks all 336 archived files.
6. **Skeleton.** pnpm workspace with `nodeLinker: hoisted` (shorter Windows paths) and one install script, `scripts/install.ps1`.

   | Part | Phase 0 content only |
   |---|---|
   | `packages/core` | Trial outcome type, proof status type and the gate rule (see "Acceptance logic") |
   | `packages/fixtures` | Raw files, records, validator |
   | `apps/mobile` | Four tabs and the proof screen |
   | `services/api` | FastAPI `/health` and test, with its own `pyproject.toml` |
   | `services/review` | Placeholder staff page and test |

7. **Fixtures.**
   - Each record has address, fetch date, SHA-256, size and origin (`downloaded`, `archived`, `seeded`).
   - ONS keeps supervisors 62% to 65% and overall 62%.
   - National rule: applicability `unresolved`, selected amount empty. The 80% and 90% alternatives from chapter 04 sit in a separate `conditionalAlternatives` field. A test rejects any claimed entitlement and allows the alternatives.
   - If a notice cannot be downloaded, a known archived PDF is used and labelled as fallback. The missing file is reported as not tested.
8. **App.** Home, Cases, Updates, Settings with short empty states in the spec colours. The proof screen opens from Settings. Three app IDs, so they never overwrite each other: `com.unfoldit.app.pilot` (your check), `com.unfoldit.app.debug` (coding) and `com.unfoldit.app.selftest` (my automatic runs, same release settings). `com.unfoldit.app` stays unused for the public app, because that will have its own signing key and Android will not update across keys.
9. **Native proofs.** A small Kotlin module, `apps/mobile/modules/native-proof`, plus `expo-sqlite`. Pass rules are in the next section.
10. **Build, then pin.** Save a provisional lock file and dependency report. Build debug, then signed release for `arm64-v8a`. Only after the self-test proofs pass, finalise exact versions and lock files, then repeat a clean release build **from the locks**. That build is the one you check. If SDK 58 cannot pass, I show you the error before trying SDK 57.
11. **Phone and sign-off.** As in "Phone order" below.

## Pass rules, on the signed release APK

| Proof | Pass | Not a pass |
|---|---|---|
| Encrypted database | Cipher support confirmed **before** writing. A fresh random marker is written and all handles closed. A new connection with the right key reads it. A new connection with a wrong key fails on a real read with the "not a database" error. Marker absent from the database, journal and WAL files | An already open connection, only a missing header, or any other error |
| PDF page | Page 1 of the 15 Dec notice drawn offline, with file hash and page number recorded. Not blank, and its heading and 20 December date match a reference image. You see them too | Placeholder, wrong page, solid colour |
| Share | Two separate passes: app closed, and app open. The file hash equals the public test notice. After Cancel and reopening, no staged copy or case remains. Only PDF sharing is offered, so text is not claimed | One successful share alone |
| Background job | See "Background job rule" below. Two trials needed: normal background, and after an ordinary process kill | Finished after reopening, interrupted, or from another run |
| Offline voice | In airplane mode, one public sentence is spoken by a chosen local voice. You confirm you heard it. Language recorded | A voice list alone, or "speech finished" without a listener. A broken player or crash blocks the phase. Only if no usable offline voice exists, it shows "unavailable" with readable text, which is allowed. This does not approve any voice for private documents |

If the 15 December file is missing, a labelled other PDF with its own reference image and hash can prove rendering. The 15 December check then stays "not tested".

**Background job rule**
- One local job, no network, 30 second minimum delay, unique work ID. Times use the phone's elapsed clock within one boot, so changing the clock cannot affect them.
- Pass order: queued, UI left, job started, job finished, app opened again.
- The **first** return time is saved once and never replaced. Returning before the job finishes marks that trial `interrupted`. It can never pass. A new trial gets a new ID and a longer wait.
- In my runs I watch from outside with `adb` job status, without opening the app. If 15 quiet minutes pass without a finish, the trial is `blocked` with its reason. That is our test limit, not an Android promise.
- Force stop is a separate recorded test, not part of the pass. A result that needed changed phone settings is recorded separately.

The database proof uses throwaway data and a random key in Android's secure storage. The background job never touches it. The real vault key design stays in Phase 2.

## Acceptance logic (from your revision 3 handoff)

Three things are kept apart, in `packages/core`, with one set of tests:
- **Trial outcome:** `pending`, `passed`, `interrupted`, `blocked`. Each try has its own ID and keeps its first return time for good.
- **Proof status:** `pass`, `pending`, `blocked`, `unavailable`. An interrupted try leaves the proof `pending` until a new try passes. `unavailable` is only for offline voice with a readable fallback.
- **Phase sign-off:** needs a valid report **and** your own confirmation. One app's results never fill gaps in another's.

| Test case | Must give |
|---|---|
| App reopened before the job ends, job ends on screen, app closed again | Interrupted, never passes |
| New try, new ID, correct order | Counts. Old try stays in history |
| Only the normal background trial passed | Process kill check still outstanding |
| The two trials come from different app IDs | Stored separately, never joined |
| Yesterday's report, correct APK hash | Rejected unless this session's code matches and the report is unused |
| Voice engine says finished, nobody confirmed | Listener check still outstanding |
| No local voice, readable text | `unavailable` allowed. A crash or broken player blocks |
| Phone restarted during a trial | Timing invalid, new trial needed |

- **Session code:** made on the PC and saved with the APK hash **before** installing. It is typed in after the first open and included in the report, so the script never learns the expected code from the report itself. It proves freshness, not that the phone is genuine.
- **Report file name** is unique per session. If Android adds a number to the name, the contents still decide.

## Automatic checks

- **Run at the same time:** from the root `pnpm typecheck` and `pnpm test` (including source hashes); from `services/api` `uv run pytest`.
- **Getting results out of a signed app:** `adb` cannot read private files of a non-debuggable app, so nothing depends on that.
  1. On install, `scripts/device-proof.ps1` writes a manifest on the PC for each app: SHA-256 of the finished signed APK, certificate fingerprint, app ID, build ID and version code.
  2. The proof screen makes one report per run: new run ID, app ID, build ID, hash of the installed APK, times, each subtest result and a short reason code. It holds no file names, document text, serials, keys or logs.
  3. **Export proof report** opens Android's normal save window and saves to Downloads. My self-test taps through this by UI automation.
  4. The script copies the report and checks it against that app's manifest and run ID. Missing subtests, an old or already used report, a proof that is still pending, or a different APK all fail. An interrupted trial kept in the history does not fail a report that also holds a valid later trial.
  5. The proof and export screens are behind a pilot build setting. A test confirms that a public build does not contain them.
- **APK check:** merged manifest and permissions, certificate fingerprint, JavaScript bundle and SQLCipher library inside, only `arm64-v8a`, not debuggable. Cloud backup and phone-to-phone transfer rules are checked separately.
- **Git check:** fails on any staged or tracked key, `.env` or root zip. A clean `.env.example` and the archived zips are allowed. Ignored local files are listed by name only, never their contents. `UnfoldIt_Final/Sources` must be unchanged.

## Phone order

**From you first:** in **Settings, About phone**, tap the OS version seven times. In **Developer options**, turn on **USB debugging** and **Install via USB** (Xiaomi may ask for a Mi account and SIM). Connect the cable and accept the message.

1. I run everything on the `.selftest` app, including its own first open in airplane mode.
2. Battery and startup settings stay **as they are now**. Only if the background job fails do I ask you to try Autostart or "No restrictions". Both results are recorded, the sign-off says if the change was needed, and the setting is put back afterwards.
3. I put the public test notice in Downloads and install the final app **without opening it**, so your first open is a real first open. If `com.unfoldit.app.pilot` is already on the phone, I stop and ask.

**Your phone check:**

| Step | Expected |
|---|---|
| 1. Turn on airplane mode, unplug the cable, open UnfoldIt | The app opens |
| 2. Tap all four tabs | Each opens |
| 3. Settings, Proof screen, Run | Database shows **pass**. You see the DU notice with 20 December, PDF shows **pass** |
| 4. Tap Play voice | You hear the sentence, or see "unavailable" with the text |
| 5. Close UnfoldIt. In Files, Downloads, share the test notice to UnfoldIt | "Closed" share shows **pass** |
| 6. Go Home with UnfoldIt still open and share it again. Then share once more and tap Cancel | "Open" share shows **pass**, and nothing is kept after Cancel |
| 7. Tap Start background job, leave the app and do not open it for 5 minutes, then reopen | **Pass**, finished before you reopened. If it says "interrupted", start a new one and wait 15 minutes |
| 8. Tap Export proof report and save it in Downloads | "Saved" |

4. After your check, you reconnect the cable and type the short session code I show you into the proof screen. On this same app I run the background trial after a process kill, keeping your first results. Then the report is exported again and checked against this same APK.

`docs/signoff/phase-00.md` records source commit, build and APK hashes, phone model, Android version, original settings, one row per proof, failures and limits. Automatic results and what you saw or heard are kept in separate columns. It has no serial number, private file name, raw log or secret. Your sign-off line stays blank until you say it passed.

Any failure in steps 1 to 3 or 5 to 8, or broken voice in step 4, blocks the phase and is fixed here. Merge, tag, push and Phase 1 are separate steps after your word.
