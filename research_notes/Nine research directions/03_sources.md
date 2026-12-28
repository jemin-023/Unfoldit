# Direction 3: Proactive intent (when to speak) - source notes

> **CORRECTION by the lead, 28 Dec 2026:** ChatGPT Pulse was retired in mid 2026, and scheduled tasks include Free accounts (3 active, at most daily). See 03_analysis.md.

Date of search: 28 Dec 2026. Tags: [P] arXiv only, [PR] peer reviewed, [A] abstract read, [SNIPPET] search snippet only, not opened, NOT FOUND = 3+ searches with no result.

## 1. Claims in the brief, checked

| Claim | Primary source URL | What it really says | Verdict |
|---|---|---|---|
| (a) KnowU-Bench: agents good at explicit tasks "fall below 50%" under vague instructions, "even for frontier models" | https://arxiv.org/abs/2604.08455 (HTML: https://arxiv.org/html/2604.08455) | Abstract: agents that excel at explicit task execution fall below 50% under vague instructions requiring preference inference or intervention calibration, even for frontier models such as Claude Sonnet 4.6. Preprint, v1 9 Apr 2026, not peer reviewed. Proactive part is 64 tasks. Benchmark runs on an Android emulator with a simulated user. | Confirmed, needs condition: arXiv preprint, simulated user, Android emulator, and the "below 50%" is a threshold for the group of agents that do well on explicit tasks. |
| (b) PIPA: AUROC 0.891 vs 0.819 for RAG on when-to-assist | https://arxiv.org/pdf/2612.08826 (HTML: https://arxiv.org/html/2612.08826) | Table 1 (on ProAgentBench) gives PIPA 0.891, RAG 0.819, RAG+Policy 0.823, Contextual-Beta 0.801, for the Qwen3.7-Plus backbone. Other backbones: DeepSeek-V4-Flash, GPT-4o-mini. Table covers 904 decisions from 17 users, all from logged traces. No new human-subject data (ethics statement). Authors say a live-user longitudinal study is needed to measure interruption cost. Replacing a user's profile with another user's drops AUROC to 0.492. | Confirmed, needs condition: the numbers are right, but on logged traces from 17 users with no live users. Not a measure of real interruption cost. Preprint only. Code release not stated on the page. |
| (c) "Chatbots are reactive by design; the chatbot does not initiate" | See section 3 for URLs | Shipped products already initiate: ChatGPT Pulse (Pro preview since 25 Sep 2025), ChatGPT scheduled tasks (Plus, Pro, Business, Enterprise from 17 Jun 2026), Gemini scheduled actions (AI Pro/Ultra since Jun 2025), Gemini Daily Brief (I/O, 19 May 2026, US), Gemini Spark (agent, US Ultra testers), Claude scheduled tasks in Cowork (paid plans), Magic Cue (Pixel 10, 20 Aug 2025), Microsoft Copilot Proactive Actions (preview, 23 Oct 2025), Alexa+ proactive suggestions (India early access from 16 Sep 2026). | Wrong as a statement about shipped products. Chat surfaces are still mostly reactive, so "by default" is fair, but the claim that the chatbot does not initiate is false. The honest version: "the chat box is reactive; the schedulers, briefs and push features are not." |

Extra checks on numbers in the brief: the 80.0% figure appears in a secondary blog as "intervention-related". The paper (Section 4.4, Claude Sonnet 4.6) gives Intervention 60.0%, Passive 20.0%, GUI navigation 15.0%, Rejection 5.0%. Intervention plus Passive = 80.0%. Use the paper's split, not the blog's.

## 2. Best sources

| Title | URL | Year | Tag | One-line finding with numbers | Why it matters here |
|---|---|---|---|---|---|
| KnowU-Bench: Towards Interactive, Proactive, and Personalized Mobile Agent Evaluation | https://arxiv.org/abs/2604.08455 | 2026 | [A] | 42 GUI, 86 personalised, 64 proactive tasks. Best Claude Sonnet 4.6 Act score 70.8%. Sonnet 4.6 proactive failures: intervention 60%, passive 20%, GUI 15%, rejection 5%. | Shows calibration, not navigation, is the bottleneck. Directly on "when to speak". |
| PIPA: Profile-Inferred Personalization Adaptation for Proactive Agent | https://arxiv.org/pdf/2612.08826 | 2026 | [P] | Table 1: AUROC 0.891 (PIPA) vs 0.819 (RAG), 904 decisions, 17 users, logged traces. Other-user profile drops AUROC to 0.492. | The only result in the brief for a personalised timing model. Good baseline design: RAG and "other user's profile" ablations. |
| ProAgentBench: Evaluating LLM Agents for Proactive Assistance with Real-World Data | https://arxiv.org/abs/2602.04482 | 2026 | [A] | Real sessions: 28,000+ events, 500+ hours. Splits proactivity into timing prediction (binary) and content generation. Says long-term memory and history improve timing accuracy. CC BY 4.0. Code link is an anonymous 4open page. | Open, real-data benchmark for the timing stage. Best candidate to re-run PIPA-style comparisons. |
| Beyond Reactivity: Measuring Proactive Problem Solving in LLM Agents (PROBE) | https://arxiv.org/abs/2510.19771 | 2025 | [A] | 1,000 samples. Best end-to-end 40% (GPT-5 and Claude Opus 4.1). Three stages: search, pick bottleneck, resolve. | Shows proactive discovery is hard even for top models. |
| Developer Interaction Patterns with Proactive AI: A Five-Day Field Study (Kuo et al.) | https://consensus.app/papers/details/w:59cbd5dc-799e-4355-a56b-ecf54a59230e/ | 2026 | [A] (IUI) | 15 developers, 229 interventions, 5,732 interaction points. Post-commit (workflow boundary) interventions: 52% engagement. Mid-task: 62% dismissed. Well-timed suggestions read in 45.4 s vs 101.4 s reactive. | Best in-the-wild timing evidence found. Supports "speak at boundaries, not mid-task". Small n, one IDE. |
| Proactive, But Not Creepy: Legitimacy and Disclosure Boundaries in Generative IR Assistants | https://consensus.app/papers/details/w:a109244d-c661-4b25-b8e6-517db52345f7/ | 2026 | [A] (CHI EA) | Survey N=112 (SEM), interviews N=12. Acceptance depends on trust, privacy concern, disclosure intention. Design: explain at initiation, incremental disclosure, adjustable proactivity intensity. | Privacy and legitimacy shape whether a proactive message is accepted. Relevant to reading a student's mail or notices. |
| PRISM: Festina Lente Proactivity | https://prism-festinalente.github.io/ (paper via Consensus) | 2026 | [A] (ICLR per record) | On ProactiveBench: 22.78% fewer false alarms, F1 +20.14% over baselines. Gate speaks only when calibrated acceptance exceeds a cost-derived threshold. | Only found work that explicitly sets a false-alarm cost into the speak decision. Good design pattern. |
| Principles of Mixed-Initiative User Interfaces (Horvitz) | https://www.erichorvitz.com/chi99horvitz.pdf | 1999 | [SNIPPET] CHI '99 | Names poor timing, weak cost-benefit weighing, and poor guesses about goals as agent problems. Principles include timeouts and cheap ways to reject. Secondary sources say interruption cost is part of the decision. | Classic framing. I did not open the full text. Open it personally. |
| My Phone and Me: Understanding People's Receptivity to Mobile Notifications (Mehrotra et al.) | https://discovery.ucl.ac.uk/1502364/1/CHI16.pdf | 2016 | [SNIPPET] CHI | 10,372 in-the-wild notifications, 474 responses, 20 users. Disruption depends on sender, task, and presentation. Important content can still be disruptive. | Shows sender and task context matter more than content alone. |
| Dismissed! A Detailed Exploration of How Mobile Phone Users Handle Push Notifications (Pielot et al.) | https://www.interruptions.net/literature/Pielot-MobileHCI18.pdf ; DOI 10.1145/3229434.3229445 | 2018 | [SNIPPET] MobileHCI | 794,525 notifications from 278 users. Introduces "attending" as separate from dismissing. | Large log study. The PDF was unreadable in my fetch, so I could not get the attend or dismiss shares. |
| Effectiveness of JITAIs for mental health and well-being: systematic review and meta-analysis (von Lutzow et al.) | https://consensus.app/papers/details/w:00d02be4-5d6d-4463-a067-5bd53d248587/ | 2025 | [PR] BMJ Mental Health | 23 studies, N=2,563. Pooled g=0.15 (95% CI 0.05-0.26). Shorter than 6 weeks: g=0.71. Risk of bias moderate to high. | Honest effect size for JITAIs. Small on average. Argues against assuming big gains. |
| JITAI: A Meta-Analytical Review (Wang et al.) | https://consensus.app/papers/details/w:a0e8df06-52b9-4087-945f-262c865974d1/ | 2019 | [PR] Health Communication | 33 studies. g=1.65 vs waitlist (k=9), g=0.89 vs non-JITAI (k=21). Tailoring to past behaviour and need state adds efficacy. | Large effects, but mostly from weak controls. Use the non-JITAI number, not the waitlist one. |
| JITAI meta-analysis, complexity science (Xu et al.) | https://consensus.app/papers/details/w:ac1b4b00-b502-4bca-9ba7-dc7be0ff1a01/ | 2023 | [PR] Digital Health | 21 effect sizes, 592 participants. Objective behaviour change g=0.77 (0.32-1.22). Design principles did not moderate. Passive sensing linked to better retention. | Medium effect, small base. Passive assessment linked to retention. |
| Micro-randomized trial (MRT) design | https://pmc.ncbi.nlm.nih.gov/articles/PMC4732571 ; effect size: https://pmc.ncbi.nlm.nih.gov/articles/PMC6037616 | 2015 / 2019 | [SNIPPET] | MRT re-randomises each user to intervention options many times, to estimate proximal effects. Luers, Klasnja, Murphy propose a standardised effect size for push components. | The design we would use to test "send now vs wait" on our own users. |
| Nudging tax filing through text message combinations: Pakistan | https://consensus.app/papers/details/w:fde7e434-9d93-4543-8cd6-f7d9af96dd62/ | 2024 | [A] Behavioural Public Policy | RCT, 18,087 service providers. Basic due-date reminder did most of the work. Extra messages did not add beyond basic reminder, except a small gain for early registrants. | Plain reminders carry most of the effect. Fancy framing adds little. |
| Nudging tax compliance: Rwanda message field experiment (Mascagni et al.) | https://consensus.app/papers/details/w:369b6f40-3b14-465c-b150-c035f0a2e84c/ | 2021 | [A] Econ Dev Cult Change | 9,000 taxpayers. Simple deadline reminder beat deterrence. Deterrence backfired among higher-income taxpayers. | Supports a neutral deadline reminder over threatening messages. |
| Collection of Delinquent Fines: adaptive RCT (Haynes et al., UK BIT) | https://consensus.app/papers/details/w:0d0ffa98-3a97-4499-88b6-45c8d3a003f9/ | 2013 | [A] JPAM | Text messages significantly raised fine payment. Better when addressing the recipient by name. | Government deadline SMS works. Personal name helps. Effect size not in the abstract. |
| Cry-wolf and trust in automation (lab/simulator) | https://dspace.mit.edu/handle/1721.1/59842 | 1998 | [SNIPPET] | F-16 pilot study: higher false-alarm rate lowered trust and raised reaction time. A 2021 mine-detection study: trust and reliance drop with false alarms, depends on PPV. Informing users of the false-alarm rate helps. | Evidence for the trust-erosion risk. Lab, not mobile. |
| Alarm fatigue in healthcare: scoping review (Michels et al.) | https://consensus.app/papers/details/w:7c020cdc-bc2e-4a78-9be7-2daaeeddecdb/ | 2025 | [A] BMC Nursing | 32 publications. Frequent non-actionable alarms cause desensitisation and delayed response. | Qualitative clinical evidence. No precise alert-fatigue rate found. |
| Doze and App Standby (Android docs) | https://developer.android.com/training/monitoring-device-state/doze-standby | current | [A] official | Doze defers jobs, syncs, standard alarms and WorkManager tasks. Network suspended until maintenance windows. Use FCM RemoteNotification for user-visible time-sensitive messages. setAndAllowWhileIdle fires at most once per nine minutes. | Core constraint for our alerts. |

## 3. What shipped products already do (initiative, dates, regions, plans)

| Product | Feature and launch | Plans / regions | Official URL | Notes |
|---|---|---|---|---|
| ChatGPT tasks (reminders, recurring) | Beta announced 14 Jan 2025 (TechCrunch, Axios) | Plus, Team, Pro at launch, global | https://techcrunch.com/2025/01/14/chatgpt-now-lets-you-schedule-reminders-and-recurring-tasks | Free access sources conflict. Treat as paid. |
| ChatGPT scheduled tasks (hub) | 17 Jun 2026 (9to5Mac) | Plus, Pro, Business, Enterprise; Go listed in an embedded post. Capped at one run per hour. Unattended tasks may pause | https://9to5mac.com/2026/06/17/openai-launches-scheduled-tasks-in-chatgpt-details-here/ | Free users and countries not mentioned. Official OpenAI page not opened. |
| ChatGPT Pulse | Preview 25 Sep 2025 | Pro only, mobile. Plus "planned"; OpenAI says it will learn before rolling out to Plus. Secondary Feb 2026 source says Plus expansion had not started | https://openai.com/index/introducing-chatgpt-pulse/ | Overnight synthesis from memory and chats, daily cards. No India or region mention on the page. |
| Gemini scheduled actions | Announced 6 Jun 2025 | Google AI Pro and Ultra, qualifying Workspace plans. Platforms not specified | https://blog.google/products-and-platforms/products/gemini/scheduled-actions-gemini-app/ | Limits differ across sources (10 vs 50). Check the help centre. |
| Pixel Magic Cue (now "Proactive Assistance" per reports) | Pixel 10, announced 20 Aug 2025 | Pixel 10 family. Google support page lists India (English only) [SNIPPET]. Quote: "if it doesn't find a relevant suggestion, it won't disturb you" | https://blog.google/products/pixel/google-pixel-10-ai-features-updates/ | Rename reported in Jul 2026 from a 9to5Google beta teardown. Not confirmed on an official page. |
| Gemini Daily Brief | Announced at I/O, 19 May 2026 | AI Plus, Pro, Ultra in US. Free for eligible US accounts from Sep 2026 (9to5Google, 8 Sep 2026). Needs Personal Intelligence, Memory, Workspace. English only | https://blog.google/innovation-and-ai/products/gemini-app/next-evolution-gemini-app/ ; support: https://support.google.com/gemini/answer/17077455 | Official text: "Daily brief is designed to work automatically if you're eligible." |
| Gemini Spark | Announced 19 May 2026, a 24/7 agent | Trusted testers first, then US Ultra beta. Only US and Ultra named | same blog as above | Proactive agent running in cloud. No independent tests found. |
| Google AI Mode price and flight tracking | Products Nov 2025 (US). Hotels Apr 2026 (global, English and Spanish). Flights Aug 2026 (180+ countries per 9to5Google) | Signed-in users. Tracking is user-started; alerts by email | https://techcrunch.com/2025/11/13/google-expands-ai-shopping-with-conversational-search-agentic-checkout-and-an-ai-that-calls-stores-for-you | Not unprompted monitoring. Frame carefully. |
| Claude scheduled tasks (Cowork) | Medium piece gives 25 Feb 2026 [unverified]. Phone dispatch 17 Mar 2026 (research preview, Pro and Max) | Pro, Max, Ultra, Team, Enterprise. Tasks run remotely unless the task uses a folder on this computer | https://support.claude.com/en/articles/13854387-schedule-recurring-tasks-in-claude-cowork | Official page has no date. Region not stated. Cannot use linked Personal Finance accounts. |
| Microsoft Copilot Proactive Actions | Preview, fall release 23 Oct 2025 | Suggests next steps during Deep Research. Needs M365 Personal, Family or Premium. Some features US only | https://www.microsoft.com/en-us/microsoft-copilot/blog/2025/10/23/human-centered-ai/ | "Copilot Daily" not found [NOT FOUND, 2 searches]. |
| Alexa+ | India launch 16 Sep 2026, Early Access, free during early access | Echo, Fire TV, app. English, Hindi, Hinglish. Proactive features described (time-sensitive alerts, "For You" widget) | https://www.aboutamazon.in/news/devices-and-alexa/alexa-plus-launch-india ; TechCrunch 16 Sep 2026 | Which proactive features are live in India: not confirmed. Hunches are automatic smart-home actions; US-only in one older source. |
| Apple Intelligence (iOS 26) | Priority Notifications, Reduce Interruptions Focus | India: Apple Intelligence came to India in 2025. Priority Notifications listed for India in the iOS 18.4 coverage | https://support.apple.com/121115 | Proactive Siri with personal context on iOS 26: NOT FOUND. |

## 4. Evidence against this direction

- Interruption cost in the field is high for mid-task prompts. Kuo et al. (IUI 2026): 62% of mid-task suggestions dismissed. Developer thesis (Serheyuk 2026): mid-flow interruptions dismissed.
- Trust erodes with false alarms (cry-wolf). Lab and simulator evidence from aviation and defence. Mechanism debated: one study found no trust mediation.
- Average JITAI effect in mental health is small: g=0.15 (von Lutzow 2025). The big meta-analytic effects (g=1.65) come from weak waitlist controls.
- Plain reminders do most of the work (Pakistan, Rwanda). Extra persuasion adds little, and threatening messages can backfire (Rwanda, higher-income group).
- Live-user evidence is thin. PIPA's numbers come from logged traces, and the authors themselves say live interruption cost needs a longitudinal study.
- Android: OEM battery managers kill background apps, and the community ranking gives Huawei, Xiaomi, OnePlus and Samsung 5 of 5 "poor" marks. Doze defers jobs and alarms, so a push that is not FCM RemoteNotification may arrive late or not at all.
- Google's own notification design says "if it doesn't find a relevant suggestion, it won't disturb you": the restraint is a design choice, not a measured precision figure.
- Proactive discovery is hard: PROBE best end-to-end 40%.

## 5. Benchmarks, datasets, code

| Name | URL | Licence | Size | Note |
|---|---|---|---|---|
| ProAgentBench | https://arxiv.org/abs/2602.04482 | CC BY 4.0 (per page) | 28,000+ events, 500+ hours, real sessions | Code link is anonymous 4open.science. Check before use. |
| KnowU-Bench | https://zju-real.github.io/KnowU-Bench | Not checked | 42 GUI, 86 personalised, 64 proactive tasks | Android emulator, simulated user. Code on GitHub per the arXiv page. |
| PROBE (Beyond Reactivity) | https://arxiv.org/abs/2510.19771 | Not checked | 1,000 samples | Workplace datastores. |
| ProactiveBench | cited by PRISM | Open-source per PRISM | Not checked | Used by PRISM for the 22.78% false-alarm result. Find its page. |
| PRISM | https://prism-festinalente.github.io/ | Code and models released (per abstract) | n/a | Gate with calibrated acceptance and asymmetric costs. |
| PIPA | https://arxiv.org/pdf/2612.08826 | not stated | 904 decisions, 17 users | No code link found. |
| MRT effect size and design | https://pmc.ncbi.nlm.nih.gov/articles/PMC6037616 | paper | n/a | For designing our own micro-randomised test. |
| Other 2026 preprints (not opened) | https://arxiv.org/abs/2605.14678 (pi-Bench); https://arxiv.org/abs/2605.09228 (ProactBench); https://arxiv.org/abs/2611.12393 (AutoBuddy) | unknown | unknown | [SNIPPET] only. |

Not searched: "ProAgent" as a named benchmark on its own (I did not find it under that name in these searches).

## 6. Research gap

Searches tried and result:
- Opt-out or dismissal rate of notifications from an arXiv field study: NOT FOUND (3 searches). Pielot 2018 has the shares but the PDF was unreadable to me.
- Alert fatigue numbers (rates per day, percent ignored) in non-ICU settings: NOT FOUND (2 searches). Only qualitative clinical reviews.
- Reminder effect sizes for India government deadlines (GST, income tax, exam forms): NOT FOUND (1 search with Pakistan and Rwanda results only). Need an India-specific search.
- Meta-analysis of notification frequency vs engagement decay: NOT FOUND (1 search).
- Vendor-level battery kill data for India phones (Xiaomi, Realme, OnePlus, Vivo, Oppo) with numbers: NOT FOUND. Only community ranking on dontkillmyapp (no India text).
- Apple proactive Siri with personal context on iOS 26: NOT FOUND (1 search).
- Microsoft "Copilot Daily": NOT FOUND (2 searches).
- Measured precision of proactive messages in a real deployment (not a benchmark): NOT FOUND. PRISM and PIPA are offline benchmarks. Kuo et al. gives engagement rates, not precision.

## 7. Top 5 things the lead researcher must open personally

1. PIPA full text, Table 1 and ablation (https://arxiv.org/html/2612.08826): confirm the 0.891 vs 0.819 pair and the backbone it applies to. The brief's pair is right for Qwen3.7-Plus, but check whether it holds for the other two backbones.
2. KnowU-Bench (https://arxiv.org/html/2604.08455), Section 4.2 and 4.4: confirm the 60% intervention failure share and the act/silent/stop table. The blog's 80% vs 60% mismatch is resolved only by reading the table.
3. Horvitz 1999 CHI full text (https://www.erichorvitz.com/chi99horvitz.pdf): the "cost of interruption" principle as stated. Only snippets seen.
4. Kuo et al. IUI 2026 (https://consensus.app/papers/details/w:59cbd5dc-799e-4355-a56b-ecf54a59230e/) and the DOI page, to get the authors' exact definition of "engagement" before quoting 52% and 62%.
5. OpenAI's own release notes and the ChatGPT help centre for Pulse and tasks. Pulse Plus status is unresolved (secondary source says not started in Feb 2026). Also confirm the one-per-hour task cap on the official page, not only 9to5Mac.

Also check for the team: Google's Pixel Magic Cue India support page (https://support.google.com/pixelphone/answer/16508057) was in search results but not opened; the India English-only line is [SNIPPET].

## Searches used (for the record)

Web: KnowU-Bench; PIPA; ChatGPT Pulse; Gemini Magic Cue; Alexa+ India; Claude scheduled tasks; Google AI Mode monitoring; Gemini scheduled actions; Microsoft Copilot proactive; ChatGPT tasks free users; Horvitz mixed-initiative; JITAI MRT effect size; notification dismissal field study; Android Doze FCM OEM; PROBE benchmark; JITAI meta-analysis effect size; Apple Intelligence proactive India; cry-wolf automation trust; Pielot 794,525; Alexa+ hunches; ChatGPT Pulse Plus 2026; Gemini Daily Brief; Mehrotra 2016; Pixel Magic Cue India; Google I/O 2026 Spark.

Consensus (5): proactive AI interruption field study; alert fatigue meta-analysis; SMS reminders for tax or fines; JITAI mobile meta-analysis; proactive assistant precision and acceptance.
