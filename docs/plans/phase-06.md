# UnfoldIt Phase 6: real Word files, better linking, and comparison (F08, F11, F13)

> The master plan is `docs/DEVELOPMENT_PLAN.md`. This file holds only the Phase 6 plan. When work starts it is copied to `docs/plans/phase-06.md`.

## Context

Phase 4 is signed off and on GitHub (`481d654`, tag `phase-04`). Jemin builds Phase 5 (camera, PDF, reading) at the same time. Until now UnfoldIt only works on pasted text. Phase 6 makes it useful on real files:

- **Open a Word file.** Links to its sources appear by themselves, or as a question.
- **Accept a correction and get the same Word file back**, with only that change in it.
- **Compare two documents:** promise and contract, invoice, form or checklist.

**Not in this phase:** scans and PDF reading (Phase 5), fetching sources from the internet (7), alerts (8), legal or payment advice.

## Your two decisions

- **Real documents:** public ones. I show you a list with links and sizes. **Nothing is downloaded before your yes.**
- **Marking the unseen test:** three AIs mark separately, and you settle what they disagree on. The result will be recorded as "marked mainly by AI".

## What I measured before planning

On the 503 clear figures of the practice drafts:

| | Today | With ranking by shared words |
|---|---|---|
| Linked automatically, correct | 353 (70.2%) | not changed yet |
| Of the other 150: right figure offered first | 94 | **117** |
| Linked, or right figure offered first | 447 (88.9%) | **470 (93.4%)** |

- The ranking is plain code. **No AI model and no download is needed** for this gain.
- It was tried on practice drafts, so it is a promising idea, not a result.
- **A gap in the design:** the app knows only eight typed-in sources, seven of them made up. A real Word file quotes other sources, so nothing in it could ever be linked. The user must be able to **add the source as well** (Task 3).
- Microsoft Word is installed on this PC, so exported files can be checked in real Word.

## Working beside Jemin (Phase 5)

Nothing of Phase 5 is on GitHub yet. Both phases touch the same app, so:

| Shared thing | Rule |
|---|---|
| **Database version** | Both need new tables, and two different "version 3" vaults could not be repaired later. Whoever merges to `main` first gets version 3. The other one renumbers **before** installing anything on a phone with real cases |
| Pilot app | A phone's pilot app gets only the phase that is next in line for `main`. Until then, use the self-test app |
| Adding a file | Phase 5 owns camera, PDF, images and sharing. Phase 6 owns Word, Excel and PowerPoint, in its own native module |
| Screens and words | New screens and a separate strings file for each phase. In shared files only the few lines that connect them |
| Linker | Only Phase 6 changes it |
| Merging | Second phase to finish merges `main` into its branch and runs all tests again |

**Please send this table to Jemin before they create any tables.** PDF comparison and PDF copies wait for Phase 5's reader.

## Global rules

- Branch `phase-06` in `D:/UnfoldIt`, small commits. **No merge, tag or push until you say the phone check passed.** If you want Jemin to see the branch earlier, tell me and I push it.
- No new packages. Android can open and write Office files with what it has. Ask before any download.
- AI proposes, code decides. A matching number alone never makes a link. No percentage confidence is shown.
- **Never changed silently:** a file is only ever saved as a new copy. The original stays as it was.
- Macros never run. Links inside a file are never opened. Files with a password or macros are refused with a clear message.
- Original files stay inside the encrypted vault, at most 10 MB each.
- Testing stays light: affected tests while working, the full set once at the end, one scripted phone run. A failure is fixed and its group is run again.
- One session, no separate agents.

## Files

| Where | What |
|---|---|
| `packages/core/src/` | new `docx.ts` (read and change Word text), `sheets.ts` (Excel, PowerPoint: read only), `rank.ts` (word ranking), `supplied.ts` (sources you add), `compare.ts` (comparison), `invoice.ts`; `linker.ts` in Task 4 only |
| `packages/store/src/` | next migration step: original file, place of each figure in the file, supplied sources, comparisons |
| `apps/mobile/modules/office/` | new Kotlin module: pick a file, unpack safely, write a copy |
| `apps/mobile/src/` | `case/files.ts`, `screens/{file-intake,compare}.tsx`, `i18n/phase6.ts`, a few lines in `intake.tsx`, `case.tsx` and `repair.tsx` |
| `scripts/` | `word-check.ps1` (opens exports in Word on this PC), `rank-study.ts` |
| `packages/fixtures/office/` | small made-up Office files. Downloaded real files stay outside Git |

Reused: `readDraft`, `linkWithChoices`, `carryOver`, `splice`, `propagate`, `acceptChange`, `saveRevision`, `score-linker.ts`, `marks-by-ai.ts` and the export rules from Phase 3.

## Tasks

### 1. Prove Word editing first (the riskiest part)
- A Word file is a zip of XML parts. `readDocx(parts): { text, places }` keeps, for every character, where it stands in the file. It covers paragraphs, tables, footnotes and headers. Deleted text of tracked changes is not read.
- `changeDocx(xml, places, change): { xml } | { refused: reason }` replaces only the characters of the accepted change. Everything else in the file stays the same, byte for byte, inside each part.
- **The change is written as a Word tracked change** by "UnfoldIt". You see it in Word and can reject it there too.
- **Refused, with a list of changes instead:** the words cross a tracked change, a field, a link or a text box, or appear twice in the file for technical reasons.
- **Tests:** a number split over several formatted pieces; bold and colour kept; table cell; footnote; existing tracked changes and references untouched; a wrong or damaged file refused; a very large unpacked file refused.
- **`word-check.ps1`** opens the copy in Word on this PC, accepts and rejects the change, and compares all other text and formatting with the original. **If this fails, I stop and tell you before building more.**

### 2. Word files in the app
- Add, "Word, Excel or PowerPoint", choose the file, choose a goal, look at the text, save. Cancel leaves nothing.
- The original goes into the vault. Each figure keeps its place in the file, so an accepted change goes to the right spot.
- Existing repair works on it: accept, decline, undo, three versions, export. The export says where it goes, reads the copy back and compares it.
- If the text was also edited by hand in the app, the export gives a list of changes for the parts it cannot place safely.
- **Limits are said plainly:** more than 20,000 characters is read in parts and never cut without telling you. If a part was not read, it is named.

**What each format can do now**

| Format | Read | Find the place | Write a copy |
|---|---|---|---|
| Word `.docx` | Yes | Yes | **Yes** |
| Excel `.xlsx` | Shown values, formulas named | Sheet and cell | List of changes |
| PowerPoint `.pptx` | Slide text, chart numbers | Slide and shape | List of changes |
| PDF | After Phase 5 | After Phase 5 | Later, annotated copy |

- The sign-off records "native export missing" for the last three.

### 3. Sources you add yourself
- "Add the source": paste it, or choose a Word file. It is labelled **"from the file you added"**, never "official".
- Its figures are read with the same reader. Each keeps its exact sentence and place.
- A figure in your draft is compared with these passages: same value, unit and enough shared words, and nothing that contradicts it (group, year, place). It is **offered as a question**. You confirm.
- If you later add a newer version of that source, the differences go through the same review as an update.
- **Tests:** the same number in another context is not offered first; two equal passages ask; removing the source marks what rested on it.

### 4. Better linking, and the 70% bar
- **Order of suggestions** uses the word ranking. It never makes a link by itself.
- **Automatic links:** the open cases are studied by reason. The largest group is "does not say which group", 34 figures. Rules or a combined score may be added, but judged fairly: tuned on nine rounds, tested on the tenth, in turn. This shows whether a change helps on drafts it has not seen.
- A local AI model for similarity is tried **only if** this is not enough, and only after your yes to its download. It ships only if it helps.
- **Then freeze, and one unseen test on real documents:**
  1. You approve the list of public documents. About 4 are for practice and 6 for the test. The test files are not opened before the freeze.
  2. The quoted sources are typed in and checked before the freeze.
  3. Three AIs mark separately. You settle the differences. Only public text is shown to them.
  4. One run with the Phase 1 bar: at least 20 clear, 12 no-link and 8 unclear figures; **0 wrong automatic links; at least 70% of clear figures linked**; at most 10% of clear ones called "no link"; no figure with a missing group dismissed.
- **If it fails:** the report is kept. One more fresh set may be tried. After that the app stays with "suggest and you confirm", which is a safe result, and the bar stays open. **It does not block the phase.**
- **If one unrelated figure would be changed, I stop and fix that first.**

### 5. Compare two documents
- "Compare" becomes active. Choose two texts or files and what they are: promise and contract, invoice, form or checklist.
- For each point the app shows both passages side by side and one label:

| Label | Meaning |
|---|---|
| Agrees | Same amount, date or condition |
| Differs | Both speak about it, but not the same |
| Not mentioned | Nothing found **in the parts that were read** |
| Exception | It holds, except in a named case |
| Not allowed | The other document rules it out |
| Please check | The passages may not belong together |

- Code gives the label from amounts, dates, "not", "unless", "except" and similar words. If the pairing is unsure, it asks. It never says whether something is legally valid.
- **Invoice:** due = total with tax, minus paid, plus rounding, in exact decimals. Example: total 100.02 and prepaid 10.00. Due 90.04 shows a difference of **0.02**. Due 90.02 is clear. Different currencies or a missing amount give no result.
- **Checklist:** needed, supplied or missing. Supplied never means accepted by the office.
- A comparison is saved as a case and is done again when one of the documents changes.
- **Tests:** silence is never shown as "not allowed"; an exception is never dropped; the invoice example; a price per month is not compared with one per year.

### 6. Finish
- English and Hindi for all new screens.
- The Phase 3 plan is missing in `docs/plans/`. It is added back from the saved text.
- Merge the newest `main`. If Phase 5 is already there: renumber the database step and run all tests again.
- Full test set once, one scripted phone run on the self-test app, upgrade test with the Phase 4 vault, pilot build over the Phase 4 app so your cases stay.
- `docs/signoff/phase-06.md` with the linking result, the format table and everything not tested. I stop for your check.

## Most likely to go wrong

| Input | Expected | Task |
|---|---|---|
| A number split in pieces inside the Word file | Changed correctly, formatting kept | 1 |
| Words under an existing tracked change | Refused, list of changes instead | 1 |
| A file with macros or a password | Clear refusal, nothing saved | 2 |
| The same number in another context | Not linked. At most a question | 3, 4 |
| A clause the app could not find | "Not mentioned in the parts that were read", never "not allowed" | 5 |

## What I need from you

1. Send Jemin the table above.
2. Say yes or no to the list of public documents.
3. Settle the marks that the AIs disagree on, about 15 minutes.
4. Do the phone check.

## Your phone check

I put two Word files on the phone first.

1. **Word file:** add the first one. Links appear without help, each with a reason.
2. **Unrelated 62%:** it is not linked.
3. **Accept one change and export.** Open the copy in Word, on the phone or this PC. Only that change is there, as a tracked change. Fonts, table and references are as before.
4. **Original:** the first file is unchanged.
5. **Your own source:** add the second file as a source. A figure is offered. Press Yes, close and reopen: it is still linked.
6. **Invoice:** total 100.02, prepaid 10.00, due 90.04 shows a 0.02 difference. With 90.02 it is clear.
7. **Promise and contract:** you see one difference, one exception and one "not mentioned", each with both passages.
8. **Old cases:** your earlier cases still open.

After you say it passed: merge to `main`, tag `phase-06`, push. Phase 7 starts only when you ask.

## How it will be built

In its own new session, working through the six tasks in order.
