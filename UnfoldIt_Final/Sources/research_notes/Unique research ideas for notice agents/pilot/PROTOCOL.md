# Protocol: linkless matching pilot (written 28 December 2026, before any notice was fetched for this pilot and before any scoring)

**What I already knew:** the coordinator's change table, the 15 notice count and the DU Ph.D. chain. So this is not blind. Later changes go in the amendment section only.

## Units
- **Notice**: one issued document with its own URL. Pages overwritten in place are excluded (no child notice exists to link) and counted separately.
- **Slot**: programme + session/phase + event, holding a value. Event vocabulary (closed): reg_close, reg_open, fee_close, correction_window, exam_date, admission_close, doc_upload_close, result_date, eligibility_cutoff, other.
- Fields are recorded as PRINTED on the notice. If a notice does not print its session or phase, the field is blank, even if I know it.

## Labels
- **Direct parent**: the most recent earlier notice, same issuer, that set the same slot, for a child that changes that slot's value. Pair = (child, direct parent).
- **Ancestor**: in A, B, C the pair C-A is neither true pair nor non-pair. Picking it = "right chain, wrong parent".
- **Hard non-pair**: (later, earlier) from the same issuer, issue dates 120 days apart or less, that is not a true pair and not an ancestor pair.
- **No-parent notice** (detection negative): a notice that changes no slot value set by an earlier notice in the corpus.
- If I know a middle notice exists but could not read it, the pair with the nearest read notice is still labelled, flagged `gap`.

## Evidence tier for each true pair
- **T1** child cites the parent (date, number or unmistakable description). **T2** child quotes an old value equal to the parent's value. **T3** I inferred it from programme, session and event.
- T3 is circular with the signals. Headline is T1+T2 with links masked. All results are given by tier.

## Masking
- M0 nothing masked. M1 reference to the earlier notice removed. M2 reference AND quoted old value removed. Subject text is stripped the same way (old dates, "notice dated").

## Signals (fixed)
- **memo**: normalised memo numbers equal, both present.
- **subject**: Jaccard of lower-case word sets after a fixed stop list, >= 0.50.
- **proximity**: child issued 0 to 45 days after parent.
- **contradiction**: some event in common where parent value differs from the child's new value.
- **triple**: some event in common with programme equal and session/phase equal, all printed on both.
- Only when unmasked: **reference** (cited date equals parent issue date, or cited number equals parent number), **old value** (quoted old value equals parent's value for that event).
- A blank field never matches. Coverage is reported per signal.

## Rules (no fitting)
- Pairwise, single signal: link if it fires.
- Pairwise, vote: each of the five signals 1 point; reference and old value 2 points each; link if points >= 3. Leave one out keeps the threshold at 3.
- Retrieval: for each notice, candidates are all earlier same-issuer notices in the corpus. Take the highest points if >= 3, tie broken by the latest issue date, else "none".
- Rule "triple then latest": latest candidate where triple fires, else none.
- **Baseline**: always the latest earlier same-issuer notice.
- Detection of change is separate: (a) keyword only: subject contains extension/extended/revised/re-open/postpone/corrigendum/reschedule; (b) retrieval returned a parent.
- Order: sort each chain by printed issue date; count errors and missing dates.

## Pass marks
- Linkless matching "works" on this pilot if, on T1+T2 under M2, retrieval by vote finds the direct parent for >= 80% and wrongly links <= 10% of no-parent notices, AND beats the baseline by at least 5 children.
- A signal "carries" the match if removing it loses at least 3 correct parents or adds at least 3 false links.
- If triple wins, that is expected (it is near the labelling rule) and must be said.

## Side counts (denominator: unique change notices read)
Quotes old value; cites earlier notice; states scope and how; for extensions, eligibility/certificate cut-off: moves / explicitly unchanged / silent / not checked; same memo as parent; issue day minus old deadline (only where both read).

## Reading
WebFetch, asking for verbatim text. Page image viewed where a scan or a doubtful date. Each notice marked image, text or failed.

## Amendments
**A1 (28 Dec 2026, after reading the notices, before any scoring).**
- Events added because the notices use them: accept_close, verify_close (seat steps), doc_upload, bank_close, choice_scope, eligibility_table. Round or phase is stored per slot. For a window, the value is its end; for an exam, the printed range.
- Time counts. If dates are equal and both notices print a time, a different time is a different value (University of Delhi often extends 4:59 pm to 11:59 pm).
- "Set" means introduced the value now in force. A later notice that only repeats it is a **restater**: picking it is counted apart, not as correct. A slot printed "to be announced" was never set. A withdrawn date ("deferred till further notice") counts as set, so the notice that fixes the new date is a change.
- **Orphan change**: a notice that says it changes something whose earlier version I did not read. The right retrieval answer is "none". Orphans are reported apart from ordinary no-parent notices.
- Phase: both blank counts as equal (nothing to print); one blank does not. Programme names are normalised by hand (for example "CSAS (PG)"); session must be printed on both.
- Memo: the printed string is compared as it stands, even if the serial number is left blank (Delhi University). A second run treats such strings as blank.
- If the child names two notices of the same date and I cannot tell which one, both are accepted as parent (CUET UG, 5 May 2026).
- Excluded as a child: CUET UG notice of 30 May 2026 (no new date; unclear which slot it changes). It stays as a candidate.
- Extra notices were taken from the Delhi University admission page and the NTA archive, to get missing parents and hard non-pairs. I chose them by title, so the set is not random.

**A2 (after the first scoring run; everything here is post hoc).**
- Two rules were added after seeing the errors and are labelled POST HOC in results.txt: "triple+changed" (programme, session, phase and event match AND the value differs) and "soft blanks" (the same, but a session or phase the child does not print is skipped, not failed). They were made on the same notices they are scored on, so they are hypotheses, not results.
- One data fix: issue date of Kashmir notice 10817 (9 July 2026), first missed. No pre-set threshold was changed.
