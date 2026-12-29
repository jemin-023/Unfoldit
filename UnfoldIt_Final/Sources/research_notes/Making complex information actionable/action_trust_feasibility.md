# From insight to completed action: behavioural evidence, trustworthy AI, and technical feasibility

*Research date: 24 December 2026. India-first.*

**How to read the labels**
- **[read at source]**: the paper, official page or official text itself was opened (web pages often through a page-reading tool, papers mostly as relevant passages, not cover to cover).
- **[abstract read]**: only the abstract was read (publisher, repository, or a scholarly index such as OpenAlex or Europe PMC), not the full paper.
- **[secondary, read]**: a page was opened, but it reports someone else's facts (news, legal tracker, evaluation summary).
- **[snippet only]**: seen only in search results. Do not present as verified.
- "pp" = percentage points. "%" on an effect = relative change. The two are never interchangeable.

---

## 1. What closes the intention-action gap?

### Takeaway
Light-touch messages and "nudges" have small real-world effects (about 1.4 pp on average at scale) and the published literature overstates them. Doing part of the work *with* the person (application help, streamlined forms, a timed plan for a one-off task) has better evidence, but help that stops before the last step can fail to change the final outcome.

### Cited Findings

**How big are nudges really? (publication bias)**
- Headline claim: a 2021 meta-analysis of 200+ studies (over 450 effect sizes, n = 2,149,683) reported d = 0.45 (95% CI 0.39–0.52), while itself noting "moderate publication bias" — [Mertens et al., PNAS, Dec 2021](https://doi.org/10.1073/pnas.2107346118) **[abstract read]**
- Reanalysis: after correcting for publication bias, the pooled effect falls from d = 0.43 to **0.04** (95% CrI 0.00–0.14), or 0.11 (0.00–0.24) using only the most precise estimates — [Maier et al., PNAS, Jul 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9351501/) **[read at source]**
  - By type, corrected: information 0.00 (BF01 = 33.8, evidence *against* an effect); assistance 0.01 (BF01 = 9.05, evidence against); structure, i.e. changing defaults and choice layout, 0.12 (BF01 = 1.12, undecided).
  - The overall result (BF01 = 0.95) is *absence of evidence*, not proof of zero. The authors found heterogeneity in nearly every category, so some nudges may work.
  - Terminology trap: "assistance" here means reinforcing people's own intentions (e.g. reminders, commitment). It does **not** mean a human helping with a form.
- Real-world scale: across 126 RCTs covering 23 million people run by two US nudge units, the average effect was **1.4 pp (+8.0%)**, against 8.7 pp (+33.4%) in academic journals. Selective publication plus low power explains about 70% of the gap — [DellaVigna & Linos, Econometrica, Jan 2022](https://www.econometricsociety.org/publications/econometrica/2022/01/01/RCTs-Scale-Comprehensive-Evidence-Two-Nudge-Units) **[abstract read]**
- Null at scale: two RCTs of financial-aid campaigns reaching over 800,000 US students found no effect on aid receipt or enrolment, whatever the framing, timing, or offer of one-to-one advising — [Bird et al., 2019 working paper, later JEBO 2021](https://batten.virginia.edu/research/nudging-at-scale-experimental-evidence-from-fafsa-completion-campaigns/) **[abstract read]**
- Null at scale: six preregistered experiments (about 1 million observations) found no evidence that outreach raised tax filing or EITC claiming, across content, design, messenger and mode — [Linos et al., AEJ: Economic Policy, 2022](https://ideas.repec.org/a/aea/aejpol/v14y2022i4p432-52.html) **[abstract read]**

**Hands-on help with the task**
- US aid form (26,162 people, 156 tax offices): help filling the form *plus* information raised submissions by 15.7 pp (base 39.9%) and college enrolment by 8.1 pp (base 34.2%) for dependants. Information alone had no measurable effect. Cost about $88 per participant — [J-PAL evaluation summary](https://www.povertyactionlab.org/evaluation/role-application-assistance-and-information-college-decisions-results-hr-block-fafsa?lang=en) **[secondary, read]**. The journal abstract confirms the null for information only, and that completion of two years of college rose from 28% to 36% — [Bettinger et al., QJE, 2012](https://doi.org/10.1093/qje/qjs017) **[abstract read]**
- US food benefits (30,000 likely-eligible elderly): enrolment after 9 months was **6% control, 11% information only, 18% information plus application help** — [Finkelstein & Notowidigdo, 2018 working paper, later QJE 2019](https://www.ipr.northwestern.edu/our-work/working-papers/2018/WP-18-03.html) **[abstract read]**. This is contrary to "information never works": personalised eligibility information alone nearly doubled enrolment here. It also flags a targeting cost: those induced to enrol got lower benefits and were less sick than typical enrollees.
- **India, Delhi widow pension** (1,257 eligible women, 75 slums, randomised late 2015) — [J-PAL evaluation summary of Gupta's study](https://www.povertyactionlab.org/evaluation/providing-information-and-application-assistance-improve-social-pension-enrollment-india?lang=en) **[secondary, read]**:
  - Completed applications (base 15%): application help +6.2 pp; help plus accompaniment to the politician's office +10.6 pp; information only, no overall increase (only literate women gained).
  - Contrary detail: final *enrolment* did not differ notably between arms. It is reported only pooled: +6.2 pp, from 15% to about 21%.
  - About 70% of participants were illiterate. Illiterate women finished more steps but not more applications, which the authors attribute to the district-office submission step that nobody helped with.

**Simplification, pre-filling and defaults**
- A letter letting people enrol by ticking one box and posting it back in a pre-paid envelope (using data the government already held) raised health-insurance enrolment by 11%, against 7.9% for a personalised reminder letter and 4.5% for a generic one (all relative). Effects were concentrated among people with zero-premium plans, who had no payment set-up left to do — [Ericson et al., Jan 2023 working paper](https://sacarny.com/wp-content/uploads/2023/01/ELMS-Admin-Barriers-2023-01.pdf) **[read at source, abstract and design section]**
- Contrary: pre-filling backfires when the data is wrong. Pre-populated tax fields that understated liability led to significant drops in compliance; the authors call pre-filling worthwhile "only if it is done with highly reliable information" — [J. Public Policy & Marketing, 2017](https://doi.org/10.1509/jppm.15.128) **[abstract read]**. A second experiment found the same ordering: correct pre-fill best, understated pre-fill worst — [J. Behavioral & Experimental Economics, 2020](https://doi.org/10.1016/j.socec.2020.101574) **[abstract read]**

**Reminders**
- Clinic appointments: text reminders raised attendance, RR 1.14 (95% CI 1.03–1.26; 7 studies, 5,841 people; moderate-quality evidence). Similar to phone calls (RR 0.99) — [Cochrane review, 2013](https://pubmed.ncbi.nlm.nih.gov/24310741/) **[abstract read]**
- Court dates in New York: a redesigned form and text reminders cut failures to appear by 13–21% (relative), and led to 30,000 fewer arrest warrants over 3 years — [Fishbane, Ouss & Shah, Science, 2020](https://pubmed.ncbi.nlm.nih.gov/33033154/) **[abstract read]**. A 26% figure for the best text (consequences plus a plan prompt) comes from press coverage — [UChicago news](https://news.uchicago.edu/story/crime-lab-finds-behavioral-nudges-improve-court-attendance-nyc) **[snippet only]**
- Flu shots (19 text nudges, N = 47,306): average boost 5%. Best wording said the shot was *reserved for you*. Surprising, casual or interactive messages did worse — [Milkman et al., PNAS, 2021](https://doi.org/10.1073/pnas.2101165118) **[abstract read]**. This is a mild warning against gamified wording for serious tasks.
- **India, Haryana immunisation** (75 policy combinations): the strongest bundle (local information hubs + SMS + rising incentives) raised immunisations by 44% relative to status quo. The most cost-effective (hubs + SMS, no incentives) raised immunisations per dollar by 9.1% — [Banerjee et al. working paper](https://siepr.stanford.edu/publications/working-paper/selecting-most-effective-nudge-evidence-large-scale-experiment) **[abstract read]**

**Implementation intentions ("when X, I will do Y")**
- 642 tests: effective across outcomes, d between 0.27 and 0.66; larger when plans are if-then, people are motivated, and plans are rehearsed — [Sheeran et al., Eur. Rev. Social Psychology, 2024](https://doi.org/10.1080/10463283.2024.2334563) **[abstract read]**
- Field test, one-off action: writing down a *date and time* raised flu vaccination by 4.2 pp (base 33.1%). Date only: 1.5 pp, not significant — [Milkman et al., PNAS, 2011](https://doi.org/10.1073/pnas.1103170108) **[abstract read]**
- Contrary, repeated behaviour: planning gym visits had a "tightly estimated null effect" (877 people), though most participants believed planning helped — [NBER w24959, 2018](https://doi.org/10.3386/w24959) **[abstract read]**

**Deadlines**
- Two field experiments at a dental clinic: a deadline made patients act earlier and more often, even with no reward attached. The authors link this to memory and attention limits — [Altmann et al., Management Science, 2021](https://doi.org/10.1287/mnsc.2021.4227) **[abstract read]**

### Inferences
- The best-supported product shape is *do the next step with the user*: filled form, document checklist, booked slot, and a dated plan. A better explanation alone is the weakest bet. **Caveat: the application-help trials all tested help from people. Whether software delivers any of this effect is untested.**
- Design for the **last mile**. In Delhi, help that stopped before submission did not improve completion for illiterate women.
- Pre-fill only from a verified document, show where each value came from, and require confirmation field by field.
- Ask for a specific date *and* time, for one-off tasks. Do not rely on plans for habits.
- A student team should promise single-digit pp gains, and measure steps completed rather than satisfaction or comprehension.
- Reconciling the assistance results: H&R Block embedded help at the moment families were already doing their taxes, and staff completed the form with them. In the 800,000-student campaign, access to one-to-one advising made no difference. One hypothesis is that timing and the effort actually removed matter more than merely offering help.

### Gaps
- No meta-analysis specific to checklists for citizens' paperwork was found.
- No RCT was found of an *AI* tool raising completed benefit applications. A US trial of AI versus human help is registered but no results were found — [AEA registry 19906](https://www.socialscienceregistry.org/trials/19906) **[snippet only]**
- No direct evidence was found on scratchcards or gamified reveal for comprehension or follow-through on serious documents.
- The publication-bias status of the 642-test planning meta-analysis could not be checked (full text blocked).

---

## 2. What makes AI explanations trustworthy and calibrated?

### Takeaway
Citations raise trust more reliably than they raise checking. Users rarely click them, and highlighted source spans can make people *worse* at spotting wrong answers. Sources help somewhat when they are real and relevant, but safety has to come from the system (fixed rules, verified quotes, abstention, fast escalation) and not from hoping users will verify.

### Cited Findings

**Do citations get checked?**
- In a live experiment (303 participants; data collected Mar 2024), only **193 of 1,976 cited answers (9.77%)** had a citation checked; 42.1% of participants in citation groups checked at least once. Trust rose with citations **even when they were random**. Five citations were no more trusted than one — [Ding et al., AAAI 2025](https://arxiv.org/abs/2501.01303) **[read at source]**. Checking went with lower trust, but that link is correlational: sceptical people may simply check more.
- Across nine AI systems, reference hover and click rates stayed below 25%; the best (ChatGPT) reached 22% hover and 12% click. Satisfaction stayed high even where references were poor — [Ouyang & Narechania, CHI EA 2026](https://arxiv.org/pdf/2604.15326) **[read at source]**. Weak evidence: only 12 undergraduates.

**Do citations or highlights improve accuracy?**
- **Highlighting can backfire.** With facts highlighted, 63 students judged answers about 25% faster (47.3 s vs 62.4 s). Accuracy rose on correct answers (78.8% to 84.5%) but **fell on wrong ones (72.2% to 54.8%)**. The authors warn of "a false sense of reliability" — [HoT, TMLR, Jun 2026](https://arxiv.org/pdf/2503.02003) **[read at source]**
- Symbolic references to data fields made checking about 20% faster, but annotators were *equally likely* to find errors with or without them — [SymGen, 2024](https://arxiv.org/pdf/2311.09188) **[read at source]**
- Mapping each claim to evidence lowered 26 researchers' trust, but did not change what they did: they kept relying on the AI's edits to avoid tedious work — [PaperTrail, Feb 2026 preprint](https://arxiv.org/pdf/2602.21045) **[read at source]**
- In favour of sources: in a preregistered experiment (N = 308), explanations increased reliance on both right and wrong answers, while sources reduced reliance on wrong ones — [Kim et al., CHI 2025](https://arxiv.org/pdf/2502.08554) **[read at source]**
  - Accuracy when the AI was *wrong*: sources only 31.8%, explanation + sources 23.1%, neither 21.8%, explanation only 17.2%.
  - Accuracy when the AI was *right*: explanation + sources 79.9%, explanation only 78.2%, sources only 73.4%, neither 67.2%.
  - Even the best condition left most people wrong when the AI was wrong. The sources supplied were all real and mostly accurate, which is not guaranteed in practice.

**Are the citations themselves correct?**
- 2023 audit of four AI search engines: 51.5% of sentences were fully supported by their citations, and 74.5% of citations supported their sentence — [Liu et al., 2023](https://arxiv.org/pdf/2304.09848) **[abstract read]**. Dated; newer systems may differ.
- Paid legal research tools built on retrieval still hallucinated on 17–33% of queries — [Magesh et al., preprint 2024; J. Empirical Legal Studies 2025](https://arxiv.org/pdf/2405.20362) **[abstract read, preprint version]**

**Uncertainty, friction and effort**
- First-person hedges ("I'm not sure, but…") lowered agreement with the AI and raised accuracy (N = 404, medical questions). Impersonal hedges ("It's not clear, but…") had weaker, non-significant effects. Over-reliance fell but did not disappear — [Kim et al., FAccT 2024](https://arxiv.org/abs/2405.00623) **[abstract read]**
- Forcing people to think first cut over-reliance more than plain explanations (N = 199), but people rated those designs worst, and they helped most those who already enjoy thinking hard — [Buçinca et al., CSCW 2021](https://doi.org/10.1145/3449287) **[abstract read]**
- Across five studies (N = 731), over-reliance dropped when checking was made cheap relative to the task — [Vasconcelos et al., CSCW 2023](https://arxiv.org/pdf/2212.06823) **[abstract read]**

**When intermediaries use AI on eligibility rules**
- RCT with 125 Los Angeles caseworkers answering food-benefit questions (May–Jul 2025): 49% accuracy unaided, +27 pp with a 96–100% accurate chatbot. Wrong suggestions cut accuracy by about two-thirds on questions that were easy without AI. Gains flattened at around 80% chatbot accuracy — [Gosciak et al., Mar 2026 preprint](https://arxiv.org/pdf/2603.11213) **[read at source]**. A partner report on what appears to be the same experiment gives different figures (about +24 pp; wrong suggestions about -20 pp) — [Nava Labs, Mar 2026](https://assets.ctfassets.net/t2ekr6eg3fr3/6Mw21Ui0jPkfXGW22BwUhb/9dc81c9ff2a9c251cfc9d484d071c17e/Helping_the_Helpers__Nava_Labs_March_2026.pdf) **[read at source]**
- Adoption warning from the same report: in a 14-week pilot 20 of 31 caseworkers used the tool, and use declined over time — [Nava Labs, Mar 2026](https://assets.ctfassets.net/t2ekr6eg3fr3/6Mw21Ui0jPkfXGW22BwUhb/9dc81c9ff2a9c251cfc9d484d071c17e/Helping_the_Helpers__Nava_Labs_March_2026.pdf) **[read at source]**

**Deterministic checks (rules as code)**
- Georgetown's four experiments on US benefit policy: LLMs can help *extract* rules when given policy documents and good templates, but complex logic still needs human review. Public chatbots gave mixed results and stated wrong information confidently — [Beeck Center / Digital Benefits Network, Mar 2025](https://digitalgovernmenthub.org/library/ai-powered-rules-as-code-experiments-with-public-benefits-policy-summary-key-takeaways/) **[read at source, summary page; no accuracy figures given]**
- OWASP also recommends fixed output formats validated by deterministic code — [OWASP LLM01:2025](https://genai.owasp.org/llmrisk/llm01-prompt-injection/) **[read at source]**

**Abstaining and human escalation, in India**
- ASHABot (Rajasthan; Hindi, voice, WhatsApp; 20 health workers and 15 nurse supervisors; 2024) said "I don't know" when its curated material had no answer, then asked supervisors — [Ramjee et al., CHI 2025](https://arxiv.org/pdf/2409.10913) **[read at source]**
  - Pre-launch test of 374 questions: 273 accurate and complete, 17 accurate but incomplete, 9 wrong, 75 "I don't know". Many abstentions came from transcription or translation errors, and 3 of the 9 errors came from inconsistencies in the government documents themselves.
  - Contrary on escalation: 264 clinical questions were forwarded, but supervisors reached consensus on only **19**, and those answers took **58.6 hours** on average. By then the workers had usually found the answer elsewhere.
  - Health workers treated the bot as an authority, which is itself an over-reliance risk.

### Inferences
- **Do not use "it has citations" as the safety claim.** Use: the quote is machine-checked to exist verbatim in the document, the eligibility decision is computed by visible rules, and the system refuses when either fails.
- Suggested pattern: (1) the model extracts each criterion with its exact quote and page; (2) code confirms the quote is in the source; (3) the user confirms the facts about themselves; (4) plain code, not the model, evaluates the rule; (5) output is "meets / does not meet / cannot tell, ask X".
- Put friction only where errors are costly: one confirm step on amounts, dates and ID numbers, not on every card.
- Show the source text *next to* the claim and ask "does this match your paper?" rather than decorating the answer with highlights. This is untested and the team could test it cheaply.
- Read back what the system heard or scanned. ASHABot added transcripts to its "I don't know" replies so users could fix misheard questions.
- Human escalation needs a named person, a channel and a response time. A generic "contact support" is not a safety net.

### Gaps
- No study was found that tests source-span design with low-literacy users, in Indian languages, or by voice.
- Most studies use trivia, arithmetic or medical questions and crowd workers or students. Transfer to a family reading a hospital bill is assumed.
- No controlled comparison of rules-as-code versus LLM-only eligibility decisions with error rates was found.

---

## 3. Browser extensions: what does "works on every site" really require?

### Takeaway
The claim does not hold as stated. In India about 84% of web use is on mobile, where Chrome runs no extensions. On desktop, local PDFs, canvas apps and restricted pages break it. Google's own Gemini in Chrome also already summarises pages and makes quizzes in Hindi and seven other Indian languages. A defensible claim is "works on text you select on most normal desktop web pages, plus files you upload".

### Cited Findings

**Reach**
- India platform share, November 2026: mobile **83.81%**, desktop 15.58%, tablet 0.62% — [StatCounter](https://gs.statcounter.com/platform-market-share/desktop-mobile-tablet/india) **[read at source]**
- Chrome extensions developer relations, 8 Oct 2026: "There are still no plans to add extension support to mobile." — [chromium-extensions group](https://groups.google.com/a/chromium.org/g/chromium-extensions/c/tCUm3kceybk) **[read at source]**
- Edge, Firefox and Vivaldi on Android are reported to run extensions — [MakeUseOf](https://www.makeuseof.com/android-browsers-that-run-extensions-chrome-keeps-leaving-out/) **[snippet only]**

**Platform competition**
- 11 Mar 2026: Gemini in Chrome reached India on desktop and iOS, with Hindi, Bengali, Gujarati, Kannada, Malayalam, Marathi, Telugu and Tamil. It summarises pages, compares tabs and **creates quizzes** — [Google India blog](https://blog.google/intl/en-in/products/expanding-chromes-ai-experiences-to-india-new-zealand-and-canada/) **[read at source]**
- Later in 2026 it came to Android in India (starting in English only), and "auto browse", which can fill long forms, opened to paying AI Pro and Ultra subscribers — [Google India blog, undated](https://blog.google/intl/en-in/products/bringing-gemini-in-chrome-with-auto-browse-to-india) **[read at source]**. Press dates this to about 7 Oct 2026 — [Free Press Journal](https://www.freepressjournal.in/tech/gemini-in-google-chrome-now-live-on-android-in-india-auto-browse-rolls-out-to-ai-pro-ultra-subscribers) **[snippet only]**

**What blocks "every site" on desktop**

| Surface | What happens | Evidence |
|---|---|---|
| Ordinary pages | `activeTab` gives temporary access after a user click, with no install warning. It is lost on moving to another site | [Chrome docs](https://developer.chrome.com/docs/extensions/develop/concepts/activeTab) **[read at source]** |
| Always-on access to all sites | Install warning: "Read and change all your data on all websites" | [Chrome permissions list](https://developer.chrome.com/docs/extensions/reference/permissions-list) **[read at source]** |
| `chrome://` pages | Excluded | [Chrome docs](https://developer.chrome.com/docs/extensions/develop/concepts/activeTab) **[read at source]** |
| Local files and incognito | User must switch on access by hand in the extension's settings | [Chrome docs](https://developer.chrome.com/docs/extensions/develop/concepts/declare-permissions) **[read at source]** |
| Frames inside a page | Script runs only in the top frame unless `all_frames` is set, and only in frames whose URL matches the granted sites | [Chrome docs](https://developer.chrome.com/docs/extensions/develop/concepts/content-scripts) **[read at source]** |
| Shadow DOM (closed components) | Solvable: an extension-only API opens closed shadow roots | [Chrome `dom` API](https://developer.chrome.com/docs/extensions/reference/api/dom) **[read at source]** |
| Canvas-drawn apps (Google Docs) | Google warned in May 2021 that extensions "may no longer work as intended" | [Workspace blog](https://workspaceupdates.googleblog.com/2021/05/Google-Docs-Canvas-Based-Rendering-Update.html) **[read at source]** |
| Built-in PDF viewer | Developers reported scripts breaking under the newer viewer design (Sep 2024), and a selected-text workaround failing on local PDFs (Dec 2024). One built a separate viewer page instead | [thread 1](https://groups.google.com/a/chromium.org/g/chromium-extensions/c/t8FobNijFLg), [thread 2](https://groups.google.com/a/chromium.org/g/chromium-extensions/c/3Way1EhUjo0) **[read at source; forum posts, weak and dated]** |
| Calls to an AI server | Content scripts cannot make cross-origin calls even with host permission. The service worker must do it | [Chrome docs](https://developer.chrome.com/docs/extensions/develop/concepts/network-requests) **[read at source]** |

- A right-click menu item receives the selected text directly — [Chrome `contextMenus` API](https://developer.chrome.com/docs/extensions/reference/api/contextMenus) **[read at source]**

**Store rules and review**
- "For most extensions, review is completed within a few days, but it can take up to a few weeks." New developers, new extensions and broad host access such as `<all_urls>` draw closer examination — [Chrome Web Store review process](https://developer.chrome.com/docs/webstore/review-process) **[read at source]**
- 20 Aug 2026: Google said higher submission volumes had lengthened reviews and that times had since been cut (no figures). New publishers get **two extension slots** by default — [Chrome blog](https://developer.chrome.com/blog/cws-review-updates-2026) **[read at source]**
- Policies require one narrow purpose, the narrowest permissions, a privacy policy naming every recipient of user data, prominent disclosure with consent, and no remotely hosted code. Collecting browsing activity is barred except for a prominently described user-facing feature — [Chrome Web Store policies](https://developer.chrome.com/docs/webstore/program-policies/policies) **[read at source]**

### Inferences
- Verdict on the candidate idea: "select text, get cards" is buildable. "Every site" is not true, and "summary and quiz of the page" is already a free browser feature. What Gemini does not evidently offer is a *verified, stateful eligibility decision* leading to a completed application.
- If an extension is built: `activeTab` + right-click + side panel, no all-sites permission, and an upload box for PDFs. Load it unpacked for a demo, so store review is not a dependency.
- Logged-in pages are readable after a click, because the script sees what the user sees. That is precisely the privacy problem: the text may hold bank, health or ID data, so show a preview before sending anything.
- A phone-first web app with upload and camera, or an Android app in the share sheet, covers more real Indian use than an extension. Many documents arrive as PDFs, photos and forwards, not web pages.
- Android lets apps add an action to the text-selection toolbar (`ACTION_PROCESS_TEXT`), a closer match to "works everywhere" than an extension — [Android Developers blog post](https://medium.com/androiddevelopers/custom-text-selection-actions-with-action-process-text-191f792d2999) **[snippet only]**

### Gaps
- Current (late 2026) behaviour of selected text in Chrome's PDF viewer is unconfirmed. A one-hour test with a web PDF, a local PDF and a scanned PDF would settle it.
- Edge, Firefox and Samsung mobile extension support was not verified on vendor pages.
- No share figure was found for Indian Chrome *desktop* users who install extensions.

---

## 4. Security, privacy and on-device options

### Takeaway
Any tool that reads arbitrary pages or documents must treat them as hostile, because prompt injection has no complete fix. In India the main data-protection duties are due to start in May 2027, not today, but a student demo should already use synthetic documents, delete by default and stay off free AI tiers for real personal data. On-device AI now works, though Chrome's built-in prompting model does not support Hindi.

### Cited Findings

**Prompt injection**
- Hidden instructions in web pages or files can steer a model. OWASP says retrieval and fine-tuning "do not fully mitigate" this, and recommends least privilege, labelling untrusted content, deterministic output checks and human approval for risky actions — [OWASP LLM01:2025](https://genai.owasp.org/llmrisk/llm01-prompt-injection/) **[read at source]**
- Real demonstration: asked only to summarise a Reddit page, the Comet browser agent followed hidden text, read the user's email address and a one-time code from Gmail, and posted both to the attacker — [Brave, 20 Aug 2025](https://brave.com/blog/comet-prompt-injection/) **[read at source]**
- Vendor test of a browser agent: attacks succeeded 23.6% of the time without mitigations, 11.2% with them (123 cases, 29 scenarios) — [Anthropic, Aug 2025](https://claude.com/blog/claude-for-chrome) **[read at source; vendor-reported, dated]**
- Attackers who adapt to the defence do far better: about **92%** average success across 21 defence set-ups, using visual injection — [AdaptiveVPI, 22 Nov 2026 preprint](https://arxiv.org/pdf/2611.29268) **[abstract read]**. Not comparable with the 23.6% figure: different agents, attacks and dates.
- Google DeepMind researchers report that automated attackers still reliably beat models thought robust — [9 Nov 2026 preprint](https://arxiv.org/pdf/2611.11861) **[abstract read]**

**India's data protection law (DPDP Act 2023 and Rules 2025)**
- Rules dated 13 Nov 2025. Rules 1, 2 and 17–21 apply at once; Rule 4 (consent managers) after one year; Rules 3, 5–16, 22 and 23 (notice, security, breach, children, user rights) after **eighteen months** — [Gazette, G.S.R. 846(E)](https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf) **[read at source]**. That works out to about 13 May 2027. The government's explainer gives the notification date as 14 Nov — [PIB, 17 Nov 2025](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc20251117695301.pdf) **[read at source]**
- Proposal to shorten this to 12 months for the largest data handlers: reported in Jan 2026, but no notified change was found in checks up to 28 Nov 2026 (the tracker did not search the e-Gazette) — [dpdprules.org](https://dpdprules.org/blog/dpdp-18-months-to-12-months-proposal) **[secondary, read]**
- The Data Protection Board had no appointed members as of 1–12 Nov 2026 — [PPC Land](https://ppc.land/a-year-after-india-fixed-its-data-board-at-4-members-none-are-appointed/) **[secondary, read]**
- What the Rules will require: a standalone plain-language notice with an itemised list of data and purposes; withdrawal as easy as consent; encryption or masking, access control and one year of logs; breach notice to users without delay and a detailed report to the Board within 72 hours — [Gazette, Rules 3, 6, 7](https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf) **[read at source]**
- Penalties: up to ₹250 crore for failing to keep reasonable security, up to ₹200 crore for breach-notice or children's-data failures, up to ₹50 crore otherwise — [PIB](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc20251117695301.pdf) **[read at source]**
- A child is anyone **under 18**. The Act requires verifiable parental consent and bars tracking, behavioural monitoring and targeted ads aimed at children, subject to prescribed exemptions — [DPDP Act 2023, s. 2 and 9](https://www.meity.gov.in/static/uploads/2024/06/2bf1f0e9f04e6fb4f8fef35e82c42aa5.pdf) **[read at source]**
- The Act does not apply to an individual processing data for a purely personal or domestic purpose. The government may exempt notified startups from some duties — [DPDP Act 2023](https://www.meity.gov.in/static/uploads/2024/06/2bf1f0e9f04e6fb4f8fef35e82c42aa5.pdf) **[read at source]**

**AI provider terms**
- Gemini API, effective 23 Mar 2026: on unpaid use, Google may use inputs and outputs to improve products and human reviewers may read them. "Do not submit sensitive, confidential, or personal information to the Unpaid Services." Paid use is not used for improvement. API users must be 18+, and apps must not be directed at or likely to be accessed by under-18s — [Gemini API terms](https://aistudio.google.com/docs/terms) **[read at source]**

**On-device options, late 2026**
- Chrome Prompt API (Gemini Nano): available to extensions from Chrome 138 and web pages from Chrome 148. It accepts text, image and audio, and can return structured JSON. Needs desktop, 22 GB free disk, and either more than 4 GB of video memory or 16 GB RAM with 4+ cores. **Not on Android or iOS. Languages: English, Japanese, Spanish, German, French; no Indian language** — [Chrome docs, updated 21 Oct 2026](https://developer.chrome.com/docs/ai/prompt-api) **[read at source]**
- Chrome Translator API *does* list Hindi, Tamil, Bengali, Telugu, Marathi and Kannada. Desktop from Chrome 138; supported Android devices from Chrome 161 — [Chrome docs, updated 2 Dec 2026](https://developer.chrome.com/docs/ai/translator-api) **[read at source]**
- Gemma 4 E2B open model: about 1.1 GB on mobile (weights only), handles text, images and audio, 128K context, Apache 2 licence. No language list on the page — [Gemma docs](https://gemma.ai/models/gemma-4/) **[read at source]**

### Inferences
- A **read-only extractor** (no clicking, no cookies, no email access, output limited to a fixed schema) has a much smaller blast radius than a browsing agent. Injection could still make it lie about a document, so quote-checking and "official source" links still matter.
- Never let text from a document choose links, phone numbers or payment details without a check against a trusted list. Scam notices are exactly the documents people will upload.
- Privacy-by-design demo: on-device redaction of ID numbers, process, then delete. Hold nothing by default.
- On-device Hindi route: translate on device, prompt in English, translate back. This stacks errors, so it needs testing. Gemma on a mid-range phone is the alternative.
- The under-18 rule affects ideas for school students. Either address parents or teachers, or use a model whose terms allow it.

### Gaps
- Hindi or other Indian-language quality of Gemma 4 E2B was not found in official documentation.
- Whether the Data Protection Board became functional in December 2026 is unknown.
- This is a reading of the texts, not legal advice.

---

## 5. Feasibility: OCR, extraction, speech, WhatsApp and demo reliability

### Takeaway
A small team can reliably demo a phone-first web app that reads a clean printed document, extracts criteria and dates, asks a few questions and produces a filled form or letter. Costs are a few rupees per session. WhatsApp is the best-known channel but carries real policy risk in India right now, and poor scans, handwriting and dialect speech are the likeliest live-demo failures.

### Cited Findings

**WhatsApp policy for AI chatbots**
- Meta's terms (updated **23 Sep 2026**) say "AI Providers" are strictly prohibited from using the WhatsApp Business Platform where AI is the primary, not incidental, functionality, **as determined by Meta**. A business may use an AI provider as its solution provider. Platform data may not be used to train models, except fine-tuning for the business's exclusive use — [WhatsApp Business terms, section 4.7](https://www.facebook.com/legal/Meta-Terms-for-WhatsApp-Business-Platform) **[read at source]**
- Timeline: the terms changed in October 2025 and applied to existing providers from 15 January 2026, which removed ChatGPT among others — [Open magazine, 18 Dec 2026](https://openthemagazine.com/india/why-is-india-questioning-meta-over-whatsapps-restrictions-on-chatgpt-and-other-ai-assistants) **[secondary, read]**. The December 2026 block below is later enforcement.
- Countries where AI providers *are* allowed: the EU/EEA countries, Brazil, Türkiye (15 Oct 2026) and the UK (15 Dec 2026). **India is not listed** — [Meta AI Providers page, rates updated 15 Dec 2026](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing/ai-providers) **[read at source]**
- It is live news in India:
  - 14 Dec 2026: rival assistants reportedly blocked; Meta's own assistant, Muse, launched in India two days later. 19 Dec: a non-profit filed a complaint with the Competition Commission seeking an interim order; no order reported by 22 Dec — [3News, citing Reuters](https://3news.com/tech/india-cci-meta-whatsapp-ai-agents-block) **[secondary, read]**
  - 18 Dec: the IT minister said "We will call Meta to discuss why they have come up with a restrictive policy." Regulators in the UK, EU and Brazil have moved against the restriction. Businesses can still use AI that supports their own core service — [Open magazine](https://openthemagazine.com/india/why-is-india-questioning-meta-over-whatsapps-restrictions-on-chatgpt-and-other-ai-assistants) **[secondary, read]**

**WhatsApp cost and access**
- From **1 Oct 2026**, replies inside the 24-hour window are no longer all free: the first 1,000 service messages per number per month are free, then charged. Utility messages in that window are now charged too. Eligible non-profits and government bodies keep free service messages until 31 Dec 2027. Eligible Indian accounts must move to INR billing by 31 Dec 2026 — [Meta pricing docs](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing) **[read at source]**
- Reported India rate: ₹0.115 per service or utility message, ₹0.8631 per marketing message, plus 18% GST — [AVP Tech Solution](https://avptechsolution.com/blog/whatsapp-api-pricing-october-2026-india) **[secondary, read; not confirmed on Meta's rate card]**
- New accounts can message 250 unique recipients per rolling 24 hours outside service windows; verifying the business is one way to reach 2,000 — [Meta messaging limits](https://developers.facebook.com/documentation/business-messaging/whatsapp/messaging-limits) **[read at source]**
- Test numbers can reportedly message up to 5 pre-verified recipients free, enough for a demo — [Meta get-started docs](https://developers.facebook.com/docs/whatsapp/cloud-api/get-started/) **[snippet only]**

**Reading documents (OCR)**
- Hindi: on clean rendered text ten systems all scored 91–98 (chrF++), but on 300 **real scans** nine of ten collapsed. Gemini 2.5 Flash led at 86.3 and Claude Opus 4.7 scored 82.2, against GPT-5.5 at 58.5 and EasyOCR at 58.3. Open model Qwen3-VL-8B reached 75.2 on a single 24 GB GPU — [Jun 2026 preprint, single author](https://arxiv.org/pdf/2606.29213) **[abstract read]**
- Sarvam reports 87.39 overall on its own 22-language benchmark — [Sarvam Vision 2.1](https://www.sarvam.ai/blogs/sarvam-vision-2-1) **[snippet only; vendor claim]**

**Speech in Indian languages**
- Voice of India (Apr 2026; 36,691 speakers, telephone speech, a lenient error metric). Best system per language: Hindi 5.0%, Bengali 6.0%, Marathi 9.4%, Tamil 14.2%, Telugu 18.2%, Bhojpuri 18.4%, Maithili 24.7%. Errors roughly double from the best to the worst audio quality — [Josh Talks](https://voiceofindiablogs.ai.joshtalks.com/) **[read at source; published by the benchmark's own team]**
- Real farm recordings (10,934 clips): best word error rate 16.2% in Hindi and 35.1% in Odia — [Digital Green, Feb 2026 preprint](https://arxiv.org/pdf/2602.03868) **[abstract read]**. Contrast with 5.0%: field audio and specialist terms are much harder.

**Costs**
- Sarvam pay-as-you-go: speech-to-text ₹0.49/min; text-to-speech ₹2 per 1,000 characters (V4 Flash); document parsing ₹0.50/page and extraction ₹1/page; translation ₹2 per 1,000 characters; its 105B model ₹10 in / ₹25 out per million tokens. **₹100 free credit** on sign-up — [Sarvam pricing](https://www.sarvam.ai/api-pricing) **[read at source, Dec 2026]**

**Government data links**
- DigiLocker partners must be registered legal entities with digital signatures and official-domain email. "No requests of temporary access for any testing purpose etc. will be entertained." — [DigiLocker partner SOP](https://cf-media.api-setu.in/resources/Partners-SOP.pdf) **[read at source]**

### Inferences

**Cost per session (own arithmetic from the Sarvam rates above):** a 3-page document (extraction ₹3) + 2 minutes of speech (₹0.98) + 1,000 characters spoken back (₹2) + about 10,000 tokens in and 2,000 out (₹0.15) is roughly **₹6**. Cost is not the constraint; reliability and access are.

**Form factors compared**

| | Extension | Phone web app | Android app | WhatsApp bot |
|---|---|---|---|---|
| Reach in India | Low (desktop only, ~16% of use) | High | High, needs install | Highest familiarity |
| Reads other sites | Yes, with limits | No (paste, upload, photo) | Selected text and shared files | Forwarded files |
| Main blocker | Mobile, PDFs, Gemini overlap | Users must come to it | Install friction | Meta's AI rule, India not exempt |
| Reminders | Weak | Calendar file, SMS, web push | Strong | Paid templates |
| Hackathon demo risk | Low if unpacked | **Lowest** | Medium | Medium; test number only |

**WhatsApp reading:** "an AI that explains any document" looks like AI as the primary function, so it is at risk. "A hospital's or NGO's service desk that uses AI to help its own clients" looks incidental. The call is Meta's. Use WhatsApp as an optional *delivery* channel (share a checklist, reminder link) and not as the product's foundation. ASHABot's 2024 success predates these terms.

**What demos reliably (judgement, from the evidence above)**
- Safe: clean printed PDFs in English or Hindi; one document type; 5–10 hand-checked rules; pre-tested sample documents; downloadable form, letter and calendar file.
- Risky: live photos of crumpled paper, handwriting, noisy-room speech, dialects, live government portals, one-time passwords, anything needing DigiLocker.
- Always carry a cached run and a recorded backup.
- Synthetic documents only. This satisfies free-tier terms and avoids handling real personal data.
- A strong credibility move: a small test set (e.g. 30 documents) reporting quote-match rate, field accuracy and correct refusals, including wrong and scam documents.

### Gaps
- Whether Meta treats a non-profit, single-purpose document helper as an "AI Provider" is undocumented. Meta lists a contact for eligibility queries.
- No open API terms were found for myScheme (the national scheme finder).
- Bhashini access terms were not checked.
- No Indian-language benchmark was found for *structured extraction* (fields and tables) as opposed to plain text reading.

---

## Idea seeds

Selection rules: every idea ends in a finished step, not a summary. Only seed 14 is a browser extension. Feasibility covers a small student team and names the main blocker. "Evidence" points to the sections above, where sources and labels are given.

**1. Last-Mile Pack (scheme and pension applications)**
- **User:** a helper (family member, NGO worker, common service centre operator) assisting a low-literacy applicant.
- **Trigger:** "Am I eligible for this pension, and what do I carry?"
- **Output:** rule-by-rule result (meets / doesn't / can't tell) with the exact clause, a pre-filled application, a document checklist, and an office-visit slip with date and time.
- **Action enabled:** a complete application is submitted in one visit.
- **Evidence:** Delhi pension trial (help raised completion; the unassisted submission step was the failure point); 6/11/18% food-benefit trial; caseworker RCT.
- **Feasibility: High** for 5–10 hand-coded schemes. Blocker: keeping rules current.

**2. Hospital Bill and Claim-Rejection Fighter**
- **User:** a patient's family holding an insurer's rejection or short-payment letter.
- **Trigger:** the letter arrives.
- **Output:** rejection reason matched to the policy clause, missing-document list, a ready appeal letter with quoted clauses, and an escalation date.
- **Action enabled:** a dated appeal is sent.
- **Evidence:** pre-filled and streamlined forms; deadlines; quote verification, because legal AI tools still hallucinated 17–33% of the time.
- **Feasibility: Medium.** Blockers: policy wording variety, sensitive health data. Demo with synthetic files.

**3. Notice Clock**
- **User:** a tenant, small trader or taxpayer who receives an official notice.
- **Trigger:** a photo or PDF of a notice they fear.
- **Output:** who sent it, what is demanded, response deadline, a genuine-or-suspicious check against official contact details, a draft reply, and a calendar entry.
- **Action enabled:** reply filed, or a scam avoided, before the deadline.
- **Evidence:** court-notice redesign and reminders cut missed dates 13–21%; deadline experiments; injection risk from hostile documents.
- **Feasibility: Medium-High** for one or two notice types. Blocker: legal-advice boundary, so route complex cases to legal aid.

**4. Discharge-to-Doses Planner**
- **User:** a carer taking a patient home.
- **Trigger:** discharge summary handed over.
- **Output:** a day-by-day medicine and follow-up schedule read aloud in the local language, with every dose confirmed against the paper by the carer, plus a booked follow-up.
- **Action enabled:** follow-up attended; correct first-day doses set up.
- **Evidence:** appointment reminders (RR 1.14); date-and-time planning; danger of wrong pre-fills.
- **Feasibility: Medium.** Blockers: handwriting, clinical safety. Needs a pharmacist check and no dosing advice.

**5. Form Rehearsal**
- **User:** a first-generation college applicant or parent facing a scholarship form.
- **Trigger:** opens the form, or its PDF, before the deadline.
- **Output:** a practice run that asks each question in plain language, flags likely rejection causes (name mismatch, expired income certificate), and exports a copy-ready answer sheet with a submit-by appointment.
- **Action enabled:** a correct first-time submission.
- **Evidence:** aid-form help raised submissions 15.7 pp while information alone did nothing; the 800,000-student null warns against a messages-only version.
- **Feasibility: High** for one scholarship. Blocker: AI terms if under-18s use it directly, so aim at parents, teachers or 18+.

**6. Two-Minute Consent**
- **User:** a patient asked to sign a surgery or trial consent form.
- **Trigger:** the form is handed over.
- **Output:** key risks by voice, three "tell it back" checks, and a printed list of the patient's unanswered questions for the doctor.
- **Action enabled:** the patient asks those questions, then signs or defers knowingly.
- **Evidence:** thinking-first prompts cut over-reliance (but are disliked, so keep to three); sources get little checking.
- **Feasibility: Medium.** Blocker: hospital permission. Demo with a public sample form.

**7. Helper's Co-pilot (offline-first, for intermediaries)**
- **User:** a service-centre operator, legal-aid volunteer or community health worker.
- **Trigger:** a client asks something outside the helper's usual cases.
- **Output:** an answer only from approved documents with the page shown, or an explicit "not in my sources" plus a one-tap handover to a named expert with a response time.
- **Action enabled:** the helper files, refers or refuses correctly on the spot.
- **Evidence:** caseworkers +27 pp with accurate AI; wrong AI badly hurt easy questions; escalation at ASHABot averaged 59 hours and closed 19 of 264 questions.
- **Feasibility: Medium-High.** Blocker: finding a partner organisation, and expert response time.

**8. Loan Truth Card**
- **User:** a first-time borrower on a lending app.
- **Trigger:** sees the offer screen or loan agreement.
- **Output:** total repayment and effective annual rate computed by code from extracted figures, a two-offer comparison, and a "decide tomorrow at 6 pm" plan or a filled complaint draft.
- **Action enabled:** decline, renegotiate or complain.
- **Evidence:** deterministic checks; structure changes have the least-negative nudge evidence; confirm pre-filled numbers.
- **Feasibility: High** for the maths; **Medium** for extraction from screenshots. Must not become personalised financial advice.

**9. Panchayat Notice to Voice Task**
- **User:** farmers or residents who get circulars as PDFs or photos.
- **Trigger:** a field officer uploads the circular once.
- **Output:** a short voice message per eligible group, "who must do what, where, by when", with a reply key to reserve a camp slot.
- **Action enabled:** slot reserved and attended.
- **Evidence:** Haryana hubs + SMS (most cost-effective) and "reserved for you" wording; speech error rates.
- **Feasibility: Medium.** Blockers: dialect speech, telephony or WhatsApp costs. Use button replies rather than free speech.

**10. Wrong-Answer Drill (trust training and test-bench)**
- **User:** students, new caseworkers, or any team deploying AI explainers.
- **Trigger:** onboarding, or before launching a tool.
- **Output:** explanations with planted errors; it scores how often people catch them under different source designs, then recommends the safest design.
- **Action enabled:** the team ships the design that measurably catches errors, or blocks launch.
- **Evidence:** highlights dropped error-spotting from 72% to 55%; only 9.8% of cited answers checked; trust and behaviour diverge.
- **Feasibility: High.** Blocker: enough participants for a fair result. Also a good way to validate any other idea here.

**11. Share-to-Check (Android)**
- **User:** a family member who receives a forwarded "government scheme" message or PDF.
- **Trigger:** taps Share, or selects text, in any app.
- **Output:** verdict of matches official source / contradicts / not found, the official link, and a ready correction to send back.
- **Action enabled:** apply on the real site, or stop the forward.
- **Evidence:** 84% mobile use; injection and scam risks; abstention.
- **Feasibility: Medium.** Blocker: a reliable official-source index. Restrict to one state or one ministry.

**12. Appeal-Ready RTI and Grievance Builder**
- **User:** a citizen whose application has stalled.
- **Trigger:** "I applied three months ago and heard nothing."
- **Output:** a filled information request or grievance with the right office, facts drawn from the user's receipt, and an appeal date computed by rule.
- **Action enabled:** request filed; appeal auto-drafted when the clock runs out.
- **Evidence:** human form help outperformed information alone in US trials; deadlines; pre-fill only from verified receipts.
- **Feasibility: High** for drafting; submission stays manual. Blocker: correct office lookup (these legal time limits were not researched here and need checking).

**13. Private Paper Reader (on-device)**
- **User:** someone unwilling to upload medical, legal or ID papers.
- **Trigger:** opens a sensitive document.
- **Output:** fully offline extraction of dates, amounts and obligations into a checklist and calendar file; ID numbers masked.
- **Action enabled:** obligations scheduled without data leaving the phone.
- **Evidence:** Gemma 4 E2B at about 1.1 GB; free AI tiers bar personal data; DPDP duties due May 2027.
- **Feasibility: Medium.** Blockers: Hindi quality unproven, older phones. A privacy story judges can see: run it in airplane mode.

**14. Eligibility Side-Panel (extension, narrowed version of the candidate idea)**
- **User:** a student or helper on a laptop reading a scheme, scholarship or job page.
- **Trigger:** selects the criteria and right-clicks.
- **Output:** questions generated from the selection, a coded rule result with the exact clause beside each answer, then an application checklist and deadline saved across sites.
- **Action enabled:** apply, or skip with a reason, and track several applications in one list.
- **Evidence:** no-warning temporary access exists; Gemini in Chrome already does page quizzes, so value must lie in verified rules, saved profile and tracking.
- **Feasibility: High** for a desktop demo. Blockers: no Chrome mobile, local PDFs unreliable (offer upload), Gemini overlap. Say "works on most desktop pages", not "every site". Plain question cards fit better than scratchcards, for which no evidence was found.

**15. Clause Swap for Renters and Gig Workers**
- **User:** someone about to sign a rental or platform-work agreement.
- **Trigger:** receives the PDF.
- **Output:** the three clauses that cost most for *their* situation, suggested replacement wording, and a polite negotiation message.
- **Action enabled:** message sent before signing.
- **Evidence:** cheap checking reduces over-reliance; quote verification; timing help to the decision moment.
- **Feasibility: Medium-High.** Blocker: state-specific law, so frame as questions to ask and not legal advice.

**Shortlist signal from this evidence alone:** seeds 1, 5, 7 and 12 are closest to what worked when *humans* provided the help (completing a real form); software doing the same is untested. Seed 10 is the cheapest way to add original data. Seed 14 is the most honest version of the extension idea. The phone web app is the lowest-risk form factor for all of them.
