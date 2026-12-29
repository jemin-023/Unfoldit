# Contradiction detection, localisation, graphs and benchmarks

29 December 2026. Labels: [full text] = I read the relevant sections and tables of the paper itself, not always every appendix. [abstract]. [snippet] = search summary only. [repo] = read from the public repository. [own calculation] = mine, small, not reviewed. PP = preprint, PR = peer reviewed.

**Verdict in five lines**
1. "We localise a contradiction to the claim that causes it" is **not new**. CLASH, Policy Central, FIND and MAGIC return or score the clause or span. EPSL picks out the conflicting clause pair in Chinese law. QXR isolates the smallest clashing set of claims.
2. It is **useful and still hard**. Models find that a conflict exists much more often than they point to all of it.
3. "First benchmark of a notice against the rule above it" is **unsafe to say**. Lower rule against higher rule benchmarks exist for China (6,995 items), Italy (1,263) and Davao City in the Philippines. What I did not find is one made of **citizen notices**.
4. Do **not** lead with a graph. In the closest benchmark the graph lost to one flat prompt. A graph pipeline in another field pointed to the error no better than chance.
5. 10 to 20 pairs is a **set of examples**, not a benchmark. The planned 20 planted pairs cannot test the claim. The biggest risk is that natural conflicts are rare.

## 1. Which benchmarks and systems exist, and is the cross-jurisdiction gap real?

### Takeaway
The broad gap is closed. A narrow one remains after my searches: citizen-facing notices checked against the rule above them, across several legal systems, with a "stricter but allowed" label. That is a new **domain**, not a new task.

### Cited Findings

**A. Lower rule against higher rule (closest to the user's idea)**

| Work | Size and language | Labelling and agreement | Best score | Data |
|---|---|---|---|---|
| **LCR-CN**, Scientific Data 2026, PR [full text] | 6,995 Chinese provisions from 173 municipal and provincial drafts, each paired with superior law. 5 labels including No Conflict (1,226) | 8 legal professionals. First ~1,000 by hand, the rest pre-labelled by a model, then checked. Fleiss kappa 0.72 on 500 items, 3 raters. Lowest class agreement: Definition 0.68, Condition 0.71 | 5-class accuracy: best untuned 59.38% (Qwen-plus); GPT-4o 53.28%; tuned Qwen3-8B 68.66%, F1 62.99 | [paper](https://doi.org/10.1038/s41597-026-07195-2), [data](https://doi.org/10.6084/m9.figshare.30315955) |
| **Clash-of-Leges**, Expert Systems with Applications 2026 [repo; paper blocked] | 1,263 classification rows, 252 explanations, 275 retrieval rows. Italian and English | From Italian Constitutional Court rulings. Agreement not seen | Not seen | [repo](https://github.com/disi-unibo-nlp/clash-of-leges), [data](https://huggingface.co/datasets/disi-unibo-nlp/clash-of-leges) |
| **Davao City ordinance checker**, undergraduate thesis project, not peer reviewed as far as I can see [repo] | 164,620 national and 11,801 city provisions. Tests draft ordinances against national statutes ("vertical") and other ordinances ("horizontal") | Not stated in the README | Self-reported: conflict F1 0.8945; 10 of 11 court precedents matched | [repo](https://github.com/yyaahhzxc/Dulce-Odin-OCDS) |
| **Philippine financial policy against regulation**, ICML 2026 workshop [abstract] | 323 internal policies against 4 regulatory manuals | Domain evaluators | Precision 62.07% plain retrieval, 63.33% tree retrieval (p = 0.92) | [page](https://icml.cc/virtual/2026/80596) |
| **IndiaFinBench**, PP, v3 October 2026 [full text, relevant sections] | 406 items on SEBI and RBI text. **62 are contradiction items across two regulatory instruments; only 9 are true conflicts** | Second human annotator, kappa 0.712 on this task | Always answering "No" scores 85.5%. Balanced accuracy 87.7 to 99.1. Most models found all 9 | [2604.19298](https://arxiv.org/abs/2604.19298) |

**B. Different countries or regulators side by side**
- **RegDivergence-101**: 101 FDA/EMA pairs, PP. Audited in section 2. — [2608.28607](https://arxiv.org/abs/2608.28607) [full text]
- **LexForge**: an open repository that already markets itself as a "Cross-Jurisdictional Regulatory Conflict Resolver", with 8 seed laws from India, the EU and the US, and "verbatim" conflict proofs. It is a demo; I saw no benchmark. — [repo](https://github.com/thilakkumar07/LexForge) [repo]

**C. Within an organisation, between laws, or in contracts**

| Work | Size and language | Labels and agreement | Result | Data or code |
|---|---|---|---|---|
| **CLASH**, PP Nov 2026 [full text], [2611.36774](https://arxiv.org/abs/2611.36774) | English. GOV: 100 planted conflicts in 100 HR policies. USF: 50 planted in 43 university regulations. NDA: 409 ContractNLI pairs | Authors wrote the planted conflicts. No agreement figure seen | F1 0.840, 0.869, 0.921. Also five real conflicts found and checked by hand, three of them in a university's rules | GOV not public; release link not seen |
| **Policy Central**, PP Oct 2026 [full text], [2610.29338](https://arxiv.org/abs/2610.29338) | English. 302 **real** police policy pairs, only 26 conflicts | Semi-automatic, **no agreement figure**, no held-out split | Conflict recall 0.885 when given the pair, **0.615 when it must find the pair** | Not seen |
| **EPSL**, 2026 [repo; paper not found], [Zenodo](https://doi.org/10.5281/zenodo.21379453) | Chinese and English. Rebuilds LCR-CN, ContractNLI and two NLI sets with distractor clauses added | Labels inherited | See sections 3 to 5 | [repo](https://github.com/MurcuryX/EPSL) |
| **GReX / LACD**, NLLP 2025, PR [full text, main table], [paper](https://aclanthology.org/2025.nllp-1.30) | Korean criminal law. 392 conflicting and 3,782 other article pairs | Validated by legal experts; agreement not seen | Recall@50 76.7 against 57.7 for the older pipeline | [repo](https://github.com/asmath472/LACD-public) |
| **CLAUSE**, EACL Findings 2026, PR [full text, main tables], [2511.00340](https://arxiv.org/abs/2511.00340) | English. 7,500+ altered contracts, 10 defect types | 3 NLP experts, kappa 0.98; one legal expert rated quality | Best F1 about 65 (contracts) and 56 (NDAs). Citing the right law: below 14% | Not seen |
| **LegalWiz**, NeurIPS 2025 workshop [full text, results], [2510.03418](https://arxiv.org/abs/2510.03418) | English. Fully synthetic, six conflict types | Human check of a sample | Pairwise F1: NLI alone 25.9, LLM alone 46.9, both 70.9 | Not seen |
| **ContractNLI**, EMNLP Findings 2021, PR [full text, main tables], [2110.01799](https://arxiv.org/abs/2110.01799) | English. 607 NDAs, 17 hypotheses, evidence spans | Human | Section 3 | Public |
| **Schumann et al.**, HICSS 2026, PR [abstract], [record](https://consensus.app/papers/details/w:43829a37-b53a-4dfb-9a26-2deb75ebe861/) | Real company regulations; language not seen | Not seen | Prompt with 26 written rules F1 0.851; trained model 0.862 | Not seen |

**Conflicts between retrieved passages (question answering)**
- **WikiContradict**, NeurIPS 2024, PR: 253 English items from real Wikipedia contradiction tags, 36% implicit. Agreement on judging answers: kappa 0.58 to 0.88. Warning the model that the passages may conflict raised the best model from 10.4% to **43.8%** correct. So a prompt helps and does not solve it. — [2406.13805](https://arxiv.org/abs/2406.13805), [data](https://ibm.biz/wikicontradict) [full text, relevant sections]
- **MAGIC**: 1,080 synthetic pairs (section 3). **ECON**: 168 items as used in MAGIC. **RAMDocs**: used in section 4. **HealthContradict**: 920 expert-verified health items [abstract]. **ConflictQA**: text against knowledge graphs [abstract].
- None of these covers which issuer has authority.

**D. Related, but not conflict benchmarks**
- **EU directives and national law:** datasets pair directives with implementing measures for search. They do not label wrong transposition. — [Ferrod et al. 2023](https://consensus.app/papers/details/w:49603c27-1604-4c8f-b6bd-88315eb3df10/) [abstract]
- **US local law:** LOCUS holds codes from 9,239 cities and counties [abstract]. Its authors leave conflict modelling to later work [snippet]. — [2606.19334](https://arxiv.org/abs/2606.19334)
- **Mexico:** 688 Supreme Court federalism disputes with outcomes, built for political science. Outcomes set by a court could supply labels. — [Data in Brief 2024](https://consensus.app/papers/details/w:36db0968-84ed-42e0-9ce9-b9a1488b6098/) [abstract]
- **CLAIR-Fin** is not a contradiction benchmark. It answers questions over 500 items from Bangladesh Bank reports. Its claim-type authority rule gave the **smallest** loss of any part when removed. — [2608.13706](https://arxiv.org/abs/2608.13706) [abstract, ablation line]
- **WikiCollide:** at least 3.3% of English Wikipedia facts contradict another fact; best automatic system AUROC 75.1%. The user's file is right on 3.3%, but it is a lower bound from this 2025 paper. — [2509.23233](https://arxiv.org/abs/2509.23233) [abstract]

### Inferences
- **Safe wording:** "Benchmarks already test lower rules against higher law in China and Italy. In our searches we did not find one built from notices that citizens receive."
- **"Nobody has combined them"** should be dropped. Policy Central already combines typed extraction, screening, confirmation and quoted clauses, and is in pilot at a US police department.
- LCR-CN has the user's "authority" idea built in: each record holds the level (national, provincial, municipal), the superior law, the conflict type, an explanation and a corrected text.

### Gaps
**Not found:** (a) a federal against state pre-emption dataset for language models; (b) a labelled incorrect-transposition set; (c) a Korean ordinance against higher law benchmark; (d) an Indian central against state or UGC against college set; (e) a citizen notice against rule benchmark. Attempts:
- Consensus, 4 queries, 30 to 50 results each: conflicts across levels of government; localising contradictions; planted against natural; graph against prompt.
- WebSearch: local against national; federal pre-emption (2 wordings); municipal ordinances; Korean-language query; EU transposition; Indian Act, rules and UGC; agency notice against regulation.
- arXiv search on 12 abstract or title phrases, including legal conflict, pre-emption, ordinance, transposition, Indian circulars and government notices.
- GitHub repository search, 6 phrases, including "UGC regulation notice contradiction" (0 results). Hugging Face, 7 phrases.
- Not searched: Japanese, Chinese or German sources, SSRN, paid law databases, patents. ICAIL and JURIX only through Consensus.

**EPSL** ("Conflict Is Local: Entity-Aligned Semantic Localization...") states the user's idea in its title. The paper itself was not found by exact title on the web, arXiv or Zenodo search. Its public repository and logs were found. Quote its numbers only as "from the project's repository".

## 2. RegDivergence-101: is the file right, and what follows?

### Takeaway
Every claim the file makes about it is **confirmed**. It argues **against** the file's graph and against its "10 to 20 pairs". It also has a flaw nobody should copy: the text of most SILENT items says that the item is missing.

### Cited Findings
| Claim in the file | Check |
|---|---|
| Cross-jurisdiction benchmark, life sciences, 101 expert-grounded pairs | **CONFIRMED**, with limits: three published expert comparisons ground 59 pairs. The two annotators have **no formal regulatory credentials**, and the second used a different framing |
| Two-track construction | **CONFIRMED**: 59 pairs from published expert comparisons, 42 from primary guidance |
| SILENT_FDA and SILENT_EMA | **CONFIRMED**: 13 and 8 pairs |
| Graph beats lexical, trails flat prompt on one model | **CONFIRMED**: macro-F1 lexical 0.511, NLI 0.233, graph 0.663, **flat prompt 0.830**. One model, Claude Haiku 4.5. The flat run cost about $0.10 |

All from [2608.28607](https://arxiv.org/abs/2608.28607) [full text], PP. Agreement kappa 0.85; labels 42 AGREE, 38 DIVERGE, 21 SILENT.

- **Why the graph lost:** turning text into fields dropped the deciding detail. FDA said 15 years and EMA said case by case. Both became "RECOMMENDED", so the graph answered AGREE. [full text]
- **The authors' own limit:** "not sufficient for deployment"; they plan 500 pairs before general conclusions. [full text]

**What I found in the [released files](https://github.com/chuchugo/cross-jurisdiction-divergence-experiments)** [own calculation]. The files are dated 7 June 2026, before the 8 July paper, so they may be an older version.
- Label counts differ: 38 AGREE, **40** DIVERGE, **23** SILENT, against 42, 38 and 21 in the paper. The files hold no direction label.
- **18 of 23 SILENT items contain the words "not addressed" or "not explicitly addressed".** One of the 78 other items does. A one-line keyword rule scores SILENT F1 0.857 on these files. The released flat-prompt answers score 0.744 on the same files. I chose the rule after seeing examples, so this shows a leak, not a better method.
- Paired result on the released answers: flat prompt right and graph wrong on 17 pairs, the reverse on 4 (exact McNemar p = 0.007). The gap looks real for this model and this graph, although the paper calls it only a trend.

### Inferences
- **For the graph proposal:** the nearest evidence says start with the flat prompt. The paper still argues for a graph over a whole corpus, but has not tested one.
- **For "the first":** RegDivergence is regulator against regulator, not notice against rule. So it does not close the notice niche. LCR-CN and the Davao project do most to close "lower against higher".
- **For SILENT:** useful for "what your paper leaves out". Build it from the real full documents, never from a sentence saying "not addressed".

### Gaps
- I did not rerun any model. I cannot say whether the paper's final data has the same leak.

## 3. Who already localises, and how far does localisation trail detection?

### Takeaway
Clause and span localisation is published and measured. The gap is real, but it depends on how strictly you score. MAGIC, which demands every conflicting location, is the best evidence: 64.5% detect, 40.5% locate.

### Cited Findings
| Source | Detects a conflict | Points to it |
|---|---|---|
| **MAGIC**, 1,080 synthetic pairs, 5 models, PP [full text] | 64.54% average; best 83.61% | **40.51% average; best 55.00%** (all locations required). On WikiContradict 69.93 against 55.74 |
| **ContraDocPaired**, 224 positive documents, GPT-4o, PP [full text] | 87.7% flagged | Each item joins two documents, so it holds **two separate planted errors**. One direct prompt caught both exactly 0% of the time (average evidence recall 35.1%); a retry method reached 35.1%. This shows missed second errors, **not** missed sides of one conflict |
| **EPSL**, Chinese law subset [repo] | — | Right clause pair 96.1%, 90.1% and 74.1% as 2, 4 and 8 distractor clauses are added per side. Trained model, artificial padding |
| **ContraDoc**, 449 + control documents, NAACL 2024, PR [full text] | GPT-4 flagged 39% | 92.7% of those had the right sentence; 35.6% overall. Humans on a 150-document subset: 26.7% overall |
| **FIND**, 375 long documents, planted, ACL Findings 2026 [full text, arXiv version] | — | GPT-5 recovered 64% (judged by a model), but exact-span score only **33 of 100** |
| **ContractNLI** [full text] | Contradiction F1 0.405, best model | Evidence span mAP 0.936. Here finding the passage was **easier** than judging it |
| **CLASH** [full text] | Output is already a clause pair | Finds 82 to 94% of planted conflicts inside one document, but **55 to 59% of those between documents** (GOV) |
| **Policy Central** [full text] | — | Returns quotes from both sections. They are model-written and not checked against the source |

Sources: [MAGIC 2507.21544](https://arxiv.org/abs/2507.21544), [ContraDocPaired 2601.02627](https://arxiv.org/abs/2601.02627), [ContraDoc 2311.09182](https://arxiv.org/abs/2311.09182), [FIND 2512.18601](https://arxiv.org/abs/2512.18601), [ContractNLI 2110.01799](https://arxiv.org/abs/2110.01799).

- MAGIC humans scored 92.5% on detecting and 83.3% on locating, in a 20-item pilot the authors say "should not be taken as definitive". [full text]
- CLAUSE's "location" score is text overlap (ROUGE-1 about 65 to 75%), not a hit rate. Do not quote it as accuracy. [full text]
- LegDiff (ACL 2026) is a public benchmark for span-level comparison of legal paragraphs. — [Consensus record](https://consensus.app/papers/details/w:c41c4c8d-fc1c-48d2-a95f-769788d90d0e/) [abstract]

### Inferences
- **Claim 2 judged:** new, no. Feasible, yes, for short notices. Useful, plausible, because the student needs the clause.
- **"The claim that causes it" is the wrong phrase.** A conflict takes two or more claims. Text shows *which claims cannot both hold*. Which one is at fault depends on authority, date and scope.
- **Safer claim:** "We show the two exact lines that disagree, and what they disagree about: date, amount, group or scope." Check each quote against the page in code. Policy Central does not.
- **The file's own example is not a contradiction.** A later notice that extends a date for "few departments" partly **replaces** the earlier one. The open question is who is covered. Label it "replaces, scope unclear".
- **One prompt can do this.** "Quote both lines and name the field that differs" is one sentence. Localisation alone fails the file's own ChatGPT test.

### Gaps
- I found no detection against localisation figure for government notices, Hindi, or photographed pages.

## 4. Do graphs, minimal conflict sets or argument graphs beat a prompt?

### Takeaway
Mixed. Graphs lost where text was reduced to a few fields. Searching for minimal conflict sets beat one all-at-once prompt on sets of about 30 claims. For two or three short notices, I found no head-to-head favouring a graph.

### Cited Findings
**Structure lost**
- **RegDivergence:** graph 0.663, flat prompt 0.830. [full text]
- **MedHal-Loc**, 295 medical statements, PP: a graph-triple pipeline sold as "explainable" ranked the wrong span first 39.3% of the time against 36.0% by chance. Plain clause-by-clause NLI got 62.0% against 41.7%. The pipeline never extracted a triple for about 41% of errors. — [2606.21517](https://arxiv.org/abs/2606.21517) [full text]. **This is direct evidence against "a graph lets us localise". It is one pipeline in medicine.**
- **CLASH:** tool-using agents, debate and cascades did not beat one careful reading with nearby clauses (0.840 and 0.869). Debate and multi-round agents stayed at 0.62 to 0.69. [full text]

**Structure won**
- **QXR** (EMNLP 2026) searches for the smallest set of claims that cannot all hold. It beat **one all-at-once prompt** in 17 of 19 model and dataset cells. Example: Sonnet 4.5 on VitaminC, F1 0.762 to 0.966. It **lost** with Opus 4.6 on FEVER (0.989 to 0.964) and Sonnet 4.5 on RAMDocs (0.882 to 0.870). It uses a model as judge, not a property graph. — [2601.13600](https://arxiv.org/abs/2601.13600) [full text]
  - Three limits. The score measures **claims rightly kept after repair**, not whether the conflict was named correctly. VitaminC's conflicts are planted **pairs**, so those wins say nothing about three-way clashes. The authors ran **no pair-by-pair baseline**, so QXR against pair checking is untested.
- **CLASH** beat whole-document prompting by 41 to 61 F1 points. The prompt kept recall above 90%, but its precision was below 14%. That baseline used Mistral-Large and Llama 4, only for conflicts inside one document. **The win comes from splitting the work into pairs, not from a graph.** [full text]
- **DocChecker** (SIGMOD 2026) reports average F1 0.900 for property-graph rules. — [Consensus record](https://consensus.app/papers/details/w:6965fcd5-75b2-4da0-9432-c979e909ce3e/) [abstract]. Its baselines are the other researcher's job.
- **GReX** (Korean law): a graph of which articles mention which raised Recall@50 from 57.7 to 76.7, though most of that came from its non-graph expansion step (75.0). This graph helps **find** candidate pairs. The main table has no LLM prompt baseline. [full text, main table]
- **EPSL** beat a small prompted model (Qwen2.5-7B) on LCR-CN, macro-F1 0.810 against 0.218. That is a weak baseline, and EPSL was trained on the task. [repo logs]

### Inferences
- **Pairs first, graph later.** Three claims can clash together while every pair looks fine (A before B, B before C, C before A). In theory only then does set-level search earn its cost. I found no test of that against pair checking.
- **Keep the source sentence on every typed record.** Losing it is what broke both failed graphs.
- **For any graph feature:** (a) claim allowed: "finds conflicts among three or more rules that pair checks miss". (b) Falsified if: a flat prompt with quotes does as well on a held-out set. (c) Closest prior art: QXR and DocChecker.

### Gaps
- I found no head-to-head of argument graphs against a prompt for detecting conflicts between legal documents. Huntsman's coherence work is a [proposal in its abstract](https://consensus.app/papers/details/w:4d88909d-fe26-4a10-87f1-0e7eab477cf3/).

## 5. False alarms, and which typed fields help

### Takeaway
False alarms are the main weakness. Giving the model the **surrounding text** has the best evidence. Matching **who or what** each clause is about also helped in one project. Evidence for other fields is thin.

### Cited Findings
- **Context helps:** showing five clauses either side cut CLASH's false alarms with GPT-5.1 from 29 to 5 (GOV) and 29 to 6 (USF). Recall fell from 0.810 to 0.760 on GOV and did not change on USF. The common error was a general rule against its own exception. [full text]
- **NLI over-flags:** in LegalWiz, NLI alone had 16.0% precision on pairs of documents. In CLASH, DeBERTa NLI trailed every context-aware model. [full text]
- **Typed tags did not help retrieval:** adding topic, population and role tags to CLASH's one-sentence summary lowered ranking quality (MRR 0.444 to 0.378 on GOV). [full text]
- **Typed heads helped a little:** on LCR-CN, a pre-registered typed training method gained +0.916 points of macro-F1. — [2605.25474](https://arxiv.org/abs/2605.25474) [full text, main results], PP
- **Subject matching helped:** in EPSL's own ablation on Chinese law, removing the entity match cut macro-F1 from 0.914 to 0.832. This is the nearest thing I found to a test of one typed field. It measures F1, not false alarms. — [repo](https://github.com/MurcuryX/EPSL) [repo figure script]
- **Experts disagree too:** financial experts checking FIND's flagged items agreed at only kappa 0.31. [full text]
- **Published schemas:** RegDivergence {subject, obligation level, requirement, conditions}; LCR-CN {responsibility, condition, sanction, definition}; CLASH's seven types: negation, numerical, temporal, authority, process, specificity, permission. [full text]
- **A usable definition (CLASH):** two rules conflict only if some situation falls under both and no single action satisfies both. [full text]

**Why rarity matters** [own calculation]
| Finds real conflicts | Correctly passes the rest | Real conflicts among pairs | Share of alerts that are right |
|---|---|---|---|
| 90% | 90% | 2% | 16% |
| 90% | 95% | 5% | 49% |
| 90% | 99% | 2% | 65% |

### Inferences
- Use typed fields to **decide the label and explain it**, not to replace the text: issuer, subject, group, condition, value and unit, time in force, modality (must, may, at least, at most, exactly), exception, exact quote.
- Seven labels to use: conflict; stricter but allowed; more generous; replaces; different group or time; silent; cannot tell.
- **Floor, ceiling or exact** is the field most specific to this project. RegDivergence would call any different threshold DIVERGE, so it cannot answer whether a college may give more.

### Gaps
- I found no study removing date, group or modality one at a time and measuring false alarms. That is a small, honest experiment the team could own.

## 6. How big, how labelled, and what can the planned pilots show?

### Takeaway
Twenty planted pairs can debug code. They cannot show that a graph localises better. One hundred claims can show a large effect only. Neither supports a published benchmark.

### Cited Findings
- **Planted conflicts flatter systems, probably.** GPT-5 recovered 64% of planted errors in FIND. On errors that occurred naturally, the best recall was 7 to 11% (45 financial reports), and 12 of 25 for papers. The documents differ, so this is not a clean comparison. [full text]
- In MedHal-Loc's natural subset, a human expert accepted only 1 of 18 candidate error spans. Real errors were often spread out, not one swapped word. [abstract]
- GPT-4 found 85 to 88% of planted negation and number conflicts, but 50 to 67% of emotion, causal and factual ones (ContraDoc). [full text]
- A review found that 87% of conflict cases in 46 regulatory studies were synthetic, as reported by CLASH. [second hand]
- **Comparable sizes:** 101 pairs called a "pilot"; Policy Central 302; IndiaFinBench 62 with only 9 positives, which its authors say "discriminates least"; Clash-of-Leges 1,263; LCR-CN 6,995.

**Confidence interval arithmetic** [own calculation, 95% exact intervals]
| Result | Interval |
|---|---|
| 8 of 10 | 44 to 97% |
| 16 of 20 | 56 to 94% |
| 20 of 20 | 83 to 100% |
| 0 false alarms in 20 | up to 17% |
| 20 of 25 | 59 to 93% |
| 0 false alarms in 50 | up to 7% |
| 80 of 100 | 71 to 87% |
| 240 of 300 | 75 to 84% |

**Chance of detecting a real difference between two methods on the same items** (exact McNemar, 5% level)
| Pairs | One method 20 points better | One method 10 points better |
|---|---|---|
| 20 | 20% | 3% |
| 40 | 57% | 17% |
| 50 | 70% | 24% |
| 100 | 96% | 54% |
| 120 | 99% | 63% |
| 150 | nearly 100% | 75% |
| 200 | nearly 100% | 88% |

Assumes the weaker method wins alone on 5% of items. Pairs sharing a document count for less.

### Inferences

**The 20-pair test has five problems**
1. **No clean pairs.** Every pair has a conflict, so "always say conflict" scores 100% and false alarms cannot be seen.
2. **Unfair comparison.** It asks the graph *where* and the prompt only *whether*. Ask both for the two exact lines.
3. **Planted by the builders.** If the planter knows the schema, the graph gets errors shaped like its own fields.
4. **Too few.** A win needs at least 6 to 0 among pairs where the methods differ (p = 0.031). 5 to 0 is not enough (p = 0.063).
5. **Weak baseline.** Beating sentence-pair NLI proves little. Keep it as a floor. The bar is one strong prompt.

**The 100-claim test (50 true, 25 explicit, 25 implicit)**
- It can catch a gross failure and give a rough false alarm rate.
- It cannot confirm "layer 2 adds little". If layer 2 adds nothing on 25 cases, it could still help in up to 14% of them.
- It cannot validate a "confidence interval" for each verdict. Calibration needs many more items per confidence band.
- Half false is not real life. Report recall and false alarm rate separately, never only accuracy.

**Is 10 to 20 pairs publishable?** Not as a benchmark, in my judgement. Spread across several countries, it leaves two to four pairs each. It could honestly be a table of worked cases, or an appendix to a demo. Do not call it "the first".

**A better pilot**

| Step | What | Stop or go |
|---|---|---|
| 0. Hunt | Search 100 real notice and rule pairs for natural conflicts. Two people label without seeing each other's work | Fewer than 5 agreed conflicts: drop the benchmark, keep the examples |
| 1. Pilot | 120 pairs from at least 40 document families: 40 conflicts (natural first, planted ones marked), 60 hard look-alikes (stricter but allowed, other group, other date, replaced), 20 silent | Agreement below kappa 0.6: fix the guide before running any model |
| 2. Compare | (A) one strong prompt with quotes; (B) A plus a typed checklist; (C) graph; (D) NLI. Same model for A to C, 3 runs each | **Exploratory only.** Continue with C unless it is clearly worse than B |
| 3. Confirm | 300 or more pairs, at least 200 conflicts if a 10-point gain matters, a hidden test set, a legally trained reviewer | Here **C must beat B**. Needed before the word "benchmark" |

- **Main score for conflict pairs:** right label **and** both exact lines right. Report natural and planted conflicts apart.
- **For look-alikes:** right label, with false "conflict" answers as the false alarm rate. **For silent pairs:** right label, the rule's line quoted, and nothing quoted from the notice.
- **Honest limit of step 1:** 40 conflict pairs give only a 57% chance of seeing a 20-point gain in finding the lines, and 17% for a 10-point gain. The pilot tests the labels and the workflow, not the winner.
- Have someone outside the build team plant conflicts, half in wording the schema was not designed for.

**What the pre-registration should contain**
- One main question, one main score, one main comparison (C against B), and the smallest gain worth having. A 10-point gain needs about 200 conflict pairs.
- Definitions of conflict and all seven labels, with examples. For each rule: binding or advisory, who it covers, floor, ceiling or exact, and dates in force.
- How documents were found, with counts of those rejected. Split by document family, not by pair.
- Who labels, how disputes settle, and agreement by class.
- Frozen prompts, model versions, dates, number of runs, handling of refusals.
- Sample size reasoning, the paired test, intervals that respect shared documents, and secondary tests named in advance.
- Stop rules, how negative results will be reported, and which pairs were seen during development.
- TypedCSIP is a good local model: it registered its decision rule before seeing results, and reported a modest gain.

**The file's three demands, applied**
| Feature | (a) Claim allowed | (b) Falsified if | (c) Closest prior art |
|---|---|---|---|
| Two-line conflict view | "We show the two exact lines that disagree and the field" | A one-sentence prompt gets both lines right as often on held-out pairs | CLASH, Policy Central, EPSL, MAGIC |
| Notice against rule benchmark | "A labelled set of citizen notices and governing rules, with a stricter-but-allowed label" | Two trained people cannot agree on labels, or natural conflicts are too rare | LCR-CN, Clash-of-Leges, RegDivergence-101 |
| Contradiction graph | "Finds clashes among three or more rules" | A flat prompt or checklist does as well | QXR, DocChecker |

### Gaps
- I did not find a measurement of how often citizen notices conflict with the rule above them. The earlier check of 20 colleges (0 clearly below the UGC table) suggests natural conflicts may be **rare**. This is the biggest risk to the benchmark.

## Consensus message, word for word
Upgrade to Consensus Pro to include more data like study design and key takeaways for every result.: https://consensus.app/pricing/?utm_source=claude_desktop
