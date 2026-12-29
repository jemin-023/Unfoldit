# UnfoldIt Phase 1 review

**Decision — keep the ten tasks and the numerical thresholds. Revise the link model and the scoring procedure before implementation.** The current test can award a perfect score to a system that updates the wrong number. The master plan can stay at revision 2.1.

This review uses the pasted Phase 1 plan, with line references to that copy, and the local UnfoldIt repository at `81349e5` (tag `phase-00`). It covers the design and existing evidence. Phase 1 code, linker accuracy and phone behavior remain untested.

## 1. Make the unit of review match the unit of repair

**High priority · lines 16, 72–75, 105–121 and 124–130 · Tasks 1, 5, 6, 7 and 9**

Consider this draft before the correction.

> ONS reported 62% for supervisors and 62% overall [1].

Both answers are source A. A linker that swaps the two claims still returns A twice. The next correction would change the overall figure to 65%. Even two links with the same statement ID and different claim IDs leave the target of each link unspecified.

Give each use of a claim its own identity. For plain text, record the draft revision, original span, expected text, operation and upstream claim or use IDs. Keep a statement ID for grouping. Identify the support by claim and evidence version. Allow two independent supports for one use, as required by SYS04. A comparison can depend on the supervisor use while its 64% threshold belongs to the author. A majority statement may have no numeric mention at all.

**Acceptance test.** Reverse the order of the two clauses, add unrelated text before them, and repeat the correction. Only the supervisor value may change. Score a deliberately swapped pair as two wrong automatic links even though both identify ONS. Repeat with a quotation about the previous edition and require both its wording and its historical attribution to survive.

Basis — specification chapters 8, “Store identity before similarity”, and 9, “A testable data example”. The existing ONS record distinguishes section 5 and Figure 6.

## 2. Close the gaps in the unseen test

**High priority · lines 19–31 and 138–143 · Task 9**

The current gate permits 14 correct automatic links and six abstentions on 20 clear cases, followed by “no link” on all 12 negatives and all eight unclear cases. It passes every numerical bar while dismissing every genuine ambiguity. That conflicts with the intended behavior for UK02.

Keep the existing bars and add these instructions before writing unseen drafts.

1. The reviewer sees raw text and source excerpts. Let them select the exact claim within A or B, add a missing highlight and split a highlight. Record independent spans and acceptable support sets. Keep the draft author's expected answers out of the review. If a use needs both sources, mark that explicitly or reserve it for the separate SYS04 regression.
2. The frozen pipeline receives raw text, source records and an empty decision history. Human spans, labels and answer keys go only to the scorer. Count every clear use, including a use the parser missed. Score extra automatic links anywhere in the draft. Reconcile predictions and labels one-to-one and define the span matching rule before the run.
3. Report rows for clear, no-link and unclear against correct automatic, wrong automatic, not-sure, no-link and missing output. Keep refusals and parse failures visible. A missed clear use earns no automatic credit. Require ambiguity to remain visible on cases needing evidence. A reasonable Phase 1 addition is to fail a silent dismissal of a UK02-style missing group. Decide this extra condition before collecting marks.
4. Freeze the parser, normalizers, linker, source claims and aliases, scoring rules and scorer together. If a draft needs new sources, establish the source pool independently before drafting. Keep the writer away from the plan, development drafts, keys and scoring code as well as the core implementation. Record the code revision, input digests and attempt ID. Keep all failed reports. Any later behavior change needs a fresh unseen round before its results support the pilot build.

Test the scorer on development data first. It must catch swapped claims, an omitted use, an extra automatic link on unmarked prose and a duplicate prediction. At 20 clear uses, the existing thresholds require at least 14 correct automatic links and allow at most two explicit false “no link” results. Apply the percentages to the actual denominator without rounding the score.

## 3. Preserve what was known when the draft was linked

**High priority · lines 119–130 · Tasks 6 and 7**

Run the ONS example from unannotated text through the real parser and linker before introducing the correction. Save the resulting in-memory uses, then introduce the newer evidence. A separate unit test may supply known links to isolate propagation. The phone demonstration should exercise the whole path.

The saved ONS correction documents the former supervisor value. The earlier edition itself is absent from the fixture. Label a reconstructed starting record accordingly. Never present it as a verified verbatim copy. If a reference supports both an old-edition quotation and a corrected assertion, preserve the historical reference and attach the new evidence to the corrected use. A global citation replacement can make the quotation misleading.

Keep three outcomes separate when the user rejects both proposed edits. The original text survives, the same proposal stays dismissed, and the difference from current evidence remains inspectable. Test a manual rewrite that shifts offsets, a change to the user's cutoff, and a cosmetic source revision. Recheck the current text before clearing a conflict. A rejected source association and a declined edit need separate decisions.

Basis — `packages/fixtures/records/ons-correction.json`, the correction and Figure 6 in the saved ONS HTML, and the revision 2.1 readiness review, lines 19–33.

## 4. Prove that the notices drive the calculation

**High priority · lines 63 and 83–102 · Tasks 3, 4 and 10**

The three saved notices support the admission cutoff sequence of 25 November, 10 December and 20 December for an unnamed subset. The refund tiers and the assumption that approval coincides with withdrawal come from the worked example. Label those assumptions on the diagnostic card. A department name alone cannot confirm coverage.

Use `du-withdrawal.json`'s five boundary rows only as expected answers. Feed resolved notice alternatives into the rule evaluator, then pass the resulting branches to the question picker. For an omitted field, keep “unmentioned in this notice” separate from the effective value inherited from a parent. Preserve the evidence for both.

I independently checked the chapter 8 arithmetic against the existing fixture for every date from 25 November 2026 through 10 January 2027. All 47 dates agreed. In a synthetic copy, moving only the extended cutoff from 20 to 21 December changed exactly two dates in that interval.

| Withdrawal date | Original general / extended | Synthetic general / extended | Ask about coverage for the amount |
|---|---|---|---|
| 21 December 2026 | 50% / 50% | 50% / 100% | Changes from no to yes |
| 5 January 2027 | 0% / 0% | 0% / 50% | Changes from no to yes |

Run this mutation through the same production path as the phone card. Restore the original scenario and assert that its facts, question history and results are unchanged. This also gives F07 an explicit isolation test. Separately, distinguish the known-as-of date from the proposed withdrawal date. A historical query before the 15 December notice was known must exclude that notice. The retrospective boundary table uses the complete evidence set.

## 5. Smaller changes for the task list

| Task | Add to its acceptance tests |
|---|---|
| 2–3 | Bound total work across all candidate worlds and question pairs. If the shared budget expires after several identical answers, return `not-resolved`. Distinguish conflicting evidence, missing evidence and a complete enumeration with agreement. Rank questions by the worst remaining number of distinct answers, then effort and sensitivity, as in chapter 6. |
| 4 | The original 16 November file and the hash-checked archive copy currently match. The existing fixture test requires exactly four source records. If adding the fifth, assert the expected IDs and validate each digest. If referencing the archive directly, verify that exact path and digest. |
| 5–6 | Give `readDraft` a typed refusal for excessive length and unsupported input. Distinguish a valid empty result. An explicit citation with a conflicting value, group, method or year cannot become automatic. When a missing field leaves multiple viable claims, ask. |
| 8 | Cancel a job, restore permission and deliver the old result. It must stay refused. Repeat with a superseded retry and a changed source version. The current attempt and revision must still match. |
| 10 | Use a unique synthetic paste marker for the device script. Check reopening, logs and app-owned files. The existing phone helper drives the UI and cannot inspect private files by itself. Specify a self-test-only check and report any unobserved surfaces. Keep the pilot and public bundle checks separate. |

**Sign-off recommendation.** Keep the existing phone gate. Before calling Phase 1 complete, show the exact affected passages in the ONS example, the two synthetic date changes above and the unseen score table tied to the tested code. No extra packages, persistence, live services or native document editing are needed for these design changes.
