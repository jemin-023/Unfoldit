# Extraction, grounding and abstention for short official notices

Checked 28 December 2026. Labels: `[READ]` = relevant full-text parts read, never cover to cover; `[ABSTRACT]`; `[SNIPPET]`. `[OLD]` = models from 2025 or earlier. Codes such as (S3) point to the source register at the end, which holds the Consensus links. "Own calculation" and "own check" are ours, run today.
**No number here comes from Indian notices.** Omission blindness, over-searching, CLASH, extract-then-compute and SAGE-Agent are already in `llm_document_failures.md`, `background_research.md` and `technical_core.md`; they are mentioned only where something new is added.

**Main conclusions**
1. A schema makes output valid, not right. Put the quote and reasoning before the value, and measure "valid but wrong".
2. The "few" to "all" failure has two causes that need two different checks. Fuzzy quote matching does not catch the first, and no quote matching catches the second.
3. A second AI reader looks excellent on planted errors and poor on real ones: 94.6% against 4 of 28 in one 2026 study.
4. "100 dated lines, 0 wrong" supports only "true error rate probably below about 3%", and only for dates the app chose to show.
5. Debate between agents is not worth building. A second reading that works *differently* is.

---

## 1. Structured extraction with small models

### Takeaway
Use a schema, but design it so the evidence comes before the answer. Conditions are extracted less well than names. Repeating the same prompt is a weak error signal; a differently built second reading is better.

### Cited Findings
**What a schema does and does not buy**
- **SOB, 21 models:** near-perfect schema compliance, but best exact value accuracy was 83.0% on text and 67.2% on image-derived text. Turning on the provider's schema enforcement moved value accuracy only -0.007 to +0.033 `[READ]` (S1) — [arXiv 2604.25359](https://arxiv.org/pdf/2604.25359). The task is multi-hop question answering with strict matching, so this is **not** an expected score for notices.
- **Constraint Tax:** models under 3B parameters, synthetic tasks. On a calendar task (date, time, attendee; 200 items per mode), a 1.5B model scored 91.5% with JSON asked for in the prompt and **48.0%** under a hard schema. Both were 100% valid `[READ]` preprint, single author (S2) — [arXiv 2605.26128](https://arxiv.org/pdf/2605.26128). One of its three small models *gained* from constraints.
- **Structure Tax:** field order matters more than JSON itself. On maths problems, GPT-4o scored 55.3% with the answer field first, 95.6% with reasoning first, 88.8% in free text. Llama-3.1-8B: 31.0%, 80.2%, 80.0% `[READ]` peer-reviewed, `[OLD]` — [AACL 2026](https://aclanthology.org/2026.aacl-long.209.pdf). The effect was small on SQL and inconsistent for one model on logic tasks. None of its tasks is extraction.
- Draft freely, then constrain: up to +24 points over plain constrained decoding on structured reasoning `[ABSTRACT]` ICML 2026 (S3) — [arXiv 2603.03305](https://arxiv.org/abs/2603.03305).
- When prompt and schema descriptions disagreed, accuracy fell 5 to 45 points; Claude Haiku 4.5 fell from 52.5% to 7% `[ABSTRACT]` (S4) — [arXiv 2608.08254](https://arxiv.org/abs/2608.08254).
- One field per query beat one large prompt on every one of 30 open models, on a synthetic legal and medical benchmark `[ABSTRACT]` (S5) — [Consensus record](https://consensus.app/papers/details/w:3f82ee1e-4b92-42b9-9163-4c79ac4201de/?utm_source=claude_desktop).

**Which fields fail**
- **OblEx26** (48 regulatory documents, 14 jurisdictions): best tuned model, F1 by part: obligation type 0.809, who must act 0.798, what must be done 0.696, **conditions 0.639**. Overall soft F1 0.728 with 0.991 exact quote anchoring `[READ]` peer-reviewed workshop — [NLLP 2026](https://aclanthology.org/2026.nllp-1.4.pdf). So quotes can be nearly perfect while about a quarter of the structure is wrong. Untuned models mostly failed to quote verbatim even when told to.
- Wrong starting event as the main deadline error: see `llm_document_failures.md` section 2. No newer measurement was found.

**Two readings**
- **ExtractConf** reads each document twice: once "find field X", once "list what is here". Agreement between them was the largest single gain in its ablation. Area under the risk-coverage curve (lower is better): log-probability 0.145, **five repeats of the same prompt 0.138**, all signals without the second reading 0.065, with it 0.043. OCR confidence alone (0.079) beat repeats `[READ]` preprint, company author, GPT-4o, only 267 test fields (S6) — [arXiv 2606.24420](https://arxiv.org/pdf/2606.24420).
  - **Do not quote its headline "99.1% accuracy at 80% coverage".** With 73.4% of fields correct, accepting 80% cannot exceed about 92% accuracy (own calculation). The abstract instead says "top confidence band".
- **OCBC bank study:** model-stated confidence separated right from wrong with AUROC 0.54 to 0.74. Adding legibility, position, rule checks and a second model gave 0.90 to 0.99. At a **10%** error target, 49 to 72% of fields could be auto-approved, against 0.1 to 7.0% `[READ]` preprint, vendor — [arXiv 2609.20110](https://arxiv.org/pdf/2609.20110). It notes that repeats cannot see systematic errors, because the same wrong value returns each time.

### Inferences
- Schema order should be: `line_id`, `quote`, `scope_quote`, `trigger_quote`, `kind`, `value_as_printed`. Code, not the model, converts the printed date to ISO form.
- For notices the two readings should be: (A) on-device OCR plus code patterns; (B) a vision model reading the picture. Agreement is useful only because they fail differently.

### Gaps
- **No ablation was found showing that quoting first improves field accuracy.** The advice rests on field-order results from reasoning tasks and on auditability.
- No measured error rate was found for "OCR and vision model agree". Experiment 2 fills this.

---

## 2. Grounding, and catching a dropped qualifier

### Takeaway
Separate two failures. (1) The *quote* differs from the paper: exact matching solves it. (2) The *plain sentence* differs from a correct quote: this is our toy failure, and exact matching is blind to it. Fix the second by making scope a required field and letting code write the scope words.

### Cited Findings
**Quote against source**
- **gTrex** (Carnegie Mellon, December 2026) planted 1,403 meaning-changing edits: digits, "not", modal verbs, higher/lower, scale words. **1,402 of 1,403 still scored at least 0.90 on fuzzy similarity.** Google's LangExtract with default settings located all 1,403. Normalised exact search rejected them all `[READ]` preprint — [arXiv 2612.09958](https://arxiv.org/pdf/2612.09958).
- In its human check of 100 real near-miss quotes, 7 had changed meaning. **All 7 were omissions**: a qualifier, list items, a clause, or a year column (same source).
- It defines five levels: evidence kept, contained, located, supports the *field*, supports the *claim*. Code can decide only the first three.

**Plain sentence against quote**
- **Models broaden scope by default.** Across 4,900 summaries, several leading 2025 models over-generalised in 26 to 73% of cases, and model summaries were 4.85 times as likely as expert ones to contain broad claims (95% CI 3.06 to 7.70). **Asking for accuracy made it worse** (odds ratio 1.90) `[READ]` peer-reviewed, scientific text, `[OLD]` — [Royal Society Open Science preprint](https://arxiv.org/pdf/2504.00025).
- **Epistemic Erosion:** the standard overlap score ROUGE-L stayed at 0.994 after every hedge was removed mechanically. Of detected distortions, 66.3% were dropped claims and 7.0% scope shifts `[READ]` AACL 2026, 15 models including GPT-5.4 — [paper](https://aclanthology.org/2026.aacl-long.223.pdf). Its word-list detector agreed with radiologists only at F1 0.588, a warning about word lists.
- **Support-only checks miss omissions.** Removing key information left FActScore at 83.58 against 83.62 before; falsifying it dropped the score to 78.84. Recall-style scoring did fall (24.35 to 18.61) `[READ]` `[OLD]` (S7) — [arXiv 2510.07083](https://arxiv.org/pdf/2510.07083). "The deadline is extended to 20 December" passes a naive support check for the same reason.

**Checker models**
- Five checkers on one human-labelled set (n=208) spread from recall 0.90 / specificity 0.54 to recall 0.25 / specificity 0.97 (DeBERTa NLI). On the same agent output they reported 3% to 18% unsupported citations. They agreed on what to flag only 0.27 to 0.30 of the time `[READ]` preprint (S8) — [arXiv 2607.20527](https://arxiv.org/pdf/2607.20527).
- A citation can be correct yet not be what the model used: up to 57% in one study `[ABSTRACT]` (S9) — [Consensus record](https://consensus.app/papers/details/w:e278b5ef-fddb-4ef5-8504-ff81c4e59b4a/?utm_source=claude_desktop). For us this matters little: the answer is computed from the quoted field, so the quote *is* the cause.

**Back-translation: the most relevant evidence**
- **NGAC-IR** (December 2026) turns university, hospital and similar access rules into a small schema, writes each rule back into English by code, and asks a model "does the sentence state this?" `[READ]` preprint — [arXiv 2611.26941](https://arxiv.org/pdf/2611.26941)

| Test | Model check caught | Fixed code checks caught |
|---|---|---|
| 650 planted errors | **94.6%** (4.5% false flags) | not the comparison made |
| 28 real errors, main datasets | **4 of 28** | 21 of 28 (tuned on a trial run of the same sentences) |
| 5 real errors, 114 new sentences | 4 of 5 | 0; no check fired |

  - Reason given: most real errors were *omissions*, so there was no rule for the judge to examine.
  - The intermediate schema also halved over-broad output: 19 of 114 against 44 to 47 for direct extraction.
- **Round-trip agreement is evidence, not proof.** On 227 Texas rules, those passing a formal round-trip check still showed 16.2% meaning drift, against 28.7% for those failing. Named hard cases: exceptions, and thresholds that depend on another variable, where the dependency is often dropped `[READ]` ICML 2026 listing — [arXiv 2604.25031](https://arxiv.org/pdf/2604.25031).
- Question-and-answer decomposition checks each small "who, what, when" pair separately and locates the unsupported part `[ABSTRACT]` TACL 2026 (S10) — [arXiv 2410.07473](https://arxiv.org/abs/2410.07473). No figure for quantifiers was seen.

**Own check today (8 sentences we wrote; a sanity test, not evidence).** A word-class comparison (few/some = PART; all/every = ALL; only, except, not, if) between the DU quote and a plain sentence caught all 3 bad versions, including "all departments" and scope silently dropped. It also flagged 3 of 5 correct ones, including our own approved wording "The notice does not name them", because of "not".

### Inferences
- **Correction to `background_research.md`, "Checking by code", rule 3.** It allows small spelling errors except in dates, amounts and negatives. Add quantifiers, modal verbs, *only / except / unless / subject to*, and direction words (before/after, higher/lower) to the exact-match list.
- **Fault in our own script (not edited).** `evidence/our_method/check_notice.py`, line 55, sets scope to `"all"` whenever one regular expression for "few departments" does not match. "Some", "selected", "certain", Hindi wording or an OCR slip would silently become "all". The default should be `not_stated`, sent for review.
- A word list cannot tell which noun a qualifier belongs to. Use it as a backstop, not the main defence.

### Gaps
- No 2024 to 2026 benchmark was found for quantifier swaps in entailment or checker models. Older negation and quantifier suites (2020 to 2023) appeared as abstracts only, on outdated models.
- Hindi scope words (कुछ, केवल, सभी, को छोड़कर): nothing found.

---

## 3. Calibration, abstention and what "0 errors in 100" proves

### Takeaway
For this team, fixed gates plus exact binomial reporting beat conformal prediction. Formal guarantees need far more labelled documents than the project will have.

### Cited Findings
- **Per-field risk control on receipts** (Claude Sonnet 5, 13,859 fields, 800 documents, 49.0% correct) `[READ]` preprint, single author, company (S11) — [arXiv 2608.14639](https://arxiv.org/pdf/2608.14639)
  - At a 10% error target, the practical method accepted 32% of fields but exceeded the target in 47.5% of random splits.
  - The only version that treats *documents* as the unit accepted **6.0%** and certified nothing in 19 of 40 splits, even with 800 documents.
  - Fields within one document are not independent: the effective sample was roughly halved (design effect 1.84 to 2.45).
  - Fitting a score and its threshold on the same data broke the target in 95% of splits.
- **If the base error rate is too high, no confidence score can rescue it.** The least share withheld is (base error - target) / (1 - target) for right/wrong scoring. In 31 of 44 test problems no method could meet 10% error with 20% withheld `[READ in part]` preprint, single author (S12) — [arXiv 2606.29054](https://arxiv.org/pdf/2606.29054).
- Conformal extraction on receipts: dates and prices gave small, reliable answer sets; vague fields did not `[ABSTRACT]` IJDAR 2026 (S13) — [Consensus record](https://consensus.app/papers/details/w:5c1a020e-e2d6-4eba-a079-47cebbcb7a3f/?utm_source=claude_desktop).
- Reasoning tuning reduced abstention by 24% on average across 20 datasets `[ABSTRACT]` `[OLD]` (S14) — [Consensus record](https://consensus.app/papers/details/w:1b75edc6-29eb-4226-92b4-e22ef5a8b8c2/?utm_source=claude_desktop).

### Inferences: the deck's exit test
The Round 1 deck says "**100 dated lines, 0 wrong dates shown as final**". All figures are own calculations (exact binomial, one-sided 95%).

| Result | True error rate is probably below |
|---|---|
| 0 wrong in 30 | 9.5% |
| 0 in 60 | 4.9% |
| **0 in 100** | **3.0%** |
| 1 in 100 | 4.7% |
| 0 in 150 | 2.0% |
| **0 in 300** | **1.0%** |
| 0 in 600 | 0.5% |

- **The test is easy to pass by luck.** A system that is wrong 1% of the time passes 37% of the time; at 2%, 13%; at 3%, 5%.
- **"Shown as final" is a filter.** If 100 lines are tested and the app asks about 40, the evidence is 0 in 60, so 4.9%. An app that always asks would pass. Always report *shown*, *asked* and *wrong* together.
- **Lines are not independent.** If they came from notices sharing templates, the limit loosens. With the receipt study's design effects, 0 in 100 would mean about 5.4 to 7.1%. Notices have fewer dated lines each, so this is a sensitivity range, not an estimate. Sample at most one or two dated lines per notice and spread across issuers.
- **It covers only that mix.** Thirty clean English PDFs say nothing about Hindi photos.
- It does not test scope, trigger event or missed lines. A correct date with the wrong group passes.
- **Honest wording:** "0 wrong among N dates shown as final (M more sent to the user to confirm), from K notices. That is consistent with a true error rate of up to about 3/N."
- **Labels needed:** 100 shown lines for a hackathon claim of "under about 3%"; 300 for "under 1%". Nothing here can support "never wrong".

### Gaps
- No study was found that calibrates abstention on public notices.

---

## 4. Scope control: when to research at all

### Takeaway
The project's gate ("research only if two believable answers change the result") is well aligned with the literature. The new point is that the *model* must not decide that nothing was found.

### Cited Findings
- **CROWN-QA:** may a model answer "no" when evidence covers only part of the question? With a plain prompt, wrongly certain "no" rates were 37.2% (Qwen3.5-9B), 40.8% (Claude Haiku 4.5) and 76.0% (Gemma-4-12B). Clear definitions plus reasoning cut these to 27.9%, 12.4% and 24.8%. Telling models to abstain mostly swapped one error for the other `[READ]` preprint, synthetic core (S15) — [arXiv 2608.04591](https://arxiv.org/pdf/2608.04591).
- **More detail on over-searching:** search raised accuracy on answerable questions by 24.0% on average and cut correct abstention by 12.8%. When every retrieved text was *negative* evidence, abstention was near 90 to 99%; with only positive evidence, 16 to 20% `[READ]` EACL 2026 (S16) — [arXiv 2601.05503](https://arxiv.org/pdf/2601.05503).
- Stopping when each required claim has evidence, rather than when the model feels sure, cut redundant search while largely keeping accuracy `[ABSTRACT]` EMNLP Findings 2026 (S17) — [Consensus record](https://consensus.app/papers/details/w:f8ee1aa5-a842-40df-8287-b6260a4efb7a/?utm_source=claude_desktop).
- Simple uncertainty estimates often beat complex adaptive-retrieval pipelines on efficiency across 35 methods `[ABSTRACT]` ACL 2025 (S18) — [Consensus record](https://consensus.app/papers/details/w:0cd4cd83-7fdf-4269-90b5-541146cc594b/?utm_source=claude_desktop).

### Inferences
- "No later notice found" must be computed from the ledger: which pages were required, which were opened, which links stayed unread. Any unread candidate forces "could not check fully".
- Small budgets are supported. For our three-notice case, reading the issuer's list is a lookup, not a search problem.

### Gaps
- No study tests value-of-information gates on document rules with real users.

---

## 5. Omission and completeness

### Takeaway
Line-by-line accounting helps because it turns a gap into something visible. It proves that each line was *handled*, never that it was *understood*.

### Cited Findings
- **AbsenceBench:** models given both the original and the edited text still missed deletions; the best scored 69.6% F1 at about 5,000 tokens. **Inserting an explicit marker where text was removed raised scores by 35.7% on average** `[READ]` NeurIPS 2025, `[OLD]` (S19) — [arXiv 2506.11440](https://arxiv.org/pdf/2506.11440).
- Listing facts first and then checking each one turned unusable omission detection into 24.6% detection at 2.7% false alarms: better, still missing three in four. Details in `llm_document_failures.md`; [arXiv 2608.31016](https://arxiv.org/pdf/2608.31016) (S20).
- A second, different model told to look for missing content missed both known safety-critical omissions in a clinical library; comparison with outside sources found them `[ABSTRACT]` single author, only 2 cases (S21) — [Consensus record](https://consensus.app/papers/details/w:dfae8c14-48c4-471e-947b-dc36cc6dab3b/?utm_source=claude_desktop).
- Counter-evidence: one 2026 comparison found a simple end-to-end "what is missing?" prompt surprisingly effective, though less robust `[ABSTRACT]` ACL Findings (S22) — [Consensus record](https://consensus.app/papers/details/w:503ec869-a4cd-49ae-903e-09ae2afc1030/?utm_source=claude_desktop).

### Inferences
- Let *code* do the count: every OCR line gets an ID, and code lists unplaced IDs. No model needs to notice an absence.
- If OCR never saw the line, the count cannot help. Compare OCR line boxes with inked regions of the picture and flag any ink without text.

### Gaps
- No test of line accounting on notices, and none on whether readers find it useful.

---

## 6. Is multi-agent debate worth it?

### Takeaway
No. At equal cost the evidence is mixed at best, none of it concerns extraction, and agreement can hide shared mistakes.

### Cited Findings
- **Against:** 23 open models, 5,500+ runs, four scored tasks. Mean accuracy: one agent 80.4%, debate 84.4%, nine-sample vote **84.8%**. Debate used 3.4 times the tokens and 1.6 times the time. Mixed-model teams lost to simple votes over the same models `[READ]` preprint (S23) — [arXiv 2609.35875](https://arxiv.org/pdf/2609.35875).
- **For:** at equal compute, debate beat self-consistency by 1.3 points and mixture-of-agents by 2.7, on two reasoning benchmarks `[READ in part]` ACL 2026 **Student Research Workshop** (S24) — [arXiv 2605.01566](https://arxiv.org/pdf/2605.01566).
- 7 to 8B models adopted the majority answer in up to 85.5% of cases, and debate used 2.1 to 3.4 times the tokens for equal or lower accuracy `[ABSTRACT]` (S25) — [Consensus record](https://consensus.app/papers/details/w:3876ba7a-7df5-4a18-8d90-7689858a173f/?utm_source=claude_desktop).
- In 31 of 47 cases where debate would have helped, the vote was unanimous and wrong, so disagreement cannot tell you when to debate `[ABSTRACT]` (S26) — [Consensus record](https://consensus.app/papers/details/w:e9c063c5-552c-4839-9019-bfc1c00f4507/?utm_source=claude_desktop).

### Inferences
- This rejects "Direction F: multi-agent debate" in the DeepSeek brief `169365.md` for this product. Spend the second call on the picture instead.

### Gaps
- No debate study on field extraction or short notices was found.

---

## 7. The recipe, new ideas, experiments and limits

### Takeaway
Extract with quotes, verify by code, re-read by a different route, compute both branches, and say "not settled" whenever a gate fails.

### Inferences

**(a) Design decisions**

| Step | Mechanism | On failure |
|---|---|---|
| 1. Segment | OCR lines get IDs and boxes; ink without text is flagged | "Line unreadable", show crop |
| 2. Read A | OCR text plus code patterns for dates and rupees | - |
| 3. Read B | Vision model fills the schema, quotes first | - |
| 4. Match | Exact match after normalising spaces, case and known OCR swaps; protected words exact | Hold |
| 5. Agree | A and B give the same day, month, year and amount | Ask the user with the crop |
| 6. Weekday | Printed weekday fits the date | Ask |
| 7. Scope and trigger | Both required; `not_stated` allowed, never defaulted to "all" | Show as open |
| 8. Count | Every line ID placed once; every date and amount used or explained | Hold |
| 9. Compute | Code runs the rules for each possible scope value | Different results: "not settled" |
| 10. Word it | Code writes dates, amounts and scope words from templates | - |

```json
{"line_id":"n7","quote":"for few departments has been further extended till Sunday, December 20, 2026",
 "scope_type":"PART_UNNAMED","scope_quote":"for few departments",
 "trigger_type":"LAST_DATE_ADMISSION","trigger_quote":null,
 "value_as_printed":"Sunday, December 20, 2026","reads":{"ocr":"2026-12-20","vision":"2026-12-20"}}
```
`scope_type`: `ALL_STATED`, `PART_NAMED`, `PART_UNNAMED`, `EXCEPT`, `CONDITIONAL`, `NOT_STATED`. `ALL_STATED` needs a quote containing a word such as "all". `PART_UNNAMED` always yields "Some departments, not named".

- **How strong is the weekday check?** Own calculation over 730 dates, treating every single-digit misreading as equally likely: it catches about **95%** of wrong day digits, 91% of wrong months and 90% of wrong final year digits. It is blind to 7-day shifts, that is units digits **0/7, 1/8 and 2/9** (10 and 17 December). It checks reading only; it cannot catch the issuer's own mistake.
- Confidence percentages from the model are never shown or used as a gate.

**(b) New ideas**

| Idea | How it works | Closest prior art | Why it might fail |
|---|---|---|---|
| **1. Scope flip test** | Code runs the rules twice: with the scope as read, and with it removed. If the result changes, the scope words *must* appear beside the date and the reader must confirm. This extends gate 3 from "should we research?" to "must a person look?" | NGAC-IR back-translation; COVERAGE-TRACE (source-side counterfactuals, 80 pairs, abstract only) | If scope was never extracted there is nothing to flip. Needs step 7 and the word backstop |
| **2. Typed scope with code-written wording** | The model never phrases scope | NGAC-IR's intermediate schema | Unusual scopes ("candidates of 2019 batch who..."): show the raw quote |
| **3. Visible gaps** | Unplaced lines are inserted into the checker's input as `<line n8 not used>` | AbsenceBench markers | Shown for artificial deletions only |
| **4. Coverage certificate** | "Nothing found" is a computed record of required, opened and unread pages | CROWN-QA certificates, which the *model* filled in and which gave mixed gains | Cannot cover pages we do not know exist |
| **5. Running error ledger** | A person re-checks a random 5% of dates shown as final; the app publishes wrong / checked with its upper limit | Human audit in the receipt study: 2 of 149 wrong, 95% CI 0.2 to 4.8% | Needs steady labour; early limits will look bad |

**Tested against the evidence and rejected:** debate; "ask the model to be careful about scope" (accuracy prompts backfired in one study); a fuzzy quote threshold; an off-the-shelf NLI model as the only checker; conformal guarantees before several hundred labelled notices exist.

**(c) Experiments, thresholds fixed now**

1. **Exit test, restated.** 150 dated lines from at least 100 notices and 10 issuers, at least 40 image-only and 20 Hindi. Two people label date, trigger and scope before the run. *Pass:* 0 wrong among at least 100 shown as final, **and** at least 65% of lines shown. *Report:* shown / asked / wrong, and separate counts for scope and trigger. *Supports:* under 3%, not under 1%. One error means fix and retest on **new** notices.
2. **Different reading against repeated reading.** Same 150 lines. Arm 1: OCR plus vision model. Arm 2: the same vision prompt twice, so equal model cost or less for Arm 1. *Metric:* wrong values among agreed values, and share agreed. *Pass:* Arm 1 has at most 1 wrong among 100 or more agreed, and fewer wrong than Arm 2, at no more than 10 points lower coverage. If Arm 1 does not win, drop the OCR reading as a gate.
3. **Dropped qualifiers, real errors as well as planted.** Take 60 scoped sentences from real notices. (i) Plant 60 errors: 20 swapped, 20 deleted, 20 attached to the wrong group. (ii) Have two small models write plain versions until **30 natural scope errors** are collected, labelled by two people. Add 100 correct paraphrases. Compare word list, model judge, and both. *Pass:* at least 28 of 30 natural errors caught (lower 95% limit about 80%) with at most 15 of 100 false flags. Report planted and natural results separately. If natural errors are too rare to reach 30, report the rate instead and make no detection claim. Then run the typed-scope design on the same 60 sentences: pass is 0 wrong "all" labels, which supports only "under about 5%".

**(d) What could not be verified**
- Whether any of this holds for Indian notices, Hindi, stamps or phone photos.
- Many key 2026 papers are preprints, several by single or company authors: ExtractConf, the receipt study, Constraint Tax, the OCBC study, gTrex and NGAC-IR.
- NGAC-IR has only 28 + 5 real errors, and its raters came from the authors' laboratory. The planted-versus-real gap is striking but rests on small numbers.
- The seven-percent scope-shift share in Epistemic Erosion comes from its own rule-based detector, whose fine categories had weak human agreement.

### Cited Findings: source register (Consensus links)
Sources without a code were found by web search, not Consensus.
- S1 [SOB](https://consensus.app/papers/details/w:a296f792-0c53-492a-8de6-1ecb70b780ce/?utm_source=claude_desktop) · S2 [Constraint Tax](https://consensus.app/papers/details/w:fbf1a8b1-6ea6-4b21-95d8-046081c44e89/?utm_source=claude_desktop) · S3 [Draft-Conditioned Decoding](https://consensus.app/papers/details/w:836c9148-ad60-4465-80d7-2442059ee2dc/?utm_source=claude_desktop) · S4 [Your Prompt Is Not the Only Prompt](https://consensus.app/papers/details/w:e53f3ee9-3ae0-446d-b5af-97d5b2c1d956/?utm_source=claude_desktop) · S5 [Decomposing the schema](https://consensus.app/papers/details/w:3f82ee1e-4b92-42b9-9163-4c79ac4201de/?utm_source=claude_desktop)
- S6 [ExtractConf](https://consensus.app/papers/details/w:1cb4098b-1125-4291-8f79-aace28c84217/?utm_source=claude_desktop) · S7 [VITAL](https://consensus.app/papers/details/w:3baf997a-d520-4dd7-94ee-97cdf38fba69/?utm_source=claude_desktop) · S8 [Guarding Citation Faithfulness](https://consensus.app/papers/details/w:acfd1d27-8f3a-4100-a85a-18412911df13/?utm_source=claude_desktop) · S9 [Correctness is not Faithfulness](https://consensus.app/papers/details/w:e278b5ef-fddb-4ef5-8504-ff81c4e59b4a/?utm_source=claude_desktop) · S10 [QASemConsistency](https://consensus.app/papers/details/w:2d11d90b-5df3-4493-b253-434ad64c3462/?utm_source=claude_desktop)
- S11 [Per-Field Risk Control](https://consensus.app/papers/details/w:a689efeb-acd5-43ad-bd99-efca1234d168/?utm_source=claude_desktop) · S12 [When Can Risk Control Certify](https://consensus.app/papers/details/w:654f54b6-1787-4124-83f3-0aa994c87654/?utm_source=claude_desktop) · S13 [Conformal KIE](https://consensus.app/papers/details/w:5c1a020e-e2d6-4eba-a079-47cebbcb7a3f/?utm_source=claude_desktop) · S14 [AbstentionBench](https://consensus.app/papers/details/w:1b75edc6-29eb-4226-92b4-e22ef5a8b8c2/?utm_source=claude_desktop) · S15 [CROWN-QA](https://consensus.app/papers/details/w:8ab351d1-9e82-4edf-89ad-a27dac6499c5/?utm_source=claude_desktop)
- S16 [Over-Searching](https://consensus.app/papers/details/w:2bc530d9-43e0-4ee8-b347-07697080bbc0/?utm_source=claude_desktop) · S17 [HALT](https://consensus.app/papers/details/w:f8ee1aa5-a842-40df-8287-b6260a4efb7a/?utm_source=claude_desktop) · S18 [Adaptive Retrieval Without Self-Knowledge](https://consensus.app/papers/details/w:0cd4cd83-7fdf-4269-90b5-541146cc594b/?utm_source=claude_desktop) · S19 [AbsenceBench](https://consensus.app/papers/details/w:d348e852-40aa-45cb-9df8-46bf8789d1ac/?utm_source=claude_desktop) · S20 [Omission Blindness](https://consensus.app/papers/details/w:0a896736-21bc-4b26-90f1-38a40f412430/?utm_source=claude_desktop)
- S21 [Cross-Model Review Misses Omissions](https://consensus.app/papers/details/w:dfae8c14-48c4-471e-947b-dc36cc6dab3b/?utm_source=claude_desktop) · S22 [Comprehensiveness Metrics](https://consensus.app/papers/details/w:503ec869-a4cd-49ae-903e-09ae2afc1030/?utm_source=claude_desktop) · S23 [Beyond Symmetric Agents](https://consensus.app/papers/details/w:9fd0dea1-4f9a-4acf-9012-c66208f2674a/?utm_source=claude_desktop) · S24 [Pareto-Optimal Test-Time Scaling](https://consensus.app/papers/details/w:7b27d0ee-fc5e-4670-9443-4eb6cbd46b71/?utm_source=claude_desktop) · S25 [Cost of Consensus](https://consensus.app/papers/details/w:3876ba7a-7df5-4a18-8d90-7689858a173f/?utm_source=claude_desktop) · S26 [Statistical Scouting](https://consensus.app/papers/details/w:e9c063c5-552c-4839-9019-bfc1c00f4507/?utm_source=claude_desktop)
- COVERAGE-TRACE: [Consensus record](https://consensus.app/papers/details/w:64ced35c-07fb-4932-b877-fc010026e620/?utm_source=claude_desktop) `[ABSTRACT]`

### Gaps
- Seven Consensus searches were completed (schema decoding, quantifier sensitivity, conformal abstention, debate, citation faithfulness, omission, adaptive retrieval), plus web searches. Papers indexed elsewhere may be missed.
