# The ceiling of mainstream AI assistants for document work, December 2026

**Pages accessed 25 December 2026.** This extends `Making complex information actionable\existing_products.md`; findings already there are only pointed to.

**Tags**
- `[READ]` = page opened with an extraction tool (automated, so check exact quotes before putting them on a slide).
- `[SNIPPET]` = seen only in a search summary; page not opened.
- `(vendor claim)` = the company says so.
- `[NOT IN INDIA YET]` = a rollout gap, not a real ceiling. Do not build on it.

**Coverage limits**
- OpenAI's release notes were read back to 7 August 2026. The Gemini pass covered 30 June to 15 December 2026. Not seeing a feature there does not prove it is absent.
- No assistant was tested hands-on. Every reliability claim comes from someone else's test.

**Classes:** A = does it by default. B = does it with a good prompt. C = attempts it, unreliably. D = lacks the data, position, persistence or incentive.
Test used for D: "would a better model, a paid plan or one new connector fix this?" If yes, it is not D.

## 1. What do the assistants do now with documents?

### Takeaway
Explaining, visualising, quizzing on and interacting with a document are now default features, mostly free. Infographics and "cards from a PDF" cannot be the innovation.

### Cited Findings

**Capability map** (classes are my judgement from the sources cited in these notes)

| Capability | Class | Basis |
|---|---|---|
| Summary, explanation, next steps | A | Core function of all five |
| Infographic from a document | A (accuracy: C) | Gemini Notebook, below |
| Slides, audio and video overviews | A | Gemini Notebook, below |
| Quizzes and flashcards | A | ChatGPT all consumer plans, below; NotebookLM in earlier notes |
| Interactive visual answers | A | ChatGPT Intelligent UI, Gemini generative UI |
| Reminders, daily briefings, web monitoring | A/B | ChatGPT Free, Gemini Tasks in India; section 2 |
| Remembering a user's profile | A/B | Section 2 |
| Asking the user eligibility questions | B; C if not prompted | Section 4 |
| Clause risk flags | B; C for completeness | Section 4 |
| Comparing several documents | B | Multi-file upload |
| Finding contradictions, citing the right page | C | Section 4 |
| Indian-script scans | C, varies by model | Section 4 |
| Knowing what happened to other people; peer comparison; speaking for the issuer; a record both sides accept | D | Section 5 |

**Google**
- NotebookLM's help pages now call it "Gemini Notebook". Free users get 100 notebooks and 50 sources each `[READ]` (vendor claim) — [Google Help](https://support.google.com/notebooklm/answer/16213268?hl=en)
- A source can be up to 500,000 words or 200 MB `[READ]` (vendor claim) — [Google Help](https://support.google.com/notebooklm/answer/16269187)
- **Infographics in Gemini Notebook:** choice of output language, three detail levels, three orientations and several visual styles, plus a free-text prompt. Output is a PNG. 18+ only. Google warns of possible visual or factual errors `[READ]` (vendor claim) — [Google Help](https://support.google.com/gemininotebook/answer/16758265)
- A third-party guide says words and numbers inside the infographic cannot be edited because it is one image `[SNIPPET]` — [Venngage](https://venngage.com/blog/notebooklm-infographic/)
- Free users hit a cap after a few videos, slide decks or infographics per notebook `[SNIPPET]` — [Fast Company](https://www.fastcompany.com/91467915/notebooklm-guide-google-docs). I found no exact official number.
- **Gemini generated interfaces:** "dynamic view" codes a custom interactive page per prompt. Google launched it as an experiment on 18 November 2025 and noted waits of a minute or more and occasional inaccuracies `[SNIPPET here; page read for the earlier notes]` (vendor claim) — [Google Research](https://research.google/blog/generative-ui-a-rich-custom-visual-interactive-user-experience-for-any-prompt/). I could not confirm its December 2026 status for free or Hindi users.
- Gemini takes up to 10 files per prompt, 100 MB each (video larger). **Google itself warns that large uploads may give responses that miss connections or details**, and suggests smaller files or a paid plan `[READ]` (vendor claim) — [Gemini Help](https://support.google.com/gemini/answer/14903178)

**OpenAI** (all from the [ChatGPT release notes](https://help.openai.com/en/articles/6825453-chatgpt-release-notes) `[READ]`, vendor claims)
- 14 August 2026: interactive quizzes, all consumer plans.
- 22 September 2026: interactive flashcards, all plans.
- 7 October 2026: "Intelligent UI" mixes text, visuals and interactive elements in answers; Free and Go from 8 October.
- 1 October 2026: phone camera scans several pages into one PDF (iOS rolling out).
- 17 September 2026: ChatGPT for Word on all plans, including Free.
- `[NOT IN INDIA YET]` US only: lab results (9 December), Tax Checkup (3 December), Finances for Free and Go (2 October).

**Microsoft and Anthropic**
- Copilot Tasks launched as a waitlisted preview, reported 27 February 2026, and can run once or on a schedule `[SNIPPET]` (vendor claim) — [Microsoft](https://www.microsoft.com/en-us/microsoft-copilot/blog/?p=7226), [eWeek](https://www.eweek.com/news/microsoft-previews-copilot-tasks-multi-step-workflows/). India availability not found.
- Claude memory is on by default on Free and paid plans `[SNIPPET]` (vendor claim) — [Claude Help](https://support.claude.com/en/articles/11817273-use-claude-s-chat-search-and-memory-to-build-on-previous-context). Scheduled tasks need a paid plan `[READ]` (vendor claim) — [Claude Help](https://support.claude.com/en/articles/13854387-schedule-recurring-tasks-in-claude-cowork)

### Inferences
- An infographic can be part of the packaging, not the pitch. The one weakness worth using is that Google's version is a fixed image with an accuracy warning. A visual whose every number links to its clause would be better, but it is a feature.
- "An agent that runs on PDFs, finds hidden clauses, asks questions and recommends steps" is class A/B today.

### Gaps
- Consumer Copilot file limits conflicted across sources and are not reported. Claude's free upload limits were not confirmed.
- Whether infographics render Indian scripts correctly was not found. A teammate can test this in ten minutes.

## 2. What do memory, projects, scheduled tasks, agents and connectors allow, and what are the limits?

### Takeaway
Reminders and monitoring are no longer a gap, including for free users in India. What remains are caps and one odd hole in ChatGPT, both easy for vendors to fix.

### Cited Findings

**ChatGPT scheduled tasks** `[READ]` (vendor claim) — [OpenAI Help](https://help.openai.com/en/articles/10291617-scheduled-tasks-in-chatgpt)
- Active tasks: 3 on Free and Go, 5 on Plus, 15 on Pro. Free runs at most once a day.
- Monitoring tasks check for changes and notify only on relevant updates. They can use information from earlier runs.
- **A task created in a project "can't access files you uploaded or stored in that project."** So ChatGPT can watch a web page, but not simply re-check it against the PDF stored in your project.
- Event triggers cover Gmail, Slack and GitHub, and are not on Free or Go. Inactive tasks may pause automatically.

**ChatGPT uploads**
- Free: 3 files a day, 5 files per project. Files stored in projects are handled differently from direct chat attachments; embedded images may be left out `[READ]` (vendor claim) — [OpenAI Help](https://help.openai.com/en/articles/8555545-file-uploads-faq)

**Agents**
- "Dots", OpenAI's always-on agents, launched 29 September 2026 for Pro and reached Plus on 2 December in supported regions `[READ]` (vendor claim) — [release notes](https://help.openai.com/en/articles/6825453-chatgpt-release-notes). India was not named either way.
- **Gemini Tasks: free in India from 17 November 2026**, running in the background, including daily briefings from email and calendar `[READ]` (vendor claim) — [Gemini release notes](https://gemini.google/release-notes/). On 2 December it widened to 190 countries, with up to 15 tasks at once `[READ]` — [9to5Google](https://9to5google.com/2026/12/02/gemini-tasks-free/)
- Gemini agent (14 December 2026) adds a morning brief and reminders, and can flag an unpaid invoice before a late fee. `[NOT IN INDIA YET]`: US, Canada, Australia and South Korea, more countries "early next year" `[READ]` — [9to5Google](https://9to5google.com/2026/12/15/googles-gemini-agent-will-win-because-its-already-everywhere/)

**Personal context**
- Gemini's Personal Intelligence launched in India on 14 April 2026, first for paid users, off by default `[SNIPPET]` (vendor claim) — [Google India](https://blog.google/intl/en-in/products/personal-intelligence-launches-in-the-gemini-app-in-india/)

**Something that went away**
- **OpenAI is retiring ChatGPT group chats.** Since 9 July 2026 no new group chat can be created or joined. No direct replacement is named; OpenAI says it is still "exploring" collaboration `[READ]` — [OpenAI Help](https://help.openai.com/en/articles/12703475-group-chats-in-chatgpt). Paid users can still share Spaces and Pages.

### Inferences
- **This weakens an earlier seed.** "Does This Change Affect Me?" (seed 5) is now mostly class B: a free Gemini or ChatGPT task can watch a notice page. The remaining edge is reliability and having both versions, which is thin.
- A "remembers you across documents" pitch is also weak. Memory is free at ChatGPT and Claude, and arriving at Gemini.
- Group chats closing suggests that several people around one document is not a current priority. It is one signal, not proof.

### Gaps
- Whether Gemini Tasks can use an uploaded PDF as the thing to compare against was not found.
- Hindi support for Gemini Tasks was not found.

## 3. What do they officially say they cannot or will not do?

### Takeaway
Policies do not stop assistants from explaining documents. They do restrict anyone, including the team, from offering licensed-type advice or automating high-stakes decisions without a human.

### Cited Findings
- OpenAI usage policies (effective 17 December 2026) bar "tailored advice that requires a license, without appropriate involvement by a licensed professional", and automating high-stakes actions in legal, medical, education, housing, employment, credit and insurance without human review `[READ]` — [OpenAI](https://openai.com/policies/usage-policies/)
- Google's prohibited use policy (last modified 17 December 2024) bars automated decisions with material harm to individual rights without human supervision, naming employment, healthcare, finance, legal, housing, insurance and social welfare `[SNIPPET]` — [Google](https://policies.google.com/terms/generative-ai/use-policy)
- Gemini Notebook answers only from the sources uploaded `[READ]` (vendor claim) — [Google Help](https://support.google.com/notebooklm/answer/16269187)
- Languages: ChatGPT added a Hindi voice option on 15 October 2026 `[READ]` (vendor claim) — [release notes](https://help.openai.com/en/articles/6825453-chatgpt-release-notes). Gemini in Chrome covers Hindi and other Indian languages (see earlier notes).
- Price in India: ChatGPT Go was offered free for 12 months to Indian users who signed up from 4 November 2025 `[SNIPPET]` — [TechCrunch](https://techcrunch.com/2025/10/27/openai-offers-free-chatgpt-go-for-one-year-to-all-users-in-india). Whether the offer continues was not found.

### Inferences
- If the team builds on OpenAI's API, these rules bind the team. "The issuer confirms" or "the user decides" is a safer design than "the AI decides".
- "It's free" and "it speaks Hindi" are not differentiators in India.

### Gaps
- Official Indian-language lists for Copilot, Claude and Gemini Notebook were not verified.

## 4. Class C: what do they attempt unreliably, and what do users complain about?

### Takeaway
The best-supported weakness is silent omission: the answer looks complete but misses something, and most people do not check. Several key studies used older models, so the team must retest before quoting them as current.

### Cited Findings

**C1. Catching contradictions and hidden conditions**
- Smallpdf test (May 2026, published 16 June 2026): 40 business PDFs, each with one planted error, paid tiers. **ChatGPT (GPT-5) caught 85%, Gemini 3.1 Pro 62%**, and Copilot and ChatPDF missed most. The four-tool average miss rate was 54% `[READ]` — [Smallpdf](https://smallpdf.com/blog/ai-document-accuracy-study)
- Cautions: Smallpdf sells a rival tool. The prompt asked for a summary and all facts, not for contradictions. Newer models have shipped since. **Do not quote the 54% without ChatGPT's 85%.**

**C2. Pointing to the right page**
- In the same test, 79 of ChatGPT's 507 citations (16%) pointed to sections that do not exist, against 2% for Gemini. ChatGPT, Gemini and Copilot gave the same answer on only about two-thirds of reruns, from 12 reruns `[READ]` — [Smallpdf](https://smallpdf.com/blog/ai-document-accuracy-study)

**C3. Noticing what is missing from a contract**
- CLAUSE (revised 7 January 2026): best F1 for detecting omissions was 65.4 on one contract set (Gemini 2.5 Flash) and 48.5 on a harder one (Gemini 2.0 Flash) `[READ]` — [arXiv 2511.00340](https://arxiv.org/html/2511.00340v2). *Small, older models; not retested.*
- ContractEval (August 2025): best F1 was 0.644 (GPT-4.1 mini) across 41 clause types. Two models broken out by category scored near zero on some rare, high-risk clauses such as "Notice Period to Terminate Renewal" `[READ]` — [arXiv 2508.03080](https://arxiv.org/html/2508.03080v1). *Older models.*

**C4. Asking you the question it needs answered**
- May 2026 paper: ten models often recognised an ambiguous question when asked to judge it (GPT-4o 80%), yet asked a clarifying question less than 5% of the time. Giving them documents to read reduced asking further in most models `[READ]` — [arXiv 2605.25284](https://arxiv.org/html/2605.25284). *All 2025-or-older models, general questions, no instruction to ask.*
- Current evidence from earlier notes: the best model met 76.93% of criteria on US food-aid questions (21 December 2026) — [Vals AI](https://www.vals.ai/benchmarks/snap)

**C5. Helping a real person, not a test question**
- Oxford trial, 1,298 UK adults, Nature Medicine, 9 February 2026: the models alone identified relevant conditions in 94.9% of cases, but **people using them did so in under 34.5%, worse than the control group**. In 16 of 30 sampled chats, the first message left out key details `[READ]` — [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC12920132/). *Data from August to October 2024 with GPT-4o, Llama 3 and Command R+. Medical advice, not documents.*

**C6. Reading Indian-script scans**
- June 2026, real printed Devanagari scans (chrF++, higher is better): Gemini 2.5 Flash 86.3, Claude Opus 4.7 82.2, **GPT-5.5 58.5**, about the same as the free tool EasyOCR (58.3). All ten systems scored 91 to 98 on clean images `[READ]` — [arXiv 2606.29213](https://arxiv.org/html/2606.29213). *Real scans were short Sanskrit phrases, not Hindi pages.*

**What users report**
- 71% of 1,005 professionals act on AI summaries without checking the file. 43% have caught an invented number, date or clause. 14% had a missed deadline or delay `[READ]` — [Smallpdf](https://smallpdf.com/blog/ai-document-accuracy-study)
- F-Secure, 1,500 US and UK consumers, April 2026: 80.9% of chatbot users feel uncertain at times; 70.1% check only sometimes, rarely or never. **The top barrier is having no reliable source to check against (37.5%)** `[READ]` — [F-Secure](https://www.f-secure.com/en/partners/illuminate-research/consumer-ai-survey-april-2026)
- OpenAI forum posts describe invented facts and citations not present in uploaded files `[SNIPPET]`, undated and anecdotal — [post 1](https://community.openai.com/t/constantly-invents-facts-which-are-not-in-source-material/1225604), [post 2](https://community.openai.com/t/fabricated-citations-from-project-documents/1260660)

### Inferences
- C-class gaps shrink with each model release. A product resting only on "chatbots make mistakes" has a short life. Use C as a supporting argument and D as the foundation.
- C5 is the most durable of these, because the failure sits between the person and the model. Better models may not fix it alone.
- No Indian survey of document use was found, so do not present the US and UK figures as Indian.

### Gaps
- No study was found that tests December 2026 models on Indian consumer documents. **Running one (10 documents, 3 assistants, planted traps, counted misses) would give the team original evidence.**
- Reddit threads were not found; only OpenAI's own forum.

## 5. Class D: what do they structurally lack, and could Google or OpenAI ship it within a year?

### Takeaway
Four things pass the D test, and all come from position, not intelligence: the assistant sees one private reader at a time. It does not speak for the issuer, bind the other party, see outcomes or show how you compare with others. None is permanent.

### Cited Findings
- The assistant's multi-person surface shrank: see group chats in section 2 — [OpenAI Help](https://help.openai.com/en/articles/12703475-group-chats-in-chatgpt)
- Indian issuers are starting to take the issuer position themselves. Since 1 May 2026, CBI notices carry a QR code. It opens the agency's ABHAY chatbot, which checks the agency's own database and says whether the notice is genuine `[READ]` — [ThePrint](https://theprint.in/india/from-may-1-cbi-notices-to-carry-qr-code-to-verify-genuineness/2909833/)
- The government picked CoRover for a reusable AI assistant platform, starting with DigiLocker `[SNIPPET]`, with reports differing on the vendors — [The420](https://the420.in/corover-government-agentic-ai-platform-digilocker/). One search found no ChatGPT, Gemini or Claude connector for DigiLocker.
- Docusign has let signers ask questions about an agreement before signing since 13 January 2026 `[SNIPPET]` (vendor claim) — [Docusign](https://www.docusign.com/blog/ai-assisted-agreement-summaries-Q-A)

### Inferences

| D item | Why they lack it | How they could ship it within a year | Durability |
|---|---|---|---|
| **D1. Issuer's voice.** An answer the sender stands behind, corrected once for every reader | Private chats. The author never learns that 40 readers misread line 6 | Google adds "ask this document" to Docs, Forms or Classroom with a question report for the owner. Technically easy | Medium. Best defence is local issuers, paper notices and Indian languages |
| **D2. Record between two parties.** What was promised, confirmed by both | It serves one account holder; the other side has not agreed to anything | Shared Pages with sign-off, or Docusign or WhatsApp adding it | Medium. Partly habit and trust, not technology |
| **D3. Comparison with peers.** "62 of 80 similar agreements do not have this clause" | It can say "unusual" but shows no countable set behind it. Pooling private uploads raises consent problems | OpenAI has the volume and could publish opt-in statistics; or a legal-data firm licenses a set | Medium to high, if the dataset is real |
| **D4. Outcomes.** What happened after people signed, applied or appealed | Chats end before the result, and nobody reports back | Ask users "how did it go?" or read result emails through Gmail | High in data, but very slow for students to build |

**Looks like D, but is weaker**
- *Is this notice genuine?* The assistant lacks the issuer's database, but so does the team. Issuers are solving it themselves.
- *Auditing its own omissions.* Vendors have little reason to advertise misses, but one assistant can already check another. This is C with an incentive gap.
- *A named, accountable human.* A real gap, but a service business, not software.
- *Serving many people at once* (one notice, 300 students). An agent plus a spreadsheet can attempt it, so B/C.
- *Offline or shared-phone use.* A design choice, not a ceiling.

### Gaps
- Whether OpenAI or Google plan any of these is unknown. The "within a year" arguments are reasoning, not reporting.

## 6. Which product concepts fall outside the ceiling?

### Takeaway
Best fit: **Notice Loop**, because it needs the issuer, can be tried on campus and covers many document types. **Said vs Signed** is the more striking story. No concept is free of rivals, and "not found" below rests on only one to three searches each.

### Cited Findings (nearest rivals)
- **CaoLiao** QR codes let readers ask AI questions about an attached PDF or Word file (30 April 2025). The article does not say whether authors see the questions `[READ]` (vendor claim) — [CaoLiao](https://cli.im/en/article/2371.html)
- **Uniqode** has a similar assistant for PDF QR codes `[SNIPPET]` (vendor claim) — [Uniqode](https://docs.uniqode.com/en/articles/15418344-ai-capabilities-at-uniqode)
- **PromiseGuard**, a hackathon project, sorts spoken commercial terms from "possibility" to "confirmed" with transcript evidence `[SNIPPET]`; the page returned "gone" when opened — [lablab.ai](https://lablab.ai/u/@abdullahhabeel)
- **NuSummit** describes comparing an insurance sales call with the actual policy terms. It is a vendor case study; the insurer appears to be the user `[SNIPPET]`, page blocked — [NuSummit](https://www.nusummit.com/?p=53048)
- **InfoLossQA** (ACL 2024) is research that generates questions showing what a simplified text left out `[SNIPPET]` — [ACL](https://aclanthology.org/2024.acl-long.234.pdf)
- **Authority Verification Engine** checks whether AI summaries are supported by their sources; omissions are not its stated focus `[SNIPPET]` — [Product Hunt](https://www.producthunt.com/products/authority-verification-engine/launches)
- **ContractNerd** (NYU, 27 October 2025) labels lease and employment clauses missing, unenforceable, risky or sound, for New York City and Chicago `[READ]` — [EurekAlert](https://www.eurekalert.org/news-releases/1102793)
- **Gavel Exec** marks clauses on-market, off-market or missing, for lawyers `[SNIPPET]` (vendor claim) — [Gavel](https://www.gavel.io/features/benchmarking)

### Inferences

**1. Notice Loop: the document that learns where it confuses people (D1). Recommended.**
- *How it works:* An office uploads a notice and gets a QR code. Readers ask by voice or text in their language. The AI answers only from the text. If the text does not settle it, the reader sees "the notice does not say", and the question joins a group sent to the office. The office answers once, and everyone who asked gets the official answer. The office sees a heat map of confusing lines.
- *Works on:* college circulars, housing society notices, HR policies, hospital instructions, scheme guidelines.
- *Why not ChatGPT:* It cannot answer for the office, and the office never learns what readers misunderstood.
- *Nearest rival:* CaoLiao and Uniqode on the reader side; Docusign for contracts. Two searches found no tool reporting confusing passages back to authors.
- *Main risk:* Offices may not reply. Google could copy it. Test with one real campus notice.

**2. Said vs Signed: promises against paper (D2).**
- *How it works:* The user records, forwards or types what was promised. The tool lists each promise as "in the document", "contradicted" or "missing", then drafts one short message asking the other side to confirm the missing ones. Their reply becomes the record.
- *Works on:* rent agreements, insurance, job offers, coaching or college admission, loans, vehicle sales.
- *Why not ChatGPT:* It can compare if you give it both sides (class B). It does not get the other party to confirm. **The confirmation step is the product; without it this is a prompt.**
- *Nearest rival:* PromiseGuard and NuSummit. Two searches found no consumer version tied to a document.
- *Main risk:* Recording consent, and whether a reply has legal weight. Neither was researched.

**3. Blind Spot: what did the AI leave out? (C1 to C3, plus the incentive gap)**
- *How it works:* Paste any chatbot's summary with the original. The tool ignores what was said and shows what was dropped: conditions, exceptions, dates, amounts and unreadable pages, ranked by whether each would change the decision.
- *Works on:* any document with a summary, including policies, contracts, medical reports and notifications.
- *Why not ChatGPT:* It rides on chatbots instead of competing with them. Fixed coverage checks (every number, date and "unless" accounted for) can be measured.
- *Nearest rival:* Authority Verification Engine; InfoLossQA in research. Two searches found no consumer omission checker.
- *Main risk:* The weakest moat of the five. A second assistant with a good prompt does part of it, and better models shrink the need. Needs a published error rate.

**4. Odd One Out: how is my document different from everyone else's? (D3)**
- *How it works:* Compare a document with a counted set of the same type and show "clauses only yours has" and "clauses yours lacks", with the numbers.
- *Works on:* rent agreements, offer letters, loan fact sheets, admission and refund terms, insurance policies.
- *Why not ChatGPT:* It can say "unusual" but cannot show the count.
- *Nearest rival:* ContractNerd and Gavel Exec; SignSafe in India scores risk (earlier notes). One search found no Indian consumer tool that shows how common a clause is.
- *Main risk:* Needs data first. A demo could use 50 to 100 public templates and published terms per type, stating clearly that these are not signed contracts.

**5. What Happened Next: outcomes attached to clauses (D4). Vision slide, not the demo.**
- *How it works:* People log what followed: deposit returned or not, claim paid or not, form rejected and why. New readers see real results beside the clause.
- *Works on:* rental deposits, claims, applications, refunds.
- *Why not ChatGPT:* It never learns the result.
- *Nearest rival:* Bima Nyay and Claimology match past insurance awards (see `top_candidate_check.md`). One search found no cross-document outcome platform.
- *Main risk:* Empty at launch, biased towards angry users, and open to false reports.

**Dropped:** a document watcher and reminder tool (class A/B now); an infographic maker (A); an agent that reads PDFs and asks questions (A/B); one notice matched to many people (Haqdarshak and [IDinsight BenefitsAI](https://www.idinsight.org/project/benefits-ai-unlocking-access-to-government-social-benefit-programs/) `[SNIPPET]` are close).

**Answer for judges:** "ChatGPT helps one reader understand a document. We connect that reader with the people who wrote it, promised it, or signed the same one."

### Gaps
- None of the five has been tested with users, and no evidence of demand was gathered here.
- Rival searches were shallow. Search again on the chosen concept before the pitch, including Devpost and Indian hackathon lists.
- Before committing, give ChatGPT and Gemini the same task as the concept and record exactly where they stop.
