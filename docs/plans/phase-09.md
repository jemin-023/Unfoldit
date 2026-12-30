# UnfoldIt Phase 9: plans, reminders, handoff and receipts

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task (the owner asked for no Claude subagents; Antigravity may be used for large routine steps). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A saved paper becomes a plan the user can follow. Three dates are kept apart, the phone reminds, the user's own email, phone or calendar app does the sending, and what is known about each sending stays honest.

**Architecture:** Dates, plans, reminder times and handoff states are pure TypeScript in `packages/core`, worked out from checked state only. The vault keeps the user's choices (steps, personal dates, handoffs, replies) in new tables. Kotlin does only three small things: inexact alarms with one general notification, and opening the email, dialler and calendar apps.

**Tech Stack:** TypeScript 6.0.3, Kotlin, SQLCipher, React Native 0.88 with Expo 58. Android's `AlarmManager` and standard intents. **No new package, no download, no paid call.**

**Spec:** [DEVELOPMENT_PLAN.md](../DEVELOPMENT_PLAN.md) (Phase 9), chapters [11](../../UnfoldIt_Final/Specification/11_Plans_and_actions.md), [02](../../UnfoldIt_Final/Specification/02_Feature_catalogue.md) (F07, F15, F16, F17), [03](../../UnfoldIt_Final/Specification/03_App_experience.md) and [17](../../UnfoldIt_Final/Specification/17_Evaluation.md) (action integrity).

**Status:** waiting for the owner's confirmation. Written on 30 December 2026 against `main` at `79b631a` (Phases 0 to 8). Baseline on this PC today: 680 app tests (678 pass, 2 marked todo), 146 server tests, types, 336 archived files and the Git check all pass.

## Global constraints

- Numbers, dates and results come from checked state. No model writes or changes a date.
- No automatic payment, signing, one-time code, terms acceptance or form submission. **The user presses send.**
- A notification never holds a case name, source name, value or date. What is stored outside the vault for reminders is only a random ID and a time.
- "Handed off", "you say you sent it" and "the office confirmed it" are three different states and never look the same.
- A deadline moves only when a checked source moves it. The user's own date never moves by itself.
- "Unknown" is a real state: unknown waiting time, unknown holiday, unknown time zone. It is never shown as zero.
- Vault: only `ADD COLUMN` and new tables, as one new step at the end of the list.
- The ten frozen files of `freeze-13.json` stay untouched. `values.ts` is one of them, so new date code goes into `dates.ts`.
- English and Hindi strings have the same keys. Status uses icon and words, not colour alone.
- The manifest of the self-test app (`modules/vault/android/src/selftest/AndroidManifest.xml`) repeats the main one. Every manifest change goes into both.
- The offline demo of Phase 3, the Two Year Test and the voice privacy test keep passing.
- Only `com.unfoldit.app.selftest` is installed on the phone. No test sends anything to a real office.
- Hackathon scope: tests cover the promises above, not every combination.

## Review focus

The inputs most likely to hurt a real user that are easy to forget. Each has a test in the task named.

| Situation | Expected | Task |
|---|---|---|
| The phone is in another time zone than the deadline | No reminder comes after the deadline has ended where it counts, and none at night | 3, 7 |
| The app is locked or killed while the email app is open | The question "Did you send it?" is still asked at the next opening, and no second handoff starts before it is answered | 5, 6 |
| A source moves the deadline earlier than the user's own date | The user's date stays, and a warning says it is now too late | 2 |
| No email or calendar app can take the draft | Nothing is recorded as handed off, and the approval can be used again after a new preview | 6 |
| A paper is saved when its deadline has already passed | It says "passed", offers the other routes and sets no reminder | 2, 3 |

---

## 1. What is in and out

| In | Out, and where it goes |
|---|---|
| Plan steps with owner, proof and due time | Domain rules beyond the DU example, including the grievance clocks (Phase 11) |
| Official deadline, latest safe start and personal date | An official holiday list. Working days are Monday to Friday, and the screen says holidays are not known |
| Reminders, snooze, "tomorrow", "wrong date", stop | Exact-minute alarms |
| Calendar, email and dialler handoff by the user | Sending from inside UnfoldIt; reading the user's inbox or call log |
| Replies, returns, rejections, one follow-up | Judging that a reply is genuine |
| Latest start and closed paths in "try another date" (F07) | Payments |
| A made-up practice plan with dates counted from today | Backup of plans (Phase 10) |

## 2. Facts from the code and the sources

| Fact today | What Phase 9 does |
|---|---|
| The Plan tab is a stub: it lists when the DU answer changes and says "nothing to do" (`screens/case.tsx`, `Plan`) | Task 8 replaces it |
| `approval.ts` has one action, `ask-office`, and one simulated channel | Task 5 adds real channels without changing the simulated one |
| Receipts count only from the made-up office (`SAMPLE_OFFICE`) | Stays. A real reply is "a reply you added", never "the office confirmed" |
| The DU notices print `office@admission.du.ac.in` on line 6 | Offered as a contact, with that line shown. Never filled in the test app |
| Today is 30 December 2026. The last open DU date is **4 January 2027** | A practice plan (Task 10) so that the demo still works afterwards |
| The DU day boundaries (spec chapter 04) give the last days 10, 20 and 25 December and 4 January | These become the plan's official dates |
| `demo-du.2026-12-16` is a signed made-up update that moves the covered date from 20 to 21 December | It is the "deadline extended" test |
| `values.ts` has `addDays` and `daysBetween`, and no working days or time zones | Task 1 |
| A notice tap, permission request and notification channel exist from Phase 8 | Reminders use their own channel and reuse the permission |
| The office question's attachment is a public notice packed into the app | Handed over as a stream from the app's own assets. No plain copy is written |

## 3. Decisions

**For the owner to confirm**

| # | Proposal | Why | If you want otherwise |
|---|---|---|---|
| 1 | **Calendar:** UnfoldIt opens your calendar app's "new event" screen, and you press save | No calendar permission. UnfoldIt cannot read your calendar | It then cannot move or delete the event later. After an extension it says your calendar may show the old date |
| 2 | **Reminders around 9 in the morning**, using Android's ordinary alarms | No special "exact alarm" permission | They can be some minutes or, on a saving phone, longer late. The app says so |
| 3 | **Email:** in the real app the DU address is filled in with its source line. **In UnfoldIt Test the "To" field is empty** | A test must never reach a real office | Fill it in both |
| 4 | **A practice plan**, clearly marked made up, with dates counted from today | The real DU dates end on 4 January 2027 | Show only the DU example |
| 5 | **Working days are Monday to Friday**, no holiday list, latest start marked as an estimate | We have no checked holiday list | Give me a list to include |

**Already decided here**

| Decision | Reason |
|---|---|
| A plan is made only when the user taps "Make a plan". Later new steps are offered, not added by themselves | F15: the user approves the checklist |
| Official dates of an accepted plan update by themselves from a checked source, and the old date stays visible | A saved plan must not stay wrong |
| Reference code of a question is fixed when the draft is made | It is part of what the user approves |
| Quiet hours are 21:00 to 08:00 and not a setting | One less screen |
| A reply's label is suggested by plain word rules and confirmed by the user | No model is needed, and the user decides |

## 4. How it fits together

```text
checked case (rules, notices, claims)
        |  duPlan / own steps                       user: "wrong date", "tomorrow", my date
        v                                                        |
   steps ---- timeline(today, working days) ----> official | latest start | your date
        |                                                        |
        +--> reminders (random ID + time) ---> Kotlin alarm ---> "A reminder is due"
        |
        +--> draft -> exact preview -> approval -> recheck + record handoff (one save)
                                                        -> email / dialler app (you press send)
                                                        -> "Did you send it?" -> reply you add
                                                        -> one follow-up, or goal done
```

**What is known about a question**

| State | Set by | Completes a step that needs |
|---|---|---|
| Handed off | UnfoldIt opened your app | nothing |
| You say you sent it / did not send it | You | proof of sending |
| Reply added: answered, partial, evasive, unrelated, returned, rejected | You, with a suggestion | an answer, only for "answered" |
| Office confirmed | A matching receipt (made-up office only) | proof of sending |

**New files**

| File | Job |
|---|---|
| `packages/core/src/dates.ts` | Working days, time zones, end of a day |
| `packages/core/src/plan.ts` | Steps, three dates, impossible paths, merging after a change, the DU plan |
| `packages/core/src/reminders.ts` | Which reminders there are, and the follow-up date |
| `packages/core/src/handoff.ts` | States, stale warning, reply labels, contacts |
| `packages/store/src/plan.ts` | Plan, handoff and reply tables |
| `apps/mobile/src/case/plan.ts` | Makes and syncs the plan of a case |
| `apps/mobile/src/{reminders,handoff}.ts` | The phone's side, after unlock |
| `apps/mobile/src/screens/{plan,replies}.tsx`, `i18n/plan.{en,hi}.ts` | Screens and words |
| `modules/vault/.../{Reminders,ReminderReceiver,Outside,PublicAssets}.kt` | Alarms, notification, the three intents, the attachment |

---

## 5. Tasks

### Task 1: Working days and time zones

**Files:** Create `packages/core/src/dates.ts`, `packages/core/test/dates.test.ts`. Modify `packages/core/src/index.ts`.

**Produces:**
```ts
interface WorkCalendar { id: string; weekend: readonly number[]; holidays: readonly CivilDate[] }  // 0 = Sunday
const WEEKENDS: WorkCalendar;                       // { id: 'weekends-1', weekend: [0, 6], holidays: [] }
isWorkingDay(d: CivilDate, cal: WorkCalendar): boolean
addWorkingDays(d: CivilDate, n: number, cal: WorkCalendar): CivilDate | null   // n may be negative; 0 gives d
type Zone = string;                                 // known: 'Asia/Kolkata'
endOfDay(d: CivilDate, zone: Zone): number | null   // epoch ms; null for an unknown zone
```

- [ ] **Step 1: Write the failing tests.**
  - `addWorkingDays('2026-12-30', 5, WEEKENDS) === '2027-01-06'`; with a made-up holiday `2027-01-01`, `'2027-01-07'`.
  - `addWorkingDays('2027-01-04', -1, WEEKENDS) === '2027-01-01'`; `n = 0` on a Saturday gives the Saturday.
  - `endOfDay('2027-01-04', 'Asia/Kolkata') === Date.UTC(2027, 0, 4, 18, 29, 59, 999)`; `'Mars/Base'` gives `null`.
  - A weekend of all seven days gives `null`, not an endless loop.
- [ ] **Step 2:** `node --test packages/core/test/dates.test.ts`. Expected: FAIL, module not found.
- [ ] **Step 3:** Implement. Asia/Kolkata is a fixed +05:30 with no summer time, so a two-line offset table is enough.
- [ ] **Step 4:** Tests pass. Commit.

### Task 2: Plan steps and the three dates

**Files:** Create `packages/core/src/plan.ts`, `packages/core/test/plan.test.ts`. Modify `index.ts`.

**Consumes:** Task 1; `Turn` and `whenAnswerChanges` from `case-view.ts`.

**Produces:**
```ts
type Owner = 'you' | 'office';
type Proof = 'own-mark' | 'proof-of-sending' | 'answer';
interface SourceRef { id: string; line: number | null; version: string; madeUp: boolean }
type Due =
  | { kind: 'fixed'; date: CivilDate; zone: Zone; source: SourceRef | null }      // null: typed by the user
  | { kind: 'after'; fact: string; days: number; working: boolean; zone: Zone; source: SourceRef | null }
  | { kind: 'none' };
interface StepSpec { id: string; key: string; params: Record<string, string>; owner: Owner; proof: Proof; due: Due; lead: number | null; after: string[] }
interface Step extends StepSpec { state: 'open' | 'done' | 'stopped' | 'wrong-date' | 'source-gone'; target: CivilDate | null; movedFrom: CivilDate | null }
interface Timing { official: CivilDate | null; startBy: CivilDate | null; unknownWait: boolean;
  status: 'open' | 'today' | 'late-start' | 'passed' | 'no-date' | 'needs-receipt-date'; targetTooLate: boolean }
timeline(steps: readonly Step[], facts: Readonly<Record<string, CivilDate>>, today: CivilDate, cal: WorkCalendar): Map<string, Timing>
mergePlan(saved: readonly Step[], proposed: readonly StepSpec[]): { steps: Step[]; offered: StepSpec[]; moved: string[] }
duDeadlines(turns: readonly Turn[]): { last: CivilDate; percents: string[]; conditional: boolean }[]
duPlan(turns: readonly Turn[], asksCoverage: boolean, source: (date: CivilDate) => SourceRef): StepSpec[]
```

`startBy` is worked backwards: the earlier of the step's own official date and every later step's `startBy`, then minus `lead` working days. `lead: null` sets `unknownWait` on the step and on every step before it. `late-start` means `startBy` is before today while the official date is not.

- [ ] **Step 1: Write the failing tests.**
  - `duDeadlines` of the DU turns gives exactly `2026-12-10` (100, everyone), `2026-12-20` (100, conditional), `2026-12-25` (50, everyone), `2027-01-04` (50, conditional).
  - On `2026-12-30` the first three are `passed`; the fourth is `open` with `startBy = '2027-01-01'` for `lead: 1`.
  - "Get the official list" (`lead: null`) before "withdraw": both have `unknownWait`.
  - On `2027-01-02` the fourth step is `late-start`; on `2027-01-04` `today`; on `2027-01-05` `passed`.
  - `after` a receipt: without the fact `needs-receipt-date` and `official: null`; with `receivedOn = '2026-12-30'`, 15 days, not working, `official = '2027-01-14'`. The notice's issue date is never used instead.
  - **Extension keeps the personal date:** saved step official `2027-01-04`, target `2027-01-02`; proposed official `2027-01-05` gives target `2027-01-02`, `movedFrom = '2027-01-04'`, state unchanged.
  - A date moved to before the target: target stays, `targetTooLate` true.
  - A saved step that is no longer proposed: state `source-gone`, `official: null`. A step of the user's own (`source: null`) is never touched.
  - A new proposed step is in `offered`, not in `steps`. A cycle in `after` gives `no-date`, not a loop.
- [ ] **Step 2:** `node --test packages/core/test/plan.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Tests pass. Commit.

### Task 3: Reminder times and the follow-up date

**Files:** Create `packages/core/src/reminders.ts`, `packages/core/test/reminders.test.ts`. Modify `index.ts`.

**Consumes:** `Step`, `Timing`, `endOfDay`, `addWorkingDays`.

**Produces:**
```ts
type ReminderKind = 'planned' | 'latest-start' | 'day-before' | 'check-after';
interface Reminder { local: string /* 'YYYY-MM-DDT09:00' */; notAfter: number | null; steps: { id: string; kind: ReminderKind }[] }
remindersFor(steps: readonly Step[], timings: ReadonlyMap<string, Timing>, now: { date: CivilDate; time: string }): Reminder[]
followUpOn(sent: CivilDate, deadline: CivilDate | null, cal: WorkCalendar): CivilDate
followUpDue(x: { sent: CivilDate; deadline: CivilDate | null; today: CivilDate; resolved: boolean; cancelled: boolean; made: number }, cal: WorkCalendar): CivilDate | null
```

`notAfter` is six hours before the official day ends, and only for `latest-start` and `day-before`.

- [ ] **Step 1: Write the failing tests.**
  - Official `2027-01-04`, start by `2027-01-01`, target `2027-01-02`, today `2026-12-30`: reminders on 01-01, 01-02, 01-03 and 01-05 (check after), each at `09:00`.
  - Two reasons on one day give one reminder with two entries. Two steps on one day also give one.
  - Nothing for a day that is past, or today after 09:00. Nothing for `done`, `stopped`, `wrong-date`, `source-gone` or `needs-receipt-date`.
  - A passed deadline gives no reminder at all.
  - `notAfter` for the 01-04 deadline equals `Date.UTC(2027, 0, 4, 12, 29, 59, 999)`.
  - `followUpOn('2026-12-30', '2027-01-04') === '2027-01-01'` (half the window); with no deadline `'2027-01-06'` (five working days).
  - `followUpDue` is `null` when resolved, cancelled, `made >= 1`, or the deadline has passed.
- [ ] **Step 2:** Run the file. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Tests pass. Commit.

### Task 4: The vault keeps plans

**Files:** Create `packages/store/src/plan.ts`, `packages/store/test/plan.test.ts`. Modify `packages/store/src/{migrations,vault,index}.ts`.

**Produces:** migration `PLAN_STEP`, after `GAP_STEP`:

| Table | Columns |
|---|---|
| `plan_step` | `case_id, id, position, spec` (JSON), `state`, `target`, `moved_from`, `done_by`, `updated_at`; key `(case_id, id)` |
| `plan_fact` | `case_id, name, date` |
| `plan_goal` | `case_id` (key), `achieved_at` |

```ts
vault.plan(caseId): Promise<{ steps: Step[]; facts: Record<string, CivilDate>; achievedAt: string | null }>
vault.savePlan(caseId, steps: readonly Step[]): Promise<void>
vault.setStep(caseId, stepId, patch: Partial<Pick<Step, 'state' | 'target'>> & { doneBy?: string }): Promise<boolean>
vault.setPlanFact(caseId, name, date: CivilDate): Promise<void>
vault.achieveGoal(caseId, on: boolean): Promise<void>
vault.allPlans(): Promise<{ caseId: string; steps: Step[]; facts: Record<string, CivilDate>; achievedAt: string | null }[]>
```

Plan changes make no new case revision, so they do not end an approval.

- [ ] **Step 1: Write the failing tests.** Round trip of a step with every field; deleting a case removes all its rows; the Phase 2 sample vault and the Phase 4 vault open, upgrade and keep their cases; a migration stopped half way leaves the old version working; `savePlan` leaves `case_.revision` and the current approval as they were.
- [ ] **Step 2:** `node --test packages/store/test/plan.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement, following `alerts.ts`: functions on `Db`, thin methods on `Vault`.
- [ ] **Step 4:** `node --test "packages/*/test/*.test.ts"` passes. Commit.

### Task 5: Approvals for a real handoff, and what is known afterwards

**Files:** Create `packages/core/src/handoff.ts`, `packages/core/test/handoff.test.ts`. Modify `packages/core/src/approval.ts`, `packages/core/test/approval.test.ts`, `packages/store/src/{migrations,plan,vault}.ts`.

**Produces:**
```ts
type Channel = 'simulated' | 'email' | 'dialler';
type OfficeAction = 'ask-office' | 'follow-up';
// OfficeContent gains: channel: Channel; heading: string; reference: string
// A draft or approval saved before reads as channel 'simulated', heading '', reference ''
interface Handoff { id: string; approvalId: string; caseId: string; subject: string; channel: 'email' | 'dialler'; reference: string;
  evidence: Record<string, string>; createdAt: string; userSaid: 'sent' | 'not-sent' | null }
type Label = 'answered' | 'partial' | 'evasive' | 'unrelated' | 'returned' | 'rejected';
interface Reply { id: string; caseId: string; about: string; text: string; label: Label; addedAt: string }
stateOf(h: Handoff, replies: readonly Reply[]): 'handed-off' | 'sent' | 'not-sent' | 'replied'
isStale(h: Handoff, evidenceNow: Readonly<Record<string, string>>): boolean      // false when 'not-sent'
suggestLabel(text: string): Label | null
contactsIn(lines: readonly { line: number; text: string | null }[]): { kind: 'email' | 'phone'; value: string; line: number; quote: string }[]
vault.handOver(caseId, id, check): Promise<{ ok: true; handoff: Handoff } | { ok: false; reason: Ended | 'none' | 'unanswered' }>
vault.saySent(caseId, handoffId, said): Promise<boolean>
vault.neverLeft(caseId, handoffId): Promise<void>              // the app could not be opened
vault.addReply(reply): Promise<void>;  vault.handoffs(caseId);  vault.replies(caseId)
```

New tables in a step `HANDOFF_STEP`: `handoff` (unique `approval_id`; unique `(case_id, subject)` while `user_said IS NULL`) and `reply`.

- [ ] **Step 1: Write the failing tests.**
  - **Action integrity, 20 cases, each must give its reason and record nothing:** recipient; one character of text; a trailing space; heading; reference; channel; attachment added; attachment removed; file bytes changed; file renamed; permission to attach off and on again; text changed and changed back; a source version changed; a source removed; case revision; another case; action; expired; clock set before the approval; approval used twice.
  - While one handoff is unanswered, a second `handOver` and a new approval give `unanswered`.
  - `neverLeft` removes the handoff; the old approval stays used.
  - `isStale` is true after a source version changes, false after `not-sent`.
  - `suggestLabel`: "Your application is returned as incomplete" gives `returned`; "has been rejected" gives `rejected`; "Thank you for your email" gives `null`; a text with a list and the word "departments" gives `answered`; "we will look into it" gives `evasive`.
  - `contactsIn` of the DU page gives `office@admission.du.ac.in` at line 6; of a page without one, nothing.
  - Old saved approvals still read, and the Phase 3 simulated send behaves exactly as before.
- [ ] **Step 2:** Run both test files. Expected: the new ones FAIL.
- [ ] **Step 3:** Implement. `handOver` does the last check, ends the approval and records the handoff in one transaction.
- [ ] **Step 4:** All package tests pass. Commit.

### Task 6: Opening the user's own apps

**Files:** Create `modules/vault/android/src/main/java/com/unfoldit/vault/{Outside,PublicAssets}.kt`, `apps/mobile/src/handoff.ts`, `apps/mobile/test/handoff.test.ts`. Modify `VaultModule.kt`, `modules/vault/src/index.ts`, both manifests.

**Produces:**
```ts
native.openEmail(to: string, subject: string, body: string, assets: string[]): 'opened' | 'no-app'
native.openDialler(number: string): 'opened' | 'no-app'
native.openCalendar(title: string, date: string /* all day */, note: string): 'opened' | 'no-app'
handOver(vault, updates, caseId, open: Opener): Promise<{ ok: true } | { ok: false; reason: Ended | 'none' | 'unanswered' | 'no-app' }>
```

- Email: `ACTION_SENDTO mailto:` without a file; with a file, `ACTION_SEND` with a `mailto:` selector, so that only email apps are offered.
- `PublicAssets` is a non-exported provider with a read grant. It serves only the packed DU notices, by a fixed list of names, as a stream.
- Calendar uses `ACTION_INSERT` on `CalendarContract.Events`. The default title is "Last day for a saved paper (UnfoldIt)" and names nothing.

- [ ] **Step 1: Write the failing tests** with a fake opener. Waiting updates are taken in **before** the check, so a fresh correction ends the approval and the opener is never called; the handoff is recorded before the opener runs (a throwing opener leaves no `sent` state); `no-app` leaves no handoff; a covered case never attaches the clear page by itself; the provider's name list equals the packed files.
- [ ] **Step 2:** `node --test apps/mobile/test/handoff.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement TypeScript, then Kotlin.
- [ ] **Step 4:** Tests pass and `scripts/build-apk.sh selftest` builds. Commit.

### Task 7: Reminders on the phone

**Files:** Create `modules/vault/.../{Reminders,ReminderReceiver}.kt`, `apps/mobile/src/reminders.ts`, `apps/mobile/test/reminders.test.ts`. Modify both manifests, `VaultModule.kt`, `modules/vault/src/index.ts`, `apps/mobile/src/{App.tsx,session.tsx,updates.ts}`, `scripts/apk-rules.ts`.

**Produces:**
```ts
native.setReminders(list: { id: string; at: string; notAfter: number | null }[], words: string): void   // replaces all
native.reminderState(): { count: number; next: string | null; lastShown: string | null }
native.reminderTapped(): boolean
syncReminders(vault, now): Promise<void>      // after unlock, after any plan change, update or deletion
```

Kotlin keeps only the list. The time is `min(local time in today's zone, notAfter)`; if that falls between 21:00 and 08:00 it moves back to 20:00 before. The receiver sets the alarms again after a restart, a time or zone change and an app update. An alarm more than 24 hours late is dropped; the app shows the missed step instead.

- [ ] **Step 1: Write the failing tests** with a fake native part. The list holds only `id`, `at`, `notAfter` (the test fails on any other key); IDs are random, not case or step IDs; deleting a case, achieving a goal and "stop" remove their reminders; "Delete everything" sets an empty list; a second sync with nothing changed gives the same list.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement with `AlarmManager.setAndAllowWhileIdle`, no exact-alarm permission, its own channel "Reminders". The words are "A reminder is due. Open UnfoldIt."
- [ ] **Step 4:** Tests and build pass; `scripts/check-apk.mjs` passes. Commit.

### Task 8: The Plan screen

**Files:** Create `apps/mobile/src/case/plan.ts`, `src/screens/plan.tsx`, `src/i18n/plan.{en,hi}.ts`, `apps/mobile/test/plan.test.ts`. Modify `src/screens/{case,home}.tsx`, `src/case/build.ts`, `src/i18n/index.ts`.

**Consumes:** Tasks 1 to 4, 6, 7.

**Produces:** `proposePlan(c: OpenCase): StepSpec[]` and `syncPlan(vault, c): Promise<{ moved: string[]; offered: StepSpec[] }>`.

What the screen shows, in this order:

1. **Next step**, with its three dates on three separate lines: official (with a tap to the source line), latest safe start ("estimate", and "waiting time not known" where so), your date.
2. All steps with owner, proof needed, state, source and when the source was last checked. For each: Done, Tomorrow, Another date, Wrong date, Stop.
3. Closed paths: what can no longer be done, and what still can.
4. "Put it in my calendar" and "Remind me" (asks for notifications only here, and says what happens without them).
5. "Add a step of my own": words, a date or "N days from the day I received it", days needed.
6. "My goal is done": stops its reminders; the watch stays.

Home shows one "Next step" card across all cases. "Try another date" adds the latest start and says when a path is closed.

- [ ] **Step 1: Write the failing tests.** `proposePlan` for a DU case gives the four dates of Task 2 and nothing for a case without rules; a date claim of a photographed paper can become a step with its line; `syncPlan` after `demo-du.2026-12-16` moves 20 to 21 December and 4 to 5 January and keeps the personal date; after a withdrawal the step is `source-gone`; `syncPlan` on a case without a plan makes none; every new key exists in both languages (the existing `i18n.test.ts`).
- [ ] **Step 2:** `node --test apps/mobile/test/plan.test.ts apps/mobile/test/i18n.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement with the existing `ui.tsx` parts and test IDs `plan-next`, `plan-official`, `plan-start`, `plan-target`, `step-*`.
- [ ] **Step 4:** All app tests and `tsc` pass. Commit.

### Task 9: Question, handoff, reply and follow-up screens

**Files:** Create `src/screens/replies.tsx`. Modify `src/screens/office.tsx`, `src/case/office.ts`, `src/screens/{home,plan}.tsx`, strings. Test `apps/mobile/test/office.test.ts`.

- The question screen keeps "Simulated send" and adds "Open in my email app", and "Open dialler" only when a number stands in a source line.
- Before leaving: the exact To, subject, text and files, and "UnfoldIt cannot take this back once your app has it".
- On return, and until answered: "Did you send it?" with yes, no and later.
- A changed source after a handoff gives a warning on the case and on Home.
- "Add a reply": paste, see the suggested label and what is still open, confirm or choose. Returned or rejected reopens the steps that needed an answer, with the reason; the first attempt stays.
- Follow-up: offered once when due, with a new preview and approval.
- With no contact in a source line, it says so and names the other routes: what the notice itself says ("contact their respective departments", line 18), or typing the address in your own app.

- [ ] **Step 1: Write the failing tests.** Partial reply leaves the answer step open and names what is missing (the list of departments); `sent` completes a `proof-of-sending` step and **not** an `answer` step; `rejected` reopens a done step and keeps the handoff; after one follow-up none is offered again; the recipient in a self-test build is empty and in other builds is the address with its line.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** All tests and `tsc` pass. Commit.

### Task 10: Practice plan and phone trials

**Files:** Modify `src/screens/intake.tsx` or `home.tsx`, `src/case/plan.ts`, `src/selftest/index.tsx`; create `src/case/practice.ts`, `apps/mobile/test/practice.test.ts`.

- "Try a made-up deadline": a text case marked "made up", with an office question due in 10 days, and a button "Pretend the deadline is moved 3 days later". Its dates count from today. The office in it does not exist.
- Self-test only: "Reminder in 2 minutes", and the reminder state (how many are set, the next time).

- [ ] **Step 1: Write the failing tests.** For any `today`, the official date is today + 10; moving it gives + 13 and keeps the personal date; every screen text of this case says it is made up.
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Tests pass. Commit.

### Task 11: Prove it and hand over

- [ ] **Step 1:** Run everything (section 6). Expected: all pass. Report anything that does not, with its output.
- [ ] **Step 2:** `scripts/build-apk.sh selftest`, `scripts/check-apk.mjs`, install on the vivo phone (an update, so that the saved vault is upgraded).
- [ ] **Step 3:** My own trials on the phone (section 6). Write every result, also the failed ones and those not tried.
- [ ] **Step 4:** One review of the whole branch by a fresh Antigravity reviewer against this plan; fix what is real.
- [ ] **Step 5:** `docs/signoff/phase-09.md` with build ID, results and what is open. **Stop for your phone check.** Merge, tag `phase-09` and push only after you say it passes.

**Order:** 1, 2, 3, 4, 5, then 6, 7, 8, 9, 10, 11. **If time runs short:** 1, 2, 4, 8 and 7 give a plan with three dates and reminders; 5, 6 and 9 add the handoff. The phase counts as complete only with all of them.

---

## 6. Everything that is tested

### On the PC, automatic

| Command | What it covers |
|---|---|
| `node --test "packages/*/test/*.test.ts"` | Tasks 1 to 5, database upgrades, frozen linker files |
| `node --test "apps/mobile/test/*.test.ts" "services/review/test/*.test.ts" "scripts/test/*.test.ts"` | Tasks 6 to 10, strings, earlier phases |
| `node_modules/.bin/tsc -p .` in each of the five packages | Types |
| `cd services/api && uv run pytest -q` | Server, unchanged by this phase |
| `node scripts/two-year-test.mjs` | Two Year Test, both branches |
| `node scripts/check-git.mjs`, `check-source-hashes.mjs`, `check-public.mjs` | No keys in Git, archive unchanged |
| `scripts/check-apk.mjs` | Permissions, no private key, no exact-alarm or calendar permission |

The gate of the master plan: **20 changed approvals and a revoked permission give zero stale handoffs**; a partial answer; three separate states; an extension keeps your date.

### On the phone, by me, before I ask you

| Trial | Expected |
|---|---|
| Upgrade over the installed app | Old cases and links are there |
| Native self-tests (vault, files, reader) | As at the Phase 8 sign-off |
| Reminder in 2 minutes: app open, in background, swiped away, locked | The general notice comes. A tap opens UnfoldIt |
| Restart, then time zone change | Reminders are set again. **The restart only if you allow it** |
| Force stop | Nothing comes; after opening they are set again |
| Notifications refused | No notice, and the screen says so |
| Airplane mode, demo of Phase 3 | 9 of 9 steps still work |
| Email handoff with and without the file | The email app opens with exactly the previewed text and file. **I send nothing** |
| Calendar and dialler | Their screens open; nothing is saved or dialled by me |
| Lock while in the email app, come back | "Did you send it?" is asked |
| Hindi and largest font on the new screens | Readable, same dates |

What I cannot prove: that reminders stay on time for days on a vivo phone that saves battery. I record what the trials show.

### Your phone check

1. **Extend a deadline: your date stays.** Practice plan: set your own date, tap "moved 3 days later". Then the DU demo: "next update".
2. **Hand a draft to your own email, then change the source: a warning appears.** Type your own address in the email app.
3. **Return without sending: the app asks.**
4. **Add a rejection: the right steps reopen.** Paste "Your request is rejected because the form is incomplete."
5. **A reminder arrives.** "Reminder in 2 minutes", then close the app.

---

## 7. What I need from you

| When | What |
|---|---|
| Now | Yes or changes to this plan, and to the five decisions of section 3 |
| During the build | The phone plugged in by USB and left unlockable. Nothing else |
| Phone trials | One yes or no: may I restart the phone once? |
| Your check | An email app signed in on the phone, your own address, and notifications allowed for UnfoldIt Test |

No download, no new account, no key and no money is needed.

## 8. Not done by this phase

Carried over and still open: the linking bar of Phase 6 is not met; PDF papers cannot be compared; no natural change has been observed; historical replay needs an unseen draft; the pilot app needs its custodian's key and its own Firebase entry. Both review roles were played by a script and must be two people for real use.
