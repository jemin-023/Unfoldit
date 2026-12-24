# Kill test: One Event All My Papers (A), Crash Test / Notice Loop (B), Odd Clause Out (C)

**Checked 25 December 2026.** Builds on `prior_art_and_delivery.md`, `chatbot_ceiling.md`, `interaction_science.md` and `value_beyond_one_chat.md` in this folder. Findings from those files are marked "(round 1)" and were not reopened.

**Tags**
- `[READ]` = page opened, through an extraction tool or as PDF text. Re-check exact quotes before using them on a slide.
- `[PASSAGES]` = PDF text extracted, relevant parts read, not cover to cover.
- `[SNIPPET]` = search result text only.
- `(vendor claim)` = the maker says so. No product or chatbot was tested.
- "None found in N searches" is a weak negative. Search was US-based and in English.

**Verdicts**

| Concept | Verdict | One-line reason |
|---|---|---|
| A. One Event, All My Papers | Survives if narrowed | No product found that runs one life event across a person's unrelated papers. But both halves exist separately, and no figure shows how often such clashes happen |
| B. Crash Test / Notice Loop | Survives if narrowed (strongest of the three) | Simulated readers and QR document bots both exist. The issuer answering once for everyone is the part a private chat cannot do |
| C. Odd Clause Out | Count half: dead as a lead idea. Rule half: survives if narrowed | Being common does not make a clause fair, and no evidence was found that frequency counts help people. A check against a *binding* rule has a real use |

## 1. Who are the closest rivals to each concept?

### Takeaway
No exact copy of A, B or the narrowed C was found, but each is a new combination of existing parts. "AI extracts, code calculates" cannot be the novelty claim: a Devpost project already advertises it.

### Cited Findings

**Concept A (8 rival searches, plus one lookup of AIRES)**
- **AIRES** (Devpost) is the closest on mechanism. It advertises a 90-day calendar, cross-contract conflict detection (overlapping exclusivity, contradicting confidentiality duties), an AI model that only extracts, and risk flags set by fixed rules. It is aimed at small-business contracts `[SNIPPET; page refused access]` (builder's claim). Its listed open problem: working out which party is the user — [Devpost](https://devpost.com/software/aires)
- **FinSim** (Thakur Shyamnarayan Engineering College, Mumbai, April 2026) is the closest on "one event". It simulates a job loss, medical emergency or new loan in rupees with fixed formulas and no AI. It works from a financial profile the user enters; no contract reading was seen in the parts read `[PASSAGES]` — [IJRASET](https://www.ijraset.com/best-journal/finsim-a-deterministic-financial-shock-and-decision-simulation-system-for-personal-finance-decision-support)
- **Astra AI-CoS** is the closest on "all my papers". It has a "life graph" of obligations with their sources, deadlines extracted from uploads, renewals, and pay-and-receive timelines. Its page mentions no what-if simulation and no conflict checks. Builder, country and users are not stated `[READ]` (vendor claim) — [Astra](https://studio-venky.duckdns.org/astra/tools/)
- **Lifetify** links insurance and financing to a car or property `[SNIPPET; page text was cut off]` (vendor claim) — [Google Play](https://play.google.com/store/apps/details?id=app.lifetify). **Trustbook** stores policies and rental agreements `[SNIPPET]` (vendor claim) — [App Store](https://apps.apple.com/us/app/trustbook/id6746893028)
- **ShockPlan** (Devpost) has playbooks for job loss, eviction and medical bills with projected money impact `[SNIPPET]` — [Devpost](https://devpost.com/software/shockplan)
- Indian calculators cover a single paper, for example notice-period buyout `[SNIPPET]` — [sum.money](https://sum.money/in/notice-period-buyout-calculator/). None in that search covered lease, insurance and loan together.
- Companies already get cross-contract conflict checks `[SNIPPET]` (vendor claim) — [Sirion](https://www.sirion.ai/library/contract-insights/contract-intelligence-conflicting-terms-solutions/)
- **Name collision:** an academic system called **CLASH** (27 November 2026) finds contradictions across organisational policy documents `[PASSAGES]` — [arXiv 2611.36774](https://arxiv.org/abs/2611.36774). Do not use the name "Clash".
- A public benchmark covers gaps and overlaps between life-insurance-style contracts. It is research code with no consumer use described `[READ]` — [GitHub](https://github.com/brains-group/gap_and_overlap_analysis_insurance_contract_benchmark)
- The India-specific vault search returned only regulation news, so the Indian negative for A is weak.

**Concept B (6 rival searches)**
- **Echo** (GovTech Singapore, reported 11 September 2026) is the closest on testing before publishing. Officers paste in a draft, and AI personas based on real focus-group transcripts react. It is in early testing, for public officers only. GovTech says the personas "generate hypotheses, not conclusions". The article mentions no line-level map, no applying of rules to cases, and no channel for public readers `[READ]` — [GovTech](https://www.tech.gov.sg/technews/using-ai-to-test-government-messages/)
- **CivicSim** (UC Berkeley, May 2026) simulates public *opinion* on policies, not how people apply a rule `[READ]` — [Berkeley](https://www.ischool.berkeley.edu/projects/2026/civicsim-synthetic-personas-inclusive-policy-testing)
- An **India-linked paper** (IILM University, Greater Noida, with Stockholm and Ariel; December 2026) simulates citizens and officials at hospital registration on one laptop. The authors say the results do not establish validity `[PASSAGES]` — [CEUR](https://ceur-ws.org/Vol-4352/paper9.pdf)
- **DELTA** (October 2026) is the closest on method: simulated readers apply a rule to cases, and disagreement is counted (round 1) — [arXiv 2610.35461](https://arxiv.org/pdf/2610.35461)
- **Reader side:** AnswerBox (2025) turns a document into a QR question bot; its page does not mention showing owners the unanswered questions `[READ]` (vendor claim) — [Product Hunt](https://www.producthunt.com/posts/793062). CaoLiao is similar (round 1) — [CaoLiao](https://cli.im/en/article/2371.html)
- **Feedback to the author already exists for companies.** Adobe Knowledge AI has an "Unanswered questions" report that treats repeated questions as candidates for new content `[SNIPPET; page refused access]` (vendor claim) — [Adobe](https://guides.adobe.com/knowledge-ai/analytics/unanswered-questions.html). **This weakens round 1's statement that no tool reports confusion back to authors.**
- **personalab** (GitHub) tests products on AI personas and can calibrate them against real users. It is not about policy documents `[SNIPPET]` — [GitHub](https://github.com/weiseer/personalab)
- The Indian hackathon search for a notice simplifier returned only event rules, so that negative is weak.

**Concept C (9 rival searches)**
- **IndiaInsurances** already covers the insurance version. It lists 34,805 policy documents and 70,331 facts, each linked to its clause and page. 135 products were read in full and 3,769 more were machine-read and not yet reviewed (data of 21 October 2026). Its page does not show "X of N policies have this" `[READ]` (publisher's claim) — [Gitea](https://gitea.com/indiainsurances/india-insurance-comparison-tables)
- **Law Insider** shows a raw count on clause pages ("Appears in 58 contracts"), with no comparison to your own document. The page opened listed securities agreements `[READ]` — [Law Insider](https://www.lawinsider.com/clause/standard-terms/_2)
- **KnowMyContract** covers Indian offer letters, rent, loan and other contracts. It flags risky clauses and drafts counter-offers, from ₹149. Its page mentions no peer count or benchmark `[READ]` (vendor claim) — [KnowMyContract](https://fair-sign-ai.lovable.app/check/employment-offer)
- **Acko** has a free analyser that accepts policy PDFs `[SNIPPET]` (vendor claim) — [Acko](https://www.acko.com/health-insurance/policy-analyser)
- Lease red-flag detection is long-standing research: 179 annotated leases and a trained model (2020) `[SNIPPET]` — [arXiv 2010.10386](https://arxiv.org/abs/2010.10386)
- Business tools already sell clause frequency and deviation from "normal" (Spellbook, TermScout, V7; round 1).
- No checker of college or coaching refund terms against the regulator's policy was found in 2 searches. No tenant tool showing "X% of leases have this" was found in 1.
- The Devpost search for C returned irrelevant results, so that negative is weak.

### Inferences
- **A:** the opening is the *link between unrelated papers through one event*. Reminders, storage, extraction and conflict flags are all taken.
- **B:** the opening is "readers apply the rule to a case, we count where they split, the issuer settles it once, and everyone affected gets the answer". Any single step has a rival.
- **C:** the count has no direct consumer rival in India that was found, but absence of rivals may simply reflect absence of demand.

### Gaps
- Devpost refused automated reading. A teammate should open AIRES and ShockPlan by hand before the pitch.
- App stores were only searched through the web, not from an Indian account.

## 2. Could one strong prompt plus the files reproduce the core result?

### Takeaway
For A and C, mostly yes as a one-off. What remains is persistence and repeatable arithmetic, not intelligence. For B, the simulation can be copied with a careful prompt, but a private chat cannot carry the issuer's answer back to all readers.

### Cited Findings
- Gemini Notebook's Data Tables turn many sources into a table you describe, on free plans, exporting to Sheets with citations on a second tab. Building tables is web-only `[READ, third-party guide]` — [Lead with AI](https://www.leadwithai.co/guides/notebooklm-data-analysis)
- One notebook cannot use information from another notebook `[SNIPPET]` — [Lead with AI](https://www.leadwithai.co/ai-tools/notebooklm-data-analysis)
- A ChatGPT scheduled task created in a project cannot access files stored in that project (round 1) — [OpenAI Help](https://help.openai.com/en/articles/10291617-scheduled-tasks-in-chatgpt)
- Free ChatGPT projects hold 5 files (round 1) — [OpenAI Help](https://help.openai.com/en/articles/8555545-file-uploads-faq)
- **CLASH paper, use with care.** Asking a model to list all contradictions in a whole document gave recall above 90% but precision below 14%, so real conflicts were buried in false alarms (F1 .201 to .232). Splitting the job into "find candidate pairs, then check each pair with its context" scored .640 to .809 on the same subset. **Limits:** that prompt baseline covered contradictions *inside one document*, used Mistral Large and Llama 4 Maverick (not ChatGPT or Gemini), and mostly planted errors in English organisational policies `[PASSAGES]` — [arXiv 2611.36774](https://arxiv.org/pdf/2611.36774)
- Directly asking a model how ambiguous a rule is tracked human disagreement only weakly; the many-readers method reached a rank correlation of 0.48 (round 1) — [DELTA](https://arxiv.org/pdf/2610.35461)

### Inferences (reasoned from documented features, not tested)

| | A strong prompt can | It cannot, or not reliably |
|---|---|---|
| **A** | Read 3 to 5 papers, build a table of duties and dates, and draw a date strip for "I quit in March". A paid or patient user could keep it in a project | Guarantee the same arithmetic each time, show which facts a person has confirmed, or automatically check a new paper against confirmed facts and return near a date. This is a **persistence and trust gap that vendors could close** |
| **B** | Invent readers and cases, apply the rules, and list disputed lines. A good multi-step prompt can copy the simulation | Learn where real readers stopped, speak for the issuer, or send one official answer to everyone affected. This is a **position gap** |
| **C** | Compare a document with a rule or template the user supplies, and probably find a well-known rule through web search | Show a countable, sourced set of 50 documents without someone collecting them. But this count is the part with no proven need |

- **A judge's fair objection to A:** "I can do this in Gemini Notebook." The honest reply is that the first run is similar. The product is the confirmed fact table, the event table and the automatic check on the next paper.

### Gaps
- No assistant was tested. Run the same three papers and three events through ChatGPT and Gemini three times each, and count wrong dates, wrong sums and missed links. If they make no errors, A loses most of its case.

## 3. How real and frequent is each problem in India?

### Takeaway
C's narrowed form has the best official evidence. B has strong case evidence but no counts. **A has the weakest evidence: no figure was found for how often one person's papers clash.**

### Cited Findings

**A. Clashing obligations**
- The national auditor's report on scholarships in **Kerala** (laid 11 July 2024) says students availing more than one scholarship under the centrally sponsored post-matric minority scheme "were noticed". The brief gives no count `[PASSAGES]` — [CAG press brief](https://cag.gov.in/uploads/PressRelease/PR-Press-Brief-English-PA-on-Pre-and-Post-Matric-Scholarship-Schemes-for-Scheduled-Caste-Scheduled-Tribe-and-Minority-Students-0668f9ff586a184-97882355.pdf)
- Counts from other CAG audits appeared in search text only: 527 beneficiaries in Jharkhand and 472 pre-matric students across eight states `[SNIPPET]` — [CAG chapter](https://cag.gov.in/uploads/download_audit_report/2023/15.Chapter-5_S-0651c1cac0620f3.45050893.pdf), [Careers360](https://news.careers360.com/pre-post-matric-scholarship-minority-ineligible-fake-beneficiaries-thousands-nsp-national-scholarship-portal-crore-cag-report). The exact source page of each figure was not confirmed. Do not add them together. They may reflect weak controls or duplicate claims, **not students unaware of a clash**.
- Quitting early can cost real money: on 14 May 2025 the Supreme Court upheld a bank's ₹2 lakh bond (round 1) `[SNIPPET]` — [Legal500](https://www.legal500.com/developments/thought-leadership/supreme-court-upholds-validity-of-service-bond-clause-in-employment-contract/)
- Employer health cover "often ends on the last working day or shortly after" `[READ, 15 October 2026]` — [Outlook Money](https://www.outlookmoney.com/personal-finance/laid-off-or-switching-jobs-how-to-keep-your-health-cover-from-disappearing)
- In a survey by insurance firm Plum, 59% had no personal health policy. Only about 350 people answered, and Plum sells cover `[SNIPPET]` — [Business Standard](https://www.business-standard.com/finance/personal-finance/59-of-indians-delay-personal-insurance-rely-on-employer-cover-report-125092501149_1.html)
- **Sources conflict on the deadline for moving employer cover to a personal policy** (30 days before, 45 days before, or a period after leaving). Do not show a number in the demo until the regulation is read — [Outlook Money](https://www.outlookmoney.com/personal-finance/laid-off-or-switching-jobs-how-to-keep-your-health-cover-from-disappearing), [Tata AIG](https://www.tataaig.com/knowledge-center/group-health-insurance/group-health-insurance-after-resignation)

**B. Unclear notices**
- **Irfan Ahmad Hakak v. UT of Jammu and Kashmir.** A 2014 advertisement for a librarian asked for "3 years' experience" without saying which posts counted. The tribunal and the High Court reached opposite results. The Supreme Court found the wording vague, read it in the candidate's favour, and ordered that he be offered the post. Reported 15 October 2026, about 12 years after the advertisement `[READ]` — [LiveLaw](https://www.livelaw.in/supreme-court/ambiguity-in-recruitment-criteria-to-be-construed-in-candidates-favour-supreme-court-554768)
- Other courts have applied the same idea, for example the Delhi High Court on a silent rule for ex-servicemen `[SNIPPET]` — [LiveLaw](https://www.livelaw.in/amp/high-court/delhi-high-court/one-year-discharge-period-for-ex-servicemen-quota-should-be-counted-from-date-of-exam-results-not-from-last-date-of-application-delhi-hc-526677)
- Corrections to notices are common in practice; ISRO, RRB and IIM Trichy examples are in round 1, for example [ISRO, 11 August 2026](https://www.isro.gov.in/media_isro/pdf/recruitmentNotice/2026/August/Corrigendum_11082026.pdf) `[SNIPPET]`. Most corrections may be date or vacancy changes, not unclear wording.
- **A ready demo case.** HSNC University's circular of 18 June 2024 says a student gets a full refund less ₹1,000 up to 31 October 2024. The table printed below it says 90% for 16 to 31 October `[READ, PDF text]` — [HSNC circular](https://kccollege.edu.in/wp-content/uploads/2024/06/CIRCULAR-Fee-Refund-Policy-2024-25.pdf)

**C. Terms that break a rule**
- UGC, the university regulator, wrote to governors' offices asking them to enforce its refund policy, saying "several universities and colleges continue to ignore its directives" (reported 19 October 2026) `[READ, opening part only; rest paywalled]` — [UNI](https://www.uniindia.com/national/education-ugc-fee-refund-policy/219102)
- UGC's fee cell registered 4,257 complaints over five academic years, and ₹25.51 crore was refunded `[SNIPPET]`; report date not confirmed — [Sakshi Education](https://education.sakshi.com/en/academic-exams/education-news/university-grants-commission-ugc-fee-redressal-cell-e-samadhan-169854), [Careers360](https://news.careers360.com/ugcs-fee-nivaran-cell-resolves-over-4250-complaints-refunds-rs-2551-crore-students)
- **The rule outranks the college's own paper.** As reproduced by HSNC, the policy applies "Notwithstanding anything contained in any guidelines/prospectus/notification/schedule". It stays in force for later sessions until revised, and violators face punitive action `[READ, PDF text]` — [HSNC circular](https://kccollege.edu.in/wp-content/uploads/2024/06/CIRCULAR-Fee-Refund-Policy-2024-25.pdf)
- Coaching: 16,276 students complained to the National Consumer Helpline within 12 months, and more than 600 got ₹1.56 crore back by February 2025 `[SNIPPET]` — [PIB](https://pib.gov.in/PressReleasePage.aspx?PRID=2057545), [News On Air](https://www.newsonair.gov.in/centre-secures-%e2%82%b91-56-cr-refund-for-600-students-from-coaching-institutes)
- **Not every template is binding.** The Model Tenancy Act applies only where a state adopts it `[SNIPPET]` — [NoBroker](https://www.nobroker.in/rental-agreement/guides/model-tenancy-act/). A lease that departs from it is not automatically unlawful.
- No study counting unfair terms in a sample of Indian consumer contracts was found (1 search).

**Tempting figure that should not be used**
- About 174 lakh (17.4 million) of 796 lakh provident-fund claims were rejected in 2024-25, but mainly for name, birth-date and bank mismatches `[READ]` — [Business Today](https://www.businesstoday.in/personal-finance/news/story/epfos-instant-pf-withdrawal-promise-has-a-catch-one-in-five-claims-still-gets-rejected-541466-2026-07-07). This is a records problem, not a misread-notice or clashing-papers problem.

### Inferences
- **HSNC example, own arithmetic:** on an ₹80,000 fee, a withdrawal on 20 October gives ₹79,000 by the paragraph and ₹72,000 by the table. A careful reader sees that the table is meant for admission schedules running past 31 October, but it prints 31 October as its own last date. This is exactly the kind of line two readers would settle differently. It is our reading, not an official finding, and should be shown politely as "unclear", not "wrong".
- A's frequency is low per person but costly per event. Job change is the most defensible trigger. A yearly-use product should not be pitched as a daily app.
- For C, complaints reflect colleges refusing to pay. Knowing the rule helps only if the tool also produces the next step.

### Gaps
- No count of queries or corrections caused by unclear notices was found. The team can create one: ask one college office for a week of queries on one notice.
- No Indian prevalence figure for bonds, joining-bonus recovery or lease lock-in clashes was found.
- UGC's 2025-26 notice (reported as 27 October 2025) and any 2026-27 version were not opened. Check them before hard-coding a date.

## 4. What is the hardest technical step, and can a small team do it?

### Takeaway
Reading the PDF is not the hardest part of any of the three. For A it is linking an event to the right clauses, for B proving that simulated confusion matches real readers, and for C keeping rules current and correctly scoped.

### Cited Findings
- **A:** in a study of UK tribunal deadlines, the pipeline's errors on contracts came mostly from choosing which event starts the clock (round 1; `llm_document_failures.md`) — [arXiv 2608.15270](https://arxiv.org/pdf/2608.15270)
- **A, favourable evidence:** CLASH, by four university authors, found conflicts across policy documents with F1 .840 to .921. Giving each clause its document context raised retrieval from 74% to 98% and cut false alarms from 29 to 5. A simple one-pass check beat agent-style designs `[PASSAGES]` — [arXiv 2611.36774](https://arxiv.org/pdf/2611.36774). **Limits:** English only, mostly planted conflicts, company-style policies, not leases or loans.
- **A, student-scale proof:** FinSim built the fixed-formula event engine as a Mumbai college project `[PASSAGES]` — [IJRASET](https://www.ijraset.com/best-journal/finsim-a-deterministic-financial-shock-and-decision-simulation-system-for-personal-finance-decision-support)
- **B:** simulated disagreement matched human disagreement moderately (0.48) in one narrow topic (round 1) — [DELTA](https://arxiv.org/pdf/2610.35461). Models matched highly educated readers better than less educated ones (round 1) — [JMIR 2026](https://www.jmir.org/2026/1/e89003)
- **B, small-scale human proof:** a medicine summary was fixed by testing on 40 people in four rounds of 10 (round 1) — [Raynor and Bryant](https://pmc.ncbi.nlm.nih.gov/articles/PMC3780304). US guidance suggests 6 to 9 people for paraphrase testing `[SNIPPET]` — [Digital.gov](https://digital.gov/guides/plain-language/test/paraphrase-testing)
- **C:** AI models tend to over-flag unfair clauses, with precision of 29 to 43% in one 2025 test (round 1) — [Text to Trust](https://arxiv.org/pdf/2510.22531)

### Inferences
- **A's hidden problem:** many links are in *none* of the papers. A loan letter does not say "if you resign". The link is that income stops. The team needs a small hand-written event table, for example 3 events by 4 paper types, with a source for each link. That is feasible, and it is also what a chatbot does not hold as a checked asset.
- **B's hidden problem:** simulated readers may split on lines real students find easy. So real readers' taps should be the headline and simulation the first guess. The second risk is that the office never replies.
- **C's hidden problem:** wrong scope. A central rule may not cover every institution or session, so each result needs "applies to", "from date" and "last checked".
- Demo feasibility for a small team (judgement): C narrowed is easiest, B is next, A is hardest to make reliable.

### Gaps
- No evidence was found on accuracy for Indian leases, loan letters or Hindi notices for any of the three.

## 5. What is the sharper version of each, and what should the team do?

### Takeaway
Lead with narrowed B. Use narrowed C as its "which paper wins?" check. Keep A as a second concept only if a quick test shows that people have had such clashes and chatbots get them wrong.

### Cited Findings
- Evidence for these versions is in sections 1 to 4. The versions themselves are proposals.

### Inferences

**A, sharper: "Before You Quit"**
- One event family only (leaving a job or moving city) and three papers: job letter, lease, and insurance or loan.
- Output: one dated strip with rupees, the clause behind each item, and a "best last working day" line that moves as you drag the date. Unknowns read "your paper does not say".
- The user confirms each extracted fact once. The next paper is checked for only three clash types: overlapping dates, "no other job or award" conditions, and lock-in against a move.
- *Kill test:* ask 20 first-job workers whether two of their papers ever collided. Stop if fewer than 5 can name a case. (The threshold is a suggestion.)
- *Honest limits:* used rarely, needs sensitive papers, and big assistants could add it.

**B, sharper: "One Notice, One Answer"**
- Lead with the person: scan the QR code, answer two or three questions, and see "your result, your date, your next step", or "this line is not settled".
- When readers split on a line, the office gets one question with the two readings side by side. Its one-tap ruling updates every affected reader and is stamped on the live notice.
- Simulated readers only choose which cases to try first. Report real-reader splits separately, and never call the simulation "tested on 100 people".
- *Demo:* the HSNC-style refund circular. Two judges enter 20 October and get ₹79,000 or ₹72,000. The "office" settles it, and both phones change.
- *Kill test:* ten public notices, 10 to 20 students. Compare lines flagged by one chatbot prompt, by the many-readers method, and by real students. If the method does not beat the prompt, drop the simulation and keep the loop.
- *Honest limits:* depends on the office replying. Fallback: a student body publishes "unclear, asked on this date". Technically easy for Google or Adobe to copy.

**C, sharper: "Which Paper Wins?"**
- Drop "X of 50" as the headline, and drop insurance. Start with college fee refunds and original certificates, where a regulator's rule says it applies despite the prospectus.
- Output: "Your prospectus says no refund. The regulator's policy says full refund up to this date. You could claim ₹__." Then a ready grievance letter with the rule attached.
- Labels: "conflicts with a binding rule", "differs from a model that is not binding", or "no rule found".
- The count becomes a one-time team study: "of 50 public refund policies we read, N conflict with the rule". That is original evidence for the pitch, not a feature.
- *Honest limits:* a chatbot with web search may do a single check well (untested). The lasting parts are the dated rule list and the 50-document study. Have a law teacher check the rules.

**Combined pitch.** B and C fit one story: a notice should give everyone the same answer, and that answer must respect the rule above it. Possible line: "ChatGPT gives each reader a private guess. We get the issuer to give everyone one answer."

**Ranking (judgement)**

| | Novelty | Need shown in India | Beyond a chatbot | Buildable |
|---|---|---|---|---|
| B narrowed | Medium | Medium | **High** (issuer loop) | Medium |
| C narrowed | Low to medium | **High** | Low to medium | **High** |
| A narrowed | Medium | **Low** (no figure) | Medium (persistence) | Low to medium |

### Gaps
- No user, office or chatbot test has been run. All three verdicts could change after the kill tests above.
- Whether offices will reply is the largest unknown for B, and no evidence was found either way.
