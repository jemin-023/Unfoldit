# Value beyond one chat: corpus, pooled outcomes, time, two-sided position, legal power

**Checked 25 December 2026.** India for law and data, global for prior art. Does not repeat `existing_products.md` or `top_candidate_check.md`.

**Tags**
- `[TEXT]` = I had the full document text and read the parts that bear on the claim. No long paper or judgment was read cover to cover.
- `[PAGE]` = web page opened through an automated extraction tool. Re-check exact quotes before putting them on a slide.
- `[ABSTRACT]` = abstract only.
- `[SNIPPET]` = search result text only, not verified.
- `(vendor claim)` = the seller says so. "None found in N searches" is not proof of absence.

**Verdict on the hypothesis**

| Advantage | Real user value shown? | Can students start it? | Verdict |
|---|---|---|---|
| Testing a document on readers before or after publishing | **Yes with real readers** (small studies). Simulated readers: promising only | Yes, needs no user base | Best fit, but clearer text alone may not change action |
| Corpus comparison (this document against many) | Partly: telling people the rule changed intentions in one experiment. No test found of "how common is this" scores | Yes for public documents; hard for rent and job contracts | Holds if tied to a rule or official template |
| Change over time, matched to a person | Not measured | Yes, for a few issuers | Plausible, unproven |
| Two parties confirm the same meaning | Not measured | Yes, works with two people | Plausible, thin evidence |
| Pooled outcomes from the public | **Yes** (Turkopticon, FixMyStreet) | **No** | Valuable, but moderation, legal and funding load is too heavy to start with |

**Overlap with earlier notes.** Concepts 1, 3 and 4 in section 6 extend seeds 9 (Rule Linter), 5 (Does This Change Affect Me?) and 4 (Did You Really Get It) in `existing_products.md`. What is new here is the evidence and the method: many readers by many cases, a kept archive, and both parties answering.

---

## 1. Clause unusualness: can a clause be scored against many similar documents?

### Takeaway
Detecting *unfair-type* clauses is well researched and reasonably accurate in English app terms. Scoring how *unusual* a clause is exists commercially for business contracts, but I found none for ordinary people in five searches. Rarity alone is a poor fairness signal, because illegal clauses are often common.

### Cited Findings

**Unfair-clause detection**
- CLAUDETTE (2018/2019): 50 online terms of service, 12,011 sentences, of which 1,032 were marked potentially unfair. The best ensemble scored precision 0.828, recall 0.798, F1 0.806 `[PAGE]` — [CLAUDETTE paper](https://ar5iv.labs.arxiv.org/html/1805.01217)
- Its labels mean "potentially unfair" as judged by annotators, not found unfair by a court `[PAGE]` — [CLAUDETTE paper](https://ar5iv.labs.arxiv.org/html/1805.01217)
- A 2025 paper tested general chat models with no training examples. They found about 89-92% of unfair clauses, but most of their flags were wrong: precision was 29.3% for GPT-4o and 42.7% for o3-mini `[TEXT]` — [Text to Trust](https://arxiv.org/pdf/2510.22531)
- The same paper reports about 89% precision and recall for a small fine-tuned model (BERT) `[TEXT]` — [Text to Trust](https://arxiv.org/pdf/2510.22531). **Do not quote this as "3x better than ChatGPT"; see Inferences.**
- ContractNerd (New York University, 27 October 2025) sorts lease and job-contract clauses into missing, unenforceable, legally sound, or legal but risky, for New York City and Chicago. The release says it beat other tools at predicting unenforceable clauses, but gives no accuracy figure `[PAGE]` — [EurekAlert](https://www.eurekalert.org/news-releases/1102793)

**Scoring against a corpus**
- Business contracts already have this. Spellbook reports clause frequencies from "hundreds of thousands" of contracts, and TermScout compares IT contracts with hundreds of anonymised ones `[SNIPPET]` (vendor claims) — [Spellbook](https://www.spellbook.legal/blog/2026-state-of-contracts-report), [LawNext on TermScout](https://www.lawnext.com/2022/05/with-the-mission-of-turning-contracts-into-data-termscout-raises-5m-in-seed-funding.html)
- V7 Go builds a "normal" baseline from a company's own contracts and flags deviations `[SNIPPET]` (vendor claim) — [V7](https://www.v7labs.com/go/agents/contract-anomaly-detection-agent)
- India: ContractSafe says it checks against "Indian standard practice" but names no data or corpus behind that phrase `[PAGE]` (vendor claim) — [ContractSafe](https://contractsafe.pages.dev/). It is a near rival to SignSafe, covered in the earlier notes.

**What corpora have revealed**
- A study of only 70 Massachusetts leases found landlords "frequently use legally dubious" and clearly invalid terms `[ABSTRACT]` — [Furth-Matzkin 2016](https://www.sioe.org/conference/2016/program/paper/1695-on-the-surprising-use-of-unenforceable-clauses-in-consumer-contracts). Sixteen of the 70 (23%) had an unenforceable liability disclaimer `[TEXT]` — [Furth-Matzkin 2019](https://hnmcp.law.harvard.edu/wp-content/uploads/2019/08/Fisher-Sander-2019-Winner-Furth-Matzkin.pdf). A search result also said 68 of 70 had at least one unenforceable clause, but I could not trace its page, so do not use it.
- About 170,000 Philadelphia leases, collected from eviction cases (2005-2019), were highly likely to contain unenforceable terms. Shared standard forms were generally worse for tenants than the custom leases they replaced `[SNIPPET]` — [Hoffman and Strezhnev](https://econpapers.repec.org/RePEc:wly:empleg:v:19:y:2022:i:1:p:90-134)

**Does telling people help?**
- In an experiment with 405 Massachusetts participants, 22% of those shown an unenforceable clause would give up and pay the landlord's cost themselves. With a clear statement of the law, that fell to 5%. Belief that they would win rose from 25% to 74% `[TEXT]` — [Furth-Matzkin 2019](https://hnmcp.law.harvard.edu/wp-content/uploads/2019/08/Fisher-Sander-2019-Winner-Furth-Matzkin.pdf). These were stated intentions in a scenario, not real disputes.

**Public corpora a student team could use**

| Corpus | What it offers | Limit |
|---|---|---|
| [CLAUDETTE / UNFAIR-ToS](https://ar5iv.labs.arxiv.org/html/1805.01217) `[PAGE]` | Labelled unfair clauses | English app terms, EU consumer-law view |
| [Open Terms Archive](https://github.com/OpenTermsArchive/contrib-versions) `[SNIPPET]` | Every version of many platforms' terms, open licence (ODC-BY) | No India collection found in one search |
| [ICAT](https://huggingface.co/datasets/schematise/ICAT-version1/blob/main/README.md) `[PAGE]` | Indian contract clauses taken from judgments, expert annotated, CC-BY-SA | Only 60 judgments, under 1,000 rows; disputed clauses only |
| MahaRERA agreements for sale with deviation reports, [taxguru copy of order](https://taxguru.in/?p=845457), [Chambers](https://chambers.com/articles/agreement-for-sale-under-the-real-estate-regulation-and-development-act-2016) `[SNIPPET]` | The state property regulator requires builders to highlight and upload changes from the model agreement | Property only; portal not tested; reports say many builders skip the sheet |
| Insurer Customer Information Sheets, for example [United India](https://uiic.co.in/sites/default/files/uploads/downloadcenter/20241001%20-%20CIS%20-%20ASP.pdf) and [ICICI Lombard](https://www.icicilombard.com/docs/default-source/policy-wordings-product-brochure/health-care-plus_-icihlgp21390v032021_cis.pdf?sfvrsn=39fd6f61_6) `[SNIPPET]` | Fixed regulator format and a product ID, so fields line up | Spread across insurer sites; no central file found in one search |
| College and hostel rulebooks, for example [IIT Palakkad](https://iitpkd.ac.in/sites/default/files/2021-10/IITPkd_HostelRules_2021.pdf), [IIIT Tiruchirappalli](https://iiitt.ac.in/downloads/hostel/Hostel%20Residents%20Rules%20and%20Regulation_IIITT-2024-2025.pdf) `[SNIPPET]` | Many public PDFs with comparable fields (curfew, fines, refunds) | Must be collected and coded by hand |

- No dataset of Indian rental agreements or employment bonds with fairness labels was found (one web search plus four Hugging Face name searches).

### Inferences
- **The 2025 model comparison is not like for like.** The paper describes a balanced (half unfair) subset for training. The zero-shot scores only make arithmetic sense if about 11% of test clauses were unfair, while BERT's scores look like a balanced test. My calculation: at 11% unfair, BERT's precision would drop to roughly 50%, close to o3-mini's 43%. So the gap between a trained model and a chatbot may be small. The models tested are also older than those available now.
- The safer lesson is that chat models **over-flag**. A tool that shows "this is normal" with evidence reduces false alarms. That is a real difference, and the team can measure it.
- Two separate scores are needed: "how common is this?" and "does it break a rule or official template?" The lease studies show a clause can be common *and* unenforceable.
- Comparison with an official template (RERA model agreement, insurer information sheet, fee-refund rule) needs one reference document, not thousands. It is the best cold-start route.
- A single chat can compare a document with a template if the user knows it exists and supplies it. The lasting advantage is the maintained collection with counts and sources.

### Gaps
- No accuracy figure was found for unfair-clause detection on Indian contracts.
- I did not test whether current ChatGPT or Gemini correctly says how common a clause is. The team should: ask for the frequency of ten clauses and compare with a hand count of 50 public documents.

**Cold start, privacy, minimum version**
- *Cold start:* 50-100 public documents of one type give a first count. 70 leases were enough for a published finding.
- *Privacy:* public documents contain little personal data. For a user's own document, extract the clause on the device and send only the clause with names and amounts removed.
- *Minimum version:* two document types (hostel rulebooks and insurer information sheets), 50 each, about ten fields, showing "X of 50 have this" with links to the sources.

---

## 2. Pooled outcomes: what survives when people share what really happened?

### Takeaway
Pooled experience can create real value, and there is evidence for it. But survivors either deliver reports to someone who must respond, or give members a daily work benefit. The running costs make it the weakest *launch* idea for students.

### Cited Findings

| System | Evidence | Status and reason |
|---|---|---|
| **bribes.fyi** (India, student-built) | Launched 2 July 2026. Had about 260 visitors in early July, then reportedly over 5 million requests in 48 hours after going viral `[PAGE]` — [ThePrint](https://theprint.in/feature/anti-corruption-site-bribes-fyi-goes-offline-any-lawyers-or-ca-around-it-asks/3017947/) | Its page now says "permanently shut down" `[TEXT]` — [bribes.fyi](https://bribes.fyi). The team called it a voluntary, precautionary step against misuse, not a response to a complaint, and had asked for a lawyer and accountant. It had 600+ reports `[PAGE]` — [ThePrint](https://theprint.in/feature/bribes-fyi-anti-corruption-site-aryan-nishad/3018441/) |
| **I Paid A Bribe** (India) | 28,454 reports from 725 cities by September 2014 `[SNIPPET]` — [Ideas for India](https://www.ideasforindia.in/topics/governance/i-paid-a-bribe-using-technology-to-fight-corruption-in-india.html) | **Sources conflict.** ThePrint says it closed about two years after its 2010 launch when funders left `[PAGE]` — [ThePrint](https://theprint.in/feature/bribes-fyi-anti-corruption-site-aryan-nishad/3018441/). A civic-tech directory still lists it as active (April 2026) `[SNIPPET]` — [Civic Tech Guide](https://directory.civictech.guide/listing/i-paid-a-bribe). My automated request to the site failed on 25 December 2026 |
| Bribe-reporting clones in China | Folded `[SNIPPET]` — [Global Anticorruption Blog](https://globalanticorruptionblog.com/2014/04/07/social-media-and-anticorruption-reform-when-does-crowdsourcing-work/) | Reported as failed; reason not verified |
| **FixMyStreet** (UK) | Users whose first report was fixed were 54% more likely to report again (another version says 57%) `[SNIPPET]` — [World Bank paper](https://openknowledge.worldbank.org/bitstreams/92ac6837-5ec0-5c07-a0ef-309595cc1eaa/download) | Site online. Response keeps people involved |
| **WhatDoTheyKnow** (UK) | 109,653 information requests in 2022; 8,912 support email threads; 1,381 requests hidden that year `[SNIPPET]` — [mySociety](https://www.mysociety.org/2022/12/15/whatdotheyknow-transparency-report-2022/) | Running, with staff plus volunteers. The law obliges a reply |
| **Turkopticon** (online workers) | 56,000 accounts and 290,000 reviews of 42,000 clients by January 2016. About 1,000 people a month wrote 5,000 reviews; one or two wrote over 100 each `[TEXT]` — [Silberman and Irani](https://www.wtf.tw/text/operating_an_employer_reputation_system.pdf) | Site online. Authors report threats, formal complaints, clients posing as workers, volunteer moderators and an ongoing funding problem |
| **ToS;DR** | Running since June 2012; depends on donations and volunteers `[PAGE]` — [ToS;DR](https://tosdr.org/about) | Went dormant, then revived in 2016 with wiki-style editing `[SNIPPET]` — [Wikipedia](https://en.wikipedia.org/wiki/Terms_of_Service;_Didn%27t_Read) |
| **Glassdoor** | A California judge ordered it to reveal anonymous reviewers to the toymaker Zuru in 2022 `[SNIPPET]` — [Fortune](https://fortune.com/2022/07/19/glassdoor-court-order-reveal-employees-behind-anonymous-reviews) | Commercial survivor, but anonymity can be broken by a court |

- Value evidence: a 2014 study by economists found Turkopticon reviews accurately reflected how often clients rejected work, and affected clients' ability to get work done `[TEXT]`, as reported by its operators — [Silberman and Irani](https://www.wtf.tw/text/operating_an_employer_reputation_system.pdf)
- A 2017 lab experiment found that a reporting platform may not be enough on its own to deter bribery `[SNIPPET]` — [Ryvkin et al.](https://art.torvergata.it/retrieve/99271fd8-7c93-41f7-a260-e396719257fb/RyvkinEtAl2017.pdf)

### Inferences
- The pattern (response, duty to reply, daily benefit) is my reading of these cases, not a tested rule.
- Three risks combine in India: naming a company or official, holding sensitive stories, and going viral before moderation exists. bribes.fyi shows how fast this can happen to students.
- **Published outcomes can replace user stories.** Consumer commission orders, Ombudsman awards and tribunal decisions already say what happened. Bias remains: only disputed cases appear. Earlier notes show similar-case prediction barely beat a simple base rate (64% against 59%), so show examples, not odds.
- Pooling works better as a *count* than as stories: "41 people hold a contract with this same clause" names nobody and supports a group complaint (section 5).

### Gaps
- No study comparing survival across these platforms was found (one search).
- No crowdsourced list of Indian employers' bond terms was found in one search.

**Cold start, privacy, minimum version**
- *Cold start:* severe. Early visitors see an empty site.
- *Privacy:* high risk. Use fixed choices, no free text, no names, and publish only above a minimum count.
- *Minimum version:* a small library of published orders grouped by clause type, with links and no predictions.

---

## 3. Versions over time: tracking changes and finding who is affected

### Takeaway
Tracking document changes is proven and has open-source tools. Turning a change into "this affects you" is the unproven part. I found no Indian tool doing it in one new search, on top of two in the earlier notes.

### Cited Findings
- TOSBack, a digital-rights tracker (EFF), began in 2009 with 44 services and side-by-side comparison `[SNIPPET]` — [Consumerist](https://consumerist.com/2009/06/08/tosback-keeps-track-of-changes-to-terms-of-service-policies-around-the-web/). My request to tosback.org failed on 25 December 2026.
- Open Terms Archive took over its list of documents. It is free, open source, run with volunteers, and archives documents several times a day `[SNIPPET]` — [Open Terms Archive](https://opentermsarchive.org/en), [contrib list](https://github.com/OpenTermsArchive/contrib-declarations)
- ToS;DR has funding to replace its own crawler with Open Terms Archive data `[SNIPPET]` — [NLnet](https://nlnet.nl/project/TOSDR-OTA/)
- Indian corrections to notices are frequent and partial. Examples include [ISRO, 11 August 2026](https://www.isro.gov.in/media_isro/pdf/recruitmentNotice/2026/August/Corrigendum_11082026.pdf), [Railway Recruitment Board Chennai](https://www.rrbchennai.gov.in/downloads/3-Combined-Corrigendum-1-CEN-08_2024.pdf) and [IIM Trichy](https://www.iimtrichy.ac.in/sites/default/files/upload/30Sep2025175118_Corrigendum1-NonTeaching-Regular-2025-30.09.2025.pdf), which says all other instructions stay unchanged `[SNIPPET]`

### Inferences
- A chatbot sees only what is uploaded today. It lacks last month's version unless someone kept it. This is a true structural difference, but an easy one for a funded rival to copy.
- The archive becomes more valuable each week, so starting early matters. A demo needs only past pairs of notice and correction.
- Missing a change is worse than showing an extra one. Always show the changed text and the official link, and never say "nothing has changed" when a check failed.

### Gaps
- No evaluation was found of whether change alerts lead people to act (not searched separately).
- Collecting from government sites reliably, and their reuse terms, were not tested.

**Cold start, privacy, minimum version**
- *Cold start:* low. Load 30 past notices with their corrections from three public issuers.
- *Privacy:* keep the person's category, age and post on the phone. Send every change to all followers and do the matching locally.
- *Minimum version:* paste a notice link, see each old line beside the new line, then answer two or three questions to filter.

---

## 4. Issuer side and two parties: test before publishing, report confusion back, confirm the same meaning

### Takeaway
Testing on about 10 real readers at a time, then fixing the text, clearly improved understanding in small studies. Simulated readers can point to likely trouble spots, but they are weakest for less educated readers. Better understanding does not guarantee action.

### Cited Findings

**Real readers**
- The EU has required user testing of medicine leaflets since 2005 `[SNIPPET]` — [Pelizzari 2024](https://mdpi.com/1660-4601/21/10/1301). The target: 90% of testers find each point, and 90% of those understand it `[ABSTRACT]` — [Raynor and Bryant 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC3780304)
- In that 2013 study, 40 people tested a medicine summary in four rounds of 10. The original met the target on 6 of 19 points; revised versions met it on 14 (paper) and 16 (screen) `[ABSTRACT]` — [Raynor and Bryant 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC3780304)
- **Counter-evidence on action:** a simplified cancer-screening leaflet improved in testing with 28 people `[ABSTRACT]` — [2013 study](https://doi.org/10.1016/j.pec.2013.08.013). When it was added to the standard booklet in a trial of 163,525 people, uptake barely moved (57.3% against 57.6%, not significant) `[ABSTRACT]` — [BMC Cancer 2017](https://doi.org/10.1186/s12885-017-3512-1)
- A 2024 review found EU testing often lacks diverse participants, may be biased when companies test their own leaflets, and has no protocol for translated versions `[ABSTRACT]` — [Pelizzari 2024](https://mdpi.com/1660-4601/21/10/1301)

**Simulated readers against real ones**
- A 22 October 2026 study compared four recent models (GPT-4.1, GPT-5.2, Claude Sonnet 4.5, Opus 4.6) with 99 people reading hospital discharge summaries. Models matched people better on factual questions than on feelings of understanding `[ABSTRACT]` — [JMIR 2026](https://www.jmir.org/2026/1/e89003)
- Every model matched highly educated readers better than less educated ones, and chose "I don't know" less often than people did. Short but clinically complex summaries produced the biggest gap. The authors call simulation a screening tool that should "complement, not replace" human testing `[ABSTRACT]` — [JMIR 2026](https://www.jmir.org/2026/1/e89003)
- An October 2026 preprint (DELTA) defines ambiguity as how much readers disagree when they apply a rule to concrete cases. It creates cases, has simulated readers judge each one, and measures disagreement `[TEXT]` — [arXiv 2610.35461](https://arxiv.org/pdf/2610.35461)
- DELTA's scores tracked human disagreement moderately (rank correlation 0.48 across 20 policies). **Directly asking a model "how ambiguous is this?" tracked humans only weakly**, and both direct-question methods ranked trick examples almost backwards `[TEXT]` — [arXiv 2610.35461](https://arxiv.org/pdf/2610.35461)
- Limits: one topic (US university speech rules), 30 human raters per policy, described as needing tests in other fields and languages `[TEXT]` — [arXiv 2610.35461](https://arxiv.org/pdf/2610.35461)

**Machine-readable documents: tried, and faded**
- P3P let websites publish privacy policies that browsers could read. A 2003 study found 538 such policies on 5,856 sites `[SNIPPET]` — [Carnegie Mellon](https://kilthub.cmu.edu/articles/journal_contribution/P3P_Deployment_on_Websites/6625103)
- Reported causes of weak uptake were cost, no enforcement and a vocabulary too limited for real policies `[SNIPPET]` — [Computerworld](https://www.computerworld.com/article/1333226/meeting-to-mull-privacy-standard-s-next-step.html). Lorrie Cranor's team also found errors in published machine-readable policies `[SNIPPET]` — [CMU report](https://www.pdl.cmu.edu/ftp/associated/CMUCyLab10014.pdf)

**Reporting confusion back, QR codes, two-party confirmation**
- No tool that sends readers' confusion back to the issuer was found in one search. Existing privacy-policy tools help the reader only `[SNIPPET]` — for example [PRISMe](https://arxiv.org/html/2501.16033v2)
- QR codes on documents are mainly used to prove a document is genuine, for example VerifyDoc.ai `[SNIPPET]` (vendor claim) — [Capterra](https://www.capterra.in/software/1103232/Verifydoc-ai). No tool where both sides confirm the same plain-language meaning was found in one search.
- Knowledge checks before signing already exist in clinical trials (see earlier notes, idea 4).

### Inferences
- P3P's lesson: do not depend on issuers adopting a new format. Work from the ordinary PDF.
- The screening trial is the main warning. The output must include the next step for a person, not only a clearer notice.
- The simulated-reader method suggests an answer to "why not ChatGPT?": the useful method is 20 readers times 20 cases with the disagreement counted, not one opinion. One direct prompt performed badly in the only test found. A user *could* build the same procedure with a chatbot, so the lasting value is the workflow, the case library and real-reader data.
- Real readers must calibrate the simulated ones. Five to ten students per notice is a credible student-scale test. State clearly that simulated low-literacy readers are the least reliable.
- Issuers may ignore the results. A neutral path is to test *already published* notices and publish a corrected question-and-answer page, without needing permission.
- Two-party confirmation needs no corpus and no crowd. Each side separately answers the same few "what happens if" questions, and only mismatches are shown. Its value is a prevented dispute, which is hard to prove in a short contest.

### Gaps
- Current "rules as code" projects were not covered: the one search that included them returned nothing on them.
- No study of simulated readers of Indian notices, or in Indian languages, was found; I did not search for this specifically.
- No evidence found on whether two-party confirmation reduces disputes (not searched beyond the product search).

**Cold start, privacy, minimum version**
- *Cold start:* none for simulated testing; it works on the first document. A QR feedback loop needs one willing issuer, such as a college office.
- *Privacy:* very low for public notices. Feedback stores a line number and a reason, with no name. For two-party use, keep answers on the two phones.
- *Minimum version:* take ten public college or scholarship notices, generate cases, show a heat map of disputed lines, then check against 10-20 real students.

---

## 5. Legal power in India: when does showing a problem give leverage?

### Takeaway
Law gives real leverage in some situations, mainly consumer contracts and undisclosed loan charges. It is weaker for job bonds and contested for colleges. "Unfair" is decided by a forum, so a tool should say "matches this listed ground", not "illegal".

### Cited Findings

| Route | What it gives | Limits |
|---|---|---|
| **Unfair contract, Consumer Protection Act 2019, s. 2(46)** | A consumer contract whose terms cause a significant change in the consumer's rights. Six listed examples: excessive deposit, disproportionate penalty, refusing early repayment, one-sided termination without reasonable cause, transfer without consent, unreasonable charge or condition `[TEXT, Bill text]` — [Bill 2019](https://prsindia.org/files/bills_acts/bills_parliament/2019/THE%20CONSUMER%20PROTECTION%20BILL,%202019%20Bill%20Text.pdf) | State and National Commissions can declare a term void (s. 49(2), 59(2)). Unfair-contract complaints start at State level, not District |
| **Many people, same clause** | Consumers with the same interest can file together with permission (s. 35(1)(c)). A Central Authority protects consumers "as a class" (s. 10, 18) `[TEXT, Bill text]` — [Bill 2019](https://prsindia.org/files/bills_acts/bills_parliament/2019/THE%20CONSUMER%20PROTECTION%20BILL,%202019%20Bill%20Text.pdf) | Needs a real group and a forum's permission |
| **One-sided terms in court** | On 20 February 2026 the Supreme Court said consumer forums are "not bound to mechanically enforce" a term causing manifest injustice. The builder charged buyers 24% interest but offered only ₹10 per sq ft per month for delay `[TEXT]` — [Parsvnath v Mohit Khirbat](https://www.livelaw.in/pdf_upload/2026/03/30/2026-livelaw-sc-178-parsvnath-developers-ltd-v-mohit-khirbat-20-feb-2026-664568.pdf) | Decided under the 1986 Act, on a flat-buyer agreement |
| **Ambiguity read against the drafter (contra proferentem)** | Ambiguous insurance terms can be read for the insured `[SNIPPET]` — [Haris Marine v ECGC, 2022](https://api.sci.gov.in/supremecourt/2020/23740/23740_2020_2_1501_35229_Judgement_25-Apr-2022.pdf) | Only for real ambiguity in the text; refused in 2025 `[SNIPPET]` — [Sohom Shipping, 2025 INSC 453](https://www.verdictum.in/app-lite/court-updates/supreme-court/sohom-shipping-pvt-ltd-v-the-new-india-assurance-co-ltd-2025-insc-453-contra-proferentum-rule-1573584) |
| **Loan Key Facts Statement** | Charges missing from the statement cannot be levied without the borrower's explicit consent (read in earlier notes) — [RBI, 15 April 2024](https://rbi.org.in/Scripts/NotificationUser.aspx?Id=12663) | Covered lenders and loans only |
| **Data notice, DPDP Rules 2025, rule 3** | Must be understandable on its own, in clear and plain language, and itemise the personal data and purposes `[TEXT, unofficial copy]` — [DPDP Rules](https://dpdpa.com/DPDP_Rules_2025_English_only.pdf) | Notified 13 November 2025; rule 3 starts 18 months after publication, so **about mid-May 2027, not yet in force** |
| **Property agreements** | MahaRERA's Order 38/2022 (13 December 2022) treats terms contrary to its listed non-negotiable clauses as void `[SNIPPET]` — [taxguru](https://taxguru.in/?p=845457) | Maharashtra only |
| **College fees and certificates** | University regulator (UGC) rules bar keeping original certificates and limit deductions on withdrawal `[SNIPPET]` — [MAKAUT notice](https://makautwb.ac.in/datas/users/0-adm_refund25.pdf). The Calcutta High Court ordered a dental college to refund ₹9.5 lakh and return documents `[SNIPPET]` — [LiveLaw](https://www.livelaw.in/amp/high-court/calcutta-high-court/calcutta-high-court-directs-college-to-refund-95-lakh-return-documents-to-student-who-left-course-after-6-days-538821) | Whether education is a "service" under consumer law was referred to the Supreme Court in 2020. I found no final ruling `[SNIPPET]` — [Careers360](https://news.careers360.com/supreme-court-agrees-examine-whether-education-service-within-consumer-protection-act) |
| **Employment bonds** | Standard-form job contracts can be examined for unequal bargaining power | The Supreme Court **upheld** a bank's three-year, ₹2 lakh bond on 14 May 2025 `[SNIPPET]` — [Legal500 on Vijaya Bank v Narnaware](https://www.legal500.com/developments/thought-leadership/supreme-court-upholds-validity-of-service-bond-clause-in-employment-contract/) |

- Consumer law excludes "a contract of personal service" from the meaning of service (s. 2(42)) `[TEXT, Bill text]` — [Bill 2019](https://prsindia.org/files/bills_acts/bills_parliament/2019/THE%20CONSUMER%20PROTECTION%20BILL,%202019%20Bill%20Text.pdf)
- Forums disagree on coaching "no refund" clauses: a guide says they are routinely struck down `[SNIPPET]` — [RTI Wiki](https://righttoinformation.wiki/coaching-institute-refund-rights-india); another case summary in the same search said the National Commission upheld one (source page not identified, so do not cite it).

### Inferences
- The six listed grounds make a ready, public checklist for scoring clauses across flats, loans, insurance and coaching.
- **One-sidedness can be measured inside a single document**: what each side pays for the same failure. The Supreme Court relied on that comparison in the 2026 case. It needs no corpus, so it is a good demo, though a chatbot prompted well could also do it.
- Employment bonds are probably outside the consumer route, which weakens the "bond checker" idea.
- SignSafe's sample page says a two-year bond violates Section 27 `[SNIPPET]` — [SignSafe sample](https://signsafein.vercel.app/samples/it-offer-letter-bangalore). That conflicts with the 2025 ruling's direction, which shows how a confident legal label can mislead.

### Gaps
- I read the 2019 Bill text, not the official Act, because the India Code link redirected. Check the wording and current money limits on India Code.
- No Commission order applying s. 2(46) by name to void a clause was found in two searches.
- Status of the education question should be checked under Civil Appeal 3504 of 2020.

**Cold start, privacy, minimum version**
- *Cold start:* none. The six listed grounds, the loan statement rule and the fee-refund rules are public text.
- *Privacy:* contracts hold names, addresses and income. Check on the phone where possible, remove names before any upload, and do not keep the file.
- *Minimum version:* a checklist of about ten sourced rules for two consumer document types. Each result says "matches this listed ground", "missing disclosure" or "cannot tell", with the rule's date and link. Have a law teacher review it before any public use.

---

## 6. Product concepts that work across document types

### Takeaway
Concept 1 fits the evidence best, but it helps the issuer first, so it needs a personal output to match the challenge. Concept 2 builds a maintained collection. Both can share one engine: turn a document into rules, then run cases through it. Every "no rival" statement below rests on very few searches.

### Cited Findings
- Evidence for each concept is cited in sections 1-5. The concepts themselves are my proposals.

### Inferences

**Concept 1. Crash Test for Documents (recommended lead)**
- *What:* An issuer or volunteer drops in a notice, rulebook, form or policy. The tool creates realistic people and cases, has many simulated readers apply the rules, and shows a heat map of lines where they reach different answers. It suggests a fix. A QR code on the published copy opens the reader view: answer two or three questions, see the outcome and next step for *your* case, and tap any line that stopped you.
- *Works on:* college notices, scheme rules, hostel rules, insurance summaries, data notices.
- *Cold start:* works on document one; use public notices.
- *Privacy:* public text only; feedback is line plus reason, no name.
- *Nearest rivals:* DELTA (research method) and VisibleThread (readability and user-set rules; earlier notes).
- *Main risk:* the challenge asks for personalised, actionable insight for a person. Without the reader view, this is a tool for offices. Simulated readers also under-represent less educated people.
- *Must prove:* flagged lines match where 10-20 real students disagree, better than a single "find ambiguity" prompt does.

**Concept 2. Odd Clause Out**
- *What:* Each clause gets two labels with sources: how many of N comparable public documents contain it, and whether it departs from an official template or listed legal ground. Normal clauses are marked normal.
- *Works on:* hostel and fee rules, insurance summaries, builder agreements, app terms. Rent and job contracts come later.
- *Cold start:* 50 public documents per type, plus one official template.
- *Privacy:* clause extracted on the phone; names and amounts removed; opt-in to add it to the collection.
- *Nearest rivals:* SignSafe and ContractSafe (no corpus disclosed); Spellbook and TermScout (business contracts).
- *Must prove:* fewer false alarms than a chatbot on the same 20 documents.

**Concept 3. What Changed for Me**
- *What:* Follow a notice or policy. When it changes, see only the lines that affect you, old beside new, with the official link.
- *Works on:* exam and admission notices, scheme rules, insurance renewals, app terms.
- *Cold start:* 30 past notice-and-correction pairs from three issuers.
- *Privacy:* your details stay on the phone; matching is local.
- *Nearest rivals:* ConductAtlas and Open Terms Archive (platform terms, no personal matching described); TrueJobs lists corrections.
- *Must prove:* zero missed changes on the test pairs.

**Concept 4. Same Page**
- *What:* Before signing, both sides separately answer five "what happens if" questions built from the document. Only mismatches are revealed, with the clause and a suggested clarifying line.
- *Works on:* rent, freelance work, loans between people, coaching admission, hostel rules.
- *Cold start:* needs two people, not a crowd.
- *Privacy:* no account; answers deleted after the session unless both save them.
- *Nearest rivals:* clinical-trial knowledge checks, SignSafe (one side only).
- *Must prove:* that pairs really do disagree. Test 15 pairs on a sample rent agreement.
- *Risk:* the stronger party may refuse. A record of understanding could also be used against the weaker party.

**Concept 5. Same Clause, Many People (later add-on to Concept 2)**
- *What:* An anonymous counter of people holding the same clause, leading to one joint question to the issuer or a group complaint.
- *Cold start:* poor alone; grows from Concept 2.
- *Privacy:* publish counts only above a minimum such as 10. No stories, no names of officials.
- *Nearest rivals:* I Paid A Bribe and Turkopticon as models; bribes.fyi as the warning.

**Suggested pitch line:** "A chatbot gives one reader one answer. We find where a hundred readers would disagree, and fix the document." Use it only after the student test, and with the real number tested.

### Gaps
- No user interviews were done. Willingness of a college office to use Concept 1 is unknown.
- The decisive cheap test: ten public notices; compare (a) one chatbot prompt, (b) the many-readers method, (c) 10-20 real students. If (b) does not beat (a), drop Concept 1.
