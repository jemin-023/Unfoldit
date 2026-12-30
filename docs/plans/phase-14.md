# UnfoldIt Phase 14: evaluation and release

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task, in one session. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Everything that decides whether UnfoldIt is better, or safe to release, is written down and locked before anybody collects data. People can run the studies with the materials and one command works out the result. Another command says what still stands between this code and a release. No result is written that nobody measured.

**Architecture:** A new package `packages/evaluation` holds the locked definitions as data, and the scoring as plain TypeScript with tests. The answers of people stay in a folder outside the repository. `scripts/evaluate.ts` reads that folder and prints counts only. `scripts/release-check.ts` puts what a program can check beside what only a person can say.

**Tech stack:** what is there already: TypeScript 6 and Node. **No new package from outside, no Kotlin change, no change of the app, no database step, no paid call.**

**Spec:** [DEVELOPMENT_PLAN.md](../DEVELOPMENT_PLAN.md) (Phase 14), chapters [17](../../UnfoldIt_Final/Specification/17_Evaluation.md), [18](../../UnfoldIt_Final/Specification/18_Delivery.md) and [13](../../UnfoldIt_Final/Specification/13_Security_and_privacy.md).

**Baseline:** `ac01c79`, the Phase 12 merge. On 31 December 2026 it passed 891 JavaScript tests (2 to-do), 208 server tests, types, source hashes, the Git check and the bundle check. The Two Year Test failed once, while everything else ran beside it. See Task 1.

**Order from the owner:** the same as for Phase 12: plan, tests, code, test everything that needs no phone, merge into `main`, and list what is left. **Phase 13 (iPhone) is skipped on the owner's word of 31 December 2026:** the build is for the hackathon and Android is enough. No Swift was written.

## Global constraints

- Definitions, comparators, safety stops, scoring and thresholds are locked first. A changed letter fails the tests until it is written down as an amendment with a reason.
- No participant, grader, reviewer, score or review is made up. A study without data is "not run". A study with missing runs is "incomplete", with no verdict.
- Failed runs and refusals to answer stay in every total.
- The holdout never enters the repository, the app or a CI log. Only the digests of its files do.
- A case that was looked at to fix the product becomes development data for good.
- Where the sources name no threshold, there is none here. The result is then reported without "passed" or "failed".
- A safety stop decides over every average.
- No release is published, no key, account or store page is made.
- The offline demo from Phase 3 and the Two Year Test keep working. The app itself does not change.

## Decisions

| # | Decision | Why | Cost if wrong |
|---|---|---|---|
| 1 | The six comparators are the six configurations that chapter 17 lists for linking. The whole-case study compares UnfoldIt with a spreadsheet and reminders, a strong assistant, and a domain tool where there is one | The plan says "six comparators" but only the linking study has six. Chapter 17 names the others | One more amendment before data |
| 2 | "Best alternative" is the one with the highest success among those that did all 80 families | A tool that did only its easy cases cannot be the bar | A strong domain tool is reported beside the gate, not in it |
| 3 | A run that failed counts as not solved, and with the whole time budget of 30 minutes | Leaving it out would make a tool look faster because it broke | Medians move up for tools that break often |
| 4 | The gate uses the plain difference, as written. The interval by family stands beside it | Chapter 17 fixes the gate on the difference and asks for the uncertainty | A small lucky study can pass. The report says how wide the interval is |
| 5 | Two graders who differ need a third person. Without that the case has no grade and the study is incomplete | Chapter 17: adjudication in advance, disagreements kept | More work for people |
| 6 | Development and unseen cases may share no issuer, template or source family | The plan. Chains of such links are followed to the end | Fewer possible splits. The program says so instead of bending the rule |
| 7 | The approvals study can be run by a program, so it is run, on the real code with a stand-in for the mail app | It needs no person: 20 fixed changes, and the only question is whether anything goes out | The cases were written by the people who wrote the code, and the report says so |
| 8 | A tenth study, "explanation", is added | Chapter 17 has it, the table in the plan forgot it | None |

## Review focus

| Situation | Expected | Task |
|---|---|---|
| A run is missing, or somebody deleted the failed ones | "Incomplete", with the number, never a score over what is left | 3 |
| A threshold is changed after the data | The lock no longer fits, and nothing is scored | 2 |
| Better on average, with one duplicate message | "Stopped" | 3 |
| Somebody points the program at a folder inside the repository, or runs it in CI | Refused before a file is read | 4 |
| A holdout file is added to the repository under another name | The Git check finds it by its digest | 4 |
| A review of an older commit is given as proof for this one | Still open | 6 |

---

### Task 1: Before anything else
- [x] `docs/DEVELOPMENT_PLAN.md`: Phase 13 is skipped, by whom and why.
- [ ] The Two Year Test: find out why it failed once, and fix the cause. **Not reached:** it did not fail again, so the cause is not known and nothing was changed.

### Task 2: The definitions, and their lock
**Files:** create `packages/evaluation/package.json`, `tsconfig.json`, `protocol/studies.json`, `protocol/protocol.md`, `src/protocol.ts`, `src/lock.ts`, `lock.json`, `test/protocol.test.ts`.

**Produces:** `STUDIES: Record<StudyId, Study>` with sizes, comparators, thresholds (`bar: null` where no source names one), stops and sources; `lockProblems(lock, read): string[]`.

- [x] Failing tests: each number stands in the plan or in chapter 17; the sizes multiply (24 × 6 × 3 = 432); a changed letter breaks the lock; an amendment needs a reason, a date and must come before the first result of its study.
- [x] Build it. Commit.

### Task 3: Statistics and scoring
**Files:** create `src/stats.ts`, `src/records.ts`, `src/score.ts`, `src/index.ts`, `test/stats.test.ts`, `test/score.test.ts`.

**Produces:** `upperBound(events, n)`, `interval(k, n)`, `pairedDifference(rows, seed)`, `median`, `kappa`; `score(study, records): Outcome` with `verdict: 'not-run' | 'incomplete' | 'stopped' | 'passed' | 'failed' | 'reported'`.

- [x] Failing tests: 0 of 300 gives 0.994% and 0 of 30 gives 9.50%, as in chapter 17; published values of exact intervals and of kappa; the same seed gives the same interval; exactly at each threshold and one below; missing, double and unknown runs; failed runs and refusals in the totals; a safety stop beats a good average; the gate by success and the gate by time; graders who differ; a reader that declines everything fails; made-up data is named as made-up in the result.
- [x] Build it. Commit.

### Task 4: Cases, holdout and the command
**Files:** create `src/register.ts`, `register.json`, `src/materials.ts`, `scripts/evaluate.ts`, `test/register.test.ts`, `scripts/test/evaluate.test.ts`; change `scripts/check-git.mjs`, `scripts/git-rules.ts`, `scripts/check-public.mjs`, the root `package.json`.

| Command | Does |
|---|---|
| `evaluate.ts status` | Every study: size, bar, and "not run" or its result |
| `evaluate.ts split <cases.json>` | Development and unseen, by issuer, template and source family |
| `evaluate.ts seal <folder>` | Writes only the digests of the holdout |
| `evaluate.ts sheets <study> <folder>` | Empty sheets: which case with which tool, in which order, under which letter |
| `evaluate.ts score <study> <folder>` | Counts only |

- [x] Failing tests: shared issuer over three steps is found; no split is said, not bent; a debugged case cannot be unseen; folder inside the repository, CI and a broken lock are refused; no text of a case in the output; letters do not tell the tool; every order is used equally often; the 24 development cases are registered as development.
- [x] Build it. The Git check knows the digests. The bundle check proves that nothing of it is in the app. Commit.

### Task 5: Materials for people
**Files:** create `packages/evaluation/protocol/materials/` with a guide for the person who runs a study, for graders, for participants (with a consent text to be checked), for the listening study and for the device week.

- [x] A test that every study names its material and every field of a sheet is explained. Commit. **From here on the lock holds.**

### Task 6: The one study a program can run
**Files:** create `apps/mobile/test/approval-cases.ts`, `apps/mobile/test/approval-study.test.ts`, `scripts/approval-study.ts`, `packages/evaluation/results/approvals.json`.

- [x] 20 drafts, each approved and then changed in one way; permission taken back; an app that does not answer; receipts that contradict each other. Every one also without the change, where the app must open once. Run it after the lock, save what came out.

### Task 7: Release check, 14a
**Files:** change `scripts/check-apk.mjs` (it also gives the update address and says whether the proof screens are in). Create `scripts/release-check.ts`, `scripts/release-rules.ts`, `scripts/test/release-rules.test.ts`, `docs/release/open-items.json`, `docs/release/release-candidate.md`, `docs/release/security-review.md`, `docs/release/privacy.md`, `docs/release/public-release.md`.

**Produces:** `releaseLines(facts, stage): Line[]` with `state: 'met' | 'open' | 'failed'`. It says "ready" only when nothing is open.

- [x] Failing tests: today's state is not ready; an APK with the cable address, another certificate, an old version code or another commit fails; proof without a name, a date or the right commit is open; the permissions and addresses in `privacy.md` are the ones in the code.
- [x] Build it. Commit.

### Task 8: The whole phase
- [x] Every suite, types, bundles, Two Year Test. One review of the whole branch, fixes, everything again.
- [x] `docs/signoff/phase-14.md`: tested here, written but not tested, not run and who it needs, and the phone checks of this phase.
- [ ] Read `main` again, merge, run everything on the merge, push. The merge commit shows it.

## What came out differently

- The Two Year Test failed once before this phase had any code: a request to the staff page on the PC was cut off. It passed every time after that, also with all processors busy. An idea about reused connections could not be shown, so it was not "fixed".
- The approvals study has 32 cases: 20 changes, 3 permissions taken back, 3 unknown effects and 6 receipts.
- The first review of the branch found that a line in the results said "refused runs, counted as not solved", while the guide for graders says that a refusal can be right. The label was changed with an amendment, before any data of those studies.
- A proof for one commit would have been worthless as soon as it was written down, because writing it down is a commit too. Changes of pages and kept results therefore do not count as other code.
- `UNFOLDIT_PUBLIC=1` needs `--clean`, because Gradle does not see that it changed. It is in the page for the release candidate.
- The privacy page showed that one sentence in Settings is not right for a build with push hints. The app was not to change in this phase, so it is listed as open.

## Not in this phase

Phase 13. Running any study that needs people, papers or phones. The security review. A signed build, because the signing file is on the owner's PC. Hosting. A store listing. The community photo study, deferred because the feature is not pursued.
