# Check the complaint before sending it

## 1. The answer: build a bank-complaint acceptance check, not scratchcards

**Build a phone-friendly web tool that tells a person whether the RBI Ombudsman will accept their bank complaint, before they send it.** The RBI Ombudsman is the free referee for complaints against banks. The user pastes their complaint email or the bank's reply. The tool asks a few short questions and shows the exact rule. It then gives one of four results: ready to file, not yet, probably not accepted, or cannot tell. It ends with a finished step: a drafted letter to the bank or a complete complaint pack, plus the dates that matter.

The need is official and large. In 2025-26, under the previous rules, the RBI's central intake closed 9,46,600 complaints as not acceptable, and **45.54% of those were closed because the person had not complained to the bank first** ([RBI Ombudsman report](https://rbi.org.in/Scripts/PublicationsView.aspx?id=24129)). Among 50 ideas it **tied for the top score**, 81 out of 100, with a scholarship form-practice tool. We chose it on the strength of its evidence, not on points. No study yet shows that a tool like this reduces rejected complaints. Your team would have to produce that evidence.

**Verdict on your original idea: keep the questions, drop the scratchcards, and drop "every site".** Asking a person about their own situation is the best part, and it is the core of the build above. The scratch-to-reveal format has no supporting evidence that we found, and nearby evidence is mostly neutral or negative. A browser extension misses most Indian users, because [Chrome on phones does not run extensions](https://groups.google.com/a/chromium.org/g/chromium-extensions/c/tCUm3kceybk). "Works on every site" is not technically true, and it is unsafe when the tool gives a yes-or-no verdict. As you described it, the idea scored 55. Its strongest version, a checker for one type of notice, scored 78 and came fourth.

**How to read the source labels.** No label means the source itself was opened. **[abstract]** means only the study's summary was read. **[secondary]** means someone else's report of the facts was read. **[snippet]** means it was seen only in search results, so do not quote it as verified. **[vendor claim]** means the maker says so. "Points" means percentage points.

## 2. What the research says: finishing a step beats explaining it

### Explaining alone gives mixed results

Helping someone complete the next step usually works better than information alone, but not always.

| Study | What happened |
|---|---|
| US food aid, about 30,000 older people | Enrolment was 6% with no contact, 11% with information, and **18% with information plus help** ([working paper](https://www.ipr.northwestern.edu/our-work/working-papers/2018/WP-18-03.html)) [abstract] |
| US college-aid form | Help with the form raised submissions by 15.7 points. Information alone had no measurable effect ([J-PAL](https://www.povertyactionlab.org/evaluation/role-application-assistance-and-information-college-decisions-results-hr-block-fafsa?lang=en)) [secondary] |
| Delhi widow pension, 1,257 women | Help raised completed **applications** by 41%, and help plus accompaniment by 70%, from a 15% base. **Enrolment** did not detectably differ from information alone. Getting documents was the main remaining barrier ([J-PAL](https://www.povertyactionlab.org/print/pdf/node/2086?lang=en)) [secondary] |
| Kanpur, 1,006 households | Personal messages about what each household was owed led to about 6 kg more free grain and just over ₹100 more cash ([Ideas for India](https://www.ideasforindia.in/topics/poverty-inequality/using-personalised-information-delivery-to-improve-uptake-of-emergency-government-benefits)) |
| **Contrary:** South India | Paid agents raised awareness of 16 schemes but not applications or benefits received ([study](https://econpapers.repec.org/RePEc:ucp:ecdecc:doi:10.1086/713880)) [abstract] |
| **Contrary:** 800,000 US students | Reminder campaigns had no effect, even with one-to-one advice on offer ([study](https://batten.virginia.edu/research/nudging-at-scale-experimental-evidence-from-fafsa-completion-campaigns/)) [abstract] |

Our reading is that information works when little work is left afterwards. In the help trials, people gave the help. **Whether software can do the same is untested.** Expect small gains: 126 trials run by two US government teams moved behaviour by 1.4 points on average ([study](https://www.econometricsociety.org/publications/econometrica/2022/01/01/RCTs-Scale-Comprehensive-Evidence-Two-Nudge-Units)) [abstract].

### Clear structure helps; decoration does not

- **Tables with real numbers work.** With a simple table of outcomes with and without a drug, 72% of people could state its benefit, against 9% with the usual small print ([trial](https://pubmed.ncbi.nlm.nih.gov/19221371/)) [abstract].
- **Testing on real readers works.** A leaflet revised through user testing was fully understood by 66% of readers, against 15% for the original ([trial](https://pubmed.ncbi.nlm.nih.gov/21777435/)) [abstract].
- **Attractive is not the same as clear.** People preferred infographics to plain text but learned no more from them ([three trials](https://pubmed.ncbi.nlm.nih.gov/29269021/)) [abstract].
- **Hiding and decorating can backfire.** In UK tests, decorative icons cut understanding by 7.7%. A click-to-open version scored 4.2% lower, which was not statistically significant ([UK Behavioural Insights Team](https://assets.publishing.service.gov.uk/media/5d3038f0e5274a14f41d289d/improving-consumer-comprehension-online-contractual-terms-technical-report.pdf)).
- **AI simplification helps a little.** In a Google study of 4,563 people, correct answers rose from 44.3% to 48.2%. Confidence rose on more topics than accuracy did ([preprint](https://arxiv.org/abs/2505.01980)). So measure what people understand, not how sure they feel.

### Questions help when they collect facts the rules need

There are three kinds of question. **Screening** questions ask about you ("Have you written to the bank?"). **Checking** questions test understanding. **Prompting** questions are ones you take to an expert.

- **Screening has indirect support.** In a test on 82 New York benefits, an AI that wrote a small program and asked only for missing facts scored 56.2. Plain step-by-step chat scored 35.7. The scale is F1, a combined accuracy score out of 100 ([study](https://arxiv.org/pdf/2502.19610)). That is better, but far from safe.
- **Follow-up questions help AI.** In a US food-aid test they raised scores by about 24.5 points. The best model still met only 76.9% of the marking criteria ([Vals AI](https://vals.ai/benchmarks/public-benefits-bench)).
- **Contrary evidence.** Decision tools with tailoring were linked to *smaller* knowledge gains (0.40 against 0.71 on a standard scale). This compares different studies, so it does not prove cause ([review](https://pubmed.ncbi.nlm.nih.gov/26813512/)) [abstract].
- **Gap.** No trial was found that compares an eligibility questionnaire with a good static summary. Your team could run one.

### AI makes confident mistakes, and people do not catch them

- Three of the ten AI models tested overgeneralised in 26% to 73% of science summaries. Telling models to avoid inaccuracies made this worse ([study](https://arxiv.org/abs/2504.00025)). The Claude models tested did not differ significantly from the original texts.
- When an AI rewrote 50 hospital discharge notes, 18 of 100 doctor reviews raised safety concerns, mostly about missing content ([study](https://pubmed.ncbi.nlm.nih.gov/38466307/)) [abstract].
- **People rarely check sources.** Only 9.77% of cited answers had a citation opened, and even random citations raised trust ([experiment](https://arxiv.org/abs/2501.01303)).
- Highlighting facts made students faster, but their accuracy at judging *wrong* answers fell from 72.2% to 54.8% ([study](https://arxiv.org/pdf/2503.02003)).
- Trained caseworkers gained 27 points from an accurate chatbot. Wrong suggestions cut their accuracy by about two-thirds on easy questions ([trial](https://arxiv.org/pdf/2603.11213)).

So safety must sit in the system. Fixed rules should decide, code should check quotes, and the tool must be able to say "cannot tell".

### In India, many people fail at the process, not the reading

- **Bank complaints.** The 45.54% figure above comes from the central intake, where 95.12% of complaints arrived by email. A separate group, the Ombudsman offices, closed 1,61,212 complaints as not acceptable. Of those, **31.88% had skipped the bank and 14.47% had incomplete information** ([RBI report](https://rbi.org.in/Scripts/PublicationsView.aspx?id=24129)). The two groups have different bases, so never add them together. Both were collected under the older 2021 scheme.
- **Another 28.51%** of central-intake closures were closed because, in RBI's words, they "were addressed to other authorities" ([same report](https://rbi.org.in/Scripts/PublicationsView.aspx?id=24129)). This probably includes emails where RBI was [only marked in copy](https://www.rbi.org.in/commonman/Upload/English/FAQs/PDFs/RBIOS01072026.pdf), though linking the two is our reading.
- **Worker benefits in Rajasthan.** Of 25.89 lakh applications in 2017-22, 29% were approved, 41% rejected and 30% left pending. Auditors reviewed 240 rejected files and found 45% were refused over missing documents, some of which had already been submitted ([CAG audit](https://cag.gov.in/uploads/download_audit_report/2025/AR-BOCW-GoR-English-0699591721b9cc5.05195640.pdf)).
- **Health insurance.** Ombudsmen received 53,102 complaints in 2024-25, of which 32,655 (61.5%) were about health. Of 29,156 closed health complaints, 53% ended in a mediated recommendation or an award for the policyholder ([Ombudsman council report](https://cioins.co.in/annualreports/AnnualReport2024-2025.pdf); percentages are our arithmetic). Insurers refused 29.51 lakh health claims that year ([Deccan Chronicle](https://www.deccanchronicle.com/nation/health-insurers-rejected-135-cr-claims-between-fy22-26-2016221)) [secondary]. That suggests about 1.1% escalate, with one side of that ratio still secondary. Not every refusal is wrong.

### Reach and channel decide who benefits

- India's web use is 83.81% mobile and 15.58% desktop ([StatCounter](https://gs.statcounter.com/platform-market-share/desktop-mobile-tablet/india)). Google says it has "no plans" for extensions on mobile Chrome ([Chrome team, October 2026](https://groups.google.com/a/chromium.org/g/chromium-extensions/c/tCUm3kceybk)).
- Only 48.4% of rural women own a mobile phone ([national survey](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/may/doc2025529560001.pdf)). Smartphone access is 44.7% at ages 60-69 ([Ideas for India](https://www.ideasforindia.in/topics/governance/making-indias-digital-public-infrastructure-work-for-older-citizens)).
- With low-literacy users in India, none of 20 finished a text task. 72% finished with voice and all 20 finished with pictures ([study, 2011](https://www.microsoft.com/en-us/research/wp-content/uploads/2016/02/ToCHI2711_Medhi.pdf)).
- **Clean demos mislead.** Ten Hindi text-reading systems scored 91-98 on clean text, but nine of the ten collapsed on real scans ([preprint](https://arxiv.org/pdf/2606.29213)) [abstract].
- **WhatsApp is a policy risk, not a safe main channel.** Meta bars AI providers where AI is the main function, and [Meta decides what counts](https://www.facebook.com/legal/Meta-Terms-for-WhatsApp-Business-Platform). India is [not on its list of open markets](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing/ai-providers).

### The obvious features are already free

Gemini in Chrome summarises pages and creates quizzes, in Hindi and seven other Indian languages ([Google](https://blog.google/intl/en-in/products/expanding-chromes-ai-experiences-to-india-new-zealand-and-canada/)) [vendor claim]. Quizify already turns highlighted web text into flashcards or quizzes, and showed three users ([Chrome store](https://chromewebstore.google.com/detail/quizify/jchpjiapdfjpnfijpekkcndinppbgnfl)). PolicyPilot takes documents and links, asks questions, gives a verdict and lists next steps ([PolicyPilot](https://policy-pilot-five.vercel.app/)) [vendor claim]. New York City shut down a chatbot that gave businesses wrong legal advice, even after adding disclaimers ([The Markup](https://themarkup.org/artificial-intelligence/2026/01/30/mamdani-to-kill-the-nyc-ai-chatbot-we-caught-telling-businesses-to-break-the-law)) [secondary].

## 3. Your original idea: one strong part, one weak part, two wrong turns

| Part | Verdict | Why |
|---|---|---|
| **Asking questions to personalise** | **Keep** | It supplies the facts that rules need. But "are you over 18?" is rarely where people get stuck. Ask about the condition that trips people up. |
| **Scratchcard or reveal** | **Drop** | No study was found that tests it on serious information. Hiding a key fact adds a step. |
| **Browser extension** | **Change** | Lead with a phone web page. An extension can be a later add-on for laptop users. |
| **"Works on every site"** | **Drop** | It is not true technically, and nobody has checked the rules on a random page. |

**Asking questions.** The research supports asking only what the rules still need, and stopping once the answer is settled. Offer "not sure", and never treat it as "no". A wrong "you are not eligible" is especially harmful, because the person leaves and nobody sees the mistake. That last point is our judgement.

**Scratchcards.** The closest test found had people fill in risk graphics themselves. Fewer chose the clearly better treatment (61.6% against 73.8%), and fewer finished ([trial, 3,371 people](https://pubmed.ncbi.nlm.nih.gov/21868349/)) [abstract]. Scratching may also exclude people who use screen readers or have limited hand control, though this was not researched. In fairness, game-like design does help learning in education, with a moderate average effect ([review](https://doi.org/10.1007/s10648-019-09498-w)) [abstract]. One use is defensible: a card that turns over **after** the person answers, because then it is feedback. Avoid prizes. Random rewards raise gambling concerns: spending on game "loot boxes" goes along with problem-gambling symptoms, though this does not prove cause ([review](https://doi.org/10.1080/14459795.2021.1914705)) [abstract]. We found no evidence that such rewards help understanding.

**Extension.** One is easy to demo on a laptop. Chrome can grant [temporary access after a click](https://developer.chrome.com/docs/extensions/develop/concepts/activeTab), which avoids the alarming "read all your data" warning. The problem is reach, plus free rivals built into the browser.

**Every site.** Chrome blocks extensions on its own pages, and local files need a [manual setting](https://developer.chrome.com/docs/extensions/develop/concepts/declare-permissions). Google also warned that extensions may break on [Google Docs](https://workspaceupdates.googleblog.com/2021/05/Google-Docs-Canvas-Based-Rendering-Update.html). Accuracy is the bigger issue. Without the policy text, one AI model got **0% of income and asset limits right** in every US state tested ([Georgetown](https://digitalgovernmenthub.org/publications/ai-powered-rules-as-code-experiments-with-public-benefits-policy/)). With the document and a checked template, it got nearly all of them right.

**The strongest version of your idea** is catalogue idea 15, for one notice type such as government recruitment. The user opens the notice as a PDF. The tool asks only what that notice requires. Each rule shows yes, no or cannot tell, beside the exact sentence. Cards turn over after an answer, never before. It ends with a document list, the last date and an apply-or-skip decision. The profile stays on the device. It works on a phone, with an optional laptop extension. It scored 78. The concept already exists, so you would have to win on measured accuracy.

## 4. The idea catalogue: 50 ideas in nine groups

The research notes held 80 idea seeds. We merged true duplicates into 48 ideas. We then added the narrowed bank check (1) and your idea as described (16). "Not checked" means nobody searched for rivals. Even where a search was done, it was usually only two or three queries, so it does not prove an idea is new. Every product description below is the maker's own claim unless stated.

### A. Complaints, refusals and appeals

| # | Idea | User and trigger | Output | Action it enables | Nearest known rival |
|---|---|---|---|---|---|
| 1 | **Bank complaint acceptance check** | Bank customer about to email RBI, or holding a closure letter | Accepted or not, rule by rule, with the clause and dates | Write to the bank properly, or file a complete complaint | [RBI portal's limited validation and 14448 helpline](https://www.rbi.org.in/commonman/Upload/English/FAQs/PDFs/RBIOS01072026.pdf). No pre-check tool found in two searches |
| 2 | **Right Door, all regulators** | Anyone saying "I want to complain" about a bank, insurer, telecom or shop | The right body, the right order, a draft | Send it to the body that can act | [Nyaykar](https://www.nyaykar.in/complaint/insurance); static table at [RTI Wiki](https://righttoinformation.wiki/which-regulator-to-complain-to-india-sebi-rbi-irdai-trai-dgca-hub) |
| 3 | **Claim-denial helper** | Family whose health claim was refused or cut | Reason matched to the policy clause, missing evidence, honest "this looks valid" | Written complaint to the insurer, then the Ombudsman | Crowded: [ClaimBack](https://github.com/mahak867/claimback), [Bima Nyay](https://github.com/karlmehta/code-for-a-billion/issues/68), [Claimology](https://github.com/jaideeprao22/Claimology), [Reappeal](https://www.tryreappeal.com/) |
| 4 | **Rejection repair** | Applicant whose scheme or scholarship status says "rejected" or "defective" | Reason in plain words, whether it can be fixed, the exact fix | Resubmit or appeal in time | [SevaFix](https://builder.aws.com/content/3JbQzWA1wZdIIYN67LL0doYFAKa/from-application-rejected-to-a-repairable-case-building-sevafix-on-aws), a live demo |
| 5 | **Status chaser** | Applicant whose official time limit has passed in silence | Which office holds the file, how late it is, a filled information request or grievance | Escalate to the right desk | [RTI Wiki tools](https://righttoinformation.wiki/rti-tools-master-guide) |
| 6 | **Wrongful cut-off kit** | Family whose ration or pension stops without explanation, with a paralegal | Likely data mismatch, evidence checklist, draft request | Ask for re-verification | Not checked |

### B. Documents and forms before you apply

| # | Idea | User and trigger | Output | Action it enables | Nearest known rival |
|---|---|---|---|---|---|
| 7 | **Document mismatch check** | Scholarship, pension or provident-fund applicant with papers ready | Which papers are missing or disagree on name, date or bank details | Fix the right paper before filing | [Scholarship paperwork checker](https://builder.aws.com/content/3JVSGeqFIuVHSRysXPRuzpuHtQ3/we-built-a-scholarship-paperwork-checker-in-four-days-textract-taught-us-the-most), live; [Defect Guard](https://builder.aws.com/content/3JbGXKG84pwxZDUG1PFY7j3FlUv/the-application-should-not-be-the-first-place-you-discover-a-defect) |
| 8 | **One paper, many doors** | NGO worker visiting a family | The one missing document that unlocks the most benefits | One office trip for the right paper | [Jhabua pilot](https://neurips.cc/virtual/2026/162638); its page does not describe this ranking |
| 9 | **Form rehearsal** | Student or parent opening a scholarship form | A plain-language practice run, likely rejection causes, a copy-ready answer sheet | File correctly the first time | [Lokmadad](https://chromewebstore.google.com/detail/lokmadad/flhmceacmkjcfdikjhbjhjhfieeaeggh) covers parts; [Gemini auto browse](https://blog.google/intl/en-in/products/bringing-gemini-in-chrome-with-auto-browse-to-india) fills forms for paying users |
| 10 | **Risky-field guide** (extension) | Applicant reaching a form field where a wrong choice causes rejection | One question, the rule, the consequence | Pick the right option before submitting | [Lokmadad](https://chromewebstore.google.com/detail/lokmadad/flhmceacmkjcfdikjhbjhjhfieeaeggh), 7 users |
| 11 | **Last-mile pack** | Someone told "you may qualify", or their helper | Proof for each rule, filled form, office-visit slip | Submit in one visit | [Haqdarshak](https://frontiertech.niti.gov.in/story/a-revolution-for-indias-welfare-how-ai-is-helping-families-access-public-schemes/), with human agents |
| 12 | **Campus scholarship desk** | College officer at admission and before deadlines | Consenting students who qualify but have not applied; stuck files | Contact them and clear files | Not checked |
| 13 | **Life-event calendar** (SMS or call) | Family after a birth, death or Class 10 result | Dated plan, with the slowest document at the top | Start the slowest paper now | Not checked |
| 14 | **One next benefit** | Household eligible for several schemes after a life event | One best scheme, the amount, the first step | Start one application | [myScheme](https://www.myscheme.gov.in/about) lists matches; Haqdarshak |

### C. Eligibility and changing rules

| # | Idea | User and trigger | Output | Action it enables | Nearest known rival |
|---|---|---|---|---|---|
| 15 | **Notice eligibility check** (your idea, strongest version) | Candidate opening one type of notice | Yes, no or cannot tell per rule, with the sentence | Apply, skip or ask one precise question | [PolicyPilot](https://policy-pilot-five.vercel.app/); [Funding Application Decoder](https://chromewebstore.google.com/detail/funding-application-decod/aegidpfeajhpkbdknnkigkdigjpaodej) |
| 16 | **Original idea as described** (extension) | Anyone selecting text on any site | Scratchcards and question cards | Unclear; it may stop at "you qualify" | [Quizify](https://chromewebstore.google.com/detail/quizify/jchpjiapdfjpnfijpekkcndinppbgnfl), Gemini in Chrome, PolicyPilot |
| 17 | **Does this change affect me?** | Exam or admission candidate when an amendment appears | Old rule against new, only the lines that touch them | Re-upload, pay, edit or do nothing | [ConductAtlas](https://conductatlas.com/updates/) does this for app terms. None found for Indian notices in two searches |
| 18 | **Missed-call eligibility line** | Rural woman without a smartphone who hears of a scheme | Call-back with 3-5 plain questions and a spoken result | Book a named helper | Not checked as a phone line |
| 19 | **Group meeting mode** | Self-help group sharing one phone | Spoken scenario and picture cards; hands up for each rule | Leave with a list of who applies, and when | Not checked |
| 20 | **Entitlement receipt** (call or card) | Ration or pension holder at the counter | "This month you are owed X" | Claim the full amount or log a shortfall | Not checked; close to the Kanpur trial in part 2 |
| 21 | **Fair-fee card** | Customer about to pay at a service centre | Official fee, papers needed, likely visits | Show the rate; complain if overcharged | Not checked |

### D. Letters and official notices

| # | Idea | User and trigger | Output | Action it enables | Nearest known rival |
|---|---|---|---|---|---|
| 22 | **Letter to next step** | Family paperwork-handler receiving a letter | What it wants, by when, what happens if ignored. Can run offline for privacy | Reply, visit or set a reminder | Not searched; general AI assistants can probably do part |
| 23 | **Court and police notice card** | Person served a summons | Date, place, consequence, what to carry, fake-notice signs | Appear on the date with legal aid | Not checked |
| 24 | **Tax notice triage** | Salaried taxpayer with a notice | How to confirm it, the claim, the reply date, proof needed | Respond, or hand a file to an accountant | [NoticeAI](https://ai.icai.org/usecases_details.php?id=320), for accountants; [Kar Saathi](https://www.businesstoday.in/personal-finance/tax/story/bt-explainer-what-is-kar-saathi-income-tax-depts-ai-chatbot-to-simplify-itr-filing-525230-2026-04-12) [secondary] |
| 25 | **Circular to voice task** | Farmers, after an officer uploads a circular | Short voice message: who, what, where, by when | Reserve a camp slot | Not checked |
| 26 | **Sign-language notices** | Deaf person receiving a written notice | Clips recorded by human signers, plus a counter card | Act, or book an interpreter for the hard part | [Shruti AI](https://aikosh.indiaai.gov.in/home/use-cases/details/ai_accessibility_ecosystem_jyoti_ai_shruti_ai_vaani_ai_for_inclusive_education_communication_and_independent_living.html) [snippet] |
| 27 | **Scanned-PDF rescue** | Blind student opening an image-only notice | Readable, tagged file with doubtful words marked | Jump to eligibility and date; apply | Not checked |

### E. Money and contracts

| # | Idea | User and trigger | Output | Action it enables | Nearest known rival |
|---|---|---|---|---|---|
| 28 | **Loan offer comparison** | Borrower at the offer or "Accept" screen | Offers side by side in rupees, under likely events such as late payment | Question a fee, decline, or exit in time | [SignSafe](https://signsafein.vercel.app/) reviews one paper at a time |
| 29 | **Loan understanding check** | Borrower about to sign, with a lender or NGO | 3-4 "what would you owe if…" questions from the real contract | Pause, ask, or sign knowingly | None found for Indian loans in two searches; [IQVIA](https://www.iqvia.com/en-gb/blogs/2023/04/stop-papering-over-consent-problems-leverage-econsent-for-clinical-trial-patients) quizzes trial patients |
| 30 | **Rent and job contract check** | Tenant or new employee before signing | The three costliest clauses for them, tested with scenarios | Send a drafted change request | [SignSafe](https://signsafein.vercel.app/); [Recourse](https://analyticsindiamag.com/ai-features/how-a-28-year-old-product-manager-built-an-ai-tool-to-help-tenants-recover-rental-deposits) for deposits |
| 31 | **With-and-without fact box** | Person shown a loan, policy or medicine brochure | One table: if you take it, if you don't, what is not stated | Choose, or ask for the missing number | Not checked |
| 32 | **Consent memory** (extension) | User facing new app terms | Only the terms that break limits they saved | Decline or change a setting | [ToS;DR](https://chromewebstore.google.com/detail/hjdoplcnndgiblooccencgcggcoihigg); [Clear Terms](https://chromewebstore.google.com/detail/clear-terms-ai-analyzer-f/lbcemndhgjkmmijmbmomdkpipaelfaak), 5 users |
| 33 | **Family decision table** | Family choosing a course, loan or treatment | Options, each person's priorities, disagreements | Record a choice or one open question | Not checked |

### F. Health

| # | Idea | User and trigger | Output | Action it enables | Nearest known rival |
|---|---|---|---|---|---|
| 34 | **Discharge buddy** | Patient and carer leaving hospital, with a nurse | Picture medicine calendar, danger signs, spoken check-back | Right doses, booked follow-up | Not checked |
| 35 | **Medicine card** | Patient collecting medicines | Picture-and-voice label, confirmed by the pharmacist | Take the right dose at the right time | Not checked |
| 36 | **Questions for the doctor** | Patient the night before an appointment | 3-5 questions from their own report | Ask them in the consultation | Report explainers such as [Sehat24](https://www.producthunt.com/products/sehat24) [snippet] |
| 37 | **Consent tell-back** | Patient handed a surgery form | Key risks by voice, three check questions | Ask, then sign or wait | [IQVIA](https://www.iqvia.com/en-gb/blogs/2023/04/stop-papering-over-consent-problems-leverage-econsent-for-clinical-trial-patients), for clinical trials |
| 38 | **Before you are admitted** | Family planning a hospital procedure | Waiting period, room limit, likely deductions, unknowns | Choose a room; ask the insurer in writing | [PolicyPlain](https://policy-proxy.pages.dev/); [COVER AI](https://businessnewsthisweek.com/business/coverfox-launches-cover-ai-an-agentic-ai-platform-designed-to-simplify-insurance-decisions-for-consumers/) |

### G. Scams and emergencies

| # | Idea | User and trigger | Output | Action it enables | Nearest known rival |
|---|---|---|---|---|---|
| 39 | **Fraud first hour** | Person who has just lost money | Script for the 1930 call, bank letter, evidence bundle | Complete report within minutes | The [official rapid-reporting system](https://www.dynamitenews.com/national/cyber-frauds-mount-to-rs22495-crore-in-2025-over-rs8000-crore-saved-through-rap) [secondary]; apps not checked |
| 40 | **Share-to-check** (Android share button) | Person receiving a forwarded "scheme" message | Matches, contradicts, or not found in official sources | Use the real site, or stop the forward | Not checked |
| 41 | **Pause before paying** | Older person or job seeker asked for a fee | Three questions, a matching scam pattern, a trusted contact; practice rounds | Stop, verify or refuse | [ShieldUp](https://arxiv.org/html/2503.12341v1), a research game |
| 42 | **72-hour crop alarm** (voice call) | Insured farmer after local hail or flood | Deadline call; collects crop details and photos | Report the loss in time | Not checked |

### H. Helping the helper

| # | Idea | User and trigger | Output | Action it enables | Nearest known rival |
|---|---|---|---|---|---|
| 43 | **Helper copilot** | Service-centre operator or NGO worker with a client | Fewest questions, rule text, error check, printed slip with the official fee | File, refer or refuse correctly in one visit | Haqdarshak; [Jhabua pilot](https://neurips.cc/virtual/2026/162638) |
| 44 | **Paralegal release finder** | Jail paralegal before a review meeting | Prisoners who may meet release rules, with reasons | Lawyer files an application | Not checked |
| 45 | **Family bridge** | Older parent with a form, child living elsewhere | Parent hears one question at a time; child sees flagged fields | Both approve, then submit | Not checked |

### I. Fixing the source and proving trust

| # | Idea | User and trigger | Output | Action it enables | Nearest known rival |
|---|---|---|---|---|---|
| 46 | **Notice linter** | College office about to publish a notice | Contradictions, undefined terms, missing dates; plain and accessible version | Publish one clear, tested version | [VisibleThread](https://www.visiblethread.com/government/) checks readability |
| 47 | **Reader-testing lab** | Public body before releasing a form | Which sentences real readers get wrong | Release only what passes | Not checked |
| 48 | **Rule watch** | NGO or portal when a circular changes | Dated, reviewed rules; past "no" results now "yes" | Re-contact people | US rules engines named in the [Aspen review](https://www.aspeninstitute.org/wp-content/uploads/2026/07/bridging-the-gap-LF-6.23.26R.pdf); India not checked |
| 49 | **Caveat keeper** (extension) | Student reusing an AI summary | Limits the summary dropped, such as "adults only" | Correct the claim before sharing | Not checked |
| 50 | **Wrong-answer drill** | Team about to launch an AI explainer | How often people catch planted errors | Ship the safest design, or stop | Not checked |

### Ten ideas the evidence argues against (not scored)

| Idea | Why not |
|---|---|
| Scratchcards with prizes or random rewards | No understanding benefit found; link with gambling symptoms ([review](https://doi.org/10.1080/14459795.2021.1914705)) [abstract] |
| General "summarise this page" tool | Free in browsers already; a summary alone fails the brief |
| Terms-of-service or privacy summariser | Simplification had little or no effect in a [randomised test](https://chicagounbound.uchicago.edu/jls/vol45/iss3/3) [abstract], and users can rarely act |
| Another app that only lists schemes | Crowded. In a Delhi region pilot, people told about several schemes [tried fewer applications](https://cega.berkeley.edu/collection/government-scheme-overload-take-up-and-targeting-in-a-multi-scheme-context-2/) |
| Mass reminder bot | No effect in the 800,000-student trials |
| Yes-or-no verdict on any website | No human-checked rules, and possibly only part of the text |
| WhatsApp-only AI bot | Meta's rules can switch it off; India is not exempt |
| Animated signing avatar | German signers understood under half of it in a [very small test](https://arxiv.org/html/2508.05358v1) |
| AI reading handwritten prescriptions alone | The best model got only 57.8% on medicines in a [test](https://arxiv.org/pdf/2609.13280) |
| Predicting who will win an insurance dispute | One tool's own test barely beat a simple guess ([Bima Nyay](https://github.com/karlmehta/code-for-a-billion/issues/68)) [vendor claim] |

## 5. The scores: two ideas tie at the top

**These scores are judgement, not measurement.** Another careful team could move any of them by a point. Higher is always better, so a safety score of 5 means a wrong answer does little harm.

| Criterion | Weight | What 1 means | What 5 means | Why this weight |
|---|---|---|---|---|
| **Sim**plified | 2 | Little is made simpler | Long rules become a few plain points | Named in the brief |
| **Per**sonalised | 2 | Same for everyone | Built from the person's own facts and papers | Named in the brief |
| **Act**ionable | 4 | Ends at "now you know" | Ends in a finished step | Named in the brief, and the best-supported finding |
| **Rea**ch | 2 | Needs a laptop and English | Works without a smartphone or strong reading | "Inaccessible" is in the brief |
| **Nov**elty | 2 | Already free from several makers, or built into big products | No rival after wide searching (nothing earned 5). 4 = none found for that job in a thin search; 3 = partial rivals or not checked; 2 = live or demo rivals | Rivals are easy to find |
| **Demo** | 3 | Needs partners or hardware | Clean documents and fixed rules | You must be able to show it |
| **Test**ing | 3 | Needs a hospital or jail | Real users on campus. 4 = scenario testing is easy, real cases need finding | Your own evidence is your edge |
| **Safe**ty | 2 | Someone could be badly hurt | Little harm | Wrong answers drive people away |

Total = each score × its weight, added up. The maximum is 100. Example for idea 1: (4×2) + (5×2) + (5×4) + (2×2) + (3×2) + (5×3) + (4×3) + (3×2) = 81. **Evidence** is shown but not scored. A means an official Indian count, audit or Indian trial close to the idea. B means indirect or secondary support. C means thin.

| Rank | # | Idea | Sim ×2 | Per ×2 | Act ×4 | Rea ×2 | Nov ×2 | Demo ×3 | Test ×3 | Safe ×2 | **Total** | Evidence |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1= | 1 | Bank complaint acceptance check | 4 | 5 | 5 | 2 | 3 | 5 | 4 | 3 | **81** | A |
| 1= | 9 | Form rehearsal | 4 | 5 | 5 | 3 | 2 | 4 | 5 | 3 | **81** | B |
| 3 | 17 | Does this change affect me? | 4 | 5 | 4 | 2 | 4 | 4 | 5 | 3 | **79** | C |
| 4 | 15 | Notice eligibility check | 4 | 5 | 4 | 2 | 2 | 5 | 5 | 3 | **78** | B |
| 5 | 11 | Last-mile pack | 4 | 5 | 5 | 4 | 2 | 4 | 3 | 3 | **77** | B |
| 6 | 28 | Loan offer comparison | 4 | 5 | 4 | 3 | 3 | 4 | 4 | 3 | **76** | B |
| 7 | 7 | Document mismatch check | 3 | 5 | 4 | 3 | 2 | 4 | 5 | 3 | **75** | B |
| 8 | 29 | Loan understanding check | 4 | 4 | 3 | 3 | 4 | 4 | 4 | 4 | **74** | B |
| 9= | 5 | Status chaser | 3 | 4 | 5 | 3 | 2 | 4 | 3 | 4 | **73** | A |
| 9= | 30 | Rent and job contract check | 4 | 4 | 4 | 2 | 2 | 4 | 5 | 3 | **73** | C |
| 11= | 4 | Rejection repair | 4 | 5 | 5 | 3 | 2 | 3 | 3 | 3 | **72** | A |
| 11= | 13 | Life-event calendar | 3 | 4 | 3 | 4 | 3 | 4 | 4 | 4 | **72** | C |
| 11= | 36 | Questions for the doctor | 3 | 4 | 4 | 3 | 2 | 4 | 4 | 4 | **72** | B |
| 11= | 46 | Notice linter | 4 | 2 | 4 | 3 | 3 | 4 | 4 | 4 | **72** | B |
| 15= | 21 | Fair-fee card | 4 | 2 | 4 | 4 | 3 | 4 | 3 | 4 | **71** | B |
| 15= | 22 | Letter to next step | 5 | 4 | 4 | 4 | 2 | 3 | 4 | 2 | **71** | B |
| 15= | 43 | Helper copilot | 3 | 5 | 5 | 5 | 2 | 3 | 2 | 3 | **71** | B |
| 15= | 45 | Family bridge | 3 | 4 | 4 | 4 | 3 | 3 | 4 | 3 | **71** | C |
| 19 | 20 | Entitlement receipt | 5 | 5 | 4 | 5 | 3 | 2 | 2 | 3 | **70** | A |
| 20= | 2 | Right Door, all regulators | 4 | 4 | 4 | 3 | 2 | 3 | 4 | 3 | **69** | A |
| 20= | 8 | One paper, many doors | 4 | 5 | 4 | 4 | 3 | 3 | 2 | 3 | **69** | C |
| 22 | 14 | One next benefit | 4 | 4 | 4 | 4 | 2 | 3 | 3 | 3 | **68** | B |
| 23= | 40 | Share-to-check | 4 | 2 | 4 | 4 | 3 | 3 | 4 | 2 | **67** | C |
| 23= | 41 | Pause before paying | 3 | 3 | 4 | 4 | 3 | 3 | 4 | 2 | **67** | B |
| 23= | 42 | 72-hour crop alarm | 4 | 5 | 5 | 5 | 3 | 2 | 1 | 2 | **67** | C |
| 26= | 10 | Risky-field guide | 3 | 3 | 4 | 2 | 2 | 3 | 5 | 3 | **66** | B |
| 26= | 33 | Family decision table | 4 | 4 | 2 | 2 | 3 | 4 | 4 | 4 | **66** | B |
| 26= | 38 | Before you are admitted | 4 | 5 | 4 | 2 | 3 | 3 | 3 | 2 | **66** | C |
| 29= | 3 | Claim-denial helper | 4 | 5 | 5 | 3 | 1 | 3 | 2 | 2 | **65** | A |
| 29= | 18 | Missed-call eligibility line | 4 | 4 | 3 | 5 | 3 | 3 | 2 | 3 | **65** | B |
| 29= | 19 | Group meeting mode | 4 | 3 | 3 | 5 | 3 | 3 | 2 | 4 | **65** | C |
| 29= | 34 | Discharge buddy | 5 | 5 | 5 | 4 | 3 | 2 | 1 | 1 | **65** | B |
| 29= | 35 | Medicine card | 5 | 4 | 5 | 5 | 3 | 2 | 1 | 1 | **65** | B |
| 29= | 39 | Fraud first hour | 3 | 4 | 5 | 3 | 3 | 3 | 2 | 2 | **65** | B |
| 29= | 47 | Reader-testing lab | 4 | 1 | 3 | 3 | 3 | 3 | 4 | 5 | **65** | B |
| 36= | 12 | Campus scholarship desk | 2 | 4 | 4 | 3 | 3 | 2 | 4 | 3 | **64** | A |
| 36= | 32 | Consent memory | 3 | 4 | 3 | 1 | 2 | 3 | 5 | 4 | **64** | C |
| 36= | 50 | Wrong-answer drill | 1 | 1 | 3 | 1 | 3 | 5 | 5 | 5 | **64** | B |
| 39= | 27 | Scanned-PDF rescue | 3 | 1 | 3 | 5 | 3 | 4 | 3 | 3 | **63** | B |
| 39= | 31 | With-and-without fact box | 5 | 2 | 3 | 3 | 3 | 3 | 4 | 2 | **63** | B |
| 41 | 24 | Tax notice triage | 4 | 4 | 4 | 2 | 2 | 3 | 3 | 2 | **62** | C |
| 42= | 25 | Circular to voice task | 4 | 3 | 4 | 5 | 3 | 2 | 1 | 3 | **61** | B |
| 42= | 37 | Consent tell-back | 4 | 3 | 4 | 3 | 2 | 3 | 2 | 3 | **61** | B |
| 42= | 49 | Caveat keeper | 2 | 1 | 3 | 1 | 3 | 4 | 5 | 4 | **61** | B |
| 45 | 23 | Court and police notice card | 5 | 3 | 4 | 4 | 3 | 3 | 1 | 1 | **60** | B |
| 46 | 6 | Wrongful cut-off kit | 3 | 5 | 4 | 4 | 3 | 2 | 1 | 2 | **59** | B |
| 47 | 26 | Sign-language notices | 4 | 2 | 3 | 5 | 3 | 2 | 2 | 3 | **58** | C |
| 48= | 16 | Original idea as described | 3 | 3 | 2 | 2 | 1 | 4 | 5 | 1 | **55** | C |
| 48= | 44 | Paralegal release finder | 2 | 4 | 4 | 4 | 3 | 2 | 1 | 2 | **55** | C |
| 50 | 48 | Rule watch | 2 | 3 | 2 | 2 | 3 | 3 | 2 | 3 | **49** | C |

**How solid is the top?** Not very. We recalculated under six other sets of weights. The bank check (1) and form rehearsal (9) shared the top in four: equal weights, heavier safety, lighter demo and testing, and heavier weight on the brief's three words. Ideas 17 and 11 each joined them once. **Form rehearsal won in the other two**, when reach counts far more and when novelty is ignored. The bank check never won outright in those six. Two later checks pulled in opposite directions. Doubling the novelty weight put the bank check ahead of form rehearsal (79.1 against 77.3), level with idea 17. Doubling the testing weight put form rehearsal ahead (83.5 against 80.9). Treat the top four as close.

## 6. The recommendation: one narrow tool, measured honestly

### Why this one

**This is a tie-break, not a clear win.** Form rehearsal equalled or beat the bank check under seven of the eight other weightings we tried. The bank check came out ahead only when novelty counted double. We still choose the bank check, for three reasons the scores do not include.

1. **The problem is counted at source, by the regulator.** Its evidence grade is A. Form rehearsal's is B: it rests on a US trial where people gave the help, and on local Indian reports, such as [4,798 scholarship forms rejected in one district](https://www.careerindia.com/news/up-obc-scholarship-2026-fix-rejected-forms-prayagraj-011-68195.html) [secondary].
2. **The rules are short, public and checkable, so you can publish an error rate.** A person must complain to the bank with proof. They must then wait 30 days, or longer if RBI, NPCI (the UPI operator) or a card network sets a longer time, unless the bank replies sooner. They then have 90 days to go to the Ombudsman ([RBI FAQ, Q16-17](https://www.rbi.org.in/commonman/Upload/English/FAQs/PDFs/RBIOS01072026.pdf)).
3. **The rules are new.** This scheme replaced the 2021 one on 1 July 2026, so older guides may be wrong.

**Narrow beats general here.** Your team can check every rule for one scheme by hand and publish an error rate. Nobody can do that for every website. The narrow tool scored 81 and the any-site version 55. The cost is a smaller audience, and judges may ask about growth. The answer is that the same engine can take a second rule set later.

**Weak points to admit.** RBI already offers free guidance on **14448** and a "limited" automatic check for complaints filed on its portal ([same FAQ, Q7 and Q10](https://www.rbi.org.in/commonman/Upload/English/FAQs/PDFs/RBIOS01072026.pdf)). People who email RBI may never find your tool. And **accepted does not mean won**: of the acceptable complaints, 48.23% were resolved by settlement, conciliation or mediation, but 45.25% were still rejected, mainly because no service failure was found ([RBI report](https://rbi.org.in/Scripts/PublicationsView.aspx?id=24129)).

### How it works

| Step | Who does it | What happens |
|---|---|---|
| 1. Read | AI | Pulls out bank name, dates and complaint number, each with the exact words |
| 2. Check the quote | Code | Confirms those words really appear in the document. If not, the item is thrown out |
| 3. Confirm | User | Taps to confirm each date. Answers only the questions still open |
| 4. Decide | **Fixed rules, not AI** | Each rule returns met, not met or cannot tell |
| 5. Explain | AI | Puts the result in plain Hindi or English, with the official clause beside it |
| 6. Finish | Code and AI | Drafts the letter or pack. The user reviews and sends it |

The four results are:

- **Ready to file:** a complete pack, plus the last safe date.
- **Not yet:** a letter to the bank, plus the date to come back.
- **Probably not accepted:** the reason, the clause, and where else to ask.
- **Cannot tell:** the one question to ask on 14448.

The tool must abstain in known grey areas. These include an unknown UPI or card time limit, whether a small co-operative bank or finance company is covered, and what counts as the bank's "commercial judgment".

**Date rule to code carefully.** The wait runs from when the bank *received* the complaint. The 90 days run from the end of the wait or the bank's last message, whichever is later. Suppose the bank received it on 1 December 2026, sent no reply, and no longer network limit applies. The wait ends on 31 December and the 90 days end on 31 March 2027. Confirm RBI's day-counting method, and show users an earlier safe date.

### What to build and what to leave out

| In the MVP (smallest useful version) | Deliberately left out |
|---|---|
| Phone web page; paste text or upload a clean PDF | Browser extension (possible add-on for selecting email text on a laptop) |
| One scheme: RBI Ombudsman, 2026 rules | Insurance, telecom, consumer courts |
| About ten hand-checked rules, each with clause and date | Rules written by AI without a human check |
| 5-7 questions at most, with "not sure" | Predicting who will win |
| Letter to the bank, or a complaint pack using [RBI's list of required details](https://www.rbi.org.in/commonman/Upload/English/FAQs/PDFs/RBIOS01072026.pdf) (Q18) | Filing on the user's behalf, or charging fees |
| Hindi and English; printable page; calendar file | Voice calls, handwriting, WhatsApp as a main channel (policy risk) |
| Cards that turn over after an answer | Scratching, prizes, streaks |
| Made-up documents; delete by default | Storing account numbers or real papers |

Take the rules from the [Scheme document](https://rbidocs.rbi.org.in/rdocs/content/pdfs/SCHEME16012026_A.pdf), which we did not open. The FAQ we used says it is guidance, not legal authority. A law teacher should review the rules. Insurance is the natural second module, but [ClaimNirnay](https://claimnirnay.vercel.app/) already runs six such checks there [vendor claim].

### Before you write code

Write 60 short cases from the official rules, and have a second person label them separately. Run them through a general chatbot. **If it matches your fixed rules on wrong answers and on saying "cannot tell", do not build this as planned.** Also open RBI's portal and see exactly what its own check asks.

### Three-minute demo

| Time | What the audience sees |
|---|---|
| 0:00-0:25 | "In 2025-26, RBI's central intake closed 9.47 lakh complaints. 45.54% had skipped one step." |
| 0:25-1:10 | **Case 1.** An angry email to RBI about an unexplained bank fee. The tool asks, "Have you complained to the bank itself?" The answer is no. Result: *Not yet*. The letter to the bank appears, with a return date. |
| 1:10-1:50 | **Case 2.** The bank's reply is uploaded. Dates are pulled out with exact words, and the user confirms. Result: *Ready to file*, with the pack and last safe date. |
| 1:50-2:20 | **Case 3.** A UPI dispute with an unknown time limit. Result: *Cannot tell*, plus the question to ask. |
| 2:20-2:40 | A planted false quote is rejected on screen. |
| 2:40-3:00 | Your own results: wrong "go", wrong "stop", and the user test. |

Use made-up documents, and carry a saved run and a video backup.

### A small test that creates your own evidence

Recruit about 60 adults. Include parents, campus staff and shopkeepers, not only students. Assign them at random to three groups:

- **(a)** RBI's own FAQ
- **(b)** a good one-page checklist you write
- **(c)** your tool

Give everyone the same four made-up cases. Group (b) matters most. If a checklist does as well as your tool, that is an honest and useful finding.

Measure four things: the correct next step, wrong "go" and wrong "stop" separately, confidence against accuracy, and whether they finished a usable letter. Call it a pilot. By our arithmetic, 20 people per group would detect a jump from 50% to 90% correct on one question about three times in four. It would usually miss a jump from 50% to 70%.

Then run five to ten short interviews with people who have actually complained about a bank. Ask what they did first, and where they looked for help.

### Main risks

| Risk | What to do |
|---|---|
| **People never find it** | Test a page titled for the exact search, a poster code for a legal-aid clinic, and a printed version |
| **Wrong "stop" costs someone their window** | Never show a flat "no". Show the failed rule and how to challenge it |
| **Wrong "go" wastes weeks** | Require proof of the bank complaint before saying "ready" |
| **Private bank data leaks** | Made-up data in demos. Google says not to send personal data to its [free AI service](https://aistudio.google.com/docs/terms) |
| **A pasted document tricks the AI** | The AI only extracts. It cannot click, send, or choose links. [Hidden instructions have no complete fix](https://genai.owasp.org/llmrisk/llm01-prompt-injection/) |
| **Rules change** | Show the date each rule was checked, on every result |

### What would change the choice

- A general chatbot matches your tool on the 60 cases.
- RBI's portal check already gives clear, personal next steps.
- The static checklist performs as well as the tool.
- Your interviews show that people know the rule and skip the bank for other reasons, such as distrust.
- The judges put access for low-literacy users far above everything else.

### Two runner-ups

**Form rehearsal (9), 81 points, the joint top score.** Choose this if a real scholarship window is open during your project, if you can sit with applicants on campus, or if reach matters more than novelty. Fold in the document mismatch check (7). Its weakness is live rivals.

**Does this change affect me? (17), 79 points.** Choose this if your team knows exam candidates well and can collect both versions of several amended notices. It keeps the most of your original card idea, and shares an engine with idea 15. Its weakness is thin evidence about how often people are harmed.

## 7. What is unverified, and what we assumed

**Not verified**

- **No proof the tool works.** RBI's data shows the problem, not that a pre-check reduces it. A closed complaint may cost someone delay rather than money.
- **Old rules in the data.** The 2025-26 figures were collected under the 2021 scheme. The new scheme has the same bank-first ground, but its pattern may differ.
- **Rival searches were thin.** "None found" for idea 1 rests on two searches. Nobody hands-on tested PolicyPilot, Nyaykar, the claim tools or RBI's portal check.
- **Portal or email?** RBI does not split Ombudsman-office closures by how people filed. We cannot say how many slipped past the portal's check.
- **Secondary figures.** The 29.51 lakh refused health claims comes from a news report of a Lok Sabha reply. No snippet-only figure supports the recommendation.
- **Foreign evidence.** Many trials are from the US or UK. Almost none test Indian languages or low-literacy users.
- **Some studies are preprints**, meaning other experts may not have reviewed them. Many were read only as abstracts.
- **Legal limits.** An RBI complaint may be filed by an authorised representative, but [not by a lawyer unless personally affected](https://www.rbi.org.in/commonman/Upload/English/FAQs/PDFs/RBIOS01072026.pdf). Whether paid drafting by non-lawyers is allowed was not settled. Keep the tool free and let users send their own complaints.
- **Privacy law.** India's main data-protection duties begin [eighteen months after the November 2025 rules](https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf), around May 2027. Check for changes.

**Assumed**

- Your users are in India, and are adults.
- You are a small student team with basic web and AI skills.
- Your deadline, team size, budget and judging criteria are unknown. If the judges publish weights, put them in the scoring table and recalculate before you commit.
