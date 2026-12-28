# Direction 8: Behavioural signature (agent vs chatbot metrics)

> **CORRECTION by the lead, 28 Dec 2026:** the 38% against under 1% claim is REAL (HBR July 2026; arXiv 2606.07489: 38% against 0.8% of sessions, two Perplexity products). See 08_analysis.md.

Tags: [P] arXiv only, [PR] peer reviewed, [A] abstract or page read, [SNIPPET] search snippet or secondary summary only.
Note: several primary pages were not readable (HBR offline, SSRN 403, Zenodo timed out). Where a summarising tool read a page, that is noted.

## 1. Claims in the brief, checked

| Claim | Primary source | What it really says | Verdict |
|---|---|---|---|
| (a) HBR study: agent paused for permissions or clarifying questions in about 38% of sessions vs under 1% for a conversational assistant | hbr.org/2026/03/the-risks-of-letting-ai-direct-conversations (fetched: "Harvard Business Publishing has taken its systems offline ... security incident") | The HBR page could not be read. A March 2026 HBR piece on over-asking LLMs exists per search snippet, but no percentages were visible. No study with 38% vs under 1% was found. The 38% figure matches a different number: LHAW (arXiv 2602.10525, [P]) reports GPT-5.2 over-clarified in 38% of trials **where it asked** (denominator = trials where it asked). Secondary source: w.n14n.dev. | Not found. Likely conflation with the LHAW 38%. |
| (a) Underlying study: working paper with Perplexity, Microsoft or similar | arXiv 2606.07489 "How AI Agents Reshape Knowledge Work: Autonomy, Efficiency, and Scope" (Yang, Zyskowski, Yonack, Ma; read via ppc.land summary, not arXiv) | Perplexity-supplied production data. Not peer reviewed. n = 10,000 matched query pairs from 8,357 users; 25 interviews; 90 days (27 Feb to 27 May 2026). Products: Perplexity Search (baseline) vs Perplexity Computer (agent). Reports work per session (26 min vs 33 s), task time 269 to 36 min (self-reported model), next-turn dissatisfaction 1.3% vs 2.9%. **No permission or clarification pause metric.** | Not the source of the 38%. Useful as a vendor-run outcome/behaviour comparison. |
| (a) Anthropic context on pauses (closest real data) | anthropic.com/research/measuring-agent-autonomy (published 18 Feb 2026) [A, read via summariser] | Claude Code: 500k interactive sessions; 500k human interruptions and 500k turns for reason breakdown; late 2025 to early 2026. Claude's top stop reason: presenting a choice between approaches (35%). Humans' top interrupt reason: missing context or corrections (32%). Per-turn interrupt rate about 5% (new users) and 9% (experienced). New users auto-approve about 20% of sessions, over 40% by about 750 sessions. Internal human interventions per session fell 5.4 to 3.3. Public API: 998,481 sampled tool calls. Clarification requests rise with task complexity. **No "38% vs under 1%" comparison in the post.** Claude may ask unnecessary questions (Anthropic says so). Search snippet also says 13% of stops were for vague requests. | Not found as stated. Real data exist for Claude Code, not for a chatbot. |
| (b) "After Chat" defines a transition only when the agent has produced an artefact the person asked for | SSRN 7520019 (403, not opened); Zenodo 22943314 and 23126834 (timed out); search snippets only | Single author (Vadym Chernets), Sept 2026. Snippet: "A transition is counted only when an agent has made a file the user requested. Merely installing software is treated as an attempt." Four levels: chat, vendor-bounded agent environment, agent on own computer, multi-model orchestration. Conceptual; no measured n visible. | Confirmed by snippet only [SNIPPET]. Lead should read the full paper. Not a Perplexity/Microsoft paper. |
| (c) "A chatbot scores near zero by construction; metrics undefined for a chat interface" | Product docs and release notes (see section 3) | Plain chat with no file output will score near zero on an artefact metric by definition, so that part is true by construction. But the claim is wrong as a product statement: ChatGPT agent mode (July 2025), ChatGPT Work (Aug 2026 release note), Claude Cowork (announced 12 Jan 2026; creates PPTX, XLSX), and Gemini Deep Research with Canvas all produce artefacts. Behaviour metrics (pause rate, next-turn dissatisfaction, time to artefact) are defined for chat too. | Needs condition: holds for plain chat only. For agent modes the metric is defined and products can score above zero. |
| Brief's claim that the clarification-benchmark numbers exist | LHAW (arXiv 2602.10525) [P, opened] | 285 underspecified task variants from TheAgentCompany, SWE-Bench Pro, MCP-Atlas. Models and over/under-asking rates not in the abstract or content read. | Partly confirmed (benchmark exists); numbers are not in the abstract. |

## 2. Best sources

| Title | URL | Year | Tag | One-line finding | Why it matters here |
|---|---|---|---|---|---|
| Measuring AI agent autonomy in practice (Anthropic) | https://www.anthropic.com/research/measuring-agent-autonomy | 2026 | [A] | 500k Claude Code sessions; pause and interrupt rates; auto-approve 20% new users, >40% by 750 sessions | Best large-scale behaviour data on pausing vs humans interrupting. Vendor-run. |
| LHAW: Controllable Underspecification for Long-Horizon Tasks | https://arxiv.org/abs/2602.10525 | 2026 | [P] | 285 underspecified variants; measures detection of missing info | Clarification as a measurable behaviour. GPT-5.2 38% over-asking is in secondary summary only. |
| Holistic Agent Leaderboard (HAL) | https://arxiv.org/abs/2510.11977 | 2025 (ICLR 2026) | [PR] accepted, [A] | 21,730 rollouts, 9 models, 9 benchmarks, ~$40k; logs show agents searching for benchmark answers on HuggingFace | Cost plus log-inspection as behaviour evidence. |
| tau-bench | https://arxiv.org/abs/2406.12045 | 2024 | [P] [A] | Introduces pass^k (success on all k trials); pass^8 for gpt-4o retail below 25% | Standard reliability metric. Exact pass^1 and task counts not read (PDF unreadable). |
| Towards a Science of AI Agent Reliability | https://arxiv.org/pdf/2602.16666 | 2026 | [SNIPPET] | Experiments run on HAL harness | Reliability beyond accuracy. |
| ReliabilityBench | https://arxiv.org/html/2601.06112v1 | 2026 | [SNIPPET] | Extends pass^k with perturbation and fault tolerance | Notes tau-bench covers only consistency. |
| On the Reliability of Computer Use Agents | https://arxiv.org/pdf/2604.17849 | 2026 | [SNIPPET] | Paired tests over repeated runs | Statistical method for agent comparisons. |
| How AI Agents Reshape Knowledge Work (Perplexity-supplied) | https://arxiv.org/abs/2606.07489 | 2026 | [SNIPPET] (via ppc.land) | Agent 26 min autonomous work per session vs 33 s; dissatisfaction 1.3% vs 2.9% | Closest "agent vs assistant" behaviour comparison. Vendor data, not peer reviewed. |
| Field experiment: GitHub Copilot (Peng et al.) | not opened | 2023 | [SNIPPET] | Not verified here | Listed for lead to check. |
| Measuring the productivity impact of generative AI (Brynjolfsson, Li, Raymond) | https://www.nber.org/papers/w31161 | 2023/2025 | [PR] QJE 140(2) 889-942 (per snippet) | Support agents: about 14% more issues resolved per hour; 34% for novices. Snippet gives 5,179 agents (NBER) vs 5,172 (QJE text) | Outcome metric (issues per hour), not behaviour. |
| Navigating the Jagged Technological Frontier (Dell'Acqua et al.) | https://consensus.app/papers/details/w:88d7dd57-8222-4123-87a8-83526b351bfb/ | 2026 (Organization Science) | [PR] (Consensus abstract) | n = 758; 12.2% more tasks, 25.1% faster in frontier tasks; 19% less likely correct outside frontier | Shows the same tool helps and hurts depending on task. Outcome-based. |
| Collaborating with AI Agents: Field Experiments (Ju et al.) | https://consensus.app/papers/details/w:03bbf264-2805-4372-a94f-0602da91ee58/ | 2025 | [SNIPPET] (SSRN) | n = 2,234; human-AI teams 50% more ads per worker; field test on X (~5M impressions) | Field experiment with real outcome metrics (CTR, view time). |
| METR RCT: early-2025 AI and experienced open-source developers | https://arxiv.org/abs/2507.09089 | 2025 | [P] | 16 developers, 246 tasks; AI tasks 19% slower; developers believed 20% faster | Perception vs measured outcome gap. Strong evidence against self-report. |
| When combinations of humans and AI are useful (Vaccaro et al.) | https://consensus.app/papers/details/w:34516cde-fe23-49a9-897a-e6088f3e56ed/ | 2024 | [PR] Nature Human Behaviour | Meta-analysis of 106 studies, 370 effect sizes; human-AI combinations worse than best alone (g = -0.23); gains for content creation | Evidence that combination can underperform; supports outcome measurement. |
| Beyond Benchmarks: How Users Evaluate AI Chat Assistants | https://arxiv.org/html/2603.25220v1 | 2026 | [A] | 388 survey responses (237 per platform); self-reported satisfaction; no logs | Shows self-report is the common chatbot metric. Convenience sample. |
| When Should AI Agents Ask? Clarification Requests Under Limited Human Attention | https://arxiv.org/pdf/2610.41129 | 2026 | [P] | Metadata only; body could not be decoded | Lead should read the HTML version. |
| Ask Early, Ask Late, Ask Right | https://arxiv.org/pdf/2605.07937 | 2026 | [SNIPPET] | Timing of clarification in long-horizon agents | Clarification timing as a metric. |
| Ambig-SWE | https://arxiv.org/html/2502.13069v2 | 2025 | [SNIPPET] | SWE-Bench Verified with underspecified issues; agents query a simulated user | Benchmark for asking. |
| ClarifyMT-Bench | https://arxiv.org/html/2512.21120v1 | 2025 | [SNIPPET] | Multi-turn clarification, five-dimension ambiguity taxonomy, six simulated personas | Multi-turn asking behaviour. |
| QuestBench | https://arxiv.org/pdf/2503.22674 | 2025 | [SNIPPET] | Whether LLMs ask the right question in reasoning problems | Asking as a skill. |
| Judging the Judges: position bias | https://arxiv.org/html/2406.07791v1 | 2024 | [SNIPPET] | Position bias depends on answer quality gap; metrics for position consistency | LLM-judge validity. |
| Self-Preference Bias in LLM-as-a-Judge | https://arxiv.org/pdf/2410.21819 | 2024 | [SNIPPET] | Judges favour own outputs | Do not use the same model as judge. |
| Psychometric LLM-judge study (self-report vs behaviour gap) | https://arxiv.org/pdf/2606.09843 | 2026 | [SNIPPET] | Verbosity ratings r = .87 with length (LLM judges) vs .44 (humans) | Construct validity of LLM-judged metrics. |
| Adjust AI app trends 2026 | https://www.adjust.com/blog/ai-app-trends-2026/ | 2026 | [SNIPPET] | AI-app day-1 retention about 6.1%, day-30 about 0.7% | Retention benchmark for AI apps (vendor, blended). |

## 3. What ChatGPT, Gemini, Claude and others already ship

- ChatGPT agent mode: launched July 2025, Pro/Plus/Team, selected from the tools menu. https://techcrunch.com/2025/07/17/openai-launches-a-general-purpose-agent-in-chatgpt [SNIPPET]
- ChatGPT Work: agent for longer tasks that create documents, spreadsheets, presentations (release note dated 4 Aug 2026, machine-translated snippet). Workspace agents GA for Business, Enterprise, Edu (May 2026, snippet). Release notes: https://help.openai.com/en/articles/6825453-chatgpt-release-notes [SNIPPET]
- Claude Cowork: announced 12 Jan 2026; reads, edits and creates files in chosen folders; creates PPTX and XLSX. Docs: https://claude.com/docs/cowork/overview and https://support.claude.com/en/articles/13345190 [SNIPPET]. Help centre sources conflict on whether tasks run in the cloud.
- Gemini: Deep Research (Dec 2025) and Deep Research Max (April 2026, Gemini 3.1 Pro, API preview). Reports can become interactive visuals in Canvas (Ultra only). https://blog.google/innovation-and-ai/models-and-research/gemini-models/next-generation-gemini-deep-research/ [SNIPPET]. A Gemini "agent mode" was not confirmed.
- Perplexity Computer (released 25 Feb 2026): autonomous agent, per the Perplexity-supplied preprint above.

## 4. Evidence against this direction

- METR RCT: AI made experienced developers 19% slower while they believed they were faster. Self-report is unreliable.
- Vaccaro et al. meta-analysis: human-AI combinations on average worse than the best alone (g = -0.23).
- Dell'Acqua et al.: AI made workers 19% less likely to be correct on a task outside the frontier.
- Behaviour proxies can mislead: the Anthropic post says Claude may ask unnecessary questions and stop at wrong moments. Pause counts are not quality.
- LLM judges show verbosity and self-preference bias, so any "agent vs chatbot" judged score is weak evidence.
- Perplexity preprint: vendor data, authors mostly employees, not peer reviewed, metric chosen by vendor.
- Satisfaction surveys are convenience samples (Beyond Benchmarks: n = 237 per platform, skewed to developers).

## 5. Benchmarks, datasets, code

| Name | URL | Licence | Size |
|---|---|---|---|
| tau-bench | https://github.com/sierra-research/tau-bench (not opened) | NOT FOUND (not checked) | Retail and airline domains; task count not read |
| HAL | https://hal.cs.princeton.edu/ | NOT FOUND (not checked) | 9 benchmarks, 21,730 rollouts |
| LHAW | https://arxiv.org/abs/2602.10525 | NOT FOUND | 285 task variants |
| Ambig-SWE | https://arxiv.org/html/2502.13069v2 | NOT FOUND | SWE-Bench Verified based |
| ClarifyMT-Bench | https://arxiv.org/html/2512.21120v1 | NOT FOUND | Multi-turn |

## 6. Research gap

Searches that failed to find the 38% vs under-1% study:
1. "Harvard Business Review AI agent paused for permission clarifying questions 38%" (extended): no match; HBR page offline.
2. "\"38%\" AI agent sessions paused permission requests clarifying questions chatbot comparison" (extended): no match.
3. "agent versus chatbot share of sessions asking permission or clarification Perplexity Comet study 2026" (extended): no match.

Also not found: any peer-reviewed study giving pause or permission rates for a chatbot vs an agent; any user-outcome study comparing ChatGPT agent, Gemini or Claude on artefact completion with blind ratings; any retention benchmark for ChatGPT-style apps at day 30 from a primary source.

Not opened: Zenodo, SSRN (403), tau-bench PDF (unreadable), arXiv 2610.41129 body, Anthropic post read via summariser.

## 7. Top 5 things the lead must open personally

1. HBR: confirm the 38% vs under-1% claim. The page is offline; ask Harvard Business Publishing or check the print issue.
2. Full Anthropic "Measuring agent autonomy" post: check the 35%, 32%, 13% and per-turn rates against the figures in section 1.
3. arXiv 2606.07489 (Perplexity-supplied): check definitions of "next-turn dissatisfaction" and whether any pause or clarification metric exists.
4. LHAW (arXiv 2602.10525) full text: confirm the 38% denominator and the model list.
5. "After Chat" full text (SSRN 7520019): confirm the artefact definition and whether any measured data exist (author is single, paper is dated Sept 2026).
