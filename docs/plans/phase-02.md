# UnfoldIt Phase 2 — encrypted vault and case screens (revision 2)

> Companion to master plan revision 2.1. The engineering review (`UnfoldIt_Phase_2_Plan_Review.md`) and baseline probe (`UnfoldIt_Phase_2_Baseline.mjs`) were not on this PC when this was written. They go into `docs/reviews/` once the owner supplies them. When work starts, this plan is copied to `docs/plans/phase-02.md`. Proposed decisions are subject to owner review. This document does not grant permission to change device settings or publish code.

## Context

Phase 1 is signed off and on GitHub (`002b6c1`, tag `phase-01`). The thinking part works, but only on a check screen, and nothing is saved. Phase 2 turns it into an app you can use:

- Cases are **saved, encrypted, on the phone** and survive a restart.
- **Home, Cases and a case screen** with Answer, Evidence, Plan and History.
- **English and Hindi**, large text, app lock.
- Covers F01 to F07 on the sample case and your own pasted text, and lays the groundwork for F19 and F20.

**Not in this phase:** changing or exporting your text, office drafts (Phase 3), voice (4), camera, PDF or file import (5), watching sources (7, 8), backup to another phone (10).

## Four confirmed problems

Reproduced against the Phase 1 checkout. The approved round 9 linker linked 18 of 39 clear uses automatically. The 70% target moves to Phase 6. Preserve explicit confirmation and disclose sample coverage.

| Found | Fix |
|---|---|
| **An unread date gives a confident wrong answer.** With the date missing from the 15 December notice record, 18 December shows a settled "50%", because the older date is used silently | A field can be "unread". The answer then says evidence is needed (Task 4) |
| **"Yes" then "No" on a link stays "Yes".** The linker keeps the confirmation when both are given | The vault keeps every decision but gives the linker the current decision per use, candidate and evidence version (Task 3) |
| **Default search breaks Hindi words apart.** Searching "वापस" also finds "वापसी" | A search setting that keeps vowel signs. I tested it on this PC (Task 3) |
| **Repeated sentences share one decision.** One Yes confirmed both copies of the same sentence | Bind each choice to a unique use, never to text alone. Test duplicates within one case and across two cases. |

## Proposed decisions

1. **Offer app lock before the first private write**, including temporary draft storage. The example works without it. “Not now” is allowed. When off, explain that anyone using the unlocked phone can open saved cases.
2. **Offer an eligible strong biometric or the phone credential.** Cover the screen on leaving. Offer immediate lock or a one-minute grace period. Lock on device lock, restart, explicit Lock now or expiry. On resume check elapsed time before displaying private state.
3. **A recovery code comes with the lock.** Android destroys a lock-protected key if the phone's screen lock is removed. Without a code, everything saved would be lost for good. The app shows the code once and requires full local re-entry and proves the code can reopen this vault before enrollment completes. **It is not a backup:** it does not help if the phone is lost or the app is removed. Phase 10 adds that.
4. **App lock needs Android 11 or newer.** Older phones still get encryption, with a clear note.
5. **Compare and Track are shown as "not available yet"**, because they arrive in Phases 6 and 8.
6. **I write the Hindi, and you check it** on the phone. Quotes from notices stay in their original language. The frozen linker does not support mainly Hindi drafts. Distinguish translated UI and Hindi search from understanding a private Hindi document.

## Points settled after revision 2

| Point | Settled as |
|---|---|
| Undo or Reset | **Reset link only.** One clear button, back to "not sure" |
| Transactions | Expo's helper opens a second connection without the key (confirmed in its code). The app uses one keyed connection, a queue, and its own begin, commit and rollback |
| Test key and sample vault | The self-test and pilot apps are built from the same JavaScript today, so hiding them by app name is not enough. A build flag leaves them out of the pilot and public bundles, and a bundle check with a control proves it |
| Test for unintended sending | Android's traffic counters for the app. The exact procedure is in the readiness requirements, part 3 |
| Removing the phone's screen lock | **Recorded as untested.** No spare phone or virtual phone is set up here. A virtual phone may need a large download, so I would ask first |

## Readiness requirements (owner's review, 30 December 2026)

These override anything below that differs. The full review is saved in `docs/reviews/`.

**1. Permission, before the first lock trial (start of Task 1)**
- `apps/mobile/app.config.ts` lines 15 to 18 block `USE_BIOMETRIC`. Remove it from the blocked list and make sure the app or its native module declares it. `USE_FINGERPRINT` stays blocked unless a supported phone needs it.
- `scripts/check-apk.ps1` must **require** `USE_BIOMETRIC` on lock-enabled builds and still refuse unexpected permissions. Test it on one case with the permission missing and one valid case.
- Regenerate the native project, rebuild, and inspect the signed self-test and pilot APKs. Try cancel, phone credential, strong biometric and authentication unavailable. Personal screen-lock settings are not touched.

**2. Link choices and locking (Tasks 2 and 3), enforced before the frozen linker is called**

| Event for one saved use | Result after restart |
|---|---|
| Yes A, then Yes B | Only B is confirmed. A stays in the history |
| Then No B | Nothing is confirmed. B is rejected for its evidence version. A does not come back |
| Reset link | "Not sure". The history is kept, earlier choices no longer count, and a refresh does not link it again by itself |
| Same words elsewhere | No effect on any other use, even in the same case |
| Lock while work is queued | The old session cannot show or write anything after a quick unlock. A running transaction finishes or rolls back whole. Pending callbacks are dropped and closed handles refused |

- A reset is a saved decision, not the removal of decisions. Test it from an automatic match as well as from an uncertain one.
- The public store and the vault each have their own single, serialized connection. A transaction never waits for a job queued behind itself.

**3. Privacy claim (Task 10)**
- Measure sent and received bytes separately, for the same app and the same boot, with a quiet baseline first. The synthetic control request runs in its own interval and is left out of the zero-traffic measurement. No real case, recovery code or test marker is sent.
- Counters unavailable, reset midway, or blind to the control: **inconclusive**. Traffic in the ordinary run is investigated before passing. Zero bytes supports only "no traffic seen during this run".
- Check assets as well as JavaScript in the self-test, pilot and public outputs. The sample vault and test key must be found in the self-test build and in neither of the others.
- Real removal of the phone's screen lock stays **untested**. Simulated key loss is reported as simulated.

**Claim limit:** passing Phase 2 shows that cases are saved and that you control the review. It does not show reliable automatic linking on any paper.

## Global rules

- Work in `D:/UnfoldIt` on branch `phase-02`, with small local commits. **No merge, tag or push until you say the phone check passed.**
- **The linker stays exactly as tested.** None of the ten files listed in `freeze-9.json` changes, and a test compares their digests. Check the manifest against commit `002b6c1` too.
- No new npm packages. `androidx.biometric:1.1.0` is already used by an installed package. If a download is needed, I ask first. Stop if D falls below 4 GB (measure both drives before each large operation).
- `packages/core` stays pure: no Node, React Native, network or clock.
- Private text is only ever written inside the encrypted database. Until then it stays in memory. No private text in logs or error messages.
- AI proposes, code decides. Unknown is never zero, blank or "no". No percentage confidence is shown.
- Tests are written first. All 174 existing tests keep passing.
- **I never type your PIN.** Lock tests that need it are done by you.

## Design

**Keys.** A random vault key is wrapped in up to two ways per committed state, each naming the vault, slot and version:

| Slot | Opens with | When it exists |
|---|---|---|
| `device` | An Android Keystore key, no prompt | App lock off |
| `locked` | A Keystore key that needs an eligible strong biometric or phone credential each time | App lock on, replaces `device` |
| `recovery` | The code you wrote down (160 random bits) | App lock on |

- The database key is derived from the vault key. A separate name is reserved for file keys in Phase 5, so Phases 5 and 10 need no redesign.
- Switching adds the new slot, proves it opens, then removes the old one. A crash at any point leaves at least one that works. Keep a pending transition separate from the committed slots. Do not display “lock enabled” until the unprompted route is retired. After interruptions test which routes are denied as well as which ones work. Require fresh authentication before disabling lock or replacing a code. After recovery re-establish protected access and verify the new recovery route. Never silently reset a vault on an opening failure.
- **Known limit:** the database library takes its key from JavaScript, so the key is in memory while the vault is open and cannot be wiped for certain.

**Two databases**

| File | Holds | Open while locked? |
|---|---|---|
| `public.db` | Public source releases, the same for every user. Never a case, choice or watch | Yes. This is all a locked worker may touch |
| `vault.db` | Everything of yours | No |

**A case never changes in place.** Editing a fact makes a new revision and keeps the old one. "Try another date" saves nothing until you press "Use this date". Persist source, rule, decision and checked-date versions so history always shows the result that was actually presented.

## Files

| Where | What |
|---|---|
| `packages/store/src/` (new, pure TypeScript) | `db.ts` (small database interface), `migrations.ts`, `vault.ts`, `public.ts`, `search.ts` |
| `packages/core/src/` | `notices.ts` (unread fields), new `case-view.ts` (what a case shows, as codes and values) |
| `apps/mobile/modules/vault/` (new Kotlin module) | `VaultKeys.kt`, `Lock.kt`, `PageView.kt` |
| `apps/mobile/src/` | `session.tsx` (open, lock, unlock), `store/expo-db.ts`, `i18n/{en,hi,index,reasons}.ts`, `screens/{home,cases,case,intake,settings,unlock}.tsx` |
| `packages/fixtures/records/` | `du-lines.json` (every line of the three notices with its place on the page), `du-explained.json` (plain meaning, both languages) |
| `scripts/` | `vault-test.mjs`, changes to `check-apk.ps1` (allow the fingerprint permission) and `check-public.mjs` |

Reused: `runScenario`, `linkDraft`, `readDraft`, `propagate`, controller `begin`/`next`/`acceptResult`, the view logic in `diagnostics/engine-view.ts`, `ui.tsx`, `theme.ts`, `scripts/phone.mjs`, and `scanPrivateFiles` from the test module.

## Tasks

Each task: failing test, code, passing test, commit. **Task 1 goes first because it is the riskiest: if keys do not behave on your phone, the design changes before anything is built on it.**

### 1. Keys and lock, proven on your phone
- `status(): { slots: Slot[]; screenLock: boolean; lockSupported: boolean }`, `create()`, `openDevice()`, `openLocked()`, `openRecovery(code)` each give the database key or a named failure: `cancelled | key-destroyed | wrong-code | unavailable | invalid-state`.
- `turnLockOn(): { code }`, `confirmCode(fullCode)`, `turnLockOff()`, `newCode()`. Event `onDeviceLocked`.
- The key file is written atomically in the no-backup folder. The recents picture is hidden with Android's own setting (Android 13+), otherwise by blocking screenshots. Protect code display from screenshots on supported Android versions, exclude it from app logs and exports, and do not capture it during UI testing.
- **Tests, self-test app:** a changed byte, slot name or vault ID is refused; wrong code refused; crash after each step of switching still opens; published test values for the key derivation; a build with no SQLCipher stops before writing anything.
- **Owner check on the daily phone.** Use existing credentials only. Rehearse recovery in the disposable self-test vault by simulating loss of that test vault’s device key. Test actual system lock removal and enrollment changes only on a dedicated disposable test device or emulator. If unavailable, record those cases as untested. Never require removal of the primary phone’s lock. A self-test app ID does not isolate system settings.

### 2. Tables and migrations (`packages/store`)
- `Db { exec, run, all, transaction }`. Tests run on Node's built-in SQLite. The phone uses `expo-sqlite` with SQLCipher.
- `migrate(db, target)`: numbered steps, each in one transaction. A newer database than the app knows is refused, not touched.
- **Vault tables:** `case_`, `case_revision`, `document`, `document_line`, `fact` (actual or hypothetical, with its source), `evaluation`, `statement_use`, `use_link`, `link_decision`, `question_asked`, `staging`, `deletion`, `setting`. Ready for later phases, with constraints and round-trip tests but no screens: `edit_decision`, `applied_event` (unique per event), `receipt`, `backup_checkpoint`.
- **On opening:** check the cipher version, foreign keys on, temporary data in memory only, secure delete on. Initialize every vault connection before protected reads. Use a serialized keyed connection or validate all additional connections explicitly. Expo’s exclusive transaction helper opens another connection. Test migration, rollback, concurrent access and relocking in the signed Android build.
- **Tests:** foreign keys and uniqueness hold; unknown is stored as a named state; migration interrupted halfway leaves the old version working; decimals and dates come back exactly.

### 3. Saving, search and deletion
- `createCase`, `saveRevision(caseId, expectedRevision, change)`: returns `conflict` if the case moved on. `decideLink`, `resetLink`, `listCases(filter)`, `search(text)`, `deleteCase`, `deleteEverything`.
- **Identity:** persist case ID, document revision, stable use ID, claim ID and evidence version. Project only current decisions into the frozen interface. For identical statement keys, keep choices in a separate occurrence-specific layer. Re-evaluate dependents where safe and otherwise return unresolved. Check claim and evidence identity together.
- **Tests:**
  - Yes, No, restart leaves the selected candidate rejected. Use “Reset link” to clear all choices back to not sure. There is no separate “Undo”. A Yes on one candidate ends an earlier Yes on another, so Yes A, Yes B, No B leaves nothing confirmed. Rejecting a second candidate must not revive the first. Repeated passages and separate cases stay independent.
  - Search finds "दिल्ली", and "वापस" does not match "वापसी". Odd characters in a search never cause an error. Use bound inputs with literal query handling. Test combining marks, quotes, empty input, punctuation and mixed scripts on both Node SQLite and Android SQLCipher.
  - Deleting removes the case, lines, links, search entries and unfinished text in one step. Only an ID and time remain, so Phase 10 knows it was deleted. Check FTS5 index cleanup separately, including its supported secure-delete setting. Test encrypted journals and an interrupted delete. Do not promise physical erasure.
  - Disk full: the save fails with a message, the old case is intact. Below 50 MB free, the app warns before starting.
  - Process killed during a large save: all of it is there or none.

### 4. What a case shows (`core`)
- `Notice` gets `unread?: string[]`. An unread field never falls back to an older notice. Test the union of known and unread fields, direct reads and unread ancestors. Preserve genuine omissions separately. An unread contact alone must not suppress a supported date answer.
- `duCase(input): CaseView` and `draftCase(input): CaseView` return codes and values, never finished sentences: headline, one reason per possible answer, deciding source line, as-of date, one action, one warning, level (`found | explained | decided`).
- `whenAnswerChanges(input, from, to)`: the dates on which the result changes, for Plan.
- **Tests:**
  - 18 December: "50% or 100%", with "50% if the 10 December date applies" and "100% if you are covered by the 20 December date".
  - Same case with the date unread: needs evidence, no percentage as the answer, and the unread region named.
  - The as-of date is the day the papers were checked, 29 December 2026, never today's date. Use the same date for evaluation and display. Do not copy the diagnostic view’s 31 December constant.
  - The national rule is always "unresolved" and never enters the answer. Its 80% and 90% appear only for 18 December, because that is the only date they were worked out for.
  - All 47 DU dates still match.

### 5. Example records
- All lines of the three notices, typed in with their boxes, checked by me against the page pictures. The 16 November notice is added to the app's files.
- Plain meaning in both languages, each sentence tied to a line. A test compares numbers and dates with that line, and checks that each weekday matches its date.
- A second copy of the 15 December page with a made-up cover over the date, labelled as made up, for the unread test. Strip the date from the unread branch’s quote, plain explanation, accessible labels, search, Plan, history and controller input. Show the clear region only after explicit reveal. If a case is already saved, record a new revision.

### 6. English and Hindi
- `t(key, values)` with a Hindi and an English table, own month names, and ordinary digits in both languages.
- Linker reasons are English sentences in frozen files, so `reasons.ts` translates them by pattern. Unrecognized reasons must remain visibly unresolved. Never translate or rewrite the original evidence.
- **Tests:** both tables have the same keys and the same values in each sentence; every reason the linker can give has a translation; every number and date on the sample screens is the same in both languages; no "not" or "or" is lost in the key sentences, checked by a fixed list.

### 7. Home, Cases, Add
- **Home:** continue one case, open questions, pinned cases, Add. When empty, it offers the example: the DU withdrawal and the ONS draft.
- **Cases:** search, and filters for "needs attention", "examples" and "my text".
- **Add:** choose the example or paste text, then choose a goal: Explain, Check, Compare, Track. The goal comes only from the button, never from the text.
- **Page review:** pages in order, with the covered region marked. Choose "Show the clear page" or "Continue without it".
- **Cancel** deletes all staged data and invalidates pending writes. Offer encrypted draft recovery before the first staging write. If declined, keep the draft in memory with a loss warning. For recovery, stage while authorized, expire after 24 hours and clear expired rows before any resume prompt or search on the next unlock. A draft must never be stored in public.db.
- Steps follow the Phase 1 controller: an unread region goes to "needs evidence", and a late result after an edit or deletion is refused. On every lock invalidate the session generation, close protected connections and block callbacks from the old session even after rapid unlock. Test the shared-file route, diagnostics, home, history, back navigation and previews.

### 8. Case screen
| View | Shows |
|---|---|
| **Answer** | Result, reason for each possibility, source line, as-of date, one action, one warning. Then the question, "Try another date" (labelled "What if, not saved") and the national rule |
| **Evidence** | Notices in order, with why each applies or not. Tapping a line opens the page with **that line highlighted**, the exact quote, the plain meaning and its level. Then every line, including unread ones |
| **Plan** | Your date, the dates when the answer changes, and the open question. "Nothing is scheduled or sent" |
| **History** | Each revision: what changed and the result at that time. Old ones open read-only |

- **Your own text:** each figure highlighted, with its link, "not sure" or "no link" and a reason. "Is it this figure?" Yes, No, Reset link. The seven made-up sources are labelled as made up. For an unmatched passage say “No match in these sample sources.” No live validation is implied. User-entered group membership is hypothetical unless an official source supports it.
- **ONS example:** also lists what the correction affects, for reading only. Changing the text is Phase 3.

### 9. Lock, settings and large text
- Unlock screen, cover on leaving, turning the lock on and off, new recovery code, "I lost my code".
- Settings include language, lock, storage used, privacy and delete everything. Use “UnfoldIt stores your cases on this phone. Cloud backup is off.” Explain separately the limits of clipboard and keyboard control.
- **Lost phone warning**, shown before the first own text is saved and always in Settings: "This is the only copy. If you lose this phone or remove the app, your cases cannot be recovered."
- Every control has a screen reader label and a logical order. Status uses an icon and words. Text up to 200% wraps, nothing is cut off, and the tabs stay usable.

### 10. Checks, build and sign-off
- **`scripts/vault-test.mjs`, self-test app, airplane mode:** save, force stop, reopen; kill during a save; a made-up marker is absent from the app's files, database, journal and phone log, with a planted control that must be found; wrong key fails; after locking, no case text is on screen and database reads are refused; the recents picture is checked by screenshot. Separately use synthetic markers with network available to test unintended transmission. Do not use private documents for these tests.
- Inspect every screen using synthetic data in English, Hindi and at maximum text size. Use manual checks for protected screens. Never capture a real recovery code or credential. Restore original text size.
- **Upgrade sample for Phase 10:** the self-test app saves one filled vault with made-up data and a published test key. It is committed to `packages/fixtures/vaults/`. Use a separate public test-only key, checksum and schema metadata. Exclude the fixture and keys from both pilot and public runtime bundles.
- The pilot app updates over the Phase 1 app. Engine check and proof screens still work.
- The public build must not contain the check and proof screens. The DU and ONS examples are now part of the app, so whether those files may be published is noted for Phase 14.
- Then: clean pilot build, all tests, my review of the whole branch, and `docs/signoff/phase-02.md` with everything failed or not tested. I stop for your check.

## Inputs most likely to go wrong

| Input | Expected | Task |
|---|---|---|
| Device key invalidated in disposable test | Recovery opens the intact vault. Missing recovery evidence never triggers silent reset or unprotected access. | 1, 9 |
| App killed or phone full during a save | The last complete version is there | 3, 10 |
| Unread or covered part of a page | Named, never treated as "nothing there" | 4, 7 |
| Leaving mid-paste | A staged draft can resume only after authorized access. Expiry and Cancel prevent resurrection. | 7 |
| Very large text in Hindi | Wraps, nothing hidden | 9, 10 |

## Verification

- After every task: `pnpm test` and `pnpm typecheck`. At the end also `uv run pytest`, the 336-file source check, the Git check, the public build check and both APK checks.
- Scripts run on the self-test app first, then you check the pilot app.

## Your phone check

Airplane mode on, open UnfoldIt.

1. **Saved:** open the DU example, change the date to 22 December, press "Use this date", force close, reopen. It shows 50%, and History has both versions.
2. **Exact line:** tap the source line. The notice opens with that line highlighted.
3. **What if:** try 5 January without saving. It shows 0%. Go back: your date is unchanged.
4. **Unread part:** add the example with the covered page and continue without it. It says evidence is needed, and gives no percentage as the answer.
5. **Hindi:** switch language. Numbers and dates are the same, and the Hindi reads naturally.
6. **Largest text:** set the biggest font in phone settings. Everything can be read.
7. **National rule:** shows "unresolved".
8. **Cancel:** paste a paragraph and cancel. Search finds nothing.
9. **Links:** save a paragraph, press No on a suggestion, force close, reopen. It is still rejected.
10. **Lock:** turn it on, write down the code, lock the phone, reopen. It asks for your fingerprint or PIN, and recent apps shows no case text.
11. **Warnings:** the lost-phone warning is clear, and so is the difference between the code and a backup.
12. **Repeated text:** paste two identical sentences containing 62%. Confirm only the first. Restart and verify the second is still unconfirmed.
13. **Interrupted paste:** leave while drafting, return and cancel. Lock and unlock quickly. No stale screen, draft or result reappears after cancellation.

Stop for explicit phone sign-off. Only after acceptance may the phase merge, tag and push proceed under the master plan. Start Phase 3 only when separately requested.

## How it will be built

Use one implementation session with no separate agents. Work through the ten dependent tasks in order. Involve the owner for existing-credential checks and final pilot acceptance. Keep private code entry outside automation.
