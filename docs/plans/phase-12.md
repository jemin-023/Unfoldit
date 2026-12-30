# UnfoldIt Phase 12: expansion

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task, in one session. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** A saved paper can be asked one question and shows its dates in order. A public source can be shared as a link or QR label that says nothing about the user. The app can take in more languages, but only after a speaker has approved them. Google Drive and read-only assistant access are built against stand-ins and stay off.

**Architecture:** Everything that decides something is plain TypeScript in `packages/core`, tested on the PC, with thin screens on top. The public status page is a new part of the public service and is worked out from the updates that are already signed and out. Staff see reports on the review page. The assistant service is a separate program with its own port and a database opened for reading only.

**Tech stack:** what is there already: TypeScript 6, React Native, FastAPI, SQLite. **No new package, no Kotlin change, no database step on the phone, no paid call.**

**Spec:** [DEVELOPMENT_PLAN.md](../DEVELOPMENT_PLAN.md) (Phase 12), chapters [02](../../UnfoldIt_Final/Specification/02_Feature_catalogue.md) (F10, F18), [07](../../UnfoldIt_Final/Specification/07_Reading_and_models.md) (Gujarati), [10](../../UnfoldIt_Final/Specification/10_Watches_and_sync.md) (user-selected storage), [13](../../UnfoldIt_Final/Specification/13_Security_and_privacy.md) and [15](../../UnfoldIt_Final/Specification/15_Engineering_contracts.md) (public status link), and the [plan review](../reviews/UnfoldIt_Development_Plan_Review.md).

**Baseline:** `b29e4f7`, the Phase 11 merge. On 31 December 2026 it passed 810 JavaScript tests (2 to-do), 158 server tests, types, source hashes, the Git check, the bundle check and the Two Year Test.

**Order from the owner:** plan, tests, code, test everything that needs no phone, merge into `main`, and list what is left for the phone. The master plan normally asks for the phone check before the merge. Here the merge comes first, so every phone check is recorded as not done. Merging is not releasing.

## What Phase 11 left open

Read on `main`, not fixed here: the education pack is off because it has no named owner and reviewer, the pack selector is not wired into the app, there is no release candidate per pack, the test vault on the phone reports an opening error, and there is no `docs/signoff/phase-11.md`.

## Global constraints

- The offline demo from Phase 3 and the Two Year Test keep working.
- A question, its answer and the date line are worked out on the phone. The question is not saved and not sent.
- With any unread part, the answer to a question that finds nothing is exactly: "I couldn't verify this in the pages I could read." It never says that something is not in the paper.
- Each answer is labelled "Found in your document" or "Explained", and opens the marked place on the page.
- A public label holds a record number and the address of the service. No case, person, answer, phone or tracking value.
- A report from the public opens a review. No report can write, approve or publish an update.
- No machine-written translation may be marked as reviewed by a speaker. A language without a valid review is not offered outside the self-test app.
- Drive asks for `drive.file` only. The assistant service can only read public records.
- The private remote model stays off. Nothing in this phase adds a route for it.
- The ten files of `freeze-13.json` stay untouched. Automated tests contact no live site.
- English and Hindi strings have the same keys, values and numbers.

## What works with what

The development plan asks every expansion to declare this. It is code in `packages/core/src/support.ts`, shown in Settings, and tested.

| Action | English | Hindi | Gujarati |
|---|---|---|---|
| Words of the app | Yes | Yes | Draft, off until a speaker approves it |
| Read a photo or scan | Yes | Yes | No. The text is marked unread, and it can be typed |
| Read typed or pasted lines | Yes | Yes | Figures only |
| Ask a paper a question | Yes | Yes | Only words that are written the same in question and paper |
| Plain explanation | Yes | Yes | No |
| Listen | Yes | Yes | No, text only |
| Public status page | Yes | Yes | No |

Formats for a question: a photographed, scanned or PDF paper that is saved as a paper case. Pasted texts and Office files are not covered. Google Drive: nothing in this build.

## Decisions

| # | Decision | Why | Cost if wrong |
|---|---|---|---|
| 1 | A question is a careful search with fixed rules, no model | It cannot invent an answer, it needs no network and works on every phone | Questions in quite different words find nothing |
| 2 | Every telling word of the question must stand in the same section or its heading. Otherwise the section is shown under "may not answer you" | "What is the hostel fee?" must not be answered with the admission fee | More "not found" than a looser search |
| 3 | The number of a public record is the first 100 bits of a SHA-256 over source and version, in letters and digits | The phone makes the label without asking the server, so nobody learns what was shared | Somebody could work out which record a number is. The record is public anyway |
| 4 | The phone works out the status from the signed list it already has, and shows until when that list is valid | No new request, and it works offline | It is as old as the last check, and it says so |
| 5 | Our own QR code writer, checked against an independent writer and reader | No new package | About 150 lines to keep |
| 6 | The label is offered only when the build names an https address in `EXPO_PUBLIC_STATUS_HOST`. Today there is none | A label must never point at `127.0.0.1` | The feature is invisible until a domain exists |
| 7 | The report form shows what will be sent, with addresses and long numbers removed, and sends it only after that | Chapter 15: strip identifying details with user confirmation | One more tap |
| 8 | Gujarati is the first new language, as a draft of the main screens. The rest falls back to English | One language done with its gate shows the way. Drafts are not offered to anybody | A reviewer has to finish the rest |
| 9 | Drive sign-in on Android needs Google's own library and a registered app. Custom addresses and loopback are no longer allowed there | Google's rules, read on 31 December 2026 | The native half is a later step that needs a new package and the owner's Google app |
| 10 | The assistant service speaks MCP `2026-07-28` and answers `2025-11-25` and `2025-06-18` as well | Both kinds of clients exist now | A little more code |
| 11 | The four releases share the branch `phase-12`, one commit or more each | The owner asked for one push | They cannot be reverted by branch, only by commit |

## Review focus

| Situation | Expected | Task |
|---|---|---|
| The one unread line is the one that holds the answer | "I couldn't verify this in the pages I could read", with the unread place offered | 1 |
| The paper says the opposite ("The deposit is not refundable") | The whole sentence is shown with its "not" and its exceptions | 1 |
| A printed label is older than the newest correction, or the source could not be checked | "Changed since this label was made", or "unable to check", never "current" | 4, 5 |
| A report holds a phone number, a web page as code, or 200 copies | Removed, shown as text, refused after a limit | 5 |
| Drive is disconnected while an answer is on its way | The late answer is dropped and nothing is stored | 8 |

---

## 12a · Questions and dates

### Task 1: Ask a paper
**Files:** create `packages/core/src/ask.ts`, `packages/core/test/ask.test.ts`; change `packages/core/src/index.ts`.

**Produces:** `askPaper(view: DocumentView, pages: readonly ReadPage[], question: string): PaperAnswer`, with `PaperAnswer = { kind: 'answer'; passages: PaperPassage[]; complete: boolean } | { kind: 'not-verified'; near: PaperPassage[]; unread: LineRef | null } | { kind: 'not-found'; near: PaperPassage[] } | { kind: 'unclear'; why: 'empty' | 'too-long' | 'no-words' }` and `PaperPassage = { block: string; best: LineRef; lines: LineRef[]; quote: string; how: 'found' | 'explained'; explanation: Explained | null; doubtful: boolean }`.

- [x] Failing tests: a date question cites the line with the date; the hostel fee is not answered with the admission fee; "not refundable" keeps its "not"; an exception stays with its rule; an unread line, a gap or a missing page turns "not found" into "not verified"; a fully read paper gives "not found"; an uncertain line is marked doubtful; a Hindi question on a Hindi paper; several last dates are all shown; an order written in the paper changes nothing; empty, 301 characters and "what is the" are unclear; every cited line exists on a page.
- [x] Build it. Run `node --test packages/core/test/ask.test.ts`. Commit.

### Task 2: Dates in order
**Files:** create `packages/core/src/date-line.ts`, `packages/core/test/date-line.test.ts`; change `packages/core/src/index.ts`.

**Produces:** `dateLine(input: { claims: readonly ReadClaim[]; findings: readonly Finding[]; steps: readonly PlanStep[]; facts: Readonly<Record<string, CivilDate>>; today: CivilDate }): { rows: DateRow[]; unread: LineRef[] }`, `DateRow = { date: CivilDate; kind: 'paper' | 'official' | 'start' | 'own' | 'today'; words: string | null; step: Pick<PlanStep, 'key' | 'params'> | null; line: LineRef | null; days: number; space: 0 | 1 | 2 | 3; doubt: boolean }`.

- [x] Failing tests: sorted, with today in its place; days across a leap day and a year; official, latest start and own day of a step are three rows; a moved target never changes the official row; a date with the wrong weekday is marked; an unread date is listed apart and never placed; the same date in the same line only once; nothing to show gives only today.
- [x] Build it. Commit.

### Task 3: The screens
**Files:** create `apps/mobile/src/screens/ask.tsx`, `apps/mobile/src/screens/dates.tsx`, `apps/mobile/src/i18n/phase12.ts`, `apps/mobile/test/ask-words.test.ts`; change `i18n/index.ts`, `screens/document.tsx`, `screens/plan.tsx`, `test/i18n.test.ts`.

- [x] Failing tests: the exact sentence above; "not", "only" and "may not" kept in Hindi; every row of the date line has a sentence for the screen reader and the table shows the same rows as the line.
- [x] Build: the question card on the Answer tab, an answer opens the page at its line; the date line on the Plan tab with a table beside it. Types. Commit.

## 12b · Public status

### Task 4: The record, its status and the QR code
**Files:** create `packages/core/src/status-link.ts`, `packages/core/src/qr.ts`, `packages/fixtures/records/status-cases.json`, tests for both; change `index.ts`.

**Produces:** `recordId(source, version, hash: Hash): Promise<string>`, `statusUrl(host, id): string | null`, `publicStatus(input: { source: DirectorySource; version: string; events: readonly StatusEvent[]; expires: string; now: string; complete: boolean }): PublicStatus` with `standing: 'no-change-known' | 'changed' | 'newer-edition' | 'withdrawn' | 'unknown-version'`, `check: WatchState`, `affected: string[]`, `changedOn`, `version`, `lastSuccess`, `validUntil`, `complete`; `qrCode(text: string): boolean[][]`.

- [x] Failing tests: the shared cases (also run by the server, Task 5); a made-up or unsafe host gives no address; the address holds nothing but host and number; the QR code equals the fixed squares made by an independent writer for versions 1 to 10.
- [x] Build it. Read the codes back with an independent reader outside the repository. Commit.

### Task 5: The page, the offline copy and reports
**Files:** create `services/api/app/status.py`, `services/api/tests/test_status.py`; change `app/db.py` (table `report`), `app/main.py`, `app/staff.py`, `tests/test_public.py`, `services/review/public/review.js`.

| Call | Does |
|---|---|
| `GET /v1/status/{record}` | The status as JSON |
| `GET /s/{record}?lang=en\|hi` | The page. No script, no cookie, nothing from another site |
| `GET /s/{record}/copy?lang=` | One file to keep. It says until when it is valid, 7 days, and turns itself to "expired" |
| `POST /s/{record}/report` | First shows what would be sent, then opens a review |
| `GET /staff/reports`, `POST /staff/reports/{id}/close` | Staff only, on this PC |

- [x] Failing tests: the shared cases; unknown record 404 with a plain sentence; `?approve=1` and every other unknown word refused; page, copy and JSON hold no word of a private table; the page says that the label is from UnfoldIt and not from the issuer; expiry; report preview, removal, limits, another site's form refused, HTML as text; no event, proposal or release changes after a report; only a reviewer closes one, with a reason.
- [x] Build it. All server tests. Commit.

### Task 6: Sharing it from the app
**Files:** create `apps/mobile/src/status-core.ts`, `apps/mobile/src/screens/status.tsx`, `apps/mobile/test/status.test.ts`; change `screens/watch.tsx`, `scripts/build-apk.sh`.

- [x] Failing tests: no host, no label; two phones with different cases make the same address; a stale list is shown as stale; made-up sources get no label.
- [x] Build: status, QR code, the address as text, "Share the link" through Android's own window. Types, bundle check. Commit.

## 12c · Languages

### Task 7: A gate for languages, and Gujarati as a draft
**Files:** create `apps/mobile/src/i18n/languages.ts`, `apps/mobile/src/i18n/gu.ts`, `apps/mobile/test/languages.test.ts`, `packages/core/src/support.ts` with its test, `packages/fixtures/records/language-reviews.json`, `scripts/language-review.ts`, `scripts/gujarati-ocr.py`, `docs/languages.md`; change `i18n/index.ts`, `session.tsx`, `screens/settings.tsx`, `listen.tsx` and the places that show a public note, `reading/claims.ts` (Gujarati digits).

**Produces:** `offeredLanguages(testApp: boolean, reviews: readonly LanguageReview[]): Offer[]`, `LanguageReview = { language; reviewer; on; words: string; speech: 'approved' | 'not-offered' }`, where `words` is the digest of the exact sentences the person saw.

- [x] Failing tests: Gujarati is offered to nobody without a review; a review is worthless after one changed word or with one sentence missing; the self-test app shows it as a draft; drafted sentences keep values, numbers and ordinary digits; what is not drafted is English, never blank; a public note falls back to English; a Gujarati line from a scan is unread; typed Gujarati digits become the right figure.
- [x] Build it. Run the OCR trial on the PC with made-up pages and record the result. It does not open the gate by itself, because no real scan was read. Commit.

## 12d · Drive and assistants

### Task 8: Drive, against a stand-in
**Files:** create `apps/mobile/src/drive-core.ts`, `apps/mobile/test/fake-drive.ts`, `apps/mobile/test/drive.test.ts`; change `scripts/check-public.mjs`.

**Produces:** `class Drive { connect(); look(); fetch(id); disconnect(); state() }` over `DriveDoor` (Google's sign-in window, `null` in every build today), `Http` and `Keep`.

- [x] Failing tests: only `drive.file` is accepted, a wider grant is given back; only the picked files are known; access that ended asks for a new sign-in and keeps the copies; a moved file is followed by its number, a renamed one asks, a deleted, trashed or closed one is named; a lost place in the change list leads to a full check; busy means later; a different digest is refused; after disconnecting no request is made, also when Google cannot be reached, and a late answer is dropped; the token is never stored; only `www.googleapis.com` is asked.
- [x] Build it. The bundle check proves that no build can start it. Commit.

### Task 9: Read-only assistant access
**Files:** create `services/api/app/assistant.py`, `services/api/app/assistant_main.py`, `services/api/tests/test_assistant.py`; change `serve.py`.

**Tools:** `find_sources`, `source_status`, `list_updates`, `read_update`. All read only, public list only.

- [x] Failing tests: discover, list and call in both forms of the protocol; wrong version, header, method, tool and argument; another site's page refused; no made-up record; no write possible on its database connection; the module knows nothing of backups, speech or staff; not started without `--assistant`, and not on the public port.
- [x] Build it. Try it with the official MCP client outside the repository. Commit.

### Task 10: The whole phase
**Files:** create `docs/signoff/phase-12.md`; change `docs/DEVELOPMENT_PLAN.md` (one line of status), chapter 13 (two routes).

- [x] Every suite, types, bundles, Two Year Test, Phase 7 server test. One review of the whole branch, fixes, everything again.
- [x] Sign-off with three lists: tested here, built but not tested, not built. The phone checks of this phase and those still open from earlier ones.
- [x] Read `main` again, merge, run everything on the merge, push.

## What came out differently

- Drive has no `drive.ts` and no screen. Nothing in the app imports it, so it is in no build. A screen that nobody can open could not be tried.
- Chapter 13 and 15 of the specification are archived with a digest and were not changed. The new addresses are listed in the sign-off instead.
- A label ignores the words that other apps hang on to a shared link (`fbclid`, `utm_…`). Every other unknown word is still refused.
- A public label is offered in the list of sources, not on a paper, so sharing one cannot hint at what is saved.

## Not in this phase

A voice for new languages, questions over several papers, notices in the wallet of a phone, a domain, a Google app, the native half of Drive, hosting, any remote reading of private papers.
