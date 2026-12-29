# UnfoldIt Phase 1: linking and rules engine (revision 2)

> The master plan (revision 2.1) is unchanged and saved in the repo as `docs/DEVELOPMENT_PLAN.md`. This file holds only the Phase 1 plan. When work starts it is copied to `docs/plans/phase-01.md`, and your review to `docs/reviews/`.

## Context

Phase 0 is signed off and on GitHub (`81349e5`, tag `phase-00`). The app opens on your phone but does nothing useful yet. Phase 1 builds the part that thinks:

- **F05** which papers apply, **F06** the one question worth asking, **F07** "what if" dates, **F11** links between a statement and its source.
- The specification calls the linker "the first engineering risk". If it links a number to the wrong claim, every later repair is wrong. So it is tested on drafts it has never seen.

**Not in this phase:** saving anything, the real case screens (Phase 2), editing and exporting files (Phase 3), reading photos or PDFs (Phase 5), internet access. Source facts are typed in and checked against the saved originals.

## What changed after your review

| Your finding | Change |
|---|---|
| A linker that swaps the two 62% figures could score 100% | Every **use** of a claim has its own identity and exact position. Marks and scores name the exact claim, not just the source (Tasks 1, 6, 7, 9) |
| The test could be passed while dismissing every unclear case | New bar for unclear cases. Missed uses, extra links and refusals are counted. Everything that affects the result is frozen together (Task 9) |
| Old wording and history could be lost | Real parser and linker run before the correction arrives. The quotation keeps its old reference. Link rejection and edit rejection are separate (Tasks 6, 7) |
| The DU answers could be copied from the expected table | The notices drive the calculation. Tested by moving one cutoff by a day (Tasks 3, 4, 10) |
| Smaller gaps | Added to the tasks named in your section 5 |

I checked your two figures here: all 47 dates agree, and moving the extended cutoff to 21 December changes only 21 December and 5 January.

## Change decided by the user, 30 December 2026

Eight unseen rounds were run and all failed the bar below, mostly on "at least 70% linked automatically". The bar was never changed and stays recorded as **failed** for Phase 1. The user chose: **the app suggests, the user confirms.**

- The app links by itself only when everything fits. Otherwise it shows the figure it finds most likely and asks "Is it this figure?".
- The bar for automatic links moves to Phase 6, where meaning can be compared by local similarity.
- Two or three AIs marked the drafts instead of a person, at the user's choice. See `docs/signoff/phase-01-unseen-notes.md`.

## What you will be asked to do

1. **Mark the answers for 8 short drafts** on a page I open in your browser, before the linker sees them. You see the raw text and source excerpts. For each highlight you pick the exact claim, "no link" or "unclear", and say if a group is missing. You can add a missing highlight or split one.
2. **The phone check** at the end.

## Pass bar for the unseen drafts, fixed now

| Measure | Bar |
|---|---|
| Size, by your marks | 8 drafts with two plausible sources each. At least 20 clear uses, 12 "no link" and 8 "unclear", of which at least 4 have a missing group |
| Wrong automatic links: wrong claim, on a "no link" or "unclear" use, a duplicate, or on unmarked text | **0** |
| Clear uses linked automatically to the exact claim | **at least 70%** |
| Clear uses called "no link" | **at most 10%** |
| Unclear because the **group is missing**, but dismissed (called "no link" or not mentioned) | **0** |
| Other unclear uses dismissed | **at most 1** |

- Percentages use the real count and are never rounded up. A clear use the parser missed stays in the count and earns nothing.
- If your marks give fewer uses than the size row, more drafts are added before the run.
- **One run.** If it fails, the report is kept, those drafts become practice material, and a fresh set is written and marked. The same applies if anything frozen changes later.
- This is a small early test on typed-in sources. It does not prove general accuracy. The large study is Phase 14.

## Global rules

- Work in `D:/UnfoldIt` on branch `phase-01`, with small local commits. **No merge, tag or push until you say the phone check passed.**
- No new packages or downloads are expected. If one is needed, I ask first. Stop if D falls below 4 GB (now 9.8 GB; C has 4.1 GB).
- `packages/core` stays pure TypeScript: no Node, React Native, network or clock calls, and no new dependency. Dates are passed in.
- A matching number alone never makes a link. Unknown is never zero, blank or "no".
- Rules are data. No `eval`, no code from documents, bounded depth and work.
- No percentage confidence is shown. Every result carries a short reason.
- Pasted text stays in memory, is never logged, and disappears when the app closes.
- DU amounts are a test example with stated assumptions, not refund advice.
- Tests are written first. Existing tests keep passing.

## Files

| File in `packages/core/src` | Responsibility |
|---|---|
| `values.ts` | Exact decimals and calendar dates |
| `model.ts` | Shared types: claims, evidence versions, statements, uses, links, effects, decisions |
| `rules.ts` | Typed rule evaluator with a shared work budget |
| `outcomes.ts` | All possible answers, and the question picker |
| `notices.ts` | Which notice applies, field by field |
| `scenario.ts` | One path from notices to answer to question, used by tests **and** the phone |
| `draft.ts` | Plain text to statements and uses |
| `linker.ts` | Three passes, saved link decisions |
| `propagate.ts` | Effects of a source change, and the consistency check |
| `score.ts` | Compares predictions with human marks |
| `controller.ts` | Job contract and allowed transitions |

- `packages/fixtures/records/`: `du-notices.json`, `du-rules.json`, `ons-claims.json`, `source-pool.json` (synthetic sources, labelled so)
- `packages/fixtures/drafts/development/` with separate answer keys. `drafts/unseen-1/` is added only after the freeze
- `apps/mobile/src/diagnostics/engine.tsx`: the check screen
- `scripts/mark-drafts.mjs`, `scripts/score-linker.ts`, `scripts/engine-test.mjs`
- Reused: `readJson` and `checkSource` (`packages/fixtures/src/index.ts`), `ons-correction.json`, `Page`, `Card`, `Button`, `Body` (`apps/mobile/src/ui.tsx`), the file scanner from the Phase 0 database proof (`apps/mobile/src/diagnostics/database.ts`), `scripts/phone.mjs`, `build-apk.ps1`, `clean-build.ps1`

## Tasks

Each task: failing test, code, passing test, commit.

### 1. Branch, plan copy, values, types and source pool
- `values.ts`: `dec(text): Decimal`, `cmp(a, b): -1 | 0 | 1`, `parseDate(text): CivilDate | null`, `daysBetween(from, to): number`, `addDays(date, n): CivilDate`.
- `model.ts`:
  - `Field<T> = { state: 'known'; value: T; evidence: string[] } | { state: 'absent' | 'unread' | 'unavailable' | 'disputed' | 'inapplicable' }`
  - `Claim { id, sourceId, seriesId, metric, group, geography, period, denominator, method, unit, aliases }` and `EvidenceVersion { id, claimId, value, anchor, times, origin }`, where `origin` is `archived | documented-by-correction | synthetic`
  - `times { published, observed, effective, known, action }`, each a separate `Field`
  - `Statement { id, start, end }` groups uses
  - `Use { id, statementId, draftRevision, start, end, expectedText, operation, threshold, upstream: useId[] }`. `operation`: `states | compares | majority | quotes-edition | says-current | fragment`. `threshold` belongs to the author. A majority use needs no number
  - `Support { claimId, evidenceVersionId, reference }`. A link holds a list of **alternative** support sets, so two independent supports or one joint set can both be recorded
  - Two separate decisions: `LinkDecision` (this source is or is not mine) and `EditDecision` (I accept or decline this change)
- **Source pool:** the claims and excerpts for the unseen drafts are fixed here, before any linker code and before any draft exists. I write it, so the test covers unseen drafts, not unseen sources. The report will say so.
- **Tests:** 62.0 equals 62; adding 0.1 and 0.2 gives exactly 0.3; 31 February, empty and `2026-13-01` give `null`; 25 Dec is 15 days after 10 Dec; 4 Jan is 15 days after 20 Dec.

### 2. Rule evaluator (`rules.ts`)
- `evaluate(expr, facts, budget): { kind: 'value', value } | { kind: 'unknown', facts: string[] } | { kind: 'error', code }`
- Operations only: constant, fact, compare, membership, date difference, add days, sum, all, any, not, if. Depth 16. `budget` is **one shared allowance** for a whole question, default 10,000 steps, across all worlds and question pairs.
- **Tests:** unknown operation, wrong type, depth 17 and an empty budget each return an error code, never a guess; `any(true, unknown)` is true; `all(true, unknown)` is unknown and names the fact; `constructor` and `__proto__` are just unknown facts.

### 3. Possible outcomes and the deciding question (`outcomes.ts`)
- `possibleOutcomes(rule, facts, domains, budget): { status: 'settled' | 'split' | 'conflict' | 'needs-evidence' | 'not-resolved', answers, missing }`. "Settled" needs a **complete** search in which all answers agree.
- `pickQuestion(problem, history, budget): { ask: string[] } | { ask: [], reason: 'answers-agree' | 'only-issuer-knows' | 'asked-enough' | 'nothing-helps' | 'not-resolved' }`
- Questions are ranked by the largest number of different answers that could remain, then effort, then sensitivity. Each fact names who can settle it: `user`, `official-list` or `issuer`. Asked at most twice, then the app suggests asking the office.
- **Tests:** a budget that runs out after several identical answers gives `not-resolved`; conflict, missing evidence and full agreement are three different results; "I don't know" keeps both answers; two questions that help only together are offered as a pair.

### 4. Notices to answer (`notices.ts`, `scenario.ts`)
- `resolveNotices(notices, { knownAsOf, event, phase }): { alternatives, considered: { id, role, reason }[] }`. Roles: `applies | replaced | replaced-within-scope | conditional | other-event | not-yet-known | unknown`.
- Each field keeps two things apart: what **this notice** says (possibly "unmentioned in this notice") and the **effective** value, with the parent it came from and both pieces of evidence.
- `runScenario({ notices, rules, facts, withdrawalDate, knownAsOf, goal, history })` feeds the resolved alternatives into the rules, then the results into the question picker. `du-withdrawal.json` is used **only** as the expected answers and is never read by app code.
- **Notices:** 16 Nov (25 Nov), 27 Nov (10 Dec), 15 Dec (20 Dec, few departments not named, Ph.D. Phase I). The 16 Nov record points to `UnfoldIt_Final/Sources/evidence/inputs/du_phd_notice.pdf`, and a test checks that exact path and digest (`2c14ac51…02ae`). `sources.json` keeps its four records. The 27 Nov PDF has no readable text, so I check its record against the page image.
- **DU test**, every date from 25 Nov 2026 to 10 Jan 2027:

| Withdrawal date | General / extended | Ask about coverage? |
|---|---|---|
| up to 10 Dec | 100% / 100% | No |
| 11 to 20 Dec | 50% / 100% | Yes |
| 21 to 25 Dec | 50% / 50% | No |
| 26 Dec to 4 Jan | 0% / 50% | Yes |
| from 5 Jan | 0% / 0% | No |

- **Moved cutoff test:** a synthetic copy moves only the extended cutoff to 21 December. Exactly two dates change: 21 December becomes 50% / 100%, and 5 January becomes 0% / 50%, and both now ask. Afterwards the original facts, question history and results are unchanged (F07 isolation).
- **Known-as-of test:** for an 18 December withdrawal seen on 14 December, the 15 December notice is `not-yet-known`, and the answer is 50% with no question.
- **Also:** a department name with no official list changes nothing (IN03); if the goal is coverage itself, 22 Dec does ask; every notice has a reason; a notice with no phase is `unknown`, never "all phases"; input order and file dates do not matter; the 80% and 90% national figures stay unresolved and never enter the DU answer.

### 5. Reading a plain draft (`draft.ts`)
- `readDraft(text, revision): { kind: 'read', statements, uses, references } | { kind: 'refused', reason: 'too-long' | 'unsupported-input' }`. Empty text is a valid empty result. Over 20,000 characters is refused, not cut.
- One use per number or claim, at its exact original position. Two numbers in one sentence give two uses.
- **Tests:** `62%`, `62.0 per cent`, `sixty-two percent` and `६२%` read as 62; "64% cutoff" is the author's threshold; "a majority" is a use without a number; `[1]` is matched to its reference line; a quotation keeps its words and its edition; "3.5" and "Dr." do not split a sentence.

### 6. The linker (`linker.ts`)
- `linkDraft(draft, claims, evidence, decisions: LinkDecision[]): Link[]`
- `Link { useId, supportSets: Support[][], status: 'automatic' | 'confirmed' | 'rejected' | 'not-sure' | 'no-link', pass: 1 | 2 | 3 | null, reasons, candidates }`

| Pass | Rule |
|---|---|
| 1. Exact | Citation, DOI, table or series ID finds the source. The use must still match the claim |
| 2. Context | Metric, group, unit, period, place, denominator and method compared. Any conflict rules the claim out |
| 3. Ask | Several left, or something missing: "not sure" with the candidates |

- **Automatic** needs the source identified **and** metric and group matched **and** no conflict **and** no unexplained group word. Otherwise "not sure" or "no link".
- A rejected link stays rejected until the claim gets new evidence. Local text similarity is Phase 6, not here.
- **Development drafts:** the correction draft, the later-year draft, its changed-method variant, and at least six more with repeated percentages and "no link".
- **Two 62% figures test:** "ONS reported 62% for supervisors and 62% overall [1]." Each number links to its own claim. Repeat with the clauses reversed and with unrelated text in front.
- **Also:** "teachers, 62%" never links to supervisors; a missing group is "not sure" (UK02); a citation with a conflicting value, group, method or year is never automatic; a missing field with several possible claims asks; no source named is at most "not sure"; a mainly Hindi sentence says "language not supported yet", not "no link"; claim order does not matter.

### 7. What a source change does (`propagate.ts`)
- `propagate(draft, links, evidence, event, decisions: EditDecision[]): Effect[]`. `Effect { useId, action, reason, span, newText, reference }`, with `action`: `change | refresh | keep | ask | untouched | flag-current | unsupported | blocked`.
- `checkConsistency(currentText, links, evidence): Conflict[]` always reads the current text again.
- **Whole path test (step 6A):** plain text goes through the real parser and linker with the **earlier** evidence. The resulting uses are kept in memory. Only then does the correction arrive. A separate unit test may start from known links.
- **Expected:** two changes (supervisors 65%, and "below" to "above" our 64% cutoff), one refreshed evidence (majority), two kept (overall 62%, the quotation), one question (fragment), one untouched (other survey). Repeated on the two 62% figures in all their orders: only the supervisor number may change.
- **History:** the former 62% is labelled "documented by the correction notice; the earlier edition is not archived". The quotation keeps its words, its edition and its old reference. The corrected use gets the new evidence. A shared reference line is never replaced for both.
- **Your choices:**

| Choice | Result |
|---|---|
| Accept both, or a correct manual edit | No conflict |
| Accept only the value, or only the comparison | Conflict shown with both passages |
| Decline both | Original text stays, the same proposal does not return, and the difference from current evidence can still be seen |

- **Also:** a manual rewrite that shifts positions; a change to the author's own cutoff; blind replacement of every 62% fails; one of two supports withdrawn keeps the wording (SYS04), both withdrawn gives "unsupported"; a cosmetic change gives no alert; a dependency loop is reported; the same event twice changes nothing more; a full rebuild equals the partial update.
- **Later-year test (step 6B, synthetic):** the 2024 sentence stays, only "currently" is flagged, and a changed method blocks a trend claim.

### 8. Controller contract (`controller.ts`)
- `Job { id, attempt, trigger, purpose, caseRevision, sourceVersions, allowedOperations, permission, permissionEpoch, cancelled, versions: { model, schema, rules }, limits }`
- `next(state, event): State | { error }` for the import, change and action sequences and the eight failure states in chapter 6.
- `acceptResult(job, result, current): { accepted: true } | { accepted: false, reason }`
- **Tests:** a late result after an edit, deletion, cancel or withdrawn permission is refused with its own reason; **cancel, restore permission, then deliver the old result: still refused**; a result from a superseded retry or an older source version is refused; an operation not on the allowed list is refused; one bad output may be retried once; low power defers; document text cannot set the purpose. The action sequence is states only. Nothing is sent.

### 9. Freeze, unseen drafts, your marks, one run
1. **Scorer first**, tested on development data. It must catch two swapped claims from the same source (two wrong links), an omitted use, an automatic link on unmarked text, and a duplicate.
2. **Matching rule, fixed now:** a mark holding a number matches a prediction only on the same number at the same position. The page asks you to split a mark with two numbers. A mark without a number matches in the same sentence with at least half of the shorter text overlapping. Matching is one to one. A comparison or majority use is judged by the claim it finally depends on.
3. **Freeze together:** parser, value reading, linker, claims, aliases, source pool, scoring rules and scorer. Their digests and the commit are recorded.
4. **A fresh agent writes 8 drafts** in a separate folder. It gets only the source excerpts, the file format and the counts. It is not given the plan, core code, development drafts, answer keys or scorer, and is told to open nothing else. I check its record of opened files afterwards. A draft set where it looked elsewhere is discarded. It supplies text and suggested highlights without answers. I do not open the drafts before the run.
5. **You mark** on `scripts/mark-drafts.mjs`, a page on this PC only. It never calls the linker.
6. Drafts and marks are committed. `scripts/score-linker.ts` runs once. The frozen code receives **only** raw text, source records and an empty decision history. Marks go only to the scorer. It stops if a frozen file changed or a mark is missing.
7. **Report** in `docs/signoff/`, with attempt ID, code commit and input digests:

| Your mark | Correct automatic | Wrong automatic | Not sure | No link | Missing output |
|---|---|---|---|---|---|
| Clear | | | | | |
| No link | | | | | |
| Unclear, group missing | | | | | |
| Unclear, other | | | | | |

   Extra links on unmarked text, refusals and reading failures are listed below it. All failed reports are kept. If a use truly needs two sources together, it is marked so and scored on the full set.

### 10. Check screen, build and phone
- **Screen:** Settings, "Engine check", with three cards. Left out of public builds, like the proof screen.
  - **DU withdrawal:** withdrawal date, coverage answer, department name. The assumptions are written on the card: refund tiers and "approval on the day of withdrawal" come from the worked example, not from the notices. A "Move extended date to 21 December (made-up)" switch runs the same `runScenario`.
  - **ONS correction:** first shows the links made from plain text, then "Apply correction" shows each exact passage, before and after, with its reason.
  - **Paste a paragraph:** compared only with the ONS claims and the listed synthetic sources. "No link" says "not in these sources".
- **Tests:** screen results come from `core`; an impossible date shows a message and no result; four tabs and proof screen still open.
- **Paste privacy test:** `scripts/engine-test.mjs` types a unique made-up marker into the self-test app, reopens the app, and checks the screen and the phone log. A script cannot read the app's private files, so a scan button that exists **only in the self-test app** searches the app's own files for the marker. It must also find a planted control. Places we cannot see, such as the keyboard's own memory, are reported as not checked.
- **Build:** clean pilot build from the lock files, installed over the Phase 0 app. The build ID on screen must match. The pilot check and the public bundle check stay separate.
- **Then:** `docs/signoff/phase-01.md` with the affected ONS passages, the two moved-cutoff dates, the unseen score table tied to the tested commit, and everything failed or not tested. I stop for your check.

## Inputs most likely to go wrong

| Input | Expected | Task |
|---|---|---|
| Same number twice in one sentence for two groups | Two uses, two claims | 5, 6, 7 |
| A group the source does not cover | Never automatic | 6 |
| Hindi digits, words for numbers, "per cent" | Read correctly, or "not supported yet" | 5, 6 |
| Impossible or empty date | Message, no percentage | 1, 10 |
| Paste that is empty, very long, or has no numbers | Clear message, no crash | 5, 10 |

## Verification

- After every task: `pnpm test` and `pnpm typecheck`. At the end also `uv run pytest`, the 336-file source check, the Git check and the public build check.
- The phone run in airplane mode, first by script on the self-test app, then by you on the pilot app.
- I review the whole branch against this plan, your review and chapters 4, 6, 8 and 9 before giving you the build. A fix to frozen code means a fresh unseen round first.

## Your phone check

Turn on airplane mode, open UnfoldIt, then Settings, Engine check.

1. **18 December:** "50% or 100%", and it asks whether official coverage is confirmed. Type a department name: the answer does not change. Choose "I don't know": both answers stay.
2. **22 December:** 50%, no question.
3. **5 January:** 0%, no question. Turn on the made-up 21 December switch: it becomes "0% or 50%" and asks. Turn it off: 0% again.
4. **ONS correction:** two changes, one refreshed evidence, two kept, one question, one untouched, each with a reason. Overall 62% and the quotation are unchanged.
5. **Paste a paragraph of your own:** each use shows a link, "not sure" or "no link", with a reason. Close the app completely and reopen: the text is gone.

After you say it passed: merge to `main`, tag `phase-01`, push. Phase 2 starts only when you ask.

## How it will be built

I build it myself in this session, because the parts depend on each other. The only separate agent is the one you chose, for writing the drafts.
