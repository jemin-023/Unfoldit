# Unread regions: which gap on a page could change the verdict (Direction C, idea 5)

Labels: [opened], [abstract], [snippet], [own test], [inference]. Consensus: 3 of 3 searches used.

## Verdict in brief

### Takeaway
"Fill the gap with plausible values and block only if the verdict flips" is known. Database theory already defines it for missing values **and** missing rows, so even the missing page case has a formal parent. What I did not find is the step from a page to that theory: **using the page itself (size, place, role, page and clause numbering) to bound what each gap could hold**, then testing a notice verdict against it. That narrower contribution is defensible. In our test a missing page could flip the verdict with no ink to warn of it, while none of 47 natural leftover regions could. How often either happens is unknown.

## Does unread ink detection already exist?

### Takeaway
Yes, since at least 2013. Do not present it as new.

### Cited Findings
- **heocr** is a Hebrew text pipeline (Apache 2.0, created 16 Nov 2026, 1 star when checked). The README defines `ocr_short_for_ink` as "ink that OCR left unread". It also lists each unread item with a reason and page. On a kept third-party OCR layer it needs 10% unread ink, so a missing line or two is not caught. [opened] — [heocr](https://github.com/HeOCR/heocr)
- **French National Library work (Ben Salah, Ragot, Paquet, SPIE 2013)** finds text missed by OCR without ground truth, using texture features. Reported: 84.15% of missed components detected. [snippet; ResearchGate returned 403] — [HAL](https://hal-bnf.archives-ouvertes.fr/hal-00820564)
- **newspaper-ocr** paints over the read boxes, finds leftover ink and reads it again. Recall rose from 0.744 to 0.974 on its worst page; clean pages hardly changed. [opened] — [issue 14](https://github.com/nealcaren/newspaper-ocr/issues/14)
- **Completeness Confidence Index** (Feb 2026) proposes a score for "what has been missed" from leftover signal, structure and cross checks. It calls itself a position paper with "no experimental results". [opened] — [engrXiv](https://engrxiv.org/preprint/download/6568/10764/9108)

### Inferences
- These tools say *that* something was missed. I saw none that asks whether it matters to a user's decision.

### Gaps
- No omission-focused parsing benchmark found (one search).

## Who already ranks unknowns by their effect on a decision?

### Takeaway
Databases and probabilistic reasoning did this long ago. Anyone who knows these fields will name them, so cite them first.

### Cited Findings

| Prior work | What it does | How close |
|---|---|---|
| [Capturing Missing Tuples and Missing Values](https://consensus.app/papers/details/w:cfba9e74-311e-4f37-b3c3-902d305d4582/?utm_source=claude_desktop) (Deng, Fan and others, 2010 and 2016) [abstract] | Is the answer unchanged however missing values are filled **and** missing rows are added, within known constraints? | **Closest formal match**: patches plus missing pages |
| [Query-Guided Resolution in Uncertain Databases](https://consensus.app/papers/details/w:07231726-7d07-471c-88b2-f19f77f42e1e/?utm_source=claude_desktop) (2023) [abstract] | Tracks which uncertain facts feed an answer; asks an expert to check only enough to settle it | **Closest for routing.** Also hits idea 1 (skip unknowns that cannot flip the verdict) |
| [ActivePDB](https://consensus.app/papers/details/w:6238f6f2-364d-4933-978d-f325776527aa/?utm_source=claude_desktop) (2022) [abstract] | Same idea, shown on facts extracted from text | Very close |
| [Query-Guided Analysis of Verification Errors](https://consensus.app/papers/details/w:153c1817-5a22-4308-be19-2b185729571e/?utm_source=claude_desktop) (ICDE 2026) [abstract] | Worst case effect of a wrong label on the answer | Covers misreads |
| [Certain predictions, CPClean](https://arxiv.org/abs/2005.05117v2) (PVLDB 2021) [snippet] | Is the prediction the same in every completion of missing data? Clean the most useful item next | Same test, for training data |
| [Same-decision probability](https://ijcai.org/proceedings/2013/372.md) (IJCAI 2013) [opened] | Probability that the decision would stand once hidden variables are known; used to stop or keep looking | Probabilistic twin |
| [Conformal sets through neurosymbolic programs](https://arxiv.org/abs/2405.15912) [abstract] | Pushes sets of possible readings through a program, with a coverage guarantee | Direct template for uncertain digits |
| [Risk-constrained financial OCR](https://arxiv.org/html/2611.02775v1) (2026) [opened] | Weights errors by workflow criticality; theory only, no experiment | Nearest in document AI |

- **Same-decision probability versus certain answers.** The first weighs hidden values by probability; the second demands the same answer for all of them. A probability of 1 matches "certain" when every modelled value has nonzero probability. [inference]

### Inferences
- The missing data papers assume someone supplies the constraints on what may be missing. For a photographed notice nobody does. Deriving them from page evidence is the opening, and it is an applied contribution, not new theory.
- Taken literally, "any plausible text" makes every sentence-sized patch able to say "this notice is cancelled". The test then blocks everything and equals plain unread marking. **This is the main threat to the idea.**
- Testing patches one at a time is unsafe: two harmless gaps may flip the verdict together. Test joint fills, or state the limit.

### Gaps
- Value of information and decision-focused learning were not surveyed.

## Has anyone published "fill the unread region and see if the verdict changes"?

### Takeaway
Not found after 3 targeted searches. That is weaker than "nobody has done it".

### Cited Findings
- **MM-AQA** puts black masks over evidence on document pages and tests whether models decline to answer. With the plain prompt, correct abstention was 17.0% (Sonnet 4.5) and 2.0% (GPT-5). With a strong "abstain" prompt it rose to 71.2% and 53.5%. It does not fill masks and compare answers in the part read. [opened, first 100,000 of 131,099 characters] — [2604.14799](https://arxiv.org/html/2604.14799)

### Inferences
- **Why not a chatbot with a good prompt?** A prompt closes much of the abstention gap, as MM-AQA shows, so "chatbots never admit gaps" is false. What a prompt does not give is a list of every gap with its position, a fixed set of tested values, and a repeatable result. A chatbot running code could build this, so it is a design advantage and not a moat.

### Gaps
- Those models are older than what users have today, and we did not test current ones.

## Misreads, missing pages, reverse sides and absent annexures

### Takeaway
Leftover ink sees none of these. Each needs its own signal, but all can feed the same "could this flip the verdict?" test.

### Cited Findings
Own test, on 7 clean pages already on disk. Code, output and the region sheet are in `patch_demo/`.

- **Missing page (we removed it on purpose).** Page 1 of the DU refund rules gives a general rule: 50% up to 30 days after the last date. Page 2 gives the Ph.D. rule: 50% up to 15 days. With page 2 missing, a Ph.D. student gets a different percentage on 15 of 41 days (16 to 30 days late; percentages only, ignoring page 1's processing fee deduction). With a 10 December last date, withdrawing on 18 December gives 50% either way; on 28 December page 1 says 50% and page 2 says 0%. [own test]
  - Page 1 is fully legible. The only warnings are structural: it is numbered 1, and the approval line and Registrar's signature appear only on page 5.
- **Blank slot.** The Ph.D. notice reads "Ref. No. Admission Br. /Notice/2026/" and then nothing. The number was never written, so there is no ink to flag. It cannot change the refund, but it weakens linking to later notices. [own test]
- **Misread digit.** A printed weekday works as a check digit. Over all dates of 2026, it catches 3,140 of 3,330 valid one digit misreads of the day; only the last digit pairs 0/7, 1/8 and 2/9 slip through. For the year it catches 10,338 of 12,775. [own test]
  - The weekday is not enough alone. Example: 10 December misread as 17 December (both Thursdays), student withdraws on 28 December. The true refund is 0%; the misread gives 50%.
  - Sweeping 0 to 40 days late, that misread flips the refund on 14 of 41 days. The same holds for 20 read as 27 December. For 25 November no misread survives the weekday and session checks. So the verdict test adds something: it shows *when* a surviving misread matters.
- **The 47 real leftover regions.** I labelled them by eye: 26 Hindi letterhead or footer pieces, 6 seals, 5 ruled lines, 4 signatures or "Sd/-", 3 scanner badges, 1 page corner, 1 body text fragment ("re-checking"), 1 table header. **0 of 47 could change the Ph.D. refund verdict.** A person judged this by reading them; the bounded fill method itself was not run. [own test, manual judgement]
- **Automatic clearing is harder.** A simple rule, "clear it if the same picture is in the same place on another page", cleared 22 of 47. It made two kinds of mistake:
  - It cleared two footer strips that contained the page numbers 2 and 3, the very signal that reveals a missing page.
  - Tried on 187 lines the OCR did read, it would have cleared 14, including 3 lines of table text ("fee." twice, "refunded").
- **Missing page tools** exist: patents use page number gaps or learned page pairs, and commercial tools count pages and check signatures. [snippet] — [US 11206333](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/11206333), [Klippa](https://www.klippa.com/en/blog/information/check-documents-completeness/)

### Inferences
- A notice's expected parts: issuer, memo number, date, subject, body, signature block, "copy to" list, page number, continuous clause numbering, and every annexure it cites. An absent part is a hole with a **known type**, which is easier to bound than an unread patch.
- "Annexure enclosed" but not supplied should be treated like a missing page: open content, blocks unless the verdict cannot depend on it.
- Reverse side: undetectable from one photo unless text shows through or numbering breaks. Ask "Is there anything on the back?" and never claim coverage.

### Gaps
- No tool was found that checks cited annexures against supplied pages (one search). How often real users photograph only one page is unknown.

## Hindi, phone photos and digits

### Takeaway
Hindi reading is clearly weaker, but no source found measures dates or digits on phone photos of Hindi notices.

### Cited Findings
- On real scans, chrF++ (a character similarity score) was 86.3 for Gemini 2.5 Flash, 82.2 for Claude Opus 4.7, 75.2 for Qwen3-VL-8B, 58.5 for GPT-5.5 and 58.3 for EasyOCR, which scored 93.6 on clean text. [opened] — [2606.29213](https://arxiv.org/abs/2606.29213)
- Those scans are historical printed Sanskrit, not notices or phone photos. EasyOCR made 69 numeral errors on *clean synthetic* text, writing Devanagari digits as Latin or misreading them. Dates and omissions were not analysed. [opened] — [2606.29213](https://arxiv.org/html/2606.29213)

### Inferences
- Where a notice has Hindi and English versions, comparing the dates in both is a cheap check. How often both versions exist was not measured.

### Gaps
- No usable figures found for Tesseract, Surya or PaddleOCR on Hindi notices. ML Kit [lists Hindi](https://developers.google.com/ml-kit/vision/text-recognition/v2/languages) as supported, without accuracy figures [opened]. The team must measure this.

## Proposed contribution and smallest decisive test

### Takeaway
Build a **gap ledger with bounded fills**. Prove little, but prove it exactly.

### Inferences
**Method**
1. List every gap: unread ink, uncertain digit, blank slot, missing page, missing annexure.
2. Give each gap a fill family fixed in advance: what fits its size, place and role. A digit has ten values, a date slot has dates in the session, a refund cell has the percentages used, a letterhead has none. Clause-sized gaps and missing pages are "open".
3. Run the fixed rule table on all joint fills. Clear, or show the exact flip: "If the missing page has a Ph.D. rule, your 50% may be wrong."
4. Open gaps block, unless the user confirms or another copy fills them.

**Guarantee that can honestly be stated**
> If every gap was detected, each gap's true content is in its declared family, and the other readings and the rule table are correct, then no content of these gaps changes this verdict.

It does not cover faint ink that was never detected, the reverse side, or newer notices. So say "we list the gaps we found and show which could matter", never "we prove nothing was dropped".

**Likeliest failure.** The fill families are too narrow (false clears) or too wide (everything blocks). Also, good vision models may leave so few unread patches that only missing pages and annexures matter.

**Smallest decisive test**
- 30 multi-page notices, 2 user cases each. One person hides lines, cells, digits or pages; another fixes the fill families without seeing them.
- Compare with three baselines: block on every gap, block on low OCR confidence, and a chatbot asked "could this gap change the answer?"
- Main measure: **false clears**, counted separately for gaps never detected and for fill families that were too narrow. Second: share of harmless gaps cleared.
- Kill it if there is any false clear on a missing page or clause, or if fewer than half the harmless gaps are cleared.
- Zero errors in 300 *independent* trials only bounds the rate near 1%. Gaps from one notice are not independent, so 30 notices give a much weaker bound.

**If only one thing is built:** missing page and missing annexure detection tied to the verdict. It is easy to demonstrate with the real DU refund rules, and leftover ink tools cannot see it.

### Gaps
- The hidden region test was not run. The demo pages are few, clean and known to us, so the counts are illustrations, not accuracy figures.

Consensus message, copied word for word: "Upgrade to Consensus Pro to include more data like study design and key takeaways for every result.: https://consensus.app/pricing/?utm_source=claude_desktop"
View these results in Consensus: [first](https://consensus.app/quick/?q=robustness+of+a+decision+to+unobserved+or+unreadable+document+content%2C+OCR+uncertainty+propagated+to+decision&utm_source=claude_desktop), [second](https://consensus.app/quick/?q=choosing+which+uncertain+tuples+to+verify+with+an+oracle+to+resolve+the+query+answer+in+uncertain+databases&utm_source=claude_desktop), [third](https://consensus.app/quick/?q=query+completeness+over+partially+complete+databases+missing+tuples+open-world+certain+answers+relative+information+completeness&utm_source=claude_desktop)
