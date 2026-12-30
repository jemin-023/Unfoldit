# UnfoldIt Phase 3 — updates, repair and approval (revision 2, reviewed implementation copy)

> Companion to `docs/DEVELOPMENT_PLAN.md`. The [revision 2 review](../reviews/UnfoldIt_Phase_3_Revision_2_Review.md), [earlier review](../reviews/UnfoldIt_Phase_3_Review.md), [baseline](../reviews/UnfoldIt_Phase_3_Baseline.mjs), [focused probe](../reviews/UnfoldIt_Phase_3_R2_Probe.mjs) and [full test draft](../reviews/ONS_phone_check.txt) accompany this copy. The submitted revision is preserved separately. The review adds safeguards within the existing six tasks.

## Context

Phase 2 is signed off and on GitHub (`c9db2ae`, tag `phase-02`). Cases are saved, but the app can only *show* what a correction affects. Phase 3 completes the demo:

- **An update arrives** from a test publisher, instead of being built into the app.
- **You repair your text:** accept or decline each change, undo, and export a copy.
- **You ask the office:** draft, approve, simulated send. Any change cancels the approval.

**Not in this phase:** real sending, voice (4), Word and PDF files (6), live websites and signed updates (7), background checks and alerts (8), reminders (9).

## What changed after your review

| Your finding | Change |
|---|---|
| The check could pass on a precomputed example while your own paragraph gets nothing | Three separate records. Your own text is the main test, before and after the update (Task 2) |
| A saved edit loses its figures and links, and could change the wrong subject | Lasting passage identity, one transaction, and a check of the meaning before any change (Task 3) |
| An approval could not see an edited recipient. A new one could bypass an unresolved send | Checked against everything as it stands now. One attempt, with receipts tied to it (Tasks 4, 5) |
| Made-up updates could enter a real case. A conflicting release was accepted silently | Simulation scope. Strict public store. Export and network rules (Tasks 2, 3) |
| Linker merge | Goes into `phase-03`, not `main`. It reaches `main` with the phase, after your phone check |

## The linker score, plainly

| | Before | After |
|---|---|---|
| 80 marked practice drafts | 351 of 503 | **353 of 503** (70.2%) |
| Wrong automatic links | 6 | **0** |
| Clear uses still missed | 152 | **150** |
| New, unseen drafts (older version) | Round 10: 28 of 42. Round 11: 33 of 58 | **Not tested yet** |

- Worth merging: no wrong links on these drafts, and no conflicts with Phase 2.
- **It does not pass the Phase 1 bar.** These drafts were used to improve it. The bar needs unseen drafts and stays open in Phase 6. The app keeps asking "Is it this figure?".
- Reports give counts first. The project's own scorer cuts the percentage to 70.1%.

## Testing, kept light as you asked

- Each task tests its main result and its riskiest failures. During work, only affected tests run.
- The **full set runs once at the end**, with groups side by side. If all pass, we move on. A failure is fixed and its group is run again.
- **One** scripted phone run, then your check. No repeated kill, traffic or large-text rounds.
- Kept in full, because a mistake would damage your work: Phase 2 cases survive the update, your own paragraph gets its review, and text you did not accept never changes.

## Global rules

- Work on `phase-03` in `D:/UnfoldIt` with small commits. Only the pinned linker integration goes into this branch during Task 1. No merge to `main`, tag or push until you say the phone check passed.
- No new packages. Ask before downloads. Recheck available space before builds. Keep build and temporary files on D.
- `packages/core` stays pure. No private text in logs. AI proposes, code decides. Fuzzy matching only suggests.
- **First network use in the app.** Only "Check for updates" uses it. It sends the public feed name, the last update number and public release IDs, and is the same whatever cases you have.
- Everything made up is labelled so. Every send is labelled "simulated".
- One session, no separate agents.

## Files

| Where | What |
|---|---|
| `packages/core/src/` | new `feed.ts` (check updates), `patch.ts` (proposals and passages), `approval.ts` (approval, attempt, receipt) |
| `packages/store/src/` | `migrations.ts` (step 2 for both databases), `vault.ts`, `public.ts` |
| `packages/fixtures/feed/` | the update files, used by both the publisher and the packaged copy |
| `services/api/app/publisher.py` | test publisher. Its clock exists only here, on the PC |
| `apps/mobile/src/` | `updates.ts`, `screens/{updates,repair,office}.tsx`, `case/build.ts`, `session.tsx`, `i18n/*`, small changes in `case.tsx` and `settings.tsx` |
| `apps/mobile/modules/vault/` | `SaveCopy.kt` (save a text file where you choose) |

Reuse `propagate`, `applyChanges`, `checkConsistency`, `linkWithChoices`, controller `begin`/`next` and the existing `edit_decision`, `applied_event` and `receipt` tables. Preserve legacy rows. The signed upgrade sample includes a receipt and an applied event.

## Tasks

### 1. Bring in the better linker
- Merge `origin/phase-1-linker` (`a6a7890`) into `phase-03`, with its round 10 and 11 reports, which stay marked failed.
- New digest list `freeze-12.json`, named as a **practice** baseline. The frozen-file test uses it. `freeze-9.json` stays as history.
- Compare candidate files to the pinned Git objects and unchanged inputs. Keep the new manifest independently anchored to the tested snapshot.
- Hindi for the new reasons. Linker version becomes `practice-12`. Results in History keep the version they were made with.
- The new reader finds one extra figure in 7 of the 80 drafts. In a saved case that figure is not in the vault, so pressing Yes or No would fail. New figures are checked and added in the same save.
- **Tests:** ONS gives 2 changes, 1 refreshed, 2 kept, 1 question, 1 untouched; a Phase 2 case with one extra figure accepts Yes and No; the practice total is 353 of 503 with 0 wrong.

### 2. Updates that reach your own text

**Three records, never mixed**

| Record | Where | Proves |
|---|---|---|
| Update number and release | `public.db` | A complete, checked update was received |
| Update applied to a case | `vault.db` | This case took it in, or it was found irrelevant at that version |
| Review of one passage | `vault.db` | This passage was checked with this evidence. Accepted, declined or still open survives a restart |

**Publisher and feed**
- `GET /v1/bundles/{id}/events?after=&limit=` and `GET /v1/releases/{id}`, as in chapter 15. The PC's clock decides which events are out.
- Limit HTTP to the fixed loopback endpoint and port in test and pilot builds. No redirects. The clock stays on the PC. Verify the restriction in the finished builds.
- A packaged copy of the same files goes through the same checks, so the demo works without a PC.
- The digest only shows that the files agree with each other. **Proving who published them is Phase 7.**

**Public store:** each page is saved with its releases and number in one transaction. An exact repeat does nothing. The same version with different content is refused and the number does not move. A gap is refused. Start-up only adds missing records, so it can never turn a replaced release back to "current".
- Verify bundle identity, sequence, event type, release identity, size, schema and digest before advancing the cursor. Refuse a bad page as a unit. Persist only public data while locked. Restart with private work pending and a current public cursor must still finish each relevant review once.

| Event | Content | Reaches |
|---|---|---|
| 1 | ONS correction, supervisors 62% to 65%. **Real**, replayed. The earlier figure is known from the notice, not from an archived edition | Evaluate for all relevant cases. No changes to unrelated cases |
| 2 | DU extended date moved to 21 December. **Made up** | Simulation cases only |
| 3 | One sample survey withdrawn. **Made up** | Simulation cases only |

- **Simulation cases** are made with "Try the demo" and labelled throughout. An ordinary case never takes in a made-up date. Demo events can be used again in each new demo case.
- Give each fresh demo an independent replay position. Event 1 remains available for demonstration after the ordinary feed has received it. Never rewind ordinary cases. Use the same validated event IDs for USB and packaged replay within the same scenario.

**From update to review**
- Each case takes each event once, in its own transaction. Unfinished private work is tried again after every unlock, even when nothing new was downloaded.
- **Case saved before the update:** earlier evidence plus the event gives the review.
- **Old text pasted after the update, or a Phase 2 paste:** the text is compared with the documented earlier figure and the current one. The review says "Your text has the earlier figure". It does not claim that an update was just delivered.
- **Historical comparison is a candidate only.** Evaluate the decisions on the specific occurrence against the full old and new evidence history before offering a change and again when saving. Rejection of the target version blocks that proposal and any change that relies solely on it. Preserve resets, other confirmed sources, independent support and version-specific declines. Do not promote a single matching number to a link. When uncertain ask for confirmation.
- If you confirm a link later, that passage is checked once more.
- Saved results of old examples stay read-only and are never copied into a new review.
- **Decisive test, with your own text:** the same ONS paragraph (a) saved before event 1, (b) upgraded from a Phase 2 vault, (c) pasted after event 1. Each gives **one** useful review, no silent change, and no second review after a restart. An unrelated 62% and a quotation of the old edition get no new number.
- Use the [complete draft with references](../reviews/ONS_phone_check.txt) for the exact seven results. Withhold event 1 in the clean pre-event test. No correction review should exist yet. For migration, create a separate disposable schema-1 case of kind `text` with the Phase 2 writer and the same draft. The shipped `sample-ons` is an example and `sample-text` holds different words. Preserve the shipped sample unchanged.
- Reject the corrected supervisor link, restart and recheck an old paste. Neither 65% nor “above” may be proposed on that rejected basis. A later explicit confirmation unlocks one review. Verify reset and duplicate-passage independence too.
- Event 3 must visibly flag the withdrawal even if the wording stays identical. Test one synthetic passage losing its only source and a second retaining independent support. Keep the exact text in both, mark the first unsupported and show what still supports the second.
- **Also tested:** conflicting release refused; two vaults with different cases send identical requests; the Phase 2 sample vault opens with every case intact.
- Validate the existing sample receipt and applied event survive as separate legacy data. Their identifiers must never resolve a new simulated attempt or consume a different event.
- **Updates screen:** by case and day. "Checked, no changes" and "Unable to check" look different.

### 3. Repair your text
- **Passage identity:** each figure gets a lasting ID, mapped to its place in every version, including figures that depend on it, such as the 64% comparison.
- **One save:** new text, places, links, decisions, result, search and History are written together. If anything fails, the old version stays whole.
- **Before a change is accepted**, all of these must hold: expected version, exact old words and edges, and the same subject, period, unit and evidence. If you rewrote "Supervisors" to "Respondents", it asks you, even though the 62% is still there. Two passages that look alike also ask.
- **Accept** one change at a time. If you accept only one of two that belong together, a warning shows both.
- **Decline** holds for that evidence. The proposal does not return.
- **Undo** reverses only the chosen edit and keeps your other edits. It never brings back a withdrawn source or an ended approval.
- **Edit my text:** a simple editor. If you changed the same words as a proposal, you see the original, yours and the proposed one, and choose.
- **Export** saves a `.txt` copy where you choose.
  - It first says that the place may be a cloud service and that the copy leaves UnfoldIt's protection.
  - If the app locks before writing starts, you unlock and it checks again. Writing that has started may finish. It never exports twice by itself.
  - The copy is read back and compared. If that is not possible, it says "copy unverified".
- **Tests:** characters outside accepted changes are identical; the quotation keeps its link and old evidence; changed subject asks; failed save leaves everything; undo with a separate manual edit in between.
- If the subject, occurrence, dependency, evidence version or user decision changes between preview and acceptance, invalidate the affected proposal and recompute. Verify active links after reopening, including the unchanged quotation and rejected versions.

### 4. Question to the office
- From the DU answer: "Ask the office for the list". Code writes the draft from the case, in English, and you can edit it. A covered date stays covered in the draft.
- The recipient is a **sample**. The notice only says to contact "your department", and that line is shown as the source. The exact attachment is shown before you approve.
- A covered-page case may not silently attach the original clear page. Exclude it unless the user explicitly reveals it and reviews a new preview.
- `Approval` stores the case, version, action, recipient, text, attachments, evidence and an expiry of 24 hours. It never changes once made.
- Include attachment byte digests, consent generation, unique approval ID and approval time. Replacing a file under the same name, revoking consent, or changing then restoring any approved field ends that approval. The approval expires at the 24-hour boundary.
- `checkApproval(approval, now: { case, draft, attachments, evidence, consent, attempts, time })` gives `valid` or the part that ended it.
- **Just before a simulated send:** waiting updates are taken in first, then everything is compared again, in the same queue as all other saves. Nothing can slip in between.
- Use one coordinator across public update commits and the vault reservation. Validate, consume approval and reserve a unique operation atomically in the vault. No attempt proceeds while a relevant update is waiting. Exercise this ordering with two rapid taps and event 2.
- **Tests:** change each part once and the approval ends with that reason; event 2 waiting unread also ends it.

### 5. Simulated send and receipts
- The attempt is saved before the send. One attempt per approval. If the app stops after that, the result is "unknown", never "try again".
- You choose the outcome to try: "arrived" or "no answer".
- **While an attempt is unresolved, the same question cannot be approved or sent again.** You first say it arrived, or that it did not.
- **A receipt belongs to one attempt.** It must match issuer, operation, reference, case, subject and stage. A late one stays with its own attempt. One for another case is refused. A repeat counts once.
- What **you** say and what the simulated **office** says are kept and shown separately.
- Closing the send does not close your goal. The missing list stays open.
- **Tests:** stop after saving the attempt gives "unknown"; a new approval is blocked while it is unresolved; wrong, late and repeated receipts.

### 6. Finish
- English and Hindi for all new screens. Settings says exactly what "Check for updates" sends.
- Run the master plan’s final test groups once on the final source (`pnpm test`, `pnpm typecheck`, `uv run pytest`), plus build checks. One scripted self-test phone run covers both connected delivery and offline calculation. Install the pilot over Phase 2 without wiping user data.
- **Offline proof within that run.** Pause private review on the self-test build, stage the validated public event over USB, then disconnect before the first private evaluation. In airplane mode reopen the saved paper and compute the seven outcomes on the phone. Reopen again and verify a single review. A connected calculation viewed offline would not prove this. Record the connected and disconnected results separately.
- `docs/signoff/phase-03.md`, with the practice score named as such and everything not tested. I stop for your check.

## Most likely to go wrong

| Input | Expected | Task |
|---|---|---|
| Your own old paragraph, saved before or pasted after | One review, no silent change | 2 |
| Case saved in Phase 2 | Opens, accepts Yes, No and updates | 1, 2 |
| Subject rewritten, number left alone | Asks. Never changes it by itself | 3 |
| App stops during accept or send | Old version whole. Send is "unknown" | 3, 5 |
| PC unplugged during a check | "Unable to check". Last good state stays | 2 |

## Your phone check

The PC is connected first, only for step 1. Then airplane mode on and unplug.

1. **Save first.** Paste the [complete ONS test draft](../reviews/ONS_phone_check.txt), including its references, as **your own text** and save it. In the clean pre-event test check that no correction is shown yet. Press “Check for updates”. Disconnect and use airplane mode. Do not clear ordinary cases or rewind an existing feed to set up this check.
2. **Your text is reviewed:** it shows 2 changes, 1 with new evidence, 2 kept, 1 question and 1 untouched, each with a reason. Your text itself has not changed.
3. **Old cases:** your Phase 2 cases are still there and open.
4. **Accept one:** accept 65% only. A warning appears about "below our 64% cutoff". Overall 62% and the quotation are unchanged.
5. **Export:** save a copy and open it in your files app. Only the accepted change is different. The original is in History.
6. **Undo, then decline:** undo brings back the 62%. Decline the change, close and reopen: it does not come back.
7. **Approval:** in a DU demo case, approve the question to the office, then change one word. The approval is gone, with the reason.
8. **Unknown send:** approve again, send, and choose "no answer". It says "simulated" and "we do not know". Try to approve the same question again: it is blocked. Say it did not arrive. Now a new approval is possible.
9. **90-second demo, in a fresh demo case:** the correction, then DU on 18 and 22 December, then approve and load the made-up update. The approval ends.

After you say it passed: merge to `main`, tag `phase-03`, push. Phase 4 starts only when you ask.

## How it will be built

Use one implementation session and the six tasks in order. USB is needed for the connected check and installation. Disconnect for the standalone check.
