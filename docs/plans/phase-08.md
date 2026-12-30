# UnfoldIt Phase 8: watches, background checks and alerts

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task (the owner asked for no Claude subagents; Antigravity may be used for large routine steps). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A saved paper is looked after while the app is closed. The phone says only "Updates available to check". After unlock, every missed update is applied once and in order, and the user sees which statements need attention. The Two Year Test passes from step 1 to step 7.

**Architecture:** A small Kotlin worker fetches the signed public list every six hours, or sooner after a push hint, checks its signature and puts it into a public inbox. It never opens the vault. After unlock, the existing TypeScript code checks the inbox again in full, applies it to the cases by the user's watch choices, and saves result, progress and alert in one transaction.

**Tech Stack:** TypeScript 6.0.3, Kotlin, SQLCipher, Python 3.13 with FastAPI and SQLite. AndroidX WorkManager 2.10.5 (already in the self-test part). New: `firebase-messaging` in the app, only for push hints. No new Python package.

**Spec:** [DEVELOPMENT_PLAN.md](../DEVELOPMENT_PLAN.md) (Phase 8 and the Two Year Test), chapters [10](../../UnfoldIt_Final/Specification/10_Watches_and_sync.md) and [12](../../UnfoldIt_Final/Specification/12_Mobile_harness.md), and [review R2.1](../reviews/UnfoldIt_Development_Plan_Review_R2_1.md).

**Status:** accepted by the owner on 30 December 2026 with all five decisions of section 3, written against `main` at `b091c9b` (Phases 0 to 7).

## Global constraints

- Private matching runs only with the vault open. A notification never holds a case name, source name, value or date.
- Everything from the network needs a valid signature. What was kept before stays, whatever goes wrong.
- "Checked, nothing new", "unable to check" and "a part is missing" never look the same.
- Vault and public database: only `ADD COLUMN` and new tables, as one new step at the end of each list.
- The ten files of `freeze-13.json` stay untouched (`values`, `model`, `draft`, `long`, `words`, `linker`, `score`, `public-sources.json`, `public-docs.ts`, `public-test.ts`).
- Automated tests never contact a live site, Google included. English and Hindi strings have the same keys.
- Only `com.unfoldit.app.selftest` is installed on the phone. The pilot app needs its original key, which stays with its custodian.
- Hackathon scope: tests cover the promises above, not every combination.
- No new domain packs before the Two Year Test passes.

## Review focus

The inputs most likely to hurt a real user that are easy to forget. Each has a test in the task named.

| Situation | Expected | Task |
|---|---|---|
| A paused watch is resumed after an older and a newer update waited | Both choices give a clear result. Skipped updates stay listed | 2 |
| The vault locks in the middle of ten waiting updates | Whole updates are kept, the rest follows at the next unlock, no double alert | 3 |
| The inbox holds an older list than the phone already has, or one that expired while it waited | It is dropped without a word of alarm and the network is asked | 6 |
| Notifications refused, or the phone maker stops the app | No false promise. Everything is caught up at the next opening | 6, 8 |
| A photo where exactly the changed date is unreadable | "I could not read this part", never "same" | 9 |

---

## 1. What is in and out

| In | Out, and where it goes |
|---|---|
| Corrections and new editions as two separate choices, pause, resume with a catch-up choice | A personal alert before unlock (Phase 8R, only if the owner approves that experiment) |
| Background check every six hours, push hints, one general notification | Reminders and calendar (Phase 9) |
| Missed, repeated, reordered and expired updates, visible gaps | Backup, lost phone, Two Year Test step 8 (Phase 10) |
| Two Year Test, both branches, with a controlled publisher | More publishers and packs (Phase 11) |
| Replay of the real ONS pair, one live connection run | A claim that we detected a natural change. None has been observed |
| Photo match with the DU notices the phone holds | Any statement that a paper is genuine |

## 2. Facts from the code

| Fact today | What Phase 8 does |
|---|---|
| Every case takes in every update that fits. A watch changes nothing (`updates-core.ts`, `#pending`) | Task 2 |
| `propagate.ts` already handles `later-release`, but no update can carry one: `FeedType` has only correction, date change and withdrawal | Task 1 connects them |
| `moveNotice` ignores cases without a demo, so a real DU notice changes no private DU case | Task 4 |
| `documentLinker` is `null`, so photographed papers take in nothing | Task 4 |
| Made-up updates are allowed only in `demo-1`, and a demo text knows only the two survey sources | The Two Year Test gets its own list, `test-1` (Task 10) |
| The list's digest covers all updates from number 1. The server never drops one, so there is no "expired cursor" yet | Task 5 |
| Phase 0 on a Redmi phone: a job did not run after the process was killed unless Autostart was on. **Not yet measured on the vivo test phone** | Tasks 6, 8 and 12 |
| The vault module removes Google's upload part from the app | Push must work with that part removed. Checked in Task 7 |
| WorkManager 2.10.5 is used. Google's repository lists 2.12.0 and `firebase-messaging` 26.0.3 today | Stay on 2.10.5. Pin 26.0.3 only if text reading still works with it |

## 3. Decisions

**Accepted by the owner on 30 December 2026**

1. **Firebase for push hints.** Push on Android goes through Google, so Google learns that this installation follows UnfoldIt updates. It never learns which papers. My proposal: use one common *topic* for everybody, so that our server stores no device token at all. The master plan mentions device tokens; a topic is simpler and reveals less. Without Firebase everything else in this phase still works, and updates arrive with the six-hour check.
2. **What happens to a paper without a watch.** Proposal: corrections, withdrawals and date changes still reach it quietly after unlock, as today, because a saved result must not stay wrong. It gives no alert. A new edition reaches only a watch that asked for new editions.
3. **Background checks start with the first watch.** They are off until the user taps "Watch this source". Then one card asks about background checks and notifications.
4. **A photographed paper gets an alert, not an answer.** Its watched source changed, here is the public note, look at your paper. No sentence in it is judged.
5. **A second made-up list, `test-1`,** only in UnfoldIt Test, so that a test with a clock two years ahead can never disturb the real list.

**Already decided here**

| Decision | Reason |
|---|---|
| The Kotlin worker writes files, not the database | One writer for the database. The full check exists once, in TypeScript, and is not copied to Kotlin |
| The worker checks signature, list name, expiry, age and each release's digest. The digest over the whole list is checked after opening | Enough to justify "Updates available", and nothing is trusted before the full check |
| The notification counts nothing and names nothing | The locked phone cannot know if the update matters |
| Hints are sent with normal priority, and a newer hint replaces an older one | A hint only says "look". A lost one costs time, never an update |
| No request to be excluded from battery saving | A link to the app's settings with one sentence is enough |

**Build order if time is short:** Tasks 1, 2, 3, 6, 8, 10. That shows "app closed, publisher changes, general alert, unlock, right statements marked". Tasks 4, 9, 5, 7 and 11 follow in that order. **The phase counts as complete, and its gate as passed, only with all of them.**

## 4. How one update travels

```text
publisher -> worker on the PC -> two people -> signed list ----> hint (push, may be lost)
                                                   |                   |
                                   every six hours v                   v
                                   Kotlin worker: signature, digests -> inbox -> "Updates available to check"
                                                                          |
                                                             unlock       v
             full check -> public database -> per case: watch choice -> result + progress + alert, one transaction
```

**Which updates reach a case**

| Watch on that source | Correction, withdrawal, date change | New edition |
|---|---|---|
| None, or stopped | Taken in, no alert | Left alone |
| Active, kind chosen | Taken in, alert if something needs attention | Taken in, alert if something needs attention |
| Active, kind not chosen | Taken in, no alert | Left alone |
| Paused | Waits | Waits |

A correction is never withheld just because its tick is off: a saved result must not stay wrong. Only pausing holds it back, and the card says so. "Left alone" is not recorded, so choosing new editions later still brings it. A case that belongs to `demo-1` works as today, without watches.

**New files**

| File | Job |
|---|---|
| `packages/core/src/match.ts` | Compares read lines with notice versions |
| `packages/store/src/alerts.ts` | Alerts and evaluation progress |
| `apps/mobile/src/reach.ts` | The table above, as one pure function |
| `apps/mobile/src/background.ts` | The phone's side of schedule, inbox, hints and permission |
| `apps/mobile/src/screens/{alerts,freshness}.tsx`, `i18n/alerts.{en,hi}.ts` | Alerts by case; the four times and background settings |
| `modules/vault/.../{FeedWorker,Inbox,UpdateNotice,Hints}.kt` | Fetch, public files, notification, push |
| `services/api/app/hints.py` | Outbox and sending |
| `services/api/registry.two-year.json`, `scripts/two-year-test.mjs` | The controlled publisher |

---

## 5. Tasks

### Task 1: An update can announce a new edition

**Files:** Modify `packages/core/src/feed.ts`, `services/api/app/staff.py`, `services/review/public/{index.html,review.js}`, `apps/mobile/src/case/text.ts`. Tests: `packages/core/test/public.test.ts`, `services/api/tests/test_staff.py`, `apps/mobile/test/updates.test.ts`.

**Produces:**
```ts
type FeedType = 'correction' | 'date-change' | 'withdrawal' | 'new-edition';
// one more FeedChange. claimId names the figure of the earlier edition
{ kind: 'new-edition'; claimId: string; value: string; anchor: string; period: { label: string; year: number; month: number | null }; comparable: boolean | null; difference: string }
sourceEvents(event, release, evidence, claims?: readonly Claim[]): SourceEvent[]   // gives a 'later-release'
```

- [ ] **Step 1: Write the failing tests.**
  - With `later-year.txt` and `later-year.json`: same method gives `['keep', 'flag-current']`, changed method gives `['keep', 'flag-current', 'blocked']`. The saved text is identical before and after.
  - After a new edition, the 2024 figure is still the current evidence for its own claim. The new version has its own claim ID, `{source}-{year}/{metric}/{group}`.
  - `readRelease` refuses a missing `period`, an unknown field, a `claimId` of another source, and `comparable: false` with an empty `difference`.
  - Staff form: `new-edition` without period gives 422. The value starts empty. The writer still cannot approve.
- [ ] **Step 2:** Run `node --test packages/core/test/public.test.ts` and `uv run pytest tests/test_staff.py`. Expected: the new tests fail.
- [ ] **Step 3:** Implement. The review page asks "Was the method the same?" with yes, no and "nobody has checked" (`null`).
- [ ] **Step 4:** Both commands pass. Commit.

### Task 2: Two choices, pause and resume

**Files:** Create `apps/mobile/src/reach.ts`, `apps/mobile/test/reach.test.ts`. Modify `packages/store/src/{migrations,vault}.ts`, `apps/mobile/src/{updates-core,watch}.ts`, `screens/watch.tsx`, `i18n/watch.{en,hi}.ts`.

**Produces:**
```ts
export const ALERT_STEP: Step;   // after OFFICE_STEP, vault version 6
// watch: + corrections INTEGER NOT NULL DEFAULT 1, + releases INTEGER NOT NULL DEFAULT 0, + paused_at TEXT
// skipped_event(case_id -> case_ ON DELETE CASCADE, event_id, at, PRIMARY KEY (case_id, event_id))
export type Reach = 'take' | 'take-quietly' | 'wait' | 'leave';
export function reach(e: Pick<EventRecord, 'event'>, watch: WatchRow | null): Reach;
Vault.chooseWatch(caseId, source, { corrections, releases }): Promise<void>;
Vault.pauseWatch(caseId, source): Promise<void>;
Vault.resumeWatch(caseId, source, how: 'catch-up' | 'from-now', waiting: readonly string[]): Promise<void>;
```

- [ ] **Step 1: Write the failing tests.**
  - Every cell of the table in section 4.
  - Corrections only: a new edition gives no revision and no alert. New editions only: a new edition never offers a change of the 2024 sentence, and a correction still arrives, without an alert. Both: both arrive.
  - Turning on new editions later gives the same final result as having it on from the start.
  - Pause, two updates, resume with "catch up": both in order. With "from now on": both are listed as skipped, and the card says "You skipped 2 updates, up to {date}".
  - One source paused does not hold back another. Pausing twice, or resuming one that is not paused, changes nothing.
  - A version 5 vault with an active watch upgrades to corrections on, new editions off, not paused. Deleting a case removes its skipped rows.
- [ ] **Step 2:** `node --test apps/mobile/test/reach.test.ts` fails.
- [ ] **Step 3:** Implement. `#pending` filters by `reach` and skipped rows and keeps the order by number.
- [ ] **Step 4: The card.** Under the title: "Tell me about". Two ticks: "Corrections to this edition" (on) and "New editions" (off, or on if the text says "currently"). Buttons "Pause", "Resume and catch up" and "Resume from now on". Neither tick can be the last one removed; "Stop watching" is for that.
- [ ] **Step 5:** Tests and `pnpm typecheck` pass. Commit.

### Task 3: Alerts, progress and result in one transaction

**Files:** Create `packages/store/src/alerts.ts`, `packages/store/test/alerts.test.ts`, `apps/mobile/src/screens/alerts.tsx`, `apps/mobile/src/i18n/alerts.{en,hi}.ts`. Modify `migrations.ts` (same step as Task 2), `vault.ts`, `updates-core.ts`, `screens/{home,updates}.tsx`, `i18n/index.ts`.

**Produces:**
```ts
// alert(case_id -> case_ CASCADE, event_id, revision, made_at, seen_at, PRIMARY KEY (case_id, event_id))
// evaluated(bundle PRIMARY KEY, seq, at): how far every case was looked at
Vault.applyEvent(caseId, expected, e, change, alert: boolean): Promise<Saved & { already?: true }>;
Vault.alerts(): Promise<{ caseId: string; title: string; kind: CaseKind; events: { key: string; note: { en: string; hi: string }; at: string }[] }[]>;  // one group for each case
Vault.seen(caseId: string): Promise<void>;
Vault.evaluated(bundle: string): Promise<{ seq: number; at: string } | null>;
```

- [ ] **Step 1: Write the failing tests.**
  - The database fails while the alert is written: no revision, no applied update, no alert.
  - Ten updates wait and the vault closes after four: four are complete. The next unlock does the other six. In total ten applied and no alert twice.
  - The same list twice, and in another order from the server: nothing is added.
  - A correction that is taken back by a later one: both applied in order, both in History, **one** group in the alerts, and the final text status is that of the last one.
  - No alert when nothing needs attention, when the case has no watch, or when only the look of a page changed. (The server closes such a proposal without an update.)
  - Two vaults receive the same update, only A cites the source: A has one alert, B has none, and both sent identical requests.
  - The user declined a change: the same update never asks again.
  - `evaluated` moves only after every case was looked at. A waiting paused case does not stop it and is shown on its own card.
- [ ] **Step 2:** They fail. **Step 3:** Implement. **Step 4:** Home shows "Needs your attention" with one row for each case. Opening the case marks it as seen. Tests pass. Commit.

### Task 4: Real notices and photographed papers

**Files:** Modify `apps/mobile/src/case/{build,document,example}.ts`, `updates-core.ts`, `updates.ts`, `screens/document.tsx`. Tests: `build.test.ts`, `document-case.test.ts`, `updates.test.ts`.

**Produces:**
```ts
export function paperNews(c: OpenCase, e: EventRecord): Change | null;   // becomes Updates.documentLinker
export type ChangeNote['kind'] = … | 'source-news';
```

- [ ] **Step 1: Write the failing tests.**
  - A private DU case takes in a real public notice for its own event and phase, and the page shown is **not** labelled made up. A made-up notice still reaches only its demo. A notice about another event changes nothing.
  - A photographed paper with an active watch on that source gets one `source-news` revision and one alert. Its lines, claims and evaluation are the same as before.
  - A paper without a watch, or with another source, records nothing as reviewed.
- [ ] **Step 2:** They fail. **Step 3:** Implement. The paper shows: "The source you watch published something new. UnfoldIt did not check what it means for this paper." with the public note and its date. **Step 4:** Pass. Commit.

### Task 5: Old numbers that are no longer there

**Files:** Modify `packages/core/src/manifest.ts`, `packages/store/src/{migrations,public}.ts`, `updates-core.ts`, `services/api/app/{manifest,publisher}.py`, `packages/fixtures/feed/chain.json`. Tests: `manifest.test.ts`, `signed.test.ts`, `test_manifest.py`, `test_publisher.py`.

**Produces:** Manifest `schema: 2` with two more fields: `first` (the oldest number still offered) and `base` (the digest over everything before it). The phone accepts 1 and 2. The server answers `410 {"first": n}` for an older `after`. Public step 4: `feed_gap(bundle, from_seq, to_seq, noted_at)`.

- [ ] **Step 1: Write the failing tests.**
  - The phone has 2, the server offers from 6: it takes 6 onwards, records the gap 3 to 5, and never invents what was in it.
  - The digest continues from `base` in Python and in TypeScript, checked with the shared file.
  - `first` greater than `seq + 1`, a changed `base`, or a gap in the middle is refused whole.
  - Every active watch chosen before the gap says: "Updates {from} to {to} are no longer available. Something about this source may have been missed. Open the source to be sure." The user can mark it as read. It does not disappear by itself.
  - Schema 1 lists and a version 3 public database still work.
- [ ] **Step 2:** They fail. **Step 3:** Implement. `UNFOLDIT_OLDEST=<bundle>:<n>` is for tests; the real service keeps everything. **Step 4:** Pass. Commit.

### Task 6: Checking while the app is closed

**Files:** Create `FeedWorker.kt`, `Inbox.kt`, `UpdateNotice.kt`, `apps/mobile/src/background.ts`, `apps/mobile/test/background.test.ts`. Modify `VaultModule.kt`, `SelfTest.kt`, both vault manifests, `modules/vault/android/build.gradle`, `modules/vault/src/index.ts`, `updates.ts`, `scripts/apk-rules.ts`, `scripts/test/apk-permissions.test.ts`.

**Produces:**
```ts
native.scheduleChecks({ on: boolean; unmeteredOnly: boolean; bundles: string[] }): void   // unique work "public-updates", every 6 hours, network needed
native.checkSoon(delaySeconds: number): void                                             // unique one-time work, self-test button and push
native.readInbox(bundle: string): Promise<Record<string, string> | null>                 // public path -> body, exactly what the server sent
native.clearInbox(bundle: string): Promise<void>
native.noteKept(bundle: string, seq: number, made: string, revoked: string[]): void       // what the worker compares with
native.lastLook(): { at: string; result: 'new' | 'nothing-new' | 'unable' | 'refused' } | null
native.noticeState(): 'allowed' | 'not-asked' | 'refused'; native.askNotice(): Promise<'allowed' | 'refused'>
Updates.takeInbox(bundle: string, read: () => Promise<Record<string, string> | null>): Promise<CheckResult | null>
```

- [ ] **Step 1: Write the failing PC tests** with a stand-in inbox.
  - A good inbox gives the same database as the same answers from the network, without one request, and is then cleared.
  - An inbox that is damaged, half written, wrongly signed, expired or older than what the phone has: cleared, nothing kept, and the normal check follows. Only a wrong signature or digest is shown as "refused".
  - `takeInbox` works while the vault is locked. No case is touched until unlock.
  - The native call list has nothing that takes a case, a source or a key.
- [ ] **Step 2: Write the native checks** in `SelfTest.kt`: good list kept; wrong signature, withdrawn key, other list name, expired, rolled back, wrong release digest, larger than the limit: nothing in the inbox. A write that is cut off leaves the older inbox whole (temporary file, then rename).
- [ ] **Step 3: Implement the worker.** Manifest first. If the number is not higher than the last one kept, only the time of the look is saved. Otherwise it fetches pages, releases and directory, checks them, writes the inbox, and shows the notification **once for each new number**. A failure is retried by WorkManager with growing pauses, at most five times, then the next six-hour turn. A `429` waits as long as the server says.
- [ ] **Step 4: The notification.** Title "UnfoldIt", text "Updates available to check." It is replaced, never stacked. It is not shown while the app is in front, and is removed when the app opens. A tap opens the Updates screen after unlock. It needs a one-colour icon and one channel, "Updates".
- [ ] **Step 5:** `POST_NOTIFICATIONS` joins the allowed permissions. The permission is asked for only after a tap on the card, never at the start.
- [ ] **Step 6:** Tests pass, UnfoldIt Test builds and the native checks pass on the phone. Commit.

### Task 7: Push hints

**Files:** Create `services/api/app/hints.py`, `services/api/tests/test_hints.py`, `Hints.kt`. Modify `db.py`, `staff.py`, `worker.py`, `build.gradle`, `plugins/android.ts`, `scripts/{build-apk.sh,apk-rules.ts,git-rules.ts}`.

**Produces:** table `hint(id, bundle, seq, state 'waiting'|'sent'|'given-up', tries, next_try)`. `queue_hint(db, bundle, seq)` runs inside the publishing transaction. `send_hints(db, send, now) -> int` runs in the worker.

- [ ] **Step 1: Write the failing server tests** with a stand-in for Google.
  - Publishing and its hint are saved together or not at all. Closing a proposal makes no hint.
  - The message holds exactly `{"v": "1"}`, the topic, normal priority, one collapse key and 24 hours of life. Nothing about source, number or title.
  - Two waiting hints of one list become one. `429` and `5xx` are tried again later, at most five times. `400` and `403` stop at once and show up in `worker status`.
  - Without the sender's key file nothing is sent and publishing works as before. The key and the access text never appear in a log or an error.
- [ ] **Step 2:** They fail. **Step 3:** Implement with `urllib` and `cryptography` (a signed request for a short access, scope `firebase.messaging`).
- [ ] **Step 4: Phone.** Firebase starts by hand from build values, without Google's Gradle plugin. In the manifest, automatic start and analytics are off. The topic is joined only when background checks are on, and left when they are turned off. Topics: `updates-test` for UnfoldIt Test, `updates` for the normal app. A hint only calls `checkSoon`, with a random wait of up to 60 seconds outside UnfoldIt Test.
- [ ] **Step 5:** Compare the finished APK's permissions with the list. `com.google.android.c2dm.permission.RECEIVE` is the only other new one expected. Then repeat the reading checks on the phone, because ML Kit shares libraries with Firebase. **If reading breaks, take an older Firebase version, or leave push out and say so.**
- [ ] **Step 6:** Commit. No key file is in Git (`pnpm test:git`).

### Task 8: Four times, settings and honest limits

**Files:** Create `apps/mobile/src/screens/freshness.tsx`. Modify `screens/{updates,settings,watch}.tsx`, `App.tsx`, `i18n/alerts.*`, `i18n/watch.*`. Test: `apps/mobile/test/freshness.test.ts`.

**Produces:** `freshness(i): { sourceChecked; downloaded; evaluated; backup: null }`, each with the last success and, beside it, the last failure.

- [ ] **Step 1: Write the failing tests:** a failed download changes only that row and keeps its last success; downloaded but not evaluated shows "waits for unlock" or "waits: paused"; backup says "Not available yet"; "Never" is not a date.
- [ ] **Step 2: Settings card "While UnfoldIt is closed":** checks on or off, Wi-Fi only, notifications, last look in the background, and a button to the phone's settings for this app. Texts:
  - "UnfoldIt looks for public updates about every six hours. Android decides the exact time."
  - "Some phones stop apps in the background. If the last look is old, allow Autostart for UnfoldIt in the phone's settings. Updates are always caught up when you open the app."
  - "A notification never says which paper is affected."
- [ ] **Step 3:** Replace `watch.when` by the true state: background checks on, off, or not running lately (last look older than 24 hours).
- [ ] **Step 4:** UnfoldIt Test shows for each update: received, compared with the cases, seen by the user. The PC's `worker status` shows published to found, and found to released. Together these are the five delays. They stay on the device that measured them. It also shows how many general notices led to an alert in a case.
- [ ] **Step 5:** Large text and screen reader labels checked on the phone. Commit.

### Task 9: Is this photo the notice we hold?

**Files:** Create `packages/core/src/match.ts`, `packages/core/test/match.test.ts`. Modify `packages/core/src/index.ts`, `screens/document.tsx`, `case/document.ts`, `i18n/read.*`.

**Produces:**
```ts
export interface KnownVersion { id: string; title: string; issuer: string; issued: string; lines: readonly string[] }
export interface SeenLine { text: string | null; doubtful: boolean }
export type Match =
  | { kind: 'same'; version: string } | { kind: 'different'; version: string; differences: { known: string; seen: string | null }[] }
  | { kind: 'unsure'; version: string; unread: string[] } | { kind: 'several'; versions: string[] } | { kind: 'unknown' };
export function matchNotice(seen: readonly SeenLine[], known: readonly KnownVersion[]): Match;
```

- [ ] **Step 1: Write the failing tests** from `du-lines.json`:
  - Each of the three notices matches itself, also with other line breaks and with ordinary reading mistakes in plain words.
  - One changed date, one changed number, one removed condition line: `different`, and exactly that place is named.
  - The changed date is doubtful or unread: `unsure`, never `same`.
  - Two versions that fit equally: `several`. Another DU notice, an ONS page and an empty page: `unknown`.
  - A Hindi digit and the same Latin digit are equal.
- [ ] **Step 2:** They fail. **Step 3:** Implement: find the nearest version by shared words, then compare line by line. Dates and numbers must be equal exactly. Thresholds are chosen on these tests and not reported as an accuracy.
- [ ] **Step 4: Words on the screen:** "The text matches the notice of {date} that UnfoldIt holds." / "Differs from the notice of {date}:" with both readings / "UnfoldIt holds no notice like this." Always below: "This compares text. It does not show that a paper is genuine. UnfoldIt holds notices up to {date}." Commit.

### Task 10: The Two Year Test with a controlled publisher

**Files:** Create `scripts/two-year-test.mjs`, `services/api/registry.two-year.json`, `apps/mobile/test/two-year.test.ts`. Modify `scripts/test-source.mjs`, `feed.ts` (made-up updates allowed in `demo-1` and `test-1`), `publisher.py`, `registry.py`, `PublicFeed.kt` only if the path check needs it, `case/text.ts` (`sourcesOf`), `selftest/index.tsx`, `check-public.mjs`.

**Set-up:** `UNFOLDIT_REGISTRY` names another source file and `UNFOLDIT_BUNDLES=test-1` makes the server sign only this list, in its own data folder. **So a clock in 2028 can never sign the real list.** The made-up site serves, all on this PC:

| Source in `test-1` | Before | After |
|---|---|---|
| `ons-tus-2024` | The real ONS page of the earlier edition | The real corrected page, at the same address |
| `idas-2024` | A made-up survey page with a made-up PDF | The PDF changes at the same address: 2026, 65%, other method |

Everything from `test-1` is marked as made up or replayed on the phone.

- [ ] **Step 1: Write the failing script and test.** `two-year-test.mjs` starts the real server on this PC, plays the publisher and two reviewers, and gives the real answers to the phone code of `apps/mobile/test/world.ts` with real databases. No link and no event is typed in.

| Step | Checked automatically |
|---|---|
| 1. Import | `correction.txt` and `later-year.txt` imported once. Automatic, confirmed, rejected and "not sure" are counted separately and compared with `keys.json` |
| 2. Watch | Publisher, series and region found. Draft A: corrections. Draft B: new editions. Then both choices swapped as a control |
| 3. Forget | Hint thrown away, both clocks two years on, the page and the PDF replaced |
| 4. Detect | Two proposals, old versions kept. Release names group, period and method. The writer cannot approve |
| 5. Catch up | Locked: public data arrives, the vault file is not opened. Unlocked: in order, one alert for each affected draft. A second run adds nothing |
| 6A. Correction | Supervisors 65%. "Below our 64% cutoff" becomes above. Majority: new evidence, same words. Overall 62% and the quotation stay. The fragment asks. Harrow is untouched |
| 6B. New year | The 2024 sentence stays. Only "Currently" is flagged. The changed method blocks a trend |
| 7. Decide | One edit accepted into a copy, reopened and compared: protected text unchanged. One declined: it does not return. Accepting only the figure, or only the comparison, leaves a visible conflict. A draft edited elsewhere is checked first |

- [ ] **Step 2: Three more runs of the same script:** an expired cursor (Task 5), a changed signing key with the old one withdrawn, and a vault and public database made by Phase 7 (new fixture `phase-07.json`, made-up contents only).
- [ ] **Step 3: Interruptions:** killed after the download, killed during the evaluation, server gone in the middle, unlock and lock during the catch-up. Afterwards the result equals the run without interruption.
- [ ] **Step 4: On the phone, UnfoldIt Test only:** "Start the Two Year Test" adds the two drafts as cases of `test-1`. "Clear the Two Year Test" removes them and the list `test-1`, and refuses any other list. The watch card is shown on these cases.
- [ ] **Step 5:** `node scripts/two-year-test.mjs` passes, both branches. `pnpm test:public` shows that the normal app holds neither `test-1` nor its buttons. Commit.

### Task 11: Historical replay and live connection

- [ ] **Step 1: Historical replay.** The real pair of ONS pages goes through the real ONS adapter, review and phone code, as public sources with their real addresses, answered from the saved files. The draft is one the project has never seen, **with its marks fixed before the run**. Links that need a confirmation are counted as such. If the linker misses one, that is reported and the linker is not changed for it.
- [ ] **Step 2: Live connection, once, by hand, after the owner's yes.** ONS article, ONS dataset and DU: identity, extraction, attachments, a second check after at least one interval, and one address that fails. Read each site's terms first; this is still open from Phase 7. Record times and results. An unchanged page proves only that checking works.
- [ ] **Step 3: Natural change.** `worker status` shows the first real published change with the names of the staff steps. Until then the sign-off says "not yet observed".

### Task 12: Phone check, sign-off and merge

- [ ] **Step 1:** Build with `UNFOLDIT_GRADLE_WORKERS=6 scripts/build-apk.sh selftest`, run `check-apk.mjs`, install UnfoldIt Test **over** the Phase 7 build. All cases must still be there.
- [ ] **Step 2: Background trials on the vivo phone,** cable data off, each with the default settings first and then with Autostart on. Opening the app must not be what starts the job:

| Trial | Recorded |
|---|---|
| App in the background | Time from the release to the notification |
| Process killed (`am kill`) | Runs or not, by hint and by timed check |
| Swiped away from recent apps | The same |
| Force stop, then two updates, then opened | Nothing before the opening. Then both, in order, once |
| Restart of the phone, before the first unlock | No crash, nothing private touched, runs later |
| Notifications refused | No notice, everything present after opening |

  **A trial that fails is written down as a limit of that phone. It is not hidden, and the text in the app must fit it.**
- [ ] **Step 3:** Look at the notification on the lock screen, in the notification history and in the app list. No case detail anywhere.
- [ ] **Step 4:** All tests of section 6, the offline demo in airplane mode, the privacy test of Phase 4 and the vault checks (11 of 11).
- [ ] **Step 5:** `docs/signoff/phase-08.md`: build ID, results, trial table, five delays, what failed, what was not tested, who played which review role.
- [ ] **Step 6:** Push `phase-08`. **Merge into `main` only after the owner's yes.**

---

## 6. All the tests, in one place

| What | Command |
|---|---|
| Core, store, app, scripts | `pnpm test:packages` |
| Types | `pnpm typecheck` |
| Server | `cd services/api && uv run pytest` |
| Phase 7 chain still works | `node scripts/phase7-server-test.mjs` |
| **Two Year Test, both branches** | `node scripts/two-year-test.mjs` |
| Sources, secrets, bundles | `pnpm test:sources`, `pnpm test:git`, `pnpm test:public` |
| APK | `node scripts/check-apk.mjs <apk> com.unfoldit.app.selftest` |
| Phone | Native checks and vault checks inside UnfoldIt Test |

The two server scripts use the same ports, so they run one after the other. The rest can run at the same time. From this phase on, the Two Year Test runs in every phase.

| Master plan requirement | Task |
|---|---|
| Corrections and new editions separate, pause, catch-up choice | 1, 2 |
| Local matching, both cursors, one transaction for result, cursor and alert | 3 |
| Missed, reordered, duplicate and expired events, visible gaps | 3, 5, 10 |
| Six-hour catch-up and push hints | 6, 7 |
| Four separate times, privacy and resource settings, five delays | 8 |
| Chapter 12 interruptions | 3, 6, 10 |
| Normal background, killed process and force stop separately | 12 |
| Cosmetic edits stay quiet, two followers with different results | 3 |
| Photo match | 9 |
| Two Year Test 1 to 7, controlled and historical, live connection | 10, 11 |

**Gate:** all three rows of the last line pass. A synthetic pair is never reported as historical, and an unchanged page never as detection.

## 7. Your phone check

1. **Two Year Test yourself:** start it in UnfoldIt Test, choose the watches and close the app. I replace the page and the PDF on the made-up site, and two people review. Open the app: supervisors 65%, the comparison turned round, "Currently" marked, everything else as in Task 10.
2. **App in the background:** after a release, "Updates available to check." arrives **without** you refreshing.
3. **Force stop:** I publish two updates. Open the app: both are there, in order, once.
4. **Privacy:** no notification shows a paper, a source or a number.
5. **Pause:** pause one watch, I publish, resume once with "catch up" and once with "from now on".
6. **Photos:** a DU notice we hold, one that I altered, and an unknown one: matches, difference shown, "holds no notice like this".
7. **Old things:** the 90-second demo in airplane mode, a Word file, a scanned paper and Listen.

## 8. What is needed from you

| What | When |
|---|---|
| A Firebase project with the Android app `com.unfoldit.app.selftest`. The app's settings file goes to `~/Android/unfoldit-keys/firebase-app.json`, the sender's key to `~/Android/unfoldit-keys/firebase-sender.json`. **Never send either in chat or commit it.** Before you agree, check that the plan it offers costs nothing | Before Task 7 |
| One real or freshly written draft that quotes the ONS figures and that nobody in the project has used | Before Task 11 |
| Who writes and who approves. In Phase 7 one person played both | Before the phone check |
| Yes to the live run, and to a tunnel if push is to be shown on mobile data | When I ask |
| The phone unlocked beside you, with Autostart changed by you when I ask | Task 12 |

**Working beside Tarun:** his open point is the linking result of Phase 6. He needs a fresh test set and the ten frozen files; this phase touches neither. Both may change `case/text.ts`, `updates-core.ts` and `migrations.ts`. If he needs a vault step, it goes **after** `ALERT_STEP`, and he tells me before he adds it.

## 9. Risks and known limits

| Risk | Answer |
|---|---|
| The phone maker stops background work | Measured in Task 12 and explained in the app. Opening the app always catches up |
| Firebase does not fit beside ML Kit | Task 7, Step 5. Push is the part that can be left out |
| Too many general notices that mean nothing to the user | One for each release and never stacked. Their share with a real result is shown in UnfoldIt Test |
| The tunnel address changes, so background checks fail | The app says "unable to check" and keeps the last good state. Real hosting is still open |
| Automatic linking is weak on unfamiliar papers (Phase 6) | The user confirms links. The Two Year Test counts these separately |

- After a force stop, Android starts nothing until the user opens the app.
- Android decides when a check runs. We never promise a time.
- A clock set two years ahead does not prove two years of reliable running.
- Someone who never opens the app gets no personal alert.
- Two years of waiting is tested only as far as step 7. Losing the phone is Phase 10.
