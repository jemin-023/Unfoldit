# Direction 2: Temporal knowledge conflict (outdated documents, versioned evidence)

Scout notes, 28 Dec 2026. Tags: [PR] peer reviewed, [P] arXiv only, [A] abstract read, [SNIPPET] search snippet only, not opened.

## 1. Claims in the brief, checked

| Claim | Primary source | What it really says | Verdict |
|---|---|---|---|
| (a) Models "often exhibit unstable reasoning and inconsistent factual behavior" when facts changed; temporal reasoning "rarely propagates to their final predictions" | Wallat, Nejdl, Sikdar, "When Facts Change: Temporal Knowledge Conflict Resolution in LLMs", ACL Findings 2026, pp. 2154-2184, https://aclanthology.org/2026.findings-acl.103/ | Abstract: "When these sources conflict, models often exhibit unstable reasoning and inconsistent factual behavior." Also: "this differentiation rarely propagates to their final predictions." The "sources" are parametric memory and supplied context, not two documents of different dates. The benchmark is WIKIRECENTCHANGES (stable vs recently changed Wikidata facts, true vs counterfactual context). The abstract gives no numbers. Smaller models rarely detect the conflict; larger ones detect it but do not act on it. | Needs condition: wording matches, but the conflict is memory vs context. It is not two dated documents. |
| (b) "Don't Pick a Winner": knowledge conflicts need a prior, not a rule | Pham Van and Tran, "Don't Pick a Winner: Knowledge Conflicts Need a Prior, Not a Rule", arXiv 2610.36169, https://arxiv.org/abs/2610.36169 | Title confirmed. The method combines calibrated probabilities, per-source evidence, and a user-supplied prior on how often the context is right. Models: Qwen3.5-35B-A3B and Llama-3.1-8B. Held-out (450 questions): 41.3 and 29.8 vs best baselines 27.2 and 24.3. ClashEval gain 12-26 points. On a legal test where the model lacks the knowledge, it falls below the plain reader. | Needs condition: the "prior" is a user-set number for memory vs context. It is not a rule for dated versions. The paper does not cover document versions. |
| (c) "GPT/Gemini often blend old and new values" | None found | Four searches (see section 6) found no paper that tests GPT or Gemini on two versions of a document and measures blended values. Closest: HoH tested GPT-4o and found large drops from outdated passages, but no mixing analysis. Question Answering under Temporal Conflict (arXiv 2506.07270) says LLMs "can be misled when multiple versions of a fact appear in context", without naming models in the abstract. | Not found. Do not use this sentence in the deck without a source. |

Other points to fix before use:
- The brief says "when facts changed after cutoff." The Wallat paper's conflict is about sources that disagree, so the cutoff framing is loose.
- Brief claim (b) carries the word "Winner" in the quote. The title matches exactly.

## 2. Best sources

| Title | URL | Year | Tag | Finding with numbers | Why it matters here |
|---|---|---|---|---|---|
| When Facts Change: Temporal Knowledge Conflict Resolution in LLMs (Wallat et al.) | https://aclanthology.org/2026.findings-acl.103/ | 2026 | [PR] [A] | Models reason about change but rarely act on it. Prompting for mutability raises mentions of change, not accuracy. | Claim (a). Shows the reasoning-to-answer gap. |
| Don't Pick a Winner (Pham Van, Tran) | https://arxiv.org/abs/2610.36169 | 2026 | [P] [A] | Held-out 41.3 vs 27.2 (Qwen3.5-35B-A3B); 29.8 vs 24.3 (Llama-3.1-8B). Loses to plain reader on legal test. | Claim (b). A calibrated prior beats fixed rules, but only for memory vs context. |
| When Facts Change: Probing LLMs on Evolving Knowledge with evolveQA (Nakshatri et al.) | https://arxiv.org/abs/2510.19172 | 2025 (v2 Nov) | [P] [A] | Accuracy drop "up to 31%" vs static questions, 12 LLMs. Model names not in abstract. Preprint says "under submission". | Benchmark of time-stamped corpora (AWS, Azure, WHO). Direct fit for versioned docs. |
| Question Answering under Temporal Conflict (Ozer, Yildiz) | https://arxiv.org/abs/2506.07270 | 2025 | [P] [A] | "Can be misled when multiple versions of a fact appear in context." Benchmarks: Temporal Wiki, Unified Clark (timestamped news). | Closest to two-dated-documents setup. Read full paper for numbers. |
| Stale-Document Poisoning (Ahmed, Galke Poech, Röttger) | https://arxiv.org/abs/2609.31342 | 2026 (submitted 25 Sep) | [P] [A] | 317 verified reversals, 12 models. Outdated retrieval flips 30% of Llama and 37% of Qwen answers. With "follow" instruction: 66% and 75%. When told when old evidence stops applying, larger models switch "almost perfectly". | Strongest fit to our design: the app must decide whether an old notice still applies, not only which is newer. |
| FRESCO: Re-rankers for Evolving Semantic Conflict in RAG (An et al.) | Consensus record: https://consensus.app/papers/details/w:cd50cbf6-c7b1-490b-a051-0ba30b0aaf84/ | 2026 | [A] via Consensus, Findings of EMNLP | Re-rankers prefer older, semantically rich documents even when obsolete. Instruction tuning gives up to 27% gain on evolving tasks. Built from historical Wikipedia revisions. | Shows the ranker itself picks stale notices. Benchmark idea to reuse (revisions as versions). |
| Re3 / Re2 Bench: Relevance & Recency Retrieval (Cao et al.) | https://aclanthology.org/2026.acl-long.1180.pdf | 2026 | [PR] [SNIPPET] | Re3 beats strongest baselines by 9.7% on average, up to 25.2% on dynamic tasks. Re2 Bench: over 1.3 million instances. Conflict-Aware Recency Filter "promotes the most recent consistent versions". | Closest published method for versions. Check the PDF. arXiv 2509.01306 reportedly withdrawn (unverified). |
| Recency bias in LLM reranking (Fang et al.) | Consensus record: https://consensus.app/papers/details/w:92b26495-7ab5-4c55-adf2-2f8cb48d7ddb/ | 2025 | [A] via Consensus, SIGIR-AP | GPT-3.5, GPT-4o, GPT-4, LLaMA-3, Qwen-2.5 all promote "fresh" passages after date injection. Shift up to 4.78 years. Pairwise preference reversed up to 25%. | Models react to dates in text even with equal relevance. Risk for our ranking. |
| Right Knowledge, Wrong Answer: Parametric Temporal Conflict (Hossain et al.) | https://arxiv.org/abs/2606.20959 | 2026 | [P] [A] | 8,746 Wikidata transitions, 4 open models. Date-prefix prompt recovers newer fact in 61-81% of cases. | Shows newer value is stored but not used by default. Supports a date-first prompt design. |
| HoH: Dynamic Benchmark for Outdated Information in RAG | https://arxiv.org/abs/2503.04800 | 2025 (ACL) | [P] [SNIPPET] | 96,124 QA, 219,463 documents. Stale passages cut accuracy at least 20%. GPT-4o tested. Mock search engine with current and historical documents. | Benchmark with dated current and old documents. Good baseline. |
| WikiContradict (Hou et al., IBM) | https://arxiv.org/abs/2406.13805 | 2024 | [PR] NeurIPS D&B [SNIPPET] | 253 human-annotated instances; each pairs two contradictory Wikipedia passages. Models struggle most on implicit conflicts. Dataset MIT licence on Hugging Face (ibm/Wikipedia_contradict_benchmark). | Document-vs-document conflicts, not memory-vs-context. Usable as test set. |
| ConflictBank (authors not checked) | https://arxiv.org/abs/2408.12076 | 2024 | [PR] NeurIPS D&B [SNIPPET] | Covers misinformation, temporal and semantic conflicts. 7,453,853 claim-evidence pairs, 553,117 QA. Code: github.com/zhaochen0110/conflictbank. | Has a temporal conflict type. Large, but synthetic evidence. |
| FreshQA (authors not checked) | https://arxiv.org/abs/2310.03214 | 2023 | [P] [SNIPPET] | 600 questions. Answers that may change are refreshed on a schedule. FreshPrompt adds search evidence. | Standard freshness benchmark. Not about conflicting documents. |
| When Benchmarks Age (Temporal misalignment) | https://arxiv.org/abs/2510.07238 | 2025 | [P] [SNIPPET] | Many samples in common factuality benchmarks are outdated. Proposes Dataset Drift Score. | Warns that our own test set can go stale. |
| Contradictions in Context: RAG in Healthcare (Javadi et al.) | Consensus record: https://consensus.app/papers/details/w:f5c5030d-2fbf-4a4d-838a-6874ed4bb7cb/ | 2026 | [A] via Consensus, LNCS | Five LLMs. TGA medicine documents with PubMed abstracts from different years. Contradictions between similar abstracts lower accuracy. | Design close to ours: same topic, two years, conflicting text. |
| Tug-of-War between Knowledge (Jin et al.) | Consensus record: https://consensus.app/papers/details/w:cbf4879e-3eaa-4e57-a655-4443888f563c/ | 2024 | [A] via Consensus, LREC | RALMs favour memory (Dunning-Kruger effect), follow majority rule, show confirmation bias. Proposes CD2 decoding. | Majority rule could let many old copies outvote one new notice. |
| TemporalWiki (Jang et al.) | Consensus record: https://consensus.app/papers/details/w:9357ff05-211e-419b-8915-77741c3f517b/ | 2022 | [PR] EMNLP [A] | Benchmark from consecutive Wikipedia snapshots and Wikidata. Diff-based updates at 12x less compute. | Diff-based version handling. Older, background. |
| EvolvingQA (Kim et al.) | Consensus record: https://consensus.app/papers/details/w:77682ed1-875c-4dca-ba4e-698e843e00ba/ | 2024 | [PR] NAACL [A] | Models fail to remove outdated knowledge. Struggle most with numeric and temporal changes. | Numbers (dates, refund amounts) are the weak spot. Matches our code-computed approach. |

## 3. What ChatGPT, Gemini, Claude and others already ship here

- **ChatGPT Scheduled Tasks (OpenAI, 17 June 2026).** Monitoring tasks search the web and connected apps. They alert only when something "worth reporting" changes. Runs no more than once an hour, per 9to5mac and yellow.com. Pulse was retired 14 days after launch. Sources: https://9to5mac.com/2026/06/17/openai-launches-scheduled-tasks-in-chatgpt-details-here (snippet). Trigger rules and task limits not found. Official OpenAI help page not opened.
- **Google AI Mode monitoring (rolled out to all users, 2026).** Users describe a topic to watch. Google calls it the successor to Google Alerts and says it "understands what changes mean". Frequency, source choice and alert location not disclosed. Sources: https://www.searchenginejournal.com/google-ai-mode-info-monitoring/ and https://searchengineland.com/google-ai-mode-monitoring-capabilities-now-live-for-all-492202 (snippets). Google "information agents" first shown at I/O 2026 (9to5google, 12 June 2026).
- **Visualping.** AI reads each page change, writes a summary and rates whether it is important. Sent in email, dashboard and webhook. Starts at about $14 per month (Software Advice, snippet). Vendor claims; not opened.
- **Notes for the deck.** Monitoring products tell you that a page changed. None (as far as found) decide whether an old document still applies to you, or map a change to a person's copy.

## 4. Evidence against this direction

- Current models can already be told the date and do much better. A date prefix recovers the newer fact in 61-81% of cases (Hossain et al.). Explicit applicability dates lift larger models "almost perfectly" (Ahmed et al.). A plain "use the latest" prompt may close much of the gap.
- Wallat et al. show that asking models to consider mutability does not raise accuracy. So a prompt-only fix is weak, and this is the strongest argument for code-level handling. But it also shows that a flat prompt is not the whole story.
- Recency bias in rerankers is real, so a recency-first rule can go wrong too (Fang et al.; FRESCO shows the opposite failure: older rich documents win).
- Monitoring products are free or cheap and already cover "tell me when this page changes". Our added value must be the issuer-specific check (which notice, which date, which clause) and the approval step.
- Evidence on the India side is thin. Corrigenda and voided notices exist (see section 5), but no study measures how often students hold an outdated copy.
- Most benchmarks test parametric memory (DyKnow, FreshQA, EvolvingQA). Document-version benchmarks are few and small (VersionQA 100 questions in VersionRAG).

## 5. Benchmarks, datasets, code, legal and India sources

| Resource | URL | Licence / size | Notes |
|---|---|---|---|
| WikiContradict | https://huggingface.co/datasets/ibm/Wikipedia_contradict_benchmark | MIT; 253 instances | Two contradictory passages per question. |
| ConflictBank | https://github.com/zhaochen0110/conflictbank | Not checked; 553,117 QA | Synthetic evidence. |
| HoH | https://arxiv.org/abs/2503.04800 | Not checked; 96,124 QA, 219,463 docs | Dated current and historical docs. |
| VersionRAG / VersionQA | https://arxiv.org/abs/2510.08109 | Not checked; 100 questions, 34 versioned technical docs | Already known to us (version graph). Not re-researched. |
| FreshQA | https://arxiv.org/abs/2310.03214 | Licence not checked; 600 questions | Parametric freshness. Code link not verified. |
| legislation.gov.uk point-in-time and Akoma Ntoso | https://www.legislation.gov.uk/developer ; https://www.legislation.gov.uk/search/point-in-time | Open Government Licence (not checked) | Point-in-time search covers revised primary legislation after 01/02/1991. AKN via /data.akn. No confirmed dated-AKN URL pattern. Akoma Ntoso is not native to UK law; the primary format is CLML. |
| eCFR versioner API | https://www.ecfr.gov/api/versioner/v1 | US public domain (not checked) | Versions list per title, with amendment_date, issue_date, removed flags. Amendments appear about 2 business days after effective date. History from Jan 2017 (third-party claim). |
| Bitemporal SQL | SQL:2011 (valid time: PERIOD FOR; system time: WITH SYSTEM VERSIONING) | Standard, not opened | Implemented in SQL Server 2016 (system-versioned), MariaDB 10.3, SAP HANA 2.0 SP03, DB2 (business time and system time). One product's full bitemporal support not confirmed. |
| India gazette corrigenda, 2026 | https://egazette.gov.in/WriteReadData/2026/273892.pdf (and others) | Public | Search results show corrigenda that amend, or declare null and void, earlier notifications. Example: CBDT notice treating G.S.R. 1016(E) dated 27 Nov 2026 as void. Central Excise corrigendum changed a rate from 18.5% to 12% in Notification 06/2026 (caclubindia, secondary). PDFs not opened. |

Legal "point-in-time" APIs answer "what did the law say on date X". They do not answer "which copy did this student hold" or "was this notice replaced in part". So they are a model for the data structure, not a finished tool.

## 6. Research gap

Searches run (all 28 Dec 2026):
- Claim (a) and (b): WebSearch on "unstable reasoning" plus cutoff; "Don't Pick a Winner" prior; then fetch of both arXiv or ACL pages.
- Claim (c): WebSearch "LLM blends old and new values ... GPT Gemini"; "GPT-4o Gemini mixes old and new values when two versions are provided". Neither found a GPT or Gemini test of blended values. Not found after 3+ searches.
- Two-document conflict: WebSearch on "two document versions with different dates" (found Re3, FRESCO, Stale-Document Poisoning, Javadi et al.); Consensus "conflicting documents with different dates"; Consensus "knowledge conflicts between two retrieved documents ... newer evidence" (found Jin et al., Fang et al.).
- Unprompted outdated-context detection: WebSearch "detect unprompted outdated document awareness". Found NewsEdits 2.0 (arXiv 2411.18811), which states abstention as a goal but the snippet gives no results. Not found: a study that measures unprompted flagging of stale context.
- Legal: Akoma Ntoso and legislation.gov.uk search; eCFR versioner search. Dated AKN URL pattern not verified.
- India: 2026 gazette corrigenda search. No study of revised-notice conflicts found.
- Monitoring products: Google AI Mode, ChatGPT Scheduled Tasks, Visualping searches. Trigger rules for "meaningful change" not found in any product.
- Partial supersession and withdrawal of a change: not searched in depth. Only the Re3 snippet mentions withdrawn preprint (2509.01306). Not confirmed.
- Search engine staleness: one search. Seer (2026, vendor blog, 7,683 pages) and Ahrefs (2025, 17M citations) cover citation freshness, not factual staleness. No independent audit found.
- Consensus: 4 searches, page_size 3 (plan limit). Consensus rate limit not hit.

## 7. Top 5 things the lead researcher must open personally

1. https://aclanthology.org/2026.findings-acl.103/ (PDF). Check the exact model list, the number of facts, and whether any test uses two context documents. This decides claim (a).
2. https://arxiv.org/abs/2610.36169 (full text). Confirm the "prior" is a user-set number, and whether any experiment uses dated documents. This decides claim (b).
3. https://arxiv.org/abs/2609.31342 (full PDF). Confirm 317 reversals, 12 models, and the applicability-date result per model. Best fit to the design.
4. https://arxiv.org/abs/2506.07270 (full PDF). Get numbers for the "multiple versions in context" claim, and which models.
5. https://aclanthology.org/2026.acl-long.1180.pdf (Re3). Check Re2 Bench size, the conflict-aware recency filter, and the withdrawal status of arXiv 2509.01306.

Known sources not re-researched (per brief): 2510.08109, 2610.10265, 2611.01311, 2608.08512, LedgerRAG, INDIACom 2026 ledger, GST Press, Consensus retraction handling.
