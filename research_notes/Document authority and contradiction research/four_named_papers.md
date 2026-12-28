# The four named papers (RECON, PolicyGuard, H2G-RAG, DocChecker) plus the LTN paper
29 December 2026. Tags: [full text] read; [index] = publisher page unreachable, exact phrases tested in OpenAlex's search index; [abstract]; [snippet]. "Our arithmetic" and "Inference" are ours, not the authors'.

## 1. Which papers are these, and are the file's numbers right?

### Takeaway
All four exist and are identified with high confidence. Three were read in full, plus the LTN paper. **H2G-RAG could not be opened.** Most numbers in the user's file match the papers, but several matching numbers do not support what the file builds on them. Two matter most: RECON's "evidence-aware confidence interval" is a count formula, and DocChecker's headline F1 table contains almost no correctly cleared documents.

### Cited Findings: identity
| Name | Paper | Status | Confidence |
|---|---|---|---|
| RECON | "RECON: A Recipe-Driven, Evidence-Fused, Neuro-Symbolic Multi-Agent Architecture for Autonomous Document Compliance Auditing across Heterogeneous Enterprise Repositories", Swapnil M. (sole author, no full surname given), 21 July 2026 — [Research Square rs-10259383](https://doi.org/10.21203/rs.3.rs-10259383/v1) | Preprint, not peer reviewed [full text] | Very high |
| PolicyGuard | "PolicyGuard: From Organizational Policies to Neuro-Symbolic Compliance Review Engines", Malik, Singh, Azad (Fujitsu Research India), 30 June 2026 — [arXiv 2606.32004](https://arxiv.org/abs/2606.32004) | Preprint [full text] | Very high |
| H2G-RAG | "H2G-RAG: A Hierarchical Hybrid Graph Retrieval Framework for Regulatory Question Answering", Xiong, Qi, Li, Shi (Chinese Academy of Sciences), online 17 July 2026, pp. 445-456 — [Springer LNCS](https://doi.org/10.1007/978-981-92-3417-2_38); venue International Conference on Intelligent Computing per [Semantic Scholar](https://www.semanticscholar.org/paper/e139d8400e488d6e68b253b81f9f738e3b3fb3cc) | Published chapter, closed access [index] | Very high on identity |
| DocChecker | "Detecting Contradictions Within and Across Documents", Chen, Fan, Jin, Ma, PACMMOD 4(4), 24 Sept 2026 — [ACM](https://doi.org/10.1145/3837105); authors' [full version, code](https://anonymous.4open.science/r/Doc4LLM-CE2E/) | Peer reviewed; we read the longer author version, not the ACM PDF [full text] | Very high |
| LTN offer validation | "From Large Language Model Predicates to Logic Tensor Networks", Haufe, Stolzenburg, v2 30 July 2026 — [arXiv 2604.05539](https://arxiv.org/abs/2604.05539) | Preprint [full text] | Very high |

**Namesakes, do not confuse:**
- RECON: agent-memory benchmark, 24 case files, best non-oracle system 22.4% ([2607.16716](https://arxiv.org/abs/2607.16716)) [abstract]; ReCon, inter-context and context-memory conflicts ([2611.35803](https://arxiv.org/abs/2611.35803)) [title]; ReCon, cybersecurity compliance benchmark ([2607.22885](https://arxiv.org/abs/2607.22885)) [title]; RECON, RAG condensation ([2510.10448](https://arxiv.org/abs/2510.10448)) [title]. The memory benchmark tests cascading invalidation and source conflicts, so it is useful for section 3.3.
- PolicyGuard: tool-call verifier for agents, KAIST ([2606.29225](https://arxiv.org/abs/2606.29225)) [abstract]; data-leak prevention for coding agents ([2608.02687](https://arxiv.org/abs/2608.02687)) [title]; reinforcement-learning backdoor defence ([2606.12896](https://arxiv.org/abs/2606.12896)) [title].
- DocChecker: an older code-comment tool, EACL 2024 ([2306.06347](https://arxiv.org/abs/2306.06347)) [abstract]. Searching the name alone finds this one.
- H2G-RAG: two different HG-RAG papers, [2607.14095](https://arxiv.org/abs/2607.14095) and [MDPI power systems](https://www.mdpi.com/2079-9292/15/7/1445) [titles/snippets].

### Cited Findings: every claim in the user's file
| Claim | Verdict |
|---|---|
| RECON: three signals (symbolic, fuzzy, agentic LLM over hybrid retrieval), SHA-256 append-only ledger, 43 documents, ablations | **CONFIRMED** (sections IV, VI, VII, Table IV) |
| RECON: "43 **real** enterprise documents" | **NOT STATED THAT WAY.** The paper says "enterprise documents" from "a single banking setting"; it never says how they were sourced |
| RECON: "evidence-aware confidence interval" | **CONFIRMED as wording, MISLEADING as a method** (section 2) |
| PolicyGuard: separates formalisation, interpretation, symbolic evaluation; atoms encode actor roles, action categories, approvals, temporal limits, exceptions | **CONFIRMED** (section 3.1) |
| LTN: predicates by LLM, aggregated by LTN, justified by predicate values, rule truth values and passages; advantage is interpretability, not accuracy | **CONFIRMED** (abstract, conclusion) |
| H2G-RAG: tri-level Topic-Document-Clause, Dual-Track Status Resolution, Deprecated Node Isolation, agentic traversal, CorpReg-Bench, 91.43% | **CONFIRMED ONLY AS TEXT IN THE RECORD** [index]. Each phrase, including "accuracy of 91.43%", matches this DOI in OpenAlex; control phrases ("zebra crossing", "92.43%") do not. How the parts work, the baselines and the test size are **NOT FOUND** |
| DocChecker: property graph, vertex and edge contradictions, PTIME rules, average F1 0.900, best 0.935, parallel scaling | **CONFIRMED** (abstract, Theorem 1, Table 3; our mean of the 15 F1 values is 0.8997) |
| DocChecker is "SIGMOD 2026" | **UNCLEAR.** Published in PACMMOD 2026; co-author Wenfei Fan's page [lists it as SIGMOD 2027](https://homepages.inf.ed.ac.uk/wenfei/publication.html), while the artifact is tagged "sigmod26". Cite "PACMMOD 4(4), 2026" |
| Donors 20-45 versus Lisa, 70 | **CONFIRMED** (introduction) |
| "21% of news stories contain contradictions" | **CONFIRMED that DocChecker says it**, citing Coddington and Molyneux 2023. The cited article's own abstract says contradictions are "infrequently presented in news texts" and usually between sources ([Journalism Studies](https://doi.org/10.1080/1461670x.2023.2212384)) [abstract]. That is sources disagreeing, not document errors. Do not use |
| "3.3% of facts in the 2025 Wikipedia snapshot" | **CONFIRMED that DocChecker says it, with no citation; the date looks WRONG.** The matching primary study used a **1 November 2024** snapshot: 700 sampled facts, "at least 3.3%" ([EMNLP 2025](https://arxiv.org/abs/2509.23233)) [relevant passages]. Cite that study |

### Gaps
- H2G-RAG full text: Springer returned 503 four times and to WebFetch twice; no Wayback copy; no arXiv, GitHub or open copy; Semantic Scholar returned 403 and says the publisher withheld the abstract. **Someone with library access should get it. Until then do not describe how it works.**
- ACM PDF of DocChecker: blocked by a bot check, which we did not try to pass. The paper is CC BY, so a person can open it in a browser. Its numbers may differ slightly from the author version.

## 2. One-page summaries

### Takeaway
PolicyGuard has the most useful evidence for "LLM extracts, code decides". RECON is a small pilot with internal inconsistencies. DocChecker is a corpus system that learns rules from labelled contradictions; it is the wrong tool for two short notices.

### Cited Findings: RECON [full text] ([source](https://doi.org/10.21203/rs.3.rs-10259383/v1))
- **Task:** check bank documents against a rule set ("recipe", a YAML file) and give a score out of 100.
- **Design:** five fixed agents (Investigator, Extractor, Auditor, Scorer, Reporter). Regex/keyword findings, fuzzy matches (threshold 75/100) and LLM findings are merged by union; for each rule ID the highest-confidence finding is kept. Claude on Bedrock is primary, GPT-4o fallback.
- **Data:** 43 documents, one banking setting, two labellers, kappa 0.78.
- **Results, Table III (P / R / F1):** rules only .94/.61/.74; LLM only .69/.78/.73; retrieval + LLM .77/.83/.80; full .91/.88/.89.
- **Ablation, Table IV (F1):** without rules .82; without fuzzy .84; without LLM .77.
- **Cost:** "a few seconds per document"; no token or money figure.
- **Admitted limits:** no significance testing, one setting, single fuzzy threshold, and the margin is "a transparent heuristic", not a coverage guarantee.
- **Code:** no link found in the paper; GitHub search found none.

**Problems we found:**
- The interval is `max(2, 12 / (1 + 0.3 x documents + 0.1 x findings))` (Eq. 3). It counts documents and findings; it does not measure agreement or evidence quality. More bad findings make it *narrower*.
- **Table V does not follow Eq. 3** (our arithmetic). For 3, 10, 25 and 43 documents the paper prints half-widths 8, 5, 3, 2; the formula gives 3.75, 2, 2, 2.
- RQ3 ("does the interval narrow with more evidence?") is true by construction.
- The ledger shows a record was not altered. It does not show the verdict was right. The conclusion says the ledger "detected tampering", but the results section reports no such test.
- Cross-document contradiction checks are listed as *future work*.

### Cited Findings: PolicyGuard [full text] ([source](https://arxiv.org/abs/2606.32004))
- **Task:** does an NDA break a company's own policy? 95 policies x 5 contracts = 475 yes/no decisions, checked by the legal team.
- **Design:** offline, an LLM turns each policy into a rule card, "tightens" it, writes a Boolean formula plus one true/false question per fact, tests it on a planted violation and repairs it. Online, the LLM answers only the small questions with evidence; Z3 decides.
- **Table 1 (GPT-4.1, five-contract average):** F1 on violations 73.7 versus 42.2 to 42.9 for four one-step prompts. Accuracy 93.4 versus 73.2 to 75.8; always answering "compliant" gets 86.5.
- **Why (Table 5):** direct prompts over-flag. Precision ranges 15.9 to 50.2 for prompts, 47.9 to 83.8 for PolicyGuard.
- **Table 2 (40 policies, 4 contracts), F1:** PolicyGuard 90.7 (GPT-4.1) and 70.8 (Sonnet 4.5); Claude Cowork given the raw policies 65.4 (Opus 4.6) and 52.6 (Sonnet 4.6). **So the gap depends heavily on the model:** about 5 points (Sonnet 4.5 split versus Opus 4.6), 18 (versus Sonnet 4.6, the paper's fair comparison) or 25 (GPT-4.1 split versus Opus 4.6). Cowork had to judge all 40 policies in one run, while PolicyGuard asked per rule. Opus beat the Sonnet 4.5 version on NDA-2 (84.2 versus 76.2).
- **Table 3:** Llama 3.3 70B 73.2; Qwen3 14B 67.2.
- **Table 4 (accuracy):** raw policy prompt 76.1; raw policy + tightened rule 84.4; full system 93.4. **So clearer rules alone gave about 8 of the 17 points.** All ten repeat runs correct: 69.1, 79.3, 92.1.
- **Table 6:** better retrieval did not help (best F1 42.5).
- **Admitted limits:** one company, NDAs only, no shared fact graph across rules, no first-class way to represent *missing* information, data cannot be released. No cost figure or code link seen in the parts we read.
- **Our caution:** the main table compares zero-shot prompts with rules that were built, tested, repaired and refined with experts. The paper does not clearly say whether refinement was kept separate from the five test contracts.

### Cited Findings: H2G-RAG [index only] ([source](https://doi.org/10.1007/978-981-92-3417-2_38))
- Question answering over regulations, not contradiction detection or notice checking (title). The record contains "accuracy of 91.43%" and the name CorpReg-Bench, but the exact phrase "91.43% on CorpReg-Bench" did not match, so **the link between that figure and that benchmark is unverified**.
- **Unknown:** benchmark size, language, baselines, how "obsolete" is known (given labels or discovered), cost, limits, code. Its 18 references are standard RAG and graph papers ([Crossref](https://api.crossref.org/works/10.1007/978-981-92-3417-2_38)).
- If status labels are *supplied*, it does not solve our problem, which is finding that a notice was replaced. **This is the one question to answer from the PDF.**

### Cited Findings: DocChecker [full text, author version] ([source](https://anonymous.4open.science/r/Doc4LLM-CE2E/))
- **Task:** find conflicting properties or relations of the same entity, within and across documents.
- **Design:** GPT-5.2 extracts a graph; Wikidata adds facts; same-entity nodes are linked, not merged; an LLM proposes rules; rules run to a fixed point; hits are mapped back to text spans.
- **"PTIME" covers rule checking only.** Classifier and LLM calls inside rules are treated as bounded polynomial steps (proof of Theorem 1). It says nothing about accuracy.
- **Data:** 15 public datasets, 104 to 899 items each (Table 2), several of them sentence-pair sets such as SNLI and MNLI. No notices; closest are ContractNLI (104) and CaseHOLD (530).
- **Results:** average F1 0.900, best 0.935 on ContractNLI (Table 3). ContraDoc yes/no F1 0.992 versus GPT-5.2 0.727 (Table 5; few clean items, see below). By type, accuracy is weakest on negation 68.0, temporal 72.86 and numeric 75.25 (Table 4). **Dates and numbers are what notices change.**
- **Ablation (StorySumm accuracy, Table 8):** full 85.2; no graph join 63.0; no entity linking 68.5; no Wikidata 73.8; no rule verification 54.7.
- **Cost:** average 15.9k tokens per document, 5.1k to 55.2k. Scaling: 7,410 s to 974 s on 16 processors. Experiments used four 32 GB GPUs.
- **Admitted limits:** subjective or context-dependent text; errors in extraction, outside knowledge and classifiers carry through.
- **Code:** MIT licence, but datasets, graphs, rules and predictions are not included and there is no single run command (README).

**Problem we found (our arithmetic):** in all 15 rows of Table 3, accuracy equals TP/(TP+FP+FN) to within about 0.001. That means **true negatives are about zero**. On ContractNLI recall is 1.000 and precision equals accuracy (0.878), which is exactly what a system that *always says "contradiction"* would score. Either almost no clean items were scored or "accuracy" was computed in an unusual way; the paper does not explain. So **0.900 and 0.935 say little about false alarms on consistent documents.** Table 5 is only partly better: its ContraDoc rows imply about 7 to 9% clean items for four systems but about 40% for two others, which is inconsistent. **ECON is the only useful false-alarm evidence** (about one third clean items; precision .960, F1 .965, versus Claude 3.7 at .941 and .859).

### Cited Findings: LTN offer validation [full text] ([source](https://arxiv.org/abs/2604.05539))
- **Task:** is a PDF a valid offer? 200 documents from one German university, about two pages each, 35% valid, one main annotator, 25 folds.
- **Design:** Qwen2.5 14B scores 8 hand-chosen features; fuzzy rules with trained weights decide.
- **Table 3 (F1, mean and spread):** LTN *without* an LLM .899 (.064); **plain 32B LLM given the criteria .884 (.058)**; best LLM+LTN .874 (.043); BERT .859 (.097); plain 14B LLM .843 (.059); regex rules .807 (.056); other LLM+LTN .782 (.060).
- **Reading:** on the same 14B model the split gained about 3 points, inside the spread. A bigger model with one prompt did as well or better. The choice of extraction method moved F1 by about 9 points; the logic type mattered less.
- **Limits:** small, one annotator, one institution, hand-coded rules, German only. Prompts are said to be on GitHub.

### Inferences
- The file's "smallest object that supports all five literature mechanisms" is a design idea, not something any of these papers tested.
- RECON's formula should not be used for `PROVISIONAL`. Use named reasons instead: "quote not found", "programme not stated", "no authority basis found".

## 3. Can DocChecker work on two short notices?

### Takeaway
Not as published. The idea of comparing the same field for the same entity transfers; the learned-rule machinery does not.

### Cited Findings (all from the [author version](https://anonymous.4open.science/r/Doc4LLM-CE2E/))
| Input | What the paper needs | Two notices |
|---|---|---|
| Entities | An "optional" target entity set; only listed entities are kept (section 4) | Easy: programme, round, event |
| Labelled contradictions | A gold set built from dataset annotations; candidate rules are kept only if they hit it (section 6) | **We have none** |
| Training data | 7:1:2 split where none exists; rules learned on the training part (9.1) | **Two documents cannot supply this** |
| Rules | 487 to 943 learned on two datasets (9.2) | We would hand-write perhaps 5 to 10 |
| Starting facts | "Collected and validated by users, domain experts, or crowdsourcing" (7.1) | The user confirms |
| Outside knowledge | Wikidata | Unlikely to hold a DU admission round |

### Inferences
- **Hand-written rules skip the learning step**, but then none of DocChecker's scores apply to us.
- **A changed date is not automatically a contradiction.** The paper gives "masks unnecessary" (early 2020) versus "required" (late 2020) as statements that *look* contradictory when time is ignored. Its rules have no notion of issuer rank, binding force or supersession. "15 December replaces 10 December" and "UGC sets a minimum the college may exceed" need extra fields and rules from us.
- **It finds the conflicting pair, not the guilty claim.** Evidence spans show *where* two statements clash. The paper does not decide which is wrong. This weakens the file's claim 2 ("localise a contradiction to the claim that causes it"); say "to the field and the two lines that disagree".
- For two notices, a table (programme, event, field, value, quote, date) and a comparison does the same job as a graph.

## 4. Extract-then-apply-rules versus one direct prompt

### Takeaway
Mixed. Splitting helps most when rules are many, fixed and vague, when models are weaker, and when the same answer is needed every time. With a strong model, or on short pre-matched text, the gain shrinks or reverses. None of these studies tests notices.

### Cited Findings
| Study | Split | Direct prompt | Who wins |
|---|---|---|---|
| [PolicyGuard](https://arxiv.org/abs/2606.32004), 475 decisions [full text] | F1 73.7 | 42.2-42.9 | Split, clearly (GPT-4.1) |
| Same, 40 policies, Claude Cowork as the direct reader | 90.7 (GPT-4.1) / 70.8 (Sonnet 4.5) | 65.4 (Opus 4.6) / 52.6 (Sonnet 4.6) | Split, by 5 to 38 depending on the model pair |
| [Code-as-Auditor](https://arxiv.org/abs/2609.19199), CIKM 2026 [most of full text], Qwen2.5 7B answering, Korean privacy cases | F1 55.3 | 29.4 | Split, on a small model |
| Same, against frontier models (Table 6, accuracy) | 92.0 / 82.7 | GPT-5 90.7 / GPT-5 Mini 81.3 | Split, by 1.3-1.4, within the reported spread |
| [LTN](https://arxiv.org/abs/2604.05539), 200 documents [full text] | F1 .874 | .884 (larger model) / .843 (same model) | Tie |
| [RegDivergence-101](https://arxiv.org/abs/2608.28607), 101 pairs [full text], same Haiku model | graph .663 | .830 | **Direct prompt** (intervals just touch) |
| [CLASH](https://arxiv.org/abs/2611.36774), policy collections [full text] | pair, then check in context: F1 .640-.809 | whole document: .201-.232 (Mistral Large and Llama 4 only; **no frontier chatbot was tested this way**) | Split the *search*, but an LLM still judges |
| RECON, 43 documents | .89 | LLM only .73; retrieval + LLM .80 | Split (pilot, significance not tested) |

- **Turning rules into code needs its own checks.** [NOMOS](https://arxiv.org/abs/2610.11030) [introduction, ablation and limits read; not every page] repaired or rejected 37% (airline) and 13% (retail) of LLM-written rules as defective. A clause it misses is silently not enforced. Code is not released.
- In Code-as-Auditor, removing the self-check loop produced invalid code and zero scores; too many loops also hurt.
- **CLASH, new details:** contradictions between documents are harder than inside one (55-59% found versus 82-94% on one corpus). Surrounding clauses cut false alarms from 29 to 5. No agent design beat one pass with context. Most conflicts were planted; it also found five real ones.
- **Why graphs lost in RegDivergence:** "15 years" and "case by case" were both reduced to "recommended", so the graph called them the same. **A typed field that drops the wording loses the conflict.**
- **[GVD](https://arxiv.org/abs/2609.17696)** [full text] is closer to our versions problem than DocChecker: it groups document versions (F1 .971, 300 pairs), labels rules duplicate / contradiction / refinement / new (F1 .94, 500 pairs), sends real changes to a person and keeps the lineage, with no LLM. But its inputs are rules already approved by people, from 120 private documents.

### Inferences
- Use code for what is exact: date order, deadline arithmetic, "at least / at most / exactly", scope match. Use one strong reader for meaning. Keep the full quote beside every typed value.
- The defensible claim is **repeatability and a visible reason**, not higher accuracy. PolicyGuard supports the first (92.1 versus 69.1 on ten repeats); LTN supports the second only.
- "We use neuro-symbolic checking" does not answer "why not ChatGPT?". Our own tests already found Claude answering 13 of 13 uncontested two-notice questions.

## 5. What transfers to Indian college and exam notices

### Takeaway
Borrow four small ideas, not four systems.

### Inferences (three-part test from the user's file)
| Borrow | (a) Claim it allows | (b) What would falsify it | (c) Closest prior art |
|---|---|---|---|
| Small yes/no fact questions, each with a quote; code decides | "Same notice, same answer, with the line that decided it" | On about 30 notices x 10 runs, one good prompt is as stable and as accurate | PolicyGuard |
| Compare the same field for the same programme and round | "They disagree on *who* it covers, not on the date" | On 20 pairs *plus 20 clean pairs*, a plain prompt names the field as often with no more false alarms | DocChecker, CLASH |
| Label each change: replaces / narrows / adds / repeats / conflicts | "What changed, and the old value kept" | People label the same pairs differently, or a prompt matches it | GVD |
| Test every coded rule on one passing and one failing notice before use | "Our rules are tested" | Planted rule errors get through | NOMOS, PolicyGuard |

- **Change the planned contradiction pilot.** 20 pairs that all contain a planted contradiction cannot measure false alarms. That is the weakness found in DocChecker's Table 3. Add at least as many clean pairs, including legitimate extensions and a stricter-but-allowed college rule. Baseline should be a strong prompt, not only sentence-pair NLI, which is already known to be weak here (CLASH).
- **None of the papers read ranks authority** (binding or advisory, floor or exact, in force on that date). H2G-RAG is unverified on this. We must supply it, and it must allow "cannot establish".

### Gaps
- No study here used notices, Indian documents, Hindi text, phone photos or students.
- "Nobody has combined them" cannot be supported from this strand: RECON already combines rules, an LLM, retrieval and a ledger, and GVD combines versions, contradictions and human review. Say only "we did not find this combination for student notices".
- Not read in full: H2G-RAG, the KAIST PolicyGuard, the RECON memory benchmark, NOMOS's later experiments.

## 6. Search log
arXiv API (title and abstract: RECON, PolicyGuard, DocChecker, H2G-RAG and spelling variants, CorpReg-Bench, Status Resolution), web search, GitHub search, Crossref, OpenAlex, Semantic Scholar, Wayback, Consensus (4 queries, 30-40 results each). First-pass searches for "H2G-RAG" failed on arXiv, GitHub and Consensus; OpenAlex found it.

Consensus messages, word for word:
"Upgrade to Consensus Pro to include more data like study design and key takeaways for every result.: https://consensus.app/pricing/?utm_source=claude_desktop"
