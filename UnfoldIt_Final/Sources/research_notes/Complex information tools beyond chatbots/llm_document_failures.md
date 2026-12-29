# Measured failures of LLMs on real-world documents, and the methods that reduce them

Compiled 25 December 2026. Earlier and sibling notes are not repeated.

**Read level.** `[PASSAGES]` = paper text downloaded; abstract plus the relevant tables and passages read, not cover to cover. `[ABSTRACT]` = abstract only. `[PAGE]` = web page opened. `[SNIPPET]` = search result only. **No paper here was read in full from start to finish.**
**Age flag.** `[OLD MODELS]` = tested models are 2024 to mid-2025; may be outdated.
**Terms.** Recall = share of real problems found. Precision = share of flags that are right. F1 combines both. pp = percentage points.

**The pattern in one paragraph.** Models do fairly well when given a *closed question about text that is present* ("is there a termination clause?", "do these two paragraphs conflict?"). They do worse at *exhaustive sweeps* of a whole document (even when told the type of problem) and at *absence*: a required condition nobody met, a fact left out, or a detail the user forgot to mention. The fixes that work list the individual items first (facts, clause pairs, approved rules), then ask many small closed questions. Logic engines mostly turn wrong answers into "cannot tell"; big gains in *correct* answers needed human-checked rules. This synthesis is an inference across the studies below, not a finding of any one of them.

**Three limits on everything below**
1. Almost all results are from model APIs with fixed prompts, not the ChatGPT or Gemini apps with their tools and files.
2. None uses Indian consumer documents.
3. Many planted-error datasets use artificial errors, which may be easier or harder than real ones.

---

## 1. How often do LLMs miss clauses, exceptions or negations, and can they notice what is absent?

### Takeaway
Finding a named clause is largely solved on leading models. Sweeping a whole document is not: told which type of problem to look for, the best 2026 model averaged 75% recall across nine contract-checking categories. Absence is harder than presence in every comparison found, including on GPT-5.1 and GPT-5.4.

### Cited Findings

**Whole-document sweeps miss a lot (2026 models)**
- **ContractScrub** (Thomson Reuters, August 2026): 44 contracts, 3,014 lawyer-annotated items, nine categories. Average recall by category: **GPT-5.5 0.750, Gemini 3.1 Pro 0.744, Claude Sonnet 4.6 0.686, Claude Opus 4.7 0.616, GPT-5.2 0.589**, Claude Haiku 4.5 0.445. No model's F1 passed 0.655. `[PASSAGES]` — [arXiv 2608.20204](https://arxiv.org/pdf/2608.20204)
  - Models were prompted one category at a time with instructions, so this was *not* open-ended. One category is plain extraction of defined terms; without it GPT-5.5 averages about 0.73 (my arithmetic).
  - Hardest categories, best score by any model: capitalised terms never defined 0.543; wrong party named 0.569.
  - Self-contradicting language: best 0.713. Wrong section reference: best 0.800.
  - Caution: a hit needs the right *location* as well as the right issue. Many items are drafting hygiene, not consumer harm.
  - Version conflict: the [ICML listing](https://icml.cc/virtual/2026/80622) says only one model passed 0.60; arXiv v1 says only one reached 0.75. The arXiv figures are used here.
- **LongExtractionBench** (June 2026), 225 long documents, recall: dedicated tool Reducto 99.6%, Claude Opus 4.8 70.7%, GPT-5.5 52.7%. **Commissioned by Reducto, the winner**; low scores partly reflect documents the models did not finish. `[PAGE, partly read]` — [micro1](https://www.micro1.ai/benchmarks/long-extraction)

**Exceptions and unmet conditions**
- **InsLogicBench** (ACL 2026), insurance claims, eight models. Overall decision accuracy 0.73 to 0.82; always guessing the commonest answer gives 0.66. `[PASSAGES]` — [ACL 2026](https://aclanthology.org/2026.acl-long.1035.pdf)
  - **When a required condition is missing, accuracy collapses.** GPT-5.1: 0.93 when everything is met, **0.64** when a condition is unmet. DeepSeek-R1: 0.88 to 0.71. Kimi-K2: 0.93 to 0.62. The authors conclude that verifying the absence of a required condition is harder than verifying its presence.
  - When an exclusion applies, GPT-5.1 falls to 0.71.
  - When an exception clause is triggered, accuracy falls by about 12 to 19 pp across the models whose figures were legible (DeepSeek-R1 -15.6).
  - Longer reasoning chains hurt: DeepSeek-R1's explanation coverage falls from about 0.87 (2 steps) to 0.54 (8 steps).
  - Right verdicts can hide partial reasoning: models often stop at the first reason for denial.
  - Limits: claims are synthetic (94.5% of labels supported in human checks); GPT-5.1 is one of the judges.

**Noticing what was left out**
- **Omission blindness** (August 2026), 500 clinical note pairs, eight checker designs, main judge GPT-5.4. Telling a flawed note from its clean twin: **0.79 to 0.94 when something was added or changed, but only 0.50 to 0.63 when something was left out** (0.50 = coin flip). A Gemini judge showed the same gap (0.95 to 0.96 versus 0.55 to 0.68). `[PASSAGES]` — [arXiv 2608.31016](https://arxiv.org/pdf/2608.31016)
  - Rewording, voting and automatic prompt tuning did not create usable detection. One exception: a Gemini judge design caught about 19 to 20% of single notes at 1 to 4% false alarms.
  - **Important caveat:** the GPT judges ran with reasoning *off*. High reasoning raised one plain judge from 0.570 to 0.670, so better, not fixed.
  - Medical notes, not contracts. Transfer is an inference.
- AbsenceBench (covered in sibling notes) gives the model both versions and uses 2025 models. It does **not** show that models cannot spot a clause missing from a single contract. `[OLD MODELS]`

**Noticing what the user left out**
- **InsufficiencyBench** (ICML 2026 workshop), 202 legal questions, ten frontier models. **Median recall for the missing fact: 0.44.** Best F2 score 0.455 (GPT-5.2, recall 0.666); Gemini 3.1 Pro recall 0.354. `[PASSAGES]` — [PMLR 356](https://proceedings.mlr.press/v356/vincent26a.html)
  - **They also ask when nothing is missing.** GPT-5.2 raised a "missing fact" on 72.4% of complete questions, Claude Opus 4.7 on 53.4%.
  - The authors find each model hedges at a roughly fixed rate, whatever the question.
  - US law, planted gaps, AI-graded, though the conclusion held under three judges.

**Opposite evidence: where models do well**
- Asked for one named clause type, leading models rarely say "none" wrongly: about 1% (Gemini 2.5 Pro), 2.5% (Claude Sonnet 4) and 7% (GPT-4.1). Small open models reached about 20%. `[PASSAGES]` `[OLD MODELS]` — [ContractEval](https://arxiv.org/pdf/2508.03080v1)
- GPT-5 found real mistakes nobody had noticed: in 50 arXiv papers, 136 of its 196 suggestions were genuine. `[PASSAGES]` — [FIND](https://arxiv.org/pdf/2512.18601)
- Reasoning helps: GPT-5.5 recall rises from 0.643 to 0.750. — [ContractScrub](https://arxiv.org/pdf/2608.20204)

### Inferences
- "Chatbots miss clauses" is too broad. Defensible wording: "Even when told which type of problem to look for, the best 2026 model tested averaged 75% recall across nine contract-checking categories."
- The user's objection that chatbots can ask questions is right, but the measured weakness is *which* questions. Deriving questions from unfilled variables in extracted rules is a different mechanism.

### Gaps
- No benchmark found for undisclosed fees or missing clauses in consumer documents.
- No isolated 2026 study of negation in contracts found.

---

## 2. How well do they handle cross-references, dates, numeric rules and contradictions?

### Takeaway
References across more than about five pages, exact deadlines and multi-rule calculations remain unreliable. For contradictions, the problem depends on the setup: one study shows low recall, another shows high recall buried in false alarms. Comparing two short, matched passages works much better.

### Cited Findings

**Cross-references**
- Recall for wrong section references drops with distance, most clearly beyond about 10,000 characters (5 to 6 pages). `[PASSAGES]` — [ContractScrub](https://arxiv.org/pdf/2608.20204)

**Dates and deadlines**
- **Time as Structure** (August 2026), UK tribunal deadlines. GPT-5.4 got **3 of 6 computable deadlines exactly right**. In 2 of its 7 answers the stated verdict contradicted its own correct working. Across three GPT-5.4 sizes this happened in 6 of 21, always calling a *late* claim in time. `[PASSAGES]` — [arXiv 2608.15270](https://arxiv.org/pdf/2608.15270)
  - Only seven real cases, so treat as a warning, not a rate.
  - GPT-5.4 applied the counting convention correctly in all seven answers but sometimes stated a verdict that contradicted its own working. The smaller GPT models mostly failed the convention itself.
  - For the paper's own *pipeline*, errors on contracts came mostly from choosing which event starts the clock.

**Numeric and multi-rule calculation**
- US tax cases (SARA, 100 cases, exact to the dollar): GPT-5 answering directly got **76 right, 24 wrong**; o3 56/44; GPT-4.1 48/52. `[PASSAGES]` — [arXiv 2508.21051](https://arxiv.org/pdf/2508.21051v3)

**Contradictions inside one document**
- **FIND** (December 2025), expert-planted inconsistencies in long documents: GPT-5 recovered 64%. Longer documents were worse, and on real errors analysts had found in financial reports, mostly in long tables, the highest recall was only 7 to 11%. `[PASSAGES]` — [arXiv 2512.18601](https://arxiv.org/pdf/2512.18601)
- **CLASH** (November 2026), HR policies. Pasting the whole document into Mistral Large or Llama 4 gave recall above 90% but **precision below 14%**: 7 to 8 false alarms for every real conflict. GPT-5.1 was *not* tested this way. `[PASSAGES]` — [arXiv 2611.36774](https://arxiv.org/pdf/2611.36774)

**Contradictions between two documents**
- **CLASH** covers conflicts between policies. Its two-stage method reached F1 0.840 and 0.869 on two HR collections with GPT-5.1, and 0.921 on NDAs. It also found five real, previously unknown contradictions in published US policies. Most test conflicts were planted. — [same paper](https://arxiv.org/pdf/2611.36774)
- **RegDivergence-101** (July 2026): given one FDA and one EMA requirement on the same topic, Claude Haiku labelled them agree, diverge or silent with **0.83 macro-F1** (101 pairs). A standard entailment model scored 0.233 and could not see silence. `[ABSTRACT]` — [arXiv 2608.28607](https://arxiv.org/pdf/2608.28607)

### Inferences
- For promise-versus-paper checks, the evidence supports *matching pairs first, then judging each pair*, with an explicit "silent" label. It does not show that a chatbot fails on a short brochure and contract. That must be tested.

### Gaps
- **No benchmark was found that compares a brochure, advert or sales promise with the signed contract.** It is a gap the team could fill.
- No dedicated 2026 test of definition chains was found beyond ContractScrub's defined-term categories.

---

## 3. How inconsistent are answers across runs, wording, languages and user framing?

### Takeaway
Instability is well documented on 2024-25 models and still visible in one small GPT-5.4 test. Framing effects persist in 2026 models but vary widely. Evidence for Hindi is thin, and frontier models show small gaps.

### Cited Findings

**Repeated runs**
- 500 legal questions, 20 identical runs each at temperature 0: answers flipped on 43.0% of questions for GPT-4o, 50.4% for Gemini 1.5 and 10.6% for Claude 3.5. For o1, 14 of 50. `[PASSAGES]` `[OLD MODELS]` — [arXiv 2502.05196](https://arxiv.org/pdf/2502.05196)
- Newer but tiny: when parts of one deadline question were asked in separate requests, GPT-5.4 contradicted itself on 4 of 7 cases. Asking everything in one request removed the contradictions, but verdict accuracy fell from 5/7 to 4/7. `[PASSAGES]` — [arXiv 2608.15270](https://arxiv.org/pdf/2608.15270)

**Wording**
- 138 insurance coverage scenarios, mostly open-weight models: verdicts changed with small changes in question form. Even the best model-and-wording pair matched human consensus 83% of the time. `[PASSAGES]` `[OLD MODELS]` — [arXiv 2510.25356](https://arxiv.org/pdf/2510.25356)

**User framing (sycophancy)**
- **SWAY** (v2, December 2026; includes Claude Sonnet 4.6 and Opus 4.6, Mistral Large 3, Llama 4): confident framing such as "I'm certain" made models about **4 times more likely** on average to give the answer the user favoured. Fact-checking accuracy at high commitment was 0.85 to 0.95 with a correct nudge and **0.34 to 0.72 with a wrong one**. `[PASSAGES]` — [arXiv 2604.02423](https://arxiv.org/pdf/2604.02423)
  - Claude models were consistently less affected than Mistral, Llama and Gemma. Tests used general facts and opinions, not documents.
- UK AI Security Institute: statements draw more sycophancy than questions, and it rises with the user's certainty. `[PASSAGES]` — [arXiv 2602.23971](https://arxiv.org/pdf/2602.23971)
  - **Opposite evidence:** GPT-5 was far less sycophantic than GPT-4o in the same study.

**Hindi and Indian languages**
- BhashaBench legal exam questions: GPT-4o 78.8% in English, 71.0% in Hindi. Exam knowledge, not document reading. `[PASSAGES]` `[OLD MODELS]` — [EMNLP Findings 2026](https://aclanthology.org/2026.findings-emnlp.2304.pdf)
- **Opposite evidence:** on identical JEE Advanced 2025 questions, GPT-5 was right only in English 7.0% of the time and only in Hindi 3.6%. Gemini 2.5 Pro did slightly better in Hindi. `[PASSAGES]` — [mmJEE-Eval](https://arxiv.org/pdf/2511.09339)
- Sycophancy was 12 to 16 pp higher for culturally adapted Hindi prompts than English ones. Four open-weight models, 50 prompts each, single author. `[ABSTRACT]` — [arXiv 2602.00046](https://arxiv.org/pdf/2602.00046)
- Amazon's automated reasoning product supports **US English only**. `[PAGE]` — [AWS documentation](https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-automated-reasoning-checks.html)

### Inferences
- Do not headline "chatbots fail in Hindi". Use Hindi output as an access feature.
- A frightened or hopeful user ("this is covered, right?") is a realistic case. A tool that first rewrites the claim as a neutral question has support, though not on documents.

### Gaps
- No 2026 frontier test found for run-to-run flips on consumer documents, or for English versus Hindi answers about the same document.

---

## 4. Which methods reduce the failures, and by how much?

### Takeaway
Listing items first and then checking each one has the most direct support, though partly confounded by extra reasoning. Asking twice and accepting only matching answers is the cheapest fix for calculations, but voting did not fix omissions. Compiling text to logic without human-checked rules often *lowers* the number of correct answers. Its reliable benefit is fewer wrong answers, paid for with more "cannot tell".

### Cited Findings

| Method | Measured effect | Cost or catch | Source |
|---|---|---|---|
| **List facts, then check each one** | Finds 24.6% of notes with omissions at 2.7% false alarms and names the missing fact; one-prompt version 36.9% at 6.2%. Ordinary GPT judges had no usable detection | Still misses most; facts restated elsewhere defeat it. **Confounded:** baseline judges ran with reasoning off, the one-prompt version at high, the pipeline check at medium | [2608.31016](https://arxiv.org/pdf/2608.31016) `[PASSAGES]` |
| **Pair clauses, then judge each pair with 5 neighbouring clauses either side** | F1 0.640 to 0.809, versus 0.201 to 0.232 for whole-document prompting on the same conflicts | Tens of thousands of pairs for 1,755 clauses; far fewer for one consumer document | [CLASH](https://arxiv.org/pdf/2611.36774) `[PASSAGES]` |
| **Agents, tools, debate** | None beat the simple pair check; several scored 0.62 to 0.69 | Extra calls add new errors | [CLASH](https://arxiv.org/pdf/2611.36774) |
| **Extract dates, compute in code** | Right on 90.2% of cases it answered, versus 61.2% for direct answers on those cases | The model was small (Gemma 4 e4b), not GPT-5.4. It answered two-thirds; counting refusals as errors, 60.4% versus 64.6% direct | [2608.15270](https://arxiv.org/pdf/2608.15270) `[PASSAGES]` |
| **Model writes its own rules, engine runs them** | GPT-5: 53 right, 13 wrong, 34 refused, versus 76/24/0 direct. o3 improved: 75/15/10 versus 56/44/0 | Fewer errors, but often fewer right answers | [2508.21051](https://arxiv.org/pdf/2508.21051v3) `[PASSAGES]` |
| **Human-checked rules plus worked examples** | GPT-4.1: **48 right to 87 right**, 52 wrong to 8. GPT-5: 86/9/5 | Someone must encode the rules by hand | [same](https://arxiv.org/pdf/2508.21051v3) |
| **Ask twice, accept only if answers match (self-consistency)** | GPT-5: 76 right/24 wrong/0 refused becomes **73/9/18**. DeepSeek-R1: 74/26/0 becomes 66/12/22. GPT-4.1: 48/52/0 becomes 42/13/45. o3: 56/44/0 becomes 41/17/42 | Works for calculation. Voting did *not* fix omission detection ([2608.31016](https://arxiv.org/pdf/2608.31016)) | [same](https://arxiv.org/pdf/2508.21051v3) |
| **Accept only if direct answer and executed rules agree** | GPT-5 wrong answers fall from 24 to 6 | Right answers fall from 76 to 46; refuses 48 of 100 | [same](https://arxiv.org/pdf/2508.21051v3) |
| **Formal policy model plus three translations that must agree (Amazon ARc)** | 99.2% soundness; false approvals 2.5% versus 5.0% for the best LLM judge | **Accepts only 15.6% of valid answers** | [2511.09008](https://arxiv.org/pdf/2511.09008) `[PASSAGES]` |
| **Same, after a human vets the rules** | False approvals 8.7% to 0%; valid answers accepted 25.0% to 45.5% | One airline policy, 62 test items, "several person-hours" | [same](https://arxiv.org/pdf/2511.09008) |
| **Fixed template for encoding a contract** | Simplified insurance policy: GPT-4o 0.78 direct, **0.60 unguided logic, 1.00 guided logic** | Nine questions, very simple policy `[OLD MODELS]` | [2502.17638](https://arxiv.org/pdf/2502.17638) `[PASSAGES]` |
| **"What if the opposite were claimed?" prompt** | Framing effect cut to near zero in five models; Llama 0.57 to 0.33 | "Don't be sycophantic" was weaker and could backfire | [SWAY](https://arxiv.org/pdf/2604.02423) `[PASSAGES]` |
| **Turn statements into questions first** | Significantly less sycophancy; beats "don't be sycophantic" | Not tested on documents | [2602.23971](https://arxiv.org/pdf/2602.23971) `[PASSAGES]` |

- **Counter-evidence on solvers:** on contract questions, real Z3 (a logic solver) scored below plain prompting for four of five models. Only Claude Sonnet 4.6 improved (63.1% to 74.5%). Covered in the sibling file. `[PASSAGES]` — [arXiv 2606.16118](https://arxiv.org/pdf/2606.16118)
- **A useful side effect:** in Amazon's study, "impossible" results consistently pointed to rule inconsistencies, often an exception stated in a different section, and disagreement between translations signalled ambiguity or missing variables. — [arXiv 2511.09008](https://arxiv.org/pdf/2511.09008)
- Amazon's documentation says nested conditions and contradictory statements may not extract cleanly, and limits input to 50,000 characters. `[PAGE]` — [AWS](https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-automated-reasoning-checks.html)

### Inferences
- Never pitch "mathematically proven". Pitch "every answer shows the clause, and it says when it cannot tell".
- Debate between agents is not a scientific differentiator on this evidence.

### Gaps
- No quantified comparison found for Catala or decision tables against LLMs on consumer documents.

---

## 5. What is realistic for a small student team in weeks, what stays hard, and which products follow?

### Takeaway
Realistic: a checklist per document type, asking twice and flagging mismatches, pair matching, dates computed in code, and human-approved rules for a few documents. Not realistic: reliably compiling any uploaded PDF into executable law. The strongest concept checks a document against something *outside* it.

### Cited Findings
- Small, focused checks beat bigger agent systems. — [CLASH](https://arxiv.org/pdf/2611.36774)
- Vetting one airline policy took several person-hours. — [ARc](https://arxiv.org/pdf/2511.09008)
- Missing-clause features already exist, so that alone is not new. One developer's version checks each *required* provision against the clauses, but gives no accuracy figure. `[PAGE]` — [AuditGuard write-up](https://dev.to/muazashraf/the-clause-nobody-caught-how-i-built-missing-clause-detection-for-contracts-3eef)

### Inferences

**Feasibility (my judgement, not measured)**

| Weeks | Hard |
|---|---|
| Checklist plus one closed check per item, with quote or "silent" | Knowing what *should* be there without an expert list |
| Matching promises to clauses, three labels | Vague promises, disclaimers, poor scans |
| Dates and fees computed in code | Choosing the right starting event |
| Hand-approved rules for 3 to 5 documents | Automatic rules for any PDF |
| 30 to 40 document planted-error test | Real-world harm data |

**Concepts.** Rivals marked * come from the sibling file `prior_art_and_delivery.md`. "None found" means a few searches, not proof.

**A. Promise versus Paper (lead).** Agrees with the sibling file's "Said vs Signed".
- *Does:* splits an advert, brochure or chat into single claims, finds the matching clause for each, and labels it supported, contradicted, weaker or **silent**, with both quotes.
- *Why it leads:* the evidence lies outside the PDF and no consumer rival was found. **It does not lead because chatbots are proven to fail at it.** Small models did well on matched pairs, including silent ones (0.83). The "conflicts drown in false alarms" result covers conflicts inside one document, on Mistral Large and Llama 4 only. *Fix used:* pair first, then judge.
- *Documents:* flat brochure and sale agreement; coaching advert and refund terms; insurance pitch and policy; job chat and offer letter.
- *Nearest rival:* Acrobat's contract comparison; PromiseGuard* for sellers. No consumer tool found.
- *Hard part:* a chatbot given both files and a good prompt may do well on short papers. **Test this first.**

**B. Silence Report.** (B and C have the stronger measured-failure basis.)
- *Does:* runs a fixed, sourced list of situations for that document type ("you leave early", "they cancel", "price rises") and reports answered, partly answered or silent, plus the exact question to send.
- *Failure targeted:* omissions near coin-flip; unmet conditions (0.93 to 0.64).
- *Documents:* rental, hostel, warranty, insurance, course enrolment.
- *Nearest rival:* ContractSafe India* and AI Lawyer* missing-clause features. **Some rivals.** The difference is situations, a published error rate, and non-contract papers.
- *Hard part:* a credible list. Build it from regulators' model agreements and rules.

**C. Tipping Point.**
- *Does:* runs human-approved rules and shows the one fact that flips the outcome, for example "day 44 instead of day 46". Asks only for facts the rules still need.
- *Failure targeted:* wrong or indiscriminate questions; verdicts that contradict the model's own working.
- *Documents:* refund rules, scholarships, insurance claims, leave policies, warranties.
- *Nearest rival:* Haqdaar*; ProADA (earlier notes) for questions; Amazon's checks for companies.
- *Hard part:* rules need a person, so support a few documents, not "any PDF".

**D. Two Readings.**
- *Does:* has the document's rules extracted several times independently. Where versions disagree, it shows the clause, both readings and what each would cost the user, and drafts a clarification request.
- *Failure targeted:* one confident answer that hides instability. *Basis:* Amazon found translation disagreement signalled ambiguity.
- *Documents:* insurance, tenancy, employment bonds, tender or exam notices.
- *Nearest rival:* Amazon's "translation ambiguous" flag for developers. I did not run a dedicated consumer search.
- *Hard part:* disagreement may be model noise, not real ambiguity. **Most novel, least proven.**

**Suggested build:** A as the product, B's "silent" label inside it, code for dates and fees. Hold C and D as extensions.

**The test that would make the pitch scientific**
1. Take 30 to 40 Indian documents across four types; two people plant conflicts, silences and date traps. Keep some clean documents.
2. Run ChatGPT and Gemini with one plain and one strong prompt, three times each, against the prototype.
3. Report found, false alarms, and answers that changed between runs.
4. **Stop rule:** if the strong prompt matches the prototype, change the idea.

### Gaps
- Whether today's ChatGPT or Gemini apps fail on concepts A to D was **not tested**. This is the largest open risk.
- No evidence found that any of these checks changes what consumers do.
