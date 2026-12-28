# Direction 9: Closed-loop verification (hypothesis, experiment, validation on a document)

> **CORRECTION by the lead, 28 Dec 2026:** claim (a) is REAL. It is CellForge (arXiv 2508.02276), three blinded biology experts. See 09_analysis.md.

Scout notes, 28 Dec 2026. Tags: [A] abstract opened, [SNIPPET] search snippet only, [P] arXiv only, [PR] peer reviewed.

Searches run: 14 web searches, 3 Consensus searches (Consensus returns 3 per call on this plan; rate limit not hit).

## 1. Claims in the brief, checked

| Claim | Primary source | What it really says | Verdict |
|---|---|---|---|
| (a) AI scientist paper: blind evaluators rated research plans as sounder than single-LLM or deep-research outputs (n, effect) | https://arxiv.org/abs/2512.23707 ("Training AI Co-Scientists Using Rubric Rewards", Goel et al.) [A] | Experts prefer plans from a finetuned Qwen3-30B-A3B "over the initial model for 70% of research goals". Only baseline is the initial model, not single-LLM or deep research. Evaluator count, blinding and p-value are not in the abstract. | Wrong as stated. Closest match, but baseline differs. |
| (a) same | https://arxiv.org/abs/2607.25881 ("AI's Capability in ... Physics, Astrophysics, and Cosmology II: Project Planning and Proposal Evaluation") [A] | Blind evaluation. 4 expert reviewers, 32 proposals (8 projects x 1 human + 3 LLMs: ChatGPT, Claude, DeepSeek). AI reviewers scored AI proposals "about one point higher" on a 5-point scale. Human reviewers: similar scores. No deep research arm. | Not found as stated. Closest blind study, different baseline. |
| (a) soundness wording | 2512.23707 search snippet [SNIPPET] | Snippet says plans judged "sounder" and more useful to graduate students, with p < 0.01. Not confirmed in the full text. | Needs full PDF check. |
| (b) "ChatGPT/Gemini do open-loop retrieval: search, read, answer" | OpenAI help: https://help.openai.com/en/articles/10500283-deep-research [SNIPPET] ; Gemini API docs: https://ai.google.dev/gemini-api/docs/deep-research [SNIPPET] | Deep research asks clarifying questions and shows a research plan the user can edit before it starts. Gemini has a collaborative planning preview (model named deep-research-preview-04-2026). Neither product checks its own claims against a hypothesis after search. So the answer step is open loop; the planning step is a human-approved loop. | Needs condition. Right for the answer stage, wrong for the planning stage. |
| (b) RL-trained multi-step search | Search-R1, https://arxiv.org/abs/2503.09516 (COLM 2025) [SNIPPET] | RL with outcome-only reward teaches interleaved search. Gains about 10 to 26% over baselines on 7 QA sets (versions differ: v5 says 24% and 20%). Authors say it was unclear whether outcome reward alone teaches good search. | Confirmed that such models exist. |
| (c) number of hypotheses resolved is a used metric | POPPER https://arxiv.org/abs/2502.09858 [A]; EXP-Bench https://arxiv.org/abs/2505.24785 [SNIPPET]; ResearchGym https://arxiv.org/html/2602.15112v1 [SNIPPET] | None of the three counts resolved hypotheses. POPPER reports Type-I error control, power and 10x time reduction. EXP-Bench scores phases (design, implementation, execution, conclusion). ResearchGym reports 1 of 15 evaluations (6.7%) beat the baseline. Google Co-Scientist ranks by Elo. | Not found after 3+ searches. Use error control, power, time per validated hypothesis instead. |

## 2. Best sources

| Title | URL | Year | Tag | Finding (numbers) | Why it matters |
|---|---|---|---|---|---|
| Automated Hypothesis Validation with Agentic Sequential Falsifications (POPPER) | https://arxiv.org/abs/2502.09858 | 2025 (ICML 2025 per search) | [A] [PR] | Agents design falsification tests; sequential e-value test; 6 domains; comparable to human scientists on complex biology hypotheses, about 10x faster. Abstract quote: "Popper delivers robust error control, high power, and scalability." | Closest working model of hypothesis-experiment-validation on documents and data. Code: github.com/snap-stanford/POPPER |
| HALT: Verification-Aware Stopping for Retrieval-Augmented Search Agents | https://arxiv.org/abs/2608.02009 | 2026 (Findings of EMNLP 2026) | [A] [PR] | Stops search when evidence covers each required claim, not on model confidence. Abstract gives no accuracy or cost numbers. Abstains when coverage cannot be verified. | Direct answer to "when to stop searching". Needs the full paper for numbers. |
| AutoSearch: Adaptive Search Depth for Agentic RAG via RL | https://consensus.app/papers/details/w:c20f230d-e9f0-4e44-a338-1aadb5848bbd | 2026 (ACL Findings) | [SNIPPET] | Rewards reaching the minimal sufficient search depth, using self-generated intermediate answers. Penalises over-search. | Shows over-search is a known cost. |
| To Search or Not to Search: Aligning the Decision Boundary of Deep Search Agents | https://consensus.app/papers/details/w:440efaec-4abb-4f3f-8bda-9b6e006b50ef | 2026 (WWW) | [SNIPPET] | Outcome-only training causes over-search and under-search. Causal-intervention diagnosis, then preference tuning. | Evidence that agents do not know when they have enough. |
| Diagnosing Search Behavior and Failure Modes in Long-Horizon Search Agents | https://consensus.app/papers/details/w:3b738106-0068-4368-8471-d6fe81c5d9f7 | 2026 [P] | [SNIPPET] | Search effort and answer quality only weakly aligned. Useful evidence appears early; agents keep searching with low-yield steps. Accuracy tracks retrieval recall more than search count. | Supports a stopping rule based on evidence sufficiency. |
| Detecting and Correcting Reference Hallucinations in Commercial LLMs and Deep Research Agents | https://arxiv.org/abs/2604.03173 (Rao, Wong, Callison-Burch) | 2026 | [A] [P] | Hallucinated URLs 3 to 13%; non-resolving URLs 5 to 18%. 10 models and agents on DRBench (53,090 URLs); 3 models on ExpertQA (168,021 URLs). Deep research agents make more citations and hallucinate URLs at higher rates. | Citation error baseline for a document-checking app. |
| DeepTRACE: Auditing Deep Research AI Systems | https://arxiv.org/abs/2509.04499 (ICLR 2026 poster per search) | 2025 | [A] [P] | Citation accuracy 40 to 80% across systems; large fractions of statements unsupported by own sources. Deep research configs "can attain high citation thoroughness". | Shows deep research products fail the loop's check step. |
| Who is the Agent to Blame? Localizing Faithfulness and Citation Mistakes in Agentic Deep Research | https://arxiv.org/pdf/2608.24306 | 2026 | [SNIPPET] | Per-agent error localisation on 20 DeepResearch Bench examples. Small sample. | Shows where in the loop errors arise. |
| Large Language Models Cannot Self-Correct Reasoning Yet | https://arxiv.org/abs/2310.01798 (ICLR 2024) | 2024 | [A] [PR] | Without external feedback, self-correction often lowers accuracy. Authors say use external feedback such as search or calculators. | Core argument: the verifier must be external (documents, office, calendar). |
| Value of Information: A Framework for Human-Agent Communication | https://arxiv.org/abs/2601.06407 (Dong et al.; ACL 2026 per search) | 2026 | [SNIPPET] | Scores a question by expected utility gain minus user cost. Matches or beats tuned baselines on 20 Questions, medical diagnosis, flight booking, e-commerce. | Gives a stop-or-ask rule for the app. |
| ELICITBENCH | https://aclanthology.org/2026.aacl-long.174.pdf (AACL 2026) | 2026 | [SNIPPET] | 1,387 travel and housing scenarios. Search-result-aware prompt raises task success from 21.7% to 57.6% on Gemini; unguided agents ask questions but gain little value. | Benchmark for asking the right next question. |
| Timing of clarification (over 6,000 runs) | https://arxiv.org/html/2605.07937 | 2026 | [SNIPPET] | Goal clarification loses almost all value after 10% of execution; input clarification keeps value longer. | When to ask a human matters. |
| Sufficient Context (Joren et al.) | https://arxiv.org/abs/2411.06037 (ICLR 2025 per search) | 2025 | [SNIPPET] | Classifies whether context is enough to answer. Used for abstention, not for stopping a search loop. | Sufficiency check baseline. |
| Stop-RAG: Value-Based Retrieval Control for Iterative RAG | https://arxiv.org/abs/2510.14337 (NeurIPS 2025 workshop per search) | 2025 | [SNIPPET] [P] | Value-based controller decides when to stop retrieving. | Alternative stopping method. |
| Complex Claim Verification with Evidence Retrieved in the Wild (Chen et al.) | https://consensus.app/papers/details/w:883828fb-5164-4982-ac72-949abfd18386 (NAACL 2024) | 2024 | [SNIPPET] [PR] | Five-stage pipeline: claim decomposition, raw retrieval, fine-grained evidence, claim-focused summary, veracity. Only pre-claim documents allowed. Human check: summaries do not hallucinate. | Closest published fact-checking pipeline with evidence planning. |
| Search-R1 | https://arxiv.org/abs/2503.09516 (COLM 2025) | 2025 | [SNIPPET] [PR] | RL teaches interleaved search with outcome reward. | Shows models are trained to search, not to verify. |
| Sound Agentic Science Requires Adversarial Experiments | https://arxiv.org/pdf/2604.22080 | 2026 | [SNIPPET] [P] | Argues for falsification-first evaluation of agent-made claims. | Design principle for the app. |
| FALSIFYBENCH (Wason 2-4-6 style) | https://consensus.app/papers/details/w:00dc4e71-ed9a-4332-b5f8-0e0177982dbe | 2026 | [SNIPPET] [P] | 12 LLMs. Negative testing is the main driver of success; reasoning models do better; no model near optimal. | Shows models confirm more than they falsify. |
| Co-Scientist (Google) | https://research.google/blog/accelerating-scientific-breakthroughs-with-an-ai-co-scientist/ ; Nature paper 2026 per DeepMind post | 2025 / 2026 | [SNIPPET] | Ranking by automated Elo. Expert review on 11 research goals. Wet-lab tests on a few hypotheses. Critics warn of closed loops that recycle old information. | Shows hypothesis loops with lab oracle; weak human evaluation. |
| Training AI Co-Scientists Using Rubric Rewards | https://arxiv.org/abs/2512.23707 | 2025 | [A] [P] | Experts prefer finetuned plans over initial model for 70% of goals. Expert approved 84% of auto-extracted rubrics. | Claim (a) closest match, wrong baseline. |
| AI's Capability ... II: Project Planning and Proposal Evaluation | https://arxiv.org/abs/2607.25881 | 2026 | [A] [P] | Blind review, 4 reviewers, 32 proposals, AI reviewers +1 point. | Shows AI reviewers may favour AI text. Risk for any self-check. |
| EXP-Bench | https://arxiv.org/abs/2505.24785 | 2025 | [SNIPPET] [P] | Scores hypothesis design, implementation, execution, analysis in phases. | Metric model for closed-loop evaluation. |
| ResearchGym | https://arxiv.org/html/2602.15112v1 | 2026 | [SNIPPET] [P] | Agent beats baseline in 1 of 15 evaluations (6.7%). Overconfidence in weak hypotheses. | Evidence against loops that claim success. |

## 3. What ChatGPT, Gemini, Claude and others already ship here

- **OpenAI deep research (ChatGPT):** asks clarifying questions, shows a research plan the user can edit before work starts, lets the user interrupt. Report has source links. Source: https://help.openai.com/en/articles/10500283-deep-research [SNIPPET]. Launch date not confirmed.
- **Gemini Deep Research:** Gemini Advanced launch in 2025 showed a multi-step plan for approval first (Engadget, [SNIPPET]). API has collaborative planning in preview: agent proposes a plan, developer revises or approves over turns. Source: https://ai.google.dev/gemini-api/docs/deep-research [SNIPPET].
- **Google Duplex in Gemini Tasks ("Call for me"):** Google Research blog, dated 20 Nov 2026 per the fetch: "This week, we launched Duplex in Tasks in Gemini App". Each call opens with an AI disclosure. Businesses can opt out in Google Business Profile or ask the caller to stop. Calls check stock, quotes, appointments with Google-verified US businesses [SNIPPET]. https://research.google/blog/how-google-duplex-evolved-to-also-call-businesses-for-you-in-gemini/ [A]. The post gives no accuracy figures.
- **Human approval before sending:** the pattern is "plan, then approve, then act". This is a human loop before the action, not an automatic verification after search.
- Not checked: Claude research features (not in scope of these searches), Microsoft Copilot Researcher, Perplexity Deep Research. Needs a follow-up pass.

## 4. Evidence against this direction

- Self-correction without external feedback fails (Huang et al., ICLR 2024). Loops need real external checks; a model checking itself is not enough.
- Over-search is common. Agents keep searching after evidence is enough (2026 papers above). More loops can mean more cost, not better answers.
- Citation error rates are high in deep research products (DeepTRACE 40 to 80% citation accuracy [A]; Rao et al. 3 to 13% hallucinated URLs [A]). These are for web products, which the app would compete with, so the gap is real but the numbers are from 2025 to 2026 snapshots.
- AI reviewers prefer AI text (2607.25881, +1 point). A closed loop judged by a model can flatter itself.
- Popper's 10x speed claim is for hypothesis validation on data, not for document checking or office replies. Do not transfer the number.
- The human office as oracle: not tested in any paper found. Response times (below) suggest it is slow. Phone and email response rates in India are not measured in an academic study found.
- Phone agents: Duplex-style calling is US-first. India availability of calling is not confirmed (see section 6). The fetched Google post names no countries.

## 5. Benchmarks, datasets, code

| Name | URL | Licence | Size |
|---|---|---|---|
| POPPER code | https://github.com/snap-stanford/POPPER | Not checked | 6 domains |
| Search-R1 code and checkpoints | https://github.com/PeterGriffinJin/Search-R1 | Not checked | 7 QA datasets |
| DeepTRACE | https://arxiv.org/abs/2509.04499 | Not checked | Several systems |
| Rao et al. reference-hallucination data | https://arxiv.org/abs/2604.03173 | Not checked | 53,090 + 168,021 URLs |
| ELICITBENCH | https://aclanthology.org/2026.aacl-long.174.pdf | Not checked | 1,387 scenarios |
| EXP-Bench | https://arxiv.org/abs/2505.24785 | Open source per search | Not checked |
| FALSIFYBENCH | https://consensus.app/papers/details/w:00dc4e71-ed9a-4332-b5f8-0e0177982dbe | Not checked | 12 LLMs |
| Complex claim verification pipeline (Chen et al.) | https://consensus.app/papers/details/w:883828fb-5164-4982-ac72-949abfd18386 | Not checked | ClaimDecomp dataset |

Licences were not opened. Check each repo before use.

## 6. Research gap

Searches with no usable result:
- "blind evaluators research plans deep research single LLM" (3 variants): no paper with a deep research arm found.
- "hypotheses resolved" metric (2 variants): none.
- Indian university RTI email response audit: none. Found MPs email study instead (The Wire, [SNIPPET]): 69 replies to 727 emails, 9.5%, about MPs, email only.
- Gemini calling availability in India: unconfirmed. Two sources conflict. One says India advanced features pending; another says Tasks is free in India. No Google statement found.
- Government response times, CPGRAMS (PIB, 2025 to 2026): Central ministries average disposal 15 days (DARPG report, Oct 2025, [SNIPPET]); 14 days in Aug 2026 report [SNIPPET]. State/UT governments 64 days (2025, [SNIPPET]). A second snippet gives 119 days for 2024-25 State/UT. The two numbers conflict. Prescribed timeline cut from 30 to 21 days on 23 Aug 2024 [SNIPPET].
- RTI: legal deadline 30 days; penalty Rs 250 per day of delay [SNIPPET]. IIT Guwahati thesis (Kotoky) models the chance of a reply within 30 days; abstract only partly read.

Not run: Consensus searches beyond 3 (brief asks for 4 to 6); Microsoft Copilot and Perplexity product docs; Indian phone-call agent startups.

## 7. Top 5 things the lead researcher must open personally

1. https://arxiv.org/pdf/2512.23707 (full PDF): evaluator count, blinding, baseline, p-value. Confirm whether "sounder" and p < 0.01 are in the paper.
2. https://arxiv.org/abs/2608.02009 (HALT): full numbers on search calls and cost, and the baseline list.
3. https://arxiv.org/abs/2604.03173 (Rao et al.): per-system rates for deep research agents (the abstract does not give them).
4. https://www.pib.gov.in (CPGRAMS monthly reports, e.g. static.pib.gov.in PDF doc2025915637301): check 15 days versus 64 or 119 days and the method.
5. https://help.openai.com/en/articles/10500283-deep-research and the Gemini deep research docs: confirm clarifying-question and plan behaviour, and the dates.
