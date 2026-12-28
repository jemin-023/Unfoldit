# Direction 5: Memory under interference and evolving facts

Scout notes. Tags: [P] arXiv only, [PR] peer reviewed with venue, [A] abstract only, [SNIPPET] search snippet, not opened.
Date of search: 28 Dec 2026.

## 1. Claims in the brief, checked

| claim | primary source | what it really says | verdict |
|---|---|---|---|
| (a) MINTEval: 27.9% average accuracy across seven memory systems, falling as intervening updates increase | arxiv.org/abs/2605.18565 (abstract); arxiv.org/html/2605.18565 Sec 3.2 and Table 4; github.com/amy-hyunji/MINTEval | Abstract says "avg. 27.9% accuracy" across all systems, and that accuracy degrades "as the number of intervening updates increases". Section 3.2 of the same paper says "27.7% average accuracy across the six evaluated systems". The Table 4 overall numbers I read (Full Context 21.0, BaseRAG 29.5, HippoRAG 32.3, AtomMem 22.1, Mem-alpha 28.0, MemAgent 33.4) average 27.7 over six. Adding SimpleMem (30.3, reported in text with Gemini models) gives 28.1 over seven. So 27.9 does not match either count from the numbers I could read. The GitHub page lists six baselines. Accuracy by number of updates is not given in text; Figure 3 plots it by lookback distance on Wiki Revisions only. | **Needs condition.** Use "27.7% over six systems" unless the PDF table says otherwise. The "falls with more updates" trend is stated in text, but I could not see the numbers. Benchmark: 15.6k QA pairs, contexts average 138.8k tokens (up to 1.8M). |
| (b) LongMemEval: commercial assistants and long-context models lose about 30% accuracy over sustained interactions, including knowledge updates | arxiv.org/abs/2410.10813 (abstract); arxiv.org/html/2410.10813v2 Sec 3.4, Fig 3 | Abstract: "commercial chat assistants and long-context LLMs showing a 30% accuracy drop on memorizing information across sustained interactions". The 30% is a relative drop, (Oracle minus S) / Oracle. GPT-4o: 0.870 to 0.606 (30.3%). Commercial assistants were tested on only 97 questions with a 3 to 6 session history: ChatGPT (GPT-4o) 0.577 vs 0.918 offline, a 37% relative drop; Coze (GPT-4o) 0.330. The intro gives a range of "30%~60%". No per-ability breakdown for knowledge update was found for these systems. | **Wrong as written** for "including knowledge updates". The 30% is over all abilities, relative, and measured on the LongMemEval_S setup. Per-type numbers for these systems are in the full paper; I did not confirm them. |
| (c) "A chatbot's context window is not a memory system" | Official help pages (section 3 below) | Not a measurable claim. Product docs show that ChatGPT, Claude and Gemini each keep some form of stored memory separate from the chat window. Claude's help centre says outdated lines are moved under a "History" heading and kept up to 30 days. OpenAI and Google docs do not say whether old values are kept. No vendor doc or independent test I found checks a superseded fact. For short histories, full context does well (ConvoMem: 70 to 82% on the first 150 conversations; MemDelta: full-context GPT-4o-mini 49.8% vs verbatim RAG 47.2%, p = 0.34). So the claim is true for long, changing histories, not for short ones. | **Needs condition.** The fair version: no product exposes "value of X as of date D". Test that directly. |

Side checks:
- Zep's LongMemEval knowledge-update row (Table 3 of arXiv 2501.13956): gpt-4o-mini full-context 76.9 vs Zep 74.4 (Zep lower); gpt-4o full-context 78.2 vs Zep 83.3. Zep is not uniformly better on this type. The abstract's "up to 18.5%" is an overall figure over several baselines.
- Zep and Mem0 LoCoMo numbers are disputed by each other, and by an independent audit (section 4). No score in that dispute has been independently reproduced (search result summary; not verified in primary sources).

## 2. Best sources

| title | URL | year | tag | one-line finding with numbers | why it matters here |
|---|---|---|---|---|---|
| MINTEval: Evaluating Memory under Multi-Target Interference in Long-Horizon Agent Systems | https://arxiv.org/abs/2605.18565 | 2026 | [P] (NeurIPS 2026 per a community post, not checked) | 27.9% avg (abstract), 27.7% over six (Sec 3.2). Four domains, 15.6k QA. | Closest match to "updates interfere with old facts". Needs the PDF table to settle the average. |
| MINTEval code | https://github.com/amy-hyunji/MINTEval | 2026 | [A] | Six baselines (Full-Context, BaseRAG, HippoRAG, MemAgent, AtomMem, Mem-alpha). Data on Hugging Face at dinobby/MINTEval. No licence stated. | Reusable test set. Check the licence before use. |
| LongMemEval | https://arxiv.org/abs/2410.10813 | 2024 | [P] and [PR] ICLR 2025 | 500 questions, five abilities incl. knowledge update. Commercial assistants 0.58 (ChatGPT GPT-4o) vs 0.92 offline. Long-context drop 30 to 66% relative. | The main test with a knowledge-update type. |
| LongMemEval code and data | https://github.com/xiaowu0162/LongMemEval | 2024 to 2025 | [A] | MIT licence. Three variants of 500 each: S (about 115k tokens), M (about 500 sessions), oracle. Sept 2025 note: history sessions cleaned "to prevent interference on answer correctness". | Scores before and after that cleanup may not be comparable. |
| LongMemEval-V2 | https://arxiv.org/pdf/2605.12493 | 2026 | [P] (ICML 2026 listed) | 451 questions on agent trajectories, histories of 25M to 115M tokens. Frontier LLMs at most 14.1% without trajectory evidence. AgentRunbook-C (files plus coding agent) 74.9% on Small. | Newer, about agent experience rather than user facts. Not a superseded-value test. |
| Zep: Temporal Knowledge Graph Architecture for Agent Memory | https://arxiv.org/abs/2501.13956 | 2025 | [P] | Two timelines (event time T, ingestion time T'). Contradicted edges are invalidated, not deleted. LongMemEval gpt-4o: full-context 60.2%, Zep 71.2%. Knowledge update gpt-4o 78.2 vs 83.3, gpt-4o-mini 76.9 vs 74.4. DMR 94.8 vs MemGPT 93.4. | The best primary source for bitemporal memory. Vendor paper. Its own text says DMR is inadequate. |
| Graphiti | https://github.com/getzep/graphiti | 2024 to 2026 | [SNIPPET] | Open-source temporal context graph library behind Zep. | Open code for the bitemporal approach. |
| Mem0: Production-Ready AI Agents with Scalable Long-Term Memory | https://arxiv.org/abs/2504.19413 | 2025 | [A] | Claims 91% lower p95 latency and over 90% token saving vs full context. Accuracy table not read. | Vendor paper. Efficiency claim is the main one. |
| Evaluating Memory in LLM Agents via Incremental Multi-Turn Interactions (MemoryAgentBench) | https://consensus.app/papers/details/w:4d639c2b-d812-491d-9fcb-13f92a9a4a69/ | 2026 | [PR] ICLR 2026 (per Consensus) | Four competencies: accurate retrieval, test-time learning, long-range understanding, selective forgetting. Current methods fall short on all four. | The only benchmark I found that names "selective forgetting" as a competency. Check the arXiv URL. |
| Evo-Memory | https://consensus.app/papers/details/w:1c7547d0-6c69-4e52-b14b-35163daf2bb9/ | 2025 | [SNIPPET] | Streaming benchmark, over ten memory modules, ReMem pipeline. | Tests memory across task streams. |
| MemBench | https://consensus.app/papers/details/w:8776d475-a376-4f98-8dd7-5ccc30bc6c40/ | 2025 | [PR] ACL Findings (per Consensus) | Factual and reflective memory, participation and observation scenarios. | Adds an effectiveness and efficiency view. |
| A-Mem: Agentic Memory for LLM Agents | https://consensus.app/papers/details/w:6a4eae32-da2c-4ae8-98f2-e4f3d371b1f9/ | 2025 | [SNIPPET] (NeurIPS 2025 per Consensus; 2134 citations) | Zettelkasten-style notes; new memories can update old notes. | Note that "memory evolution" here means rewriting old notes, which overwrites history. |
| MemStrata: Temporal Validity in Retrieval Memory | https://arxiv.org/abs/2606.26511 | 2026 | [P] single author | Deterministic (subject, relation, object) supersession. RAG serves stale values 15 to 40%; MemStrata about 0%. Evolving-knowledge accuracy 0.95 to 1.00 vs RAG 0.20 to 0.47. Embedding cosine separates contradicted from duplicate facts at AUROC 0.59. | The most direct support for a typed, dated store. Baselines are RAG only, no plain SQL baseline. Self-run. |
| Engram: Less Context, More Accuracy (bi-temporal memory engine) | https://arxiv.org/abs/2606.09900 | 2026 | [P] single author | LongMemEval_S, 500 questions: 83.6% (lean retrieval, 9.6k tokens) vs 73.2% full context (79k tokens). Knowledge update 87.5% (secondary read; not checked in the paper). Invalidate, never delete. | Strong result for the point-in-time "as-of" filter. Author ran own harness and judge. Needs a rerun. |
| MemDelta: Controlled Baselines and Hidden Confounds in Agent Memory Evaluation | https://consensus.app/papers/details/w:180690dd-fcc7-43d7-ac20-c9408ed686c7/ | 2026 | [SNIPPET] | LongMemEval_S: verbatim RAG 47.2 vs full-context 49.8 (GPT-4o-mini, p = 0.34). Swapping only the embedding shifts accuracy by 6.2 pp. Agent self-memory 42% vs basic retrieval 47%. | Warns that vendor gains often come from the harness, not the design. |
| Ground Truth First: A Longitudinal Evaluation Instrument for Agent Memory | https://arxiv.org/abs/2607.21962 | 2026 | [P] single author | Synthetic corpus, about 380 questions, 15 types, per-fact validity intervals and as-of-date questions. "Backend rankings invert with history length." | Closest to a benchmark for "what did we believe on date X". Synthetic and single author. |
| MERIT: Persistent Memory Changes the Actions and Costs of Tool-Using Agents | https://arxiv.org/abs/2609.05441 | 2026 | [A] | 98,590 episodes. Updated facts: similarity retrieval 0.37 to 0.92; fact store plus LLM summarisation 0.80 to 1.00. 73% of failures were actions on the stale value although the current value was in context. Implicit updates: similarity 0.29 to 0.39. | Strongest evidence that stale-value errors are about reading, not retrieval. Supports a typed store. |
| ConvoMem benchmark | https://consensus.app/papers/details/w:e2c5ccfe-0e2e-44ea-bca1-9bf3e8553874/ | 2025 | [SNIPPET] | 75,336 QA pairs incl. temporal changes. Full context 70 to 82% on hard cases; Mem0 30 to 45% under 150 conversations. Long context best up to about 30 conversations. | Evidence against memory systems for small histories, like a student's notice archive. |
| Zep vs Mem0 LoCoMo dispute | https://afx-team.github.io/hebb-mind/benchmarks/locomo/vs-mem0.html | 2025 to 2026 | [SNIPPET] (third-party page) | Zep first reported about 84%, Mem0 re-run 58.4%, Zep correction 75.1%. Full-context about 73% vs Mem0 graph about 68%. | Interested parties on both sides. Use only to show that numbers depend on harness. |
| Penfield Labs LoCoMo audit | https://penfieldlabs.substack.com/p/we-audited-locomo-64-of-the-answer | 2026 | [A] (interested party: sells a memory product) | 99 score-corrupting errors in 1,540 questions (6.4%). Judge accepts about 63% of deliberately wrong answers, 89% of specific factual errors caught. | Strong critique of LoCoMo. Check the repo, below. |
| dial481/locomo-audit | https://github.com/dial481/locomo-audit | 2026 | [SNIPPET] | 156 issues: 99 score-corrupting, 57 citation-only. Overall score 92.32% vs 93.57% ceiling. | Open audit data. I did not open the repo. |
| Mnemosyne | https://arxiv.org/pdf/2510.08601 | 2025 | [SNIPPET] | Manual review: several LoCoMo gold answers wrong; system gave valid answers the judge marked wrong. | Independent confirmation of answer-key errors. |
| MemPoison | https://consensus.app/papers/details/w:934ea3f6-ac07-4af5-a8c7-1be4170d3532/ | 2026 | [SNIPPET] | 1,227 cases, three injection channels. Write-time consistency checks stop direct attacks (L1) but not compound (L2) or dormant (L3) ones. | Poisoning evidence for a memory that stores facts from scanned notices. |
| Hidden in Memory: Sleeper Memory Poisoning | https://consensus.app/papers/details/w:4b0af57b-6238-40c9-ab44-37667a1d3d41/ | 2026 | [SNIPPET] | Poisoned memories written up to 99.8% (GPT-5.5), attacker actions in 60 to 89% of successful retrievals. | Shows a document can plant a memory later. Relevant to any app that reads notices from the web. |
| Crypto-erasure in hash-linked audit logs | https://consensus.app/papers/details/w:87b6ba7a-bb52-4d8f-b04b-88e5dec45c4d/ | 2026 | [SNIPPET] (unpublished draft) | Append-only logs and erasure conflict in naive form; per-subject encryption resolves it with limits. | Shows the erasure vs history trade-off has known engineering answers. |
| A ledger that can forget | https://consensus.app/papers/details/w:2f76f82e-c812-4234-a3c3-8569f51f9fb9/ | 2026 | [SNIPPET] (Zenodo, design proposal) | Two-plane ledger: commitments keyed by subject, contents encrypted per subject and memory. Erasure receipt. GDPR Art. 17 framing. | Closest to a design for erasure plus history. Legal readings are hypotheses. |
| Provenance-preserving scientific claim ledger | https://consensus.app/papers/details/w:bde10e7a-e10d-4456-a01c-9a5248bacb61/ | 2026 | [SNIPPET] (Zenodo) | Bitemporal non-erasure semantics (Snodgrass 1999; SQL:2011) plus event sourcing for corrected claims. | Same pattern as ours applied to claims. |
| Bitemporal databases: PRISMA review | https://consensus.app/papers/details/w:acbded19-128d-44bf-82c1-07605de56373/ | 2026 | [SNIPPET] (journal, 54 papers) | Valid time and transaction time; SQL:2011 standard. Gaps: limited industrial validation, AI integration underdeveloped. | Shows bitemporal SQL is a standard, mature technology. |
| MemFail: Stress-Testing Failure Modes of LLM Memory Systems | https://arxiv.org/abs/2605.26667 | 2026 | [A] (EMNLP Findings 2026) | Diagnostic: summarisation, storage, retrieval failure. Five adversarial datasets. No aggregate numbers on the abstract page. | Argues that aggregate QA accuracy hides the failure mode. |

## 3. What ChatGPT, Gemini, Claude and others ship (official docs)

- **ChatGPT.** Official FAQ (help.openai.com/en/articles/8590148-memory-faq): "Saved memories are stored separately from chat history." Chat-history memory "can change as ChatGPT updates what is most useful". Users can say a memory is "incorrect or outdated", or edit it. The page does not say whether an edit overwrites the old text or is logged. It mentions "version history" in some plans, without explaining it. Deleting a chat does not delete a saved memory. Temporary chats do not use or create memories. [Official, read 28 Dec 2026.]
- **Claude.** Official article 11817273 "How does Claude's memory work" (support.claude.com/en/articles/11817273-how-does-claude-s-memory-work). Current version saves "individual topics as you chat", not a summary. During background review, Claude "moves outdated lines under a History heading in the same note." Removed lines are "kept for up to 30 days." Direct corrections: the page does not say if the old fact is archived. Projects have their own memory space. Health and beliefs are not stored by default. Legacy version: a summary refreshed every 24 hours. Syracuse IT says a running summary; the Help Centre is the better source. [Official.]
- **Gemini.** Official support page 16598469 "Get personalisation with memory of your past Gemini chats" (support.google.com/gemini/answer/16598469). Saved info for facts you ask it to remember (late 2024). Personal context or memory from past chats (Aug 2025). The official page does not say whether outdated facts are replaced or kept, or whether history is viewable. The default setting is not stated on the official page (press reports say on). The rename to "memory" is from a third-party source only.
- **Others.** Zep/Graphiti (open source, bitemporal), Mem0 (vendor, LoCoMo and LongMemEval claims), Letta/MemGPT (tiered memory; not read), A-Mem (rewrites old notes, which overwrites history).

Key point: none of the three official docs says it keeps a queryable history of past values by date. Claude keeps a short-term "History" section. None answers "what was the deadline as of date D".

## 4. Evidence against this direction

- A typed dated table already gives correct stale-value handling for single-valued facts. Vendor papers (Zep, Engram, MemStrata) use the same pattern and report gains over vector RAG. None compares to a plain SQL table with valid-from and valid-to columns. That is the missing baseline.
- Full context beats or matches many memory systems on small histories: ConvoMem (70 to 82% vs Mem0 30 to 45% under 150 conversations), MemDelta (verbatim RAG 47.2 vs full context 49.8, p = 0.34), Zep's own DMR note that full-context baselines are strong on it.
- Harness effects are large: MemDelta swaps one embedding model and shifts accuracy 6.2 pp; Zep/Mem0 LoCoMo numbers range from 58% to 84% for the same system; the LongMemEval cleanup changed history sessions.
- LoCoMo has about 6.4% wrong gold answers and a lenient judge (Penfield, Mnemosyne). Most published memory numbers use it. Treat LoCoMo rankings as unreliable.
- Engram, MemStrata, MERIT and Ground Truth First are single-author preprints, mostly self-run. Their numbers need replication.
- Zep itself says its DMR benchmark is inadequate, and that community updates need periodic refresh.
- Vendor claims for ChatGPT, Claude and Gemini memory are not tested on superseded facts in any paper I found. The lack of evidence cuts both ways.

## 5. Benchmarks, datasets, code

| name | URL | licence | size |
|---|---|---|---|
| LongMemEval (data and code) | https://github.com/xiaowu0162/LongMemEval | MIT | 500 questions x 3 variants (S about 115k tokens, M about 500 sessions, oracle) |
| MINTEval | https://github.com/amy-hyunji/MINTEval (data: huggingface dinobby/MINTEval) | not stated | 15.6k QA; 4 domains; contexts 138.8k avg, up to 1.8M tokens |
| LongMemEval-V2 | https://arxiv.org/pdf/2605.12493 (release promised) | not stated | 451 questions; 25M to 115M tokens |
| MemoryAgentBench | https://consensus.app/papers/details/w:4d639c2b-d812-491d-9fcb-13f92a9a4a69/ (arXiv link not checked) | not checked | not checked |
| Ground Truth First (synthetic, as-of-date sets) | https://arxiv.org/abs/2607.21962 | not checked | about 380 questions, 15 types |
| LoCoMo audit | https://github.com/dial481/locomo-audit | not checked | 1,540 non-adversarial questions |
| MemDelta (protocol) | consensus record above | not checked | LongMemEval_S, 500 questions |
| ValidityMem-530 (named in a search result; not opened) | not found in my search | not checked | 530 queries, 1,936 memory objects, labels current/superseded/expired |

Gap: I found no public benchmark that asks for the superseded (past) value directly or asks "what was true on date X" for a product. ValidityMem-530 may do that; I did not open it.

## 6. Research gap

Searches (all run; none found a direct answer):
- Web: "MINTEval ... 27.9%"; "LongMemEval ... knowledge update accuracy drop"; "Zep Graphiti bitemporal arXiv"; "LoCoMo criticism"; "Zep Mem0 LoCoMo dispute"; "ChatGPT memory official help"; "Claude memory help center"; "Gemini personal context support"; "LongMemEval-V2"; "superseded value as-of date evaluation"; "Mem0 arXiv full-context comparison"; "DPDP Act right to erasure"; "Engram bi-temporal LongMemEval"; "Penfield LoCoMo audit"; "Zep LongMemEval knowledge-update reproduction".
- Consensus: "memory benchmark evolving facts"; "simple baselines beat memory systems"; "bitemporal vs event sourcing"; "memory poisoning"; "A-Mem Letta MemGPT LoCoMo"; "crypto-shredding append-only erasure".

Not found:
- A plain SQL or dated-table baseline on LongMemEval or MINTEval knowledge-update items. NOT FOUND after 3 searches.
- Per-update-count accuracy numbers for MINTEval in text. NOT FOUND in HTML (Figure 3 only).
- Per-system knowledge-update scores for ChatGPT or Gemini in LongMemEval. NOT FOUND in abstract or first 100k characters of HTML.
- Independent reproduction of Zep's LongMemEval numbers. NOT FOUND after 3 searches.
- Any test of ChatGPT, Claude or Gemini memory on superseded facts in a paper. NOT FOUND after 3 searches.
- Indian legal text of DPDP Act sections 8(7), 12(3). NOT VERIFIED: the India Code and MeitY PDFs returned 403 or binary; secondary sources only.

## 7. Answer to the key question

Does a plain typed, dated table already solve stale facts such as deadlines? For single-valued, schema-known facts, largely yes. The pattern is old: SQL:2011 standard bitemporal tables (Snodgrass 1999; Johnston 2014). Current memory papers that work on this (MemStrata, Engram, Zep) all use a valid-time and transaction-time store with invalidation instead of deletion. MERIT finds the errors are reading errors, not retrieval errors, which argues for a store with a deterministic "current value" rule, not a vector index. So the storage and as-of query is an engineering choice.

What is still research or product work:
1. Deciding that a new notice supersedes an old one (issuer, scope, date, amended clause). This is extraction and a domain rule, not memory.
2. Reading scanned notices reliably before storage. Memory papers all assume clean text.
3. A test that no published benchmark covers: given a changed deadline, does the app answer "as of" correctly and show the old value on request?

Suggested engineering spec for the lead to consider (not tested): table notice_fact(issuer, notice_id, subject, attribute, value, valid_from, valid_to, recorded_at, source_url, superseded_by). Rule: one open row per (issuer, subject, attribute). Query: WHERE valid_from <= D AND (valid_to IS NULL OR valid_to > D) AND recorded_at <= T. Erasure: per-subject encryption of value columns, keeping the row shell (see the ledger proposal above). DPDP erasure must be checked against section 12(3) and 8(7) text before any claim.

## 8. Top 5 things the lead researcher must open personally

1. MINTEval PDF, Table 4 and Section 3.2: decide 27.9 vs 27.7, and find the per-update-count numbers. https://arxiv.org/pdf/2605.18565
2. LongMemEval PDF, per-ability tables for ChatGPT and Coze, and the exact 30% sentence: https://arxiv.org/pdf/2410.10813
3. Claude help article 11817273 (History heading, 30 days), and the OpenAI FAQ "version history" line, to confirm what a corrected fact leaves behind: https://support.claude.com/en/articles/11817273-how-does-claude-s-memory-work and https://help.openai.com/en/articles/8590148-memory-faq
4. MemStrata (arXiv 2606.26511) and Engram (arXiv 2606.09900): check whether either compares with a plain dated SQL table. If not, that is the experiment to run. Both are single-author.
5. DPDP Act 2023 text, sections 8(7) and 12(3), from indiacode.gov.in or the Gazette. Not verified here.

Word count: about 2,400.
