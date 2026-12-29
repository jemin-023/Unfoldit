# Typed pipeline, graph and controller versus one good prompt

Checked 29 December 2026. Labels: **[full text]** = the PDF or repository text was opened and the relevant parts read, not always every page. **[abstract]**, **[snippet]** = less. "Own calculation" is ours. **[OLD]** = models from 2024 or earlier. Most sources are preprints and none used Indian notices.

**Short answer**
1. **"No debate" is right. "Typed pipeline, graph in the middle, controller on top" is only one third supported.** Code deciding over extracted facts has good evidence for rules that are fixed and objective. No evidence was found that a graph helps at 2 to 11 documents, or that a controller raises accuracy.
2. The closest study, CLASH, is a two-stage check with **no graph**. Its best second stage was **one plain model call with the surrounding text**. Tools, debate and a confidence cascade did not beat it.
3. RECON's "evidence-aware confidence interval" **is not calibrated**. It is a hand-written formula that shrinks as more documents are loaded, and its authors say so.
4. The file's two tests (30 notices, 100 claims) cannot prove or kill the design. Neither has a "one good prompt" arm.
5. **Build:** one strong reader, a typed table with quotes, about eight code checks, one comparison call that sees both papers in full, and a "not settled" result. **Leave out:** graph database, separate NLI layer, confidence interval, debate, learned router.

---

## 0. The file's claims, checked

### Takeaway
The numbers are mostly real. The conclusions drawn from them often go further than the papers.

### Cited Findings

| File says | Verdict | What the source says |
|---|---|---|
| "The More the Better?": team catches 0.08 to 0.10 more defects with explanations on three of four models | **CONFIRMED**, with a limit | +0.083, +0.083, +0.100. At the corrected level it holds on **two** (Qwen3.5 27B, Haiku 5.5), not Qwen3.5 9B. [full text, preprint, one author](https://arxiv.org/pdf/2610.27488) |
| More false alarms on all four, significant on three | **CONFIRMED** | +0.093, +0.029, +0.011, +0.013. Not shown at the corrected level on Haiku 5.5. Same source |
| Balanced accuracy changes by 0.02 or less | **CONFIRMED** | +0.014, +0.007, +0.020, -0.008. Exploratory in the paper |
| 2.2 to 2.4 times the tokens | **CONFIRMED** | 2.16 to 2.36 |
| One agent sampled three times beat the team "on those models" | **CONFIRMED, wording loose** | Flag if any draw flags: significantly better only on the **two Claude models** (+0.024 and +0.011). On the Qwen models the comparison is confounded with temperature |
| "The prediction from the 2026 paper is that (c) wins on catch rate" (controller plus selective second reader) | **WRONG** | The paper tested **no controller and no selective escalation**. Its closest result favours repeating one agent |
| Debate tied with voting, 84.4% against 84.8%, at 3.4 times the tokens | **CONFIRMED, narrow** | 23 **small open models**, four scored tasks (arithmetic, GSM8K, MMLU, CommonsenseQA). One agent alone: 80.4%. **No document task.** [full text, preprint](https://arxiv.org/pdf/2609.35875) |
| GT-833 / NeuSys exists and gives source traceability | **CONFIRMED** | Published in *Nuclear Engineering and Design* 460, 115242, December 2026: [DOI](https://doi.org/10.1016/j.nucengdes.2026.115242) (article itself returned 403; not read). 833 nuclear requirements from 24 sources: [repository, full text](https://github.com/total8100-cloud/gt833-nuclear-benchmark) |
| GT-833 separates verification, validation and compliance checking | **NOT VERIFIED** | The wording is not in the public README or dataset card. Do not quote it |
| RECON fuses signals into an "evidence-aware confidence interval" | **CONFIRMED, but misleading** | See section 4 |
| RECON "evaluated on 43 documents with ablations" | **CONFIRMED** | One author, one organisation. The paper says the pilot scale "does not support significance testing". [full text, Research Square preprint](https://www.researchsquare.com/article/rs-10259383/v1) |
| Claims 1 to 3 "require the architecture above" | **WRONG for claim 2** | CLASH names the exact pair of clauses in conflict with retrieval plus a model, no graph. [full text](https://arxiv.org/pdf/2611.36774) |

### Inferences
- **The GT-833 repository undercuts the case for a symbolic layer as an accuracy gain.** It reports F1 "statistically equivalent" to the plain few-shot model. The gain is an audit trail and no valid rule wrongly blocked. That is a fair reason to build it, but a different claim.
- 97.4% of GT-833 rules are yes/no; only 0.9% concern time ([repository](https://github.com/total8100-cloud/gt833-nuclear-benchmark)). It says little about dates.
- The file mixes two ideas. "Validation" means scoring against expert labels. That is a *test we run*, not a layer in the app. Its own layers (rules, NLI, fusion) contain no validation step.

### Gaps
- GT-833 / NeuSys full article not read (publisher blocked access). Its README and dataset card name different journals, an out-of-date detail.

---

## 1. Head to head: which design wins?

### Takeaway
It depends on the job. **For finding contradictions**, splitting the work into "find likely pairs" and "judge each pair in context" beat whole-document prompting. **For fixed, objective rules**, model extracts and code decides wins clearly. **For judgement-type rules**, results conflict. Debate and extra agents rarely pay.

### Cited Findings

**Evidence FOR structure**
- **CLASH** [full text, preprint, Nov 2026](https://arxiv.org/pdf/2611.36774). Two stages, on HR policies.
  - Final F1: 0.840 (100 planted conflicts), 0.869 (50), 0.921 (409 contract pairs, best model on that set).
  - Whole-document prompting reached only 0.201 to 0.232, with 7 to 8 false alarms per true find.
  - **Three limits on that comparison.** It was run only with Mistral-Large and Llama-4-Maverick, not the paper's best model GPT-5.1. It covered only conflicts *inside one document*. Policy conflicts were written by the authors.
  - It also found five real conflicts in public documents, three in a university's rules.
- **Policy-as-Logic** (IBM) [full text, preprint, Aug 2026](https://arxiv.org/pdf/2608.11905). Model extracts facts, solver decides.
  - Airline fees (n=300): 0.94 to 1.00 on three models, against at most 0.38 for prompting. An 8B model: 0.61 against 0.01.
  - Tax (n=300): 0.31 against at most 0.10. Still poor.
  - About 10 times fewer tokens per question. Baselines were open-weight models, not the strongest 2026 ones.
- **PolicyGuard** [full text, preprint, June 2026](https://arxiv.org/pdf/2606.32004). 475 contract decisions.
  - F1 on violations 73.7 against 42.9 for the best simple prompt (GPT-4.1).
  - **Fairer gap:** once the prompt received the tightened rules, accuracy was 84.4% against 93.4%. Part of the gain is just writing the rule clearly.
  - Against a stronger product, on 40 rules: PolicyGuard with Sonnet 4.5 scored 70.8, Claude Cowork with Opus 4.6 65.4.
  - Ten repeats all correct: 92.1% of cases, against 79.3% or less for the prompt variants.
- **Proof-carrying legal reasoning** [abstract, peer reviewed](https://consensus.app/papers/details/w:5b651f9a-83fa-4d13-8ecd-4d40b3918baa/?utm_source=claude_desktop): 86.7% against 75.8% for a direct model, 240 scenarios. It did **not** clearly beat simpler rule systems. With perfect facts the engine reached 99.3%, so extraction is the weak part.
- **Rulemapping**, German hate-speech law [abstract, preprint](https://consensus.app/papers/details/w:a63fdd2c-f38b-4cca-8a61-0dc0ba38de13/?utm_source=claude_desktop): expert-written rule trees gave precision 0.80 to 0.86, against 0.34 to 0.49 for free prompting, at recall 0.82 to 0.89. So structure can help on judgement rules when an **expert** writes the tree.
- **Solver-directed re-checking** [abstract, NeurIPS 2026 workshop](https://neurips.cc/virtual/2026/171476), 80 author-built cases, Haiku 4.5: loop 96.25%, **one-pass pipeline 77.5%, full-context model 72.5%**. The one-pass pipeline gained only 4 cases of 80. The gain came from going back to look for the deciding fact.

**Evidence AGAINST structure (equal weight)**
- **LEED building files** [abstract and results read](https://arxiv.org/abs/2607.15647), 153 decisions, 4B model: the full neuro-symbolic pipeline scored **61.6%, below text-only 67.3%**, because of extraction failures and over-caution. Yet its number checker alone moved one credit from 50% to 100%.
- **DeonticBench v2** [full text, accepted at AAAI-27](https://arxiv.org/pdf/2604.04443), 1,942 tasks, 12 models. Mixed:
  - Yes/no tax questions: direct answering **88.2**, model-written logic programs 60.5 to 66.5 (programs that failed to run count as wrong).
  - The best scores on tax amounts (74.4), housing (72.6) and immigration (85.6) all came from logic programs with examples.
  - Among programs that ran but were wrong, "wrong rule" was the largest error type almost everywhere. Code cannot repair a misread rule.
- **Policy-as-Logic on HR rules** (same source as above): no gain. Everything scored 0.93 to 0.97.
- **The Decomposition Tax** [full text in part, preprint](https://arxiv.org/pdf/2609.32825): a four-stage pipeline lost up to **40.5 points** when later stages saw only the previous stage's output. Showing the original again recovered most of it. Maths tasks, open models, n=200 per cell.
- **Equal budgets** [full text, preprint](https://arxiv.org/pdf/2604.02460): one agent matched or beat sequential, debate and role teams on multi-hop questions. Exception: at 5,000 to 10,000 thinking tokens an ensemble with Gemini 2.5 Pro was slightly ahead (0.710 and 0.719 against 0.700 and 0.692).
- **"The More the Better?"** [full text](https://arxiv.org/pdf/2610.27488): the strongest model, Sonnet 5.5, in **one call** caught 99.4% of 664 planted defects with no false alarm in 1,136 clean checks. The team was worse. These were short synthetic memos.
- **Research feedback** [abstract, pre-registered](https://consensus.app/papers/details/w:d402774c-794d-4148-8ab6-3248dd516c0c/?utm_source=claude_desktop): 44 authors preferred one pass over two debate tools; one tool used about 30 times the tokens.
- **Data cleaning** [abstract](https://consensus.app/papers/details/w:5d27a8f0-fceb-4aaf-9fa6-2db6b1251df8/?utm_source=claude_desktop): debate hurt writing fixes (-1.6 to -15.5 points) but helped **finding** errors (+27.4 F1 points). This is the best case for a second look at detection.
- **Forced format** [abstract](https://consensus.app/papers/details/w:8a9e8acb-1573-44f7-b28e-dae6d5b2df23/?utm_source=claude_desktop): a five-role pipeline with JSON hand-offs fell from 75.0% to 45.0% on 500 maths questions, small local model. More on schema losses is in `extraction_grounding_abstention.md`, section 1.

**Graphs**
- **GraphRAG against plain retrieval** [full text, KDD 2026](https://arxiv.org/pdf/2502.11371): plain retrieval is better on single-hop and detail questions, graph better on multi-hop. Only about 65.8% and 65.5% of answer entities even made it into the simple extracted graphs.
- **GraphRAG-Bench** (ICLR 2026) [full text in part](https://arxiv.org/pdf/2506.05690): simple fact look-up is a near tie, 60.9 plain against 60.1 graph; complex reasoning favours the graph, 42.9 against 53.4 [scores: snippet](https://venturebeat.com/orchestration/stop-graphing-everything-when-graphrag-actually-beats-vector-rag).
- **"Is GraphRAG Needed?"** (AWS and Cisco) [full text in part](https://arxiv.org/pdf/2606.25656): wider graph retrieval raised coverage from 54.9% to 83.5%, but answer recall stayed at 45 to 48%.

**One long prompt**
- **FIND** [full text, preprint, Dec 2025](https://arxiv.org/pdf/2512.18601): gpt-5 found 64% of errors planted by experts in 375 long documents (median 35,000 tokens). Recall fell as length grew. On 50 papers, 136 of its 196 extra suggestions were real.

### Inferences
- Notices are short (1 to 5 pages) and a chain has 2 to 11 papers. That is where one long prompt is strongest and graph retrieval has least to add.
- The honest lesson from CLASH, in its authors' words, is that a verifier "needs the right evidence in its prompt more than it needs machinery around it".
- Every stage after the reader must see the **original page text**, not only the typed fields.

### Gaps
- **No study was found comparing a property graph with one strong 2026 prompt on a handful of official papers.** DocChecker and RegDivergence are covered by the sibling notes.
- No study was found with an arm of "2026 model, good prompt, web search" on notices.

---

## 2. The three-layer verification stack

### Takeaway
Keep layer 1. Drop a separate NLI model. Replace layer 3 with plain states. The prediction that "layer 2 adds little" is **plausible but untested**, and there is some evidence the other way.

### Cited Findings

**Layer 2, NLI**
- As a *replacement* judge, NLI is much weaker. CLASH: DeBERTa 0.611 against GPT-5.1 0.840; 0.469 against 0.869. Authority and time conflicts were "almost always missed", and a larger NLI model added half a point. [full text](https://arxiv.org/pdf/2611.36774)
- **Counter-evidence:** LegalWiz reports NLI and LLM together at 70.9% F1 on cross-document conflicts, against 46.9% for the LLM alone (2025 models, synthetic) [snippet](https://arxiv.org/pdf/2510.03418).
- What fixed errors in CLASH was context. Adding five clauses each side cut false alarms from 29 to 5 and from 29 to 6.

**Splitting claims**
- It helps only when each piece gets its own matching evidence. With the same evidence repeated, it often made results worse [abstract, IJCAI 2026](https://consensus.app/papers/details/w:4c6ba68e-7133-4460-b9f4-8445706465a5/?utm_source=claude_desktop).
- Naive splitting cost up to 27.6 points in one 2026 test [abstract](https://consensus.app/papers/details/w:66251253-fb4c-4e12-8c22-d68adb154b61/?utm_source=claude_desktop).
- Workflows that rewrite the claim changed its meaning in 9.6 to 14.8% of cases, by dropping time, quantity or scope. Freezing the claim added 1.6 to 3.2 points [abstract](https://consensus.app/papers/details/w:cc78d68d-4b2b-4af2-827f-7d52586bd245/?utm_source=claude_desktop).
- MiniCheck (770M) matched GPT-4 at about 1/400 of the cost [abstract, EMNLP 2024, OLD](https://consensus.app/papers/details/w:991ecd09-97df-46a1-986e-19f38a7a78c2/?utm_source=claude_desktop).

**Do checkers fail together?**
- Two models that are both wrong give the **same** wrong answer about 60% of the time on one leaderboard; better models share more errors [full text in part, ICML 2025](https://arxiv.org/pdf/2506.07962).
- Nine judges from seven companies carried about **2.2 independent votes**. All nine were wrong together on 5.1% of items, against under 0.1% if independent. The best single judge matched or beat the panel [full text, preprint](https://arxiv.org/pdf/2605.29800).
- When a later model step does notice an error, its replacement is wrong 53 to 94% of the time [full text in part](https://arxiv.org/pdf/2605.27559). So a checker should *flag*, not *fix*.
- Adding more checkers that share a blind spot hits a ceiling [abstract, theory, one author](https://consensus.app/papers/details/w:371d7d9e-1dc9-49c9-bdef-6a348e420e78/?utm_source=claude_desktop).
- On conflicting evidence, four current judges still picked a side in 21.3 to 48.0% of 150 cases [abstract, one author](https://consensus.app/papers/details/w:7208544a-8442-49e9-aa9a-c1aa7f1730e7/?utm_source=claude_desktop).

**Layer 1, code**
- RECON's ablation: removing rules cut precision from 0.91 to 0.78; removing the model cut recall from 0.88 to 0.66 [full text](https://www.researchsquare.com/article/rs-10259383/v1). n=43, no significance test.

### Inferences
- **A useful second check must fail differently:** code, a different reading of the image, or a person. A second model of the same kind mostly echoes.
- Fusion cannot create information. Merging two yes/no signals only moves the balance between misses and false alarms.
- Planted errors flatter checkers. An earlier note found 94.6% caught when planted, 4 of 28 when real ([NGAC-IR](https://arxiv.org/pdf/2611.26941), in `extraction_grounding_abstention.md`).

### Gaps
- No test was found of what NLI adds *after* date and scope rules have run.

---

## 3. Reading errors, and how they become false contradictions

### Takeaway
Reading is the weak link. Dates are often **over-collected** rather than misread. Hindi results vary greatly by model. No study was found that measures how reading errors turn into false contradictions.

### Cited Findings
- **Dates** [full text, preprint, Sept 2026](https://arxiv.org/pdf/2609.15706), 750 synthetic cheques, 11 systems. Date was the hardest field for every commercial system: F1 0.468 to 0.795. Claude Sonnet 4.5 listed 686 wrong dates beside 304 right ones (precision 0.31, recall 0.99). It found the date but did not know *which* date mattered.
- All four fields right on a cheque: 41.7% for GPT-5, 45.4% for GPT-4.1 with vision, 88.9% for a small model tuned on 2,998 examples (same source).
- **Numbers** [full text in part, preprint, Apr 2026](https://arxiv.org/pdf/2511.14998), 859 finance pages, 9,481 facts. GPT-5 kept 66.8% of numbers and 81.7% of all facts, partly because it skipped whole paragraphs. A 397B open model kept 88.0% of date and time facts.
- **Tables** [full text in part, preprint, Apr 2026](https://arxiv.org/pdf/2604.26382): table score 0.91 on digital files, **0.68 on scans**.
- **Devanagari** [full text, preprint, one author, June 2026](https://arxiv.org/pdf/2606.29213). On 300 real scans: Gemini 2.5 Flash 86.3, Claude Opus 4.7 82.2, Qwen3-VL-8B 75.2, **GPT-5.5 58.5**, about the same as the old free tool EasyOCR (58.3). On clean computer-made text all ten scored 91 to 98, so clean tests mislead. **Limit:** the real scans are single words and short phrases of typeset *Sanskrit*, not Hindi notices.
- The old engine's typical fault was Devanagari **digits**; the AI models' was joined letters and vowel signs (same source).
- **OCR step or not:** for strong models, image-only input came close to image plus OCR on business documents [abstract](https://arxiv.org/pdf/2603.02789).
- **Counter-evidence on error spread:** in one 1,169-document pipeline, reading quality barely predicted answer quality (r = 0.17) [full text in part](https://arxiv.org/pdf/2604.26382). The authors warn that the reader was held fixed.

### Inferences
- **Own calculation, for illustration.** Two papers that truly agree are compared on 4 fields each. If each field is misread independently, a false conflict appears in:

| Error per field | Unchanged pairs with a false conflict | If 5% of pairs truly conflict and 95% are caught, share of alarms that are real |
|---|---|---|
| 1% | 7.7% | 39% |
| 2% | 14.9% | 25% |
| 5% | 33.7% | 13% |

- So a 2% reading error would make **three of four alarms false** in that setting. Before showing any conflict, re-read both source lines from the image. This matters more than any graph.
- Extract each date **with its event** ("last date for fee"), or the app will compare two dates that were never about the same thing.

### Gaps
- No measured rate of false contradictions caused by reading errors. No Hindi or bilingual notice benchmark with 2026 models was found.

---

## 4. Controller, escalation and the confidence interval

### Takeaway
A plain budget and stop rule in code is sensible engineering. **No evidence was found that a controller improves accuracy on this kind of task, and the closest test points against it.** The RECON interval must not be copied.

### Cited Findings

**RECON's interval** [full text](https://www.researchsquare.com/article/rs-10259383/v1)
- The formula, as extracted from the PDF text: half-width = max(2, 12 / (1 + 0.3 x documents + 0.1 x findings)).
- The authors: it is "a transparent heuristic and not a learned probability" and should not be read as "a frequentist coverage guarantee". They list a real calibrator as future work.
- Yet the abstract and discussion call the result "calibrated". No test compared the interval with actual errors.
- **Its own table does not match its formula** (own calculation from extracted text): 3 documents and 13 findings should give 3.75, the table prints 8. The next rows should give 2 and 2; it prints 5 and 3.
- The "confirmation" is that the width shrank with size, which the formula forces.

**Can such a number be calibrated at all?**
- Yes, with labels. Conformal and similar methods set an accept/abstain threshold with a guarantee, for example [CIC, abstract, 2026](https://consensus.app/papers/details/w:d8154d9c-f163-4bf8-9ea9-d7217829d2dd/?utm_source=claude_desktop). They need labelled cases similar to real use.
- The cost is high at small scale: on receipts, the document-level version accepted 6% of fields even with 800 documents ([source](https://arxiv.org/pdf/2608.14639), from `extraction_grounding_abstention.md`).

**Escalation**
- CLASH tried "re-check only when unsure": **0.837 against 0.840** on one corpus and **0.672 against 0.869** on the other. An agent with tools scored 0.690 and 0.731. Debate, specialist sub-agents and multi-round tool use stayed between 0.62 and 0.69 [full text](https://arxiv.org/pdf/2611.36774).
- **UCCI** [full text in part, preprint, one author](https://arxiv.org/pdf/2605.18796): calibrated routing cut cost by 31% (95% CI 27 to 35%) at F1 0.91 on 75,000 name-tagging queries. This saves money on a large labelled stream; it does not catch more errors.
- Agreement between models cannot tell you when debate is needed: in 31 of 47 useful cases the vote was unanimous and wrong (`extraction_grounding_abstention.md`, section 6).
- **When harnesses help:** letting the model search a long law file raised strong 2025 models by 15 to 30 points on tax amounts and lowered weaker ones by 11 to 23 [full text in part, preprint](https://arxiv.org/pdf/2606.05009). This supports tools for *finding text* with a strong model only.

**Speed**
- CLASH with GPT-5.1 checked 490 candidate pairs in 73 seconds, ten at a time. Reading one cheque took 8.5 to 26.3 seconds with commercial models (sources above).

### Inferences
- For a student app the RECON formula fails in the worst direction. One notice gives a wide band; thirty unrelated files give a narrow one, whether or not the verdict is right.
- Use named states: *agrees, conflicts, may have changed, not settled, could not read*. Show the reason. Show no percentage.
- "Controller" here should mean about 30 lines of code: which pages must be opened, a call limit, and "any required page unread means not settled".

### Gaps
- No published test of an evidence-count interval against real error rates was found (one Consensus search of 30 papers, one web search, and RECON itself).

---

## 5. Checks that need no model

### Takeaway
Cheap, explainable and worth building first. Measured benefit exists for number rules. For weekday checks we have only our own arithmetic.

### Cited Findings
- LEED's number checker: one credit from 50% to 100%, **only when the value had been read correctly** ([source](https://arxiv.org/abs/2607.15647)).
- Fixed code checks caught 21 of 28 real rule-writing errors where a model judge caught 4, though they were tuned on a trial run of the same sentences; on 114 new sentences no code check fired ([source](https://arxiv.org/pdf/2611.26941), from `extraction_grounding_abstention.md`).
- Moving the final decision into code cut run-to-run drift from about 5 to 7 points to 1.3 ([PolicyGuard](https://arxiv.org/pdf/2606.32004)).
- A 2026 case found the same model alias changing its answers between March and April with no notice [abstract](https://consensus.app/papers/details/w:8de8ab52-4880-4f04-b0ae-74fbdb20289d/?utm_source=claude_desktop). Code does not do that.

### Inferences
- Already calculated by the project: the printed weekday catches about 90 to 95% of single-digit date misreadings and is blind to 7-day shifts. It checks reading, not truth.
- Starter set: (1) quote is on the page, (2) weekday fits, (3) date order makes sense, (4) amount in words equals figures, (5) scope word present or "not stated", (6) same event before comparing, (7) both papers cover this student, (8) every required page was opened.
- **Authority ordering should not be a pass/fail rule.** Code may sort papers by issuer. It must not declare that the higher paper wins.

### Gaps
- No measured benefit of weekday or amount-in-words checks on real notices was found. No solid 2026 benchmark of date arithmetic with and without tools was found either.

---

## 6. The file's two proposed tests

### Takeaway
Useful as smoke tests for bugs. Not evidence for the architecture.

### Inferences

**30 notices, three arms (reader; reader + controller; controller + second reader)**
- **No "one good prompt" arm and no "same reader, three tries" arm.** The paper it cites names repeated tries as the fair baseline.
- Every notice has an ambiguous field, so false alarms cannot be measured on clean notices.
- Too small. A true 20-point gain (25% of cases improve, 5% worsen) would be detected only **40%** of the time with 30 pairs (own calculation, exact McNemar). A score of 24 out of 30 has a 95% range of 61 to 92%.
- "Defect catch rate" is undefined for an ambiguous field. The right answer there is "not settled".

**100 claims (50 true, 25 explicit, 25 implicit contradictions)**
- If the team writes both the rules and the planted errors, layer 1 will catch them by design.
- 25 per group is thin: 23 of 25 means 74 to 99%. Zero false alarms in 50 still allows about 7%.
- Half the claims are false. In real use few are, so precision will look far too good.
- It gives layer 2 no fair chance to add anything unless scored **only on what layer 1 missed**.
- Layer 3 needs separate labelled cases to set its threshold. Setting and testing on the same 100 is not valid.

**Cheap repair:** use real change notices, make half of them clean, score layer 2 on layer 1's misses, and add the two missing arms.

### Gaps
- The share of real notice pairs that conflict is unknown.

---

## 7. What to build, what to leave out, and the test that decides

### Takeaway
Build five small parts. Add a graph or controller only if a fair test shows the table and code beating the same prompt run three times.

### Inferences

**Build**

| Part | (a) Claim it allows | (b) What would falsify it | (c) Closest prior art |
|---|---|---|---|
| 1. Fetch the issuer's list and required rule pages every time | "We always looked, and we show what we opened" | One prompt with web search opens the right paper as often | Our own finding tests; [LedgerRAG](https://consensus.app/papers/details/w:5944a3d7-8ed8-4447-b469-b3f678846594/?utm_source=claude_desktop) |
| 2. One strong reader filling a typed table: value, exact quote, event, scope, page | "Each fact points to its line" | Under 95% of shown values match the image | [PolicyGuard](https://arxiv.org/pdf/2606.32004), [GT-833](https://github.com/total8100-cloud/gt833-nuclear-benchmark) |
| 3. Code checks and code arithmetic | "The same input always gives the same result" | Removing them changes no result on real notices | [Policy-as-Logic](https://arxiv.org/pdf/2608.11905) |
| 4. One comparison call that sees both papers' original text | "We name the two lines that differ, and on what" | The same model with both papers pasted in does as well | [CLASH](https://arxiv.org/pdf/2611.36774) |
| 5. Named states, with "not settled" and a person to confirm | "We say when the papers do not settle it" | It says "not settled" on more than about 1 in 5 clear cases | [Solver-directed re-checking](https://neurips.cc/virtual/2026/171476) |

- The table needs two link columns, `supersedes` and `depends_on`. With 2 to 11 papers that **is** the graph. It needs no graph software.
- On the file's "cannot be copied with one prompt": part 4 can be copied once both papers are in the chat. Parts 1 and 3 are where doing it **every time, the same way** differs. That is a reliability claim, not a new capability.

**Leave out**

| Item | Why |
|---|---|
| Graph database and graph rules | No evidence of gain at this size; same facts fit in two columns |
| Separate NLI model | Weak on authority and time conflicts, the ones that matter here |
| Evidence-aware interval | Not calibrated in its own paper |
| Debate or role teams | Tied with or lost to simple repeats |
| Learned router | Saves cost at tens of thousands of queries |

Reconsider the graph only past roughly 50 linked papers per question (our judgement, not a measured threshold).

**The deciding experiment**

*Arms.* Same model, same web access, same day.
- **A.** One good prompt with web search. It must ask: newest version, higher rule, who is covered, what is missing, and say "not settled" when needed.
- **B.** Prompt A run three times. Majority answer; no majority means "not settled". Fix this rule beforehand.
- **C.** The five parts above. Record its calls and tokens beside B's.
- **D.** C plus graph or controller. Run only if C passes.

*Cases.* **120 separate notice chains**, 60 with a real change, conflict or gap and 60 clean. One question each. Natural cases, not planted. At least 10 issuers, 30 scans and 20 Hindi or bilingual. Two people label them before any run. The earlier 57 and 63 paper set may be used for building, not for this test.

*Scores, kept apart.* (1) Opened the right paper. (2) Right result, counting "not settled" as right only where labelled so. (3) Misses on the 60. (4) False alarms on the 60. (5) Tokens and seconds.

*Pilot first.* Run arm A on 20 other chains. If it gets 18 or more fully right, **stop**: there is almost no room to improve, and the architecture cannot be the selling point.

| Outcome | Mark (main comparison: C against B on fully right answers) |
|---|---|
| **Pass** | C is at least 15 points better, exact McNemar p < 0.05, **and** C has at most 3 more false alarms than B |
| **Kill** | The 95% interval for C minus B lies wholly below +10 points, **or** C has 6 or more extra false alarms |
| **Unclear** | Anything else. Add 80 new chains once, with the analysis for two looks fixed beforehand. If still unclear, ship the simpler design |

- *Why 120:* about 90% chance of detecting a 15-point gain (20% improve, 5% worsen), 63% for a 10-point gain. On the 60 problem cases alone, 80% for a 20-point gain. Own calculation.
- A non-significant result alone is **not** a kill.
- Also run C without its code checks on the saved readings. If nothing changes, the code layer is for trust and repeatability, not accuracy. Say so.
- *Cost:* 120 chains x 2 labellers is the real work, not the model calls. A 40-chain version can find bugs but cannot support a claim.

**Safe to say now:** "We keep the reading and the deciding apart. The AI reads and quotes; fixed code does the dates and money; if the papers do not settle it, we say so."
**Do not say:** "our architecture is more accurate", "calibrated", "confidence interval", or "a chatbot cannot do this".

### Gaps
- Earlier project tests found Claude near the top on *deciding* once it had both papers. The pilot may well stop this experiment. That would be a real finding: put the effort into fetching and reading.
- Nothing here was run. All marks are our choice and must be fixed before starting.
- Prices were not collected; only tokens and seconds are reported.

### Search log
- GT-833 / NeuSys: looked absent after several web and arXiv searches, then was found through GitHub and Consensus. A reminder not to call something missing too early.
- Consensus: six searches that returned 30 to 40 results each. Many records were read as abstracts only.

Upgrade to Consensus Pro to include more data like study design and key takeaways for every result.: https://consensus.app/pricing/?utm_source=claude_desktop
