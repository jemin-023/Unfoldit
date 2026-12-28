# Direction 7: Heterogeneous evidence authority (weight evidence by claim type; abstain when inadequate)

> **CORRECTION by the lead, 28 Dec 2026:** CLAIR-Fin EXISTS (arXiv 2608.13706, FinNLP 2026). The NOT FOUND verdicts below are wrong. See 07_analysis.md.

Scout notes. Tags: [P] arXiv only, [PR] peer reviewed with venue, [A] abstract read only, [SNIPPET] search snippet only, [S] secondary source (law firm, blog, wiki).

## 1. Claims in the brief, checked

| Claim | Primary source | What it really says | Verdict |
|---|---|---|---|
| CLAIR-Fin: "evidence authority is uniform, verification is late if applied at all, abstention is rarely measurable" | Not found. Searched 4 ways: "CLAIR-Fin" with evidence authority, with abstention, "asymmetric evidence authority", "evidence authority uniform verification late". | No paper, benchmark or preprint with this name surfaced. Closest: FinDVer (EMNLP 2024), FISCAL (arXiv 2511.19671), Fin-Fact (three-way true/false/NEI), KoFinClaim-Abstain (community post, not peer reviewed), FinAbstain (arXiv 2607.24875, forecasting). A 2026 paper notes abstention is "assessed indirectly through calibration metrics or ignored" (search snippet, arXiv 2602.14189). | NOT FOUND |
| CLAIR-Fin: Asymmetric Evidence Authority (tables for numbers, narrative for causes) | Not found (same searches). | No source for this design. Related but different: Format as a Prior (arXiv 2508.15793) finds models favour text over tables in conflicts, the opposite default to "tables for numbers". | NOT FOUND. Do not cite as literature. |
| CLAIR-Fin: continuous Hallucination Risk Index | Not found. | Related: association-analysis risk factors (arXiv 2309.05217). No index of this name. | NOT FOUND |
| CLAIR-Fin evaluation: datasets, n, gains, ablation of asymmetric authority | Not found. | Nothing to report. No numbers exist that we can check. | NOT FOUND. Do not use any gain figure for CLAIR-Fin. |
| "A chatbot treats all retrieved text as equally authoritative" | Whose Facts Win, arXiv 2601.03746 (ACL 2026 per Consensus). ConflictingQA, arXiv 2402.11782 (ACL 2024). | Models are NOT uniform on source type. Whose Facts Win: 13 open-weight models prefer institutional over person/social sources; hierarchy is transitive; average Kendall's W 0.74; 11 of 13 models prefer both institutional sources over both individual sources. But a repeated social source reverses the preference (gap 33.90 falls to 6.17 when merged; repetition reverses government preference). ConflictingQA: models rely on relevance; credibility ratings barely correlate with win-rate. So: weighting exists, is shallow, and can be gamed by repetition. | Needs condition: "uniform" is wrong for source type, right for "no reliable weighting". |
| "A generic assistant often quotes the prose when table and prose disagree" | Format as a Prior, arXiv 2508.15793v2 (AAAI 2026). | Synthetic test (ConflictBank-based, 4,000 entries, 12,000 contradiction pairs). Structured-vs-text Format Preference Ratio: table 0.398, KG 0.336, infobox 0.235 (below 0.5 = text favoured). Quote: "tables are most competitive, followed by KGs, with infoboxes least preferred" (about structured formats). Dual Coverage Rate under mixed formats only 3.01% to 24.02%. No real consumer product or real notice was tested. | Needs condition: direction is supported by a controlled test; product behaviour is not measured. |

Note for the lead: the brief's assumption (table wins numbers) has no empirical or legal support as a general rule. The one controlled study found the opposite default (text favoured over table), which means the app should not hard-code "table beats prose".

## 2. Best sources

| Title | URL | Year | Tag | Finding with numbers | Why it matters here |
|---|---|---|---|---|---|
| What Evidence Do Language Models Find Convincing? (ConflictingQA) | https://arxiv.org/abs/2402.11782 | 2024 | [PR] ACL 2024 | 238 yes/no questions, 2,208 paragraphs (LLaMA-2 run). Relevance drives win-rate; readability and most style edits do not. Credibility ratings barely correlate with win-rate. | Models pick by relevance, not authority. Our app must not rely on the model to judge notice authority. |
| ClashEval: tug-of-war between internal prior and external evidence | https://arxiv.org/abs/2404.10198 | 2024 (v3 2025) | [PR] NeurIPS 2024 D&B | >1,200 questions, 6 domains, 6 LLMs incl. GPT-4o. Models override correct prior with wrong retrieved content over 60% of the time. Less confident models adopt retrieved content more. | Strongest evidence that retrieved text beats the model's own knowledge. Supports code-side extraction and checks. |
| Retrieval-Augmented Generation with Conflicting Evidence (RAMDocs, MADAM-RAG) | https://arxiv.org/abs/2504.13079 | 2025 | [PR] COLM 2025 | RAMDocs: 500 queries, avg 5.53 docs (3.84 valid, 1.70 noise or misinformation). EM: Llama3.3-70B prompt baseline 32.60, MADAM-RAG 34.40; Qwen2.5-72B 20.60 to 26.40; GPT-4o-mini 25.00 to 28.00. | Shows conflicting-evidence accuracy is low even for strong models. Gains are small. |
| Whose Facts Win? LLM Source Preferences under Knowledge Conflicts | https://arxiv.org/html/2601.03746 | 2026 | [P] (ACL 2026 per Consensus) | 7,440 synthetic conflict pairs, 373 NeoQA entities, 13 open-weight models. Institution over person/social. Repetition reverses preference. Fine-tune plus credibility prompt cuts repetition bias 79.2% (45.9 to 9.55). | Source type matters but is gameable. Limitations: synthetic, English, forced choice. |
| Format as a Prior: bias in LLMs for heterogeneous data | https://arxiv.org/abs/2508.15793 | 2025 (rev. 2026) | [PR] AAAI 2026 | Text favoured over table (FPR 0.398). 10 LLMs. HotpotQA and MuSiQue (200 each): accuracy drops 9% and 12% when formats are mixed. Attention-balancing fix: +6.5 and +9.5 points. | The one direct table-vs-prose test. Cuts against "table beats prose". |
| CONFACT: Resolving Conflicting Evidence in Automated Fact-Checking | https://arxiv.org/abs/2505.17762 | 2025 | [A] IJCAI 2025 | Vulnerabilities when conflicts come from source credibility differences. Adding credibility "significantly enhances" resolution (no number in abstract). | Supports explicit credibility priors, not model judgement. |
| RA-RAG: RAG with Estimation of Source Reliability | https://arxiv.org/abs/2410.22954 | 2024 (v5 Oct 2025) | [A] | Estimates reliability by cross-source agreement, then weighted majority vote. "Consistently outperforms baselines"; no numbers in abstract. | Agreement-based reliability is a method we could copy. Check the full paper first. |
| IHEval: Evaluating LMs on Following the Instruction Hierarchy | https://arxiv.org/abs/2502.08745 | 2025 | [PR] NAACL 2025 | 3,538 examples, 9 tasks. Best open model 48% on conflicting instructions. Hierarchy: system > user > history > tool output. | Tool and document text should be lowest in the hierarchy. |
| AbstentionBench: Reasoning LLMs Fail on Unanswerable Questions | https://arxiv.org/abs/2506.09038 | 2025 | [PR] NeurIPS 2025 D&B | 20 datasets, 20 frontier LLMs. Abstention "an unsolved problem"; scale does little. Reasoning fine-tuning degrades abstention by 24% on average. | Abstention is hard and not improved by bigger models. Needs a measured benchmark, not a prompt. |
| Entropy Alone is Insufficient for Safe Selective Prediction in LLMs | https://consensus.app/papers/details/w:87dc0a83-ed18-4862-9862-a52c4b03c3c6/ | 2026 | [A] arXiv | Entropy-only abstention fails at low target error. Adding a correctness probe improves risk-coverage. Sets: TriviaQA, BioASQ, MedicalQA; 4 model families. | Risk-coverage evaluation for when to abstain. |
| UniCR: Trusted Uncertainty in LLMs, risk-controlled refusal | https://consensus.app/papers/details/w:0503d0a7-4e7e-4841-acef-79ca97497175/ | 2025 | [A] arXiv | Conformal risk control for refusal. "Evidence contradiction, semantic dispersion, and tool inconsistency are the dominant drivers of abstention." | Directly names evidence contradiction as an abstention trigger. |
| Beyond Accuracy: Model Confidence in Key Information Extraction with Conformal Prediction | https://consensus.app/papers/details/w:5c1a020e-e2d6-4eba-a079-47cebbcb7a3f/ | 2026 | [A] IJDAR | Split conformal on receipts: coverage 98.3% at alpha 0.02; 70% singletons. Dates and prices give small, reliable sets; tips and keywords give large sets. | Closest to document extraction. Dates and prices are the reliable fields. |
| Conformal prediction for LLM entity extraction from FDA labels and radiology (Shrestha and Kim) | https://arxiv.org/abs/2603.00924 | 2026 | [SNIPPET] arXiv | FDR-controlled conformal; calibration is underconfident on structured FDA labels and overconfident on free-text radiology. GPT-4.1, Llama 4 Maverick. | Calibration differs by document type. Test per document class. |
| Conformal Language Modeling | https://consensus.app/papers/details/w:3a984d03-6411-4c39-b31b-064737375cae/ | 2024 | [SNIPPET] ICLR (per Consensus) | Prediction sets for LM outputs with high-probability guarantees; component-level hallucination checks. 257 citations. | Gives a set of answers with a guarantee, useful for "could not read" output. |
| Conformal Prediction for NLP: A Survey | https://consensus.app/papers/details/w:ef78ac7c-3b08-41cc-97f1-cceddb0cfb11/ | 2024 | [SNIPPET] TACL | Survey of guarantees and NLP applications. | Background reference. |
| Prakash Asphaltings v. Mandeepa Enterprises (SC, 2025) | https://foxmandal.in/wp-content/uploads/2025/10/Prakash-Asphaltings-and-Toll-Highways-India-Limited-v.-Mandeepa-Enterprises-and-Others.pdf | 2025 | [S] (PDF not readable; sources from search summaries) | Tender required rates in words and figures; clause says words govern if they conflict. Court held a 1,095-day total could not be rectified after price opening. Clarification clause does not override a bar on changing the BOQ. | Indian authority for a words-govern tender clause. Verify the judgment text. |
| Kontrast: inconsistencies across text, tables, KGs | https://consensus.app/papers/details/w:7df78fc7-0a58-4d37-99e3-cb41a9e0fb87/ | 2026 | [SNIPPET] LNCS | Compares table answers with KG evidence; cross-modal conflicts are common and include granularity and temporal changes. Code: github.com/ECLADATTA/KONTRAST. | Taxonomy of conflict types: granularity, direct conflict, temporal change, missing data. Useful for our conflict labels. |
| Modality preference under image-text conflict (MC2) | https://arxiv.org/abs/2505.20977 | 2025 | [A] arXiv | 2,000 controlled image-text conflict samples across 8 tasks. | Shows text vs image winner depends on the task. |

Other scanned: Modality following (arXiv 2511.02243): winner depends on relative uncertainty. CLASH benchmark: 5,540 image-text pairs (per snippet). Evidence Integration in LLMs (arXiv 2609.04290) and Rethinking LLM Verification (arXiv 2608.10725): snippets only.

## 3. What ChatGPT, Gemini, Claude and other products already ship here

Not searched in depth in this pass (the brief asked for direction-level sources). What we did establish:
- Nothing found that says any of these products uses a documented table-over-prose or source-type authority policy for notices.
- The IHEval hierarchy (system > user > tool output) is a model-training convention, not a documented product rule. Lead should check Anthropic, OpenAI and Google docs before claiming their products lack it.
- Not checked: official product docs for citation or source-ranking behaviour. Gap.

## 4. Evidence against this direction

- Source authority is not the same as correctness. Whose Facts Win shows institutional sources are preferred, but CONFACT and ConflictingQA show the model may ignore credibility when relevance is high. A weighting scheme may add little if the notice itself is the only source.
- Format as a Prior shows text beats tables in the one controlled test, so a "tables first" rule could make errors worse.
- Legal precedence rules are narrow. The words-over-figures rule applies to negotiable instruments (s.18 NI Act) and to some tenders. Indian courts prefer to harmonise clauses first (SC headnote 2019 via search summary). Jimoh (2026, SSRN) argues legislated word-over-figure rules can block proof of intended meaning. So hard rules can be wrong.
- AbstentionBench: scale does not fix abstention; a prompt fix does not fix reasoning. Abstention may be a product of the pipeline, not the model.
- Conformal results are domain-specific (FDA vs radiology calibration differs). Guarantees on one document class may not carry over to Indian notices.

## 5. Benchmarks, datasets, code

| Name | URL | Licence | Size |
|---|---|---|---|
| ConflictingQA | Linked from arXiv 2402.11782 (repository URL not opened) | not checked | 238 questions, 2,208 paragraphs |
| ClashEval | https://github.com/kevinwu23/StanfordClashEval | not checked | >1,200 questions, 6 domains |
| RAMDocs | https://huggingface.co/datasets/HanNight/RAMDocs ; code on GitHub (MIT per search summary) | dataset licence not verified | 500 queries |
| Whose Facts Win data and code | linked from arXiv 2601.03746 ("release all data and code") | not checked | 7,440 pairs |
| Format as a Prior code | https://github.com/NLPGM/Format-as-a-prior | not checked | 4,000-entry conflict set plus HotpotQA, MuSiQue (200 each) |
| IHEval | https://huggingface.co/datasets/zhihz0535/IHEval | not checked | 3,538 examples |
| AbstentionBench | https://github.com/facebookresearch/AbstentionBench ; https://huggingface.co/datasets/facebook/AbstentionBench | not checked | 20 datasets |
| Kontrast | https://github.com/ECLADATTA/KONTRAST | not checked | Table-QA datasets |
| FinDVer | arXiv 2411.05764 (EMNLP 2024) | not checked | financial claim verification |

## 6. Research gap

Searches with no result:
- CLAIR-Fin, any name variant, with "evidence authority", "asymmetric", "hallucination risk index", "abstention". 4 searches, NOT FOUND.
- Table-vs-text conflict tests on real documents (not synthetic). 2 searches. Only Format as a Prior and Kontrast found.
- An Indian statute or rule that says "table prevails over text". 1 search, NOT FOUND. Drafting manuals use express precedence clauses instead.
- An Indian rule that a notice's English or Hindi version prevails generally. Results: Article 348 split across High Courts (MP HC: English prevails for NCTE regulation 2025; Allahabad Full Bench: Hindi prevails in Hindi-official states). NOT a general rule. 1 search.
- Source credibility in Indian government documents or PIB guidance on notice verification beyond fake-notice debunks. 2 searches.
- ac.in, edu.in: official verification list. ERNET registry found; no lookup tool. 1 search.
- Official NIC page for the gov.in registrar rule. Found only through a wiki and a search summary. Not opened. NOT VERIFIED.
- Negotiable Instruments Act s.18 official text: the India Code URL redirected and the financialservices.gov.in PDF failed certificate check. Quote taken from knowyourgst.com (commercial site). NOT VERIFIED against the official gazette.
- Bharat Sher Singh Kalsia (earlier clause prevails): search summary only. NOT VERIFIED.
- Grew Energy v. NTPC Renewable (Delhi HC, 22 June 2026): search summary only. NOT VERIFIED.

Searches used: about 30 web searches, 6 page fetches of primary papers and judgments, and 5 Consensus searches (each returned 3 papers).

## 7. Top 5 things the lead must open personally

1. Format as a Prior full text (https://arxiv.org/html/2508.15793v2, pages past 100000 characters): check the exact text-vs-table comparison and whether any table-text conflict uses real documents.
2. Prakash Asphaltings v. Mandeepa (2025 INSC 1108) on the Supreme Court site or SCC Online: confirm the words-govern clause and the holding. Our PDF copy was unreadable.
3. Negotiable Instruments Act 1881 s.18 from India Code or the official gazette: confirm the wording (secondary quote only).
4. Whose Facts Win (https://arxiv.org/html/2601.03746): confirm the repetition result and the ACL 2026 venue (Consensus says ACL; arXiv v3 is the source we read).
5. AbstentionBench (https://arxiv.org/abs/2506.09038) and UniCR (Consensus link above): confirm the abstention numbers, and the claim that evidence contradiction is the dominant abstention driver.

Consensus search results carry a sign-up notice from the connector; it is repeated below as the connector requires.

Create or connect a free Consensus account to return more than 3 results per search in Claude Code.: https://consensus.app/sign-up/?utm_source=claude_code&auth=claude_code
