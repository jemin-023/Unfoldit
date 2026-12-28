# Precedents for a "is this document still current?" layer

Research date: 25 December 2026. Each finding is tagged:
**[Measured]** = study, official investigation or dataset, read in full text or abstract. **[Vendor]** = the seller's own claim. **[Reported]** = news or secondary account, page read. **[Snippet]** = seen only in a search result summary; page not opened or blocked. Recheck before putting on a slide.

## 1. Legal citators: how do they mark superseded authority, who confirms it, and how do they compare with general AI?

### Takeaway
Citators are the strongest precedent for a separate "still valid?" layer, and tools without a reliable one do repeat dead law. But the citators themselves miss or mislabel about a third of negative treatment, and no study found here compares a web-enabled chatbot head to head with a citator. The precedent proves the need, not that our app is accurate.

### Comparison of all precedents

| Precedent | Mechanism | Who confirms the link | Best evidence | What it does not prove | Lesson for the app |
|---|---|---|---|---|---|
| KeyCite, Shepard's, BCite | Flag on the old case, linked to the later case | Vendor editors, plus some AI flags | Independent study: 33%, 38% and 72% of negative references not correctly identified | That a human-curated layer is reliable by itself | Show the later document and the exact line, not only a coloured flag |
| Crossmark, Retraction Watch | Link between the retraction notice DOI and the paper DOI, by API | Publisher declares; curators fill gaps | One AI tool's use of retracted papers fell from 18 to 5 after it added retraction sources | That human readers change behaviour | Closest match. Issuers under-report, so a curated index is needed |
| Zotero alert | Checks saved papers against Retraction Watch and warns again later | Retraction Watch database | No effect study found | That alerts cut bad citations | Precedent for "keep watching what I already saved" |
| Dependabot | Watches every project on version X, opens a fix | Advisory databases, registries | Mean lag 48.99 to 25.38 days; over 70% of PRs merged | That it works without exact version IDs | Watching works; noise makes people leave |
| NOTAMs | Notices bundled into the flight release | Aviation authority | Air Canada 759: the closure notice was supplied, and the crew still missed it | That delivery equals awareness | Put the one changed fact first |
| Vehicle recall | Maker notifies owners of affected vehicles | Maker and regulator | About two thirds repaired | That notification produces action | Say what to do next, by when |
| legislation.gov.uk, ELI | Typed links: amends, repeals, consolidates | Government editors | Working public data model | Anything about notices or circulars | Copy the typed link model |

### Cited Findings
**Mechanism**
- **[Vendor]** A KeyCite red flag warns that at least one point of the case is no longer good law, for example because it was reversed or overruled. For statutes it means amended, repealed or superseded. — [Thomson Reuters help](https://www.thomsonreuters.com/en-us/help/drafting-assistant/westcheck/keycite-status-flags.html) (seen in search result)
- **[Vendor]** "KeyCite Overruling Risk" is a separate orange icon. It uses AI to mark cases with no direct citation saying they are invalid. — [Thomson Reuters](https://legal.thomsonreuters.com/en/products/westlaw-edge/keycite-overruling-risk) (seen in search result). A law library guide says it is powered by AI, not lawyer editors, so users must judge for themselves. — [Univ. of South Carolina](https://guides.law.sc.edu/LRAWSpring/LRAW/updatingfedcases) (seen in search result)
- A 2026 paper says Shepard's, KeyCite and BCite employ teams of legal editors to analyse later treatment and show colour-coded flags. — [Demir & Canbaz 2026](https://arxiv.org/pdf/2605.17691)
- **[Snippet]** India: Manupatra shows a red flag for a completely overruled judgment and yellow for partially overruled. — [JGU library FAQ](https://libguides.jgu.edu.in/subjects/faq.php?faq_id=48); [Bar & Bench](https://www.barandbench.com/amp/story/news/often-overlooked-legal-research-tips-manupatra). A practitioner on a forum complains the overruled status is not clearly shown. — [Legally India](https://www.legallyindia.com/convos/topic/467510-dispute-people-how-you-confirm-overruled-judgments)

**How accurate are citators?**
- **[Measured]** Hellyer (2018) read 357 citing relationships that at least one citator had labelled negative; 309 were clearly negative on his reading. Not correctly identified: Shepard's 103 (33%), KeyCite 116 (38%), BCite 222 (72%). — [Law Library Journal 110:4](https://www.aallnet.org/wp-content/uploads/2018/12/LLJ_110n4_02_hellyer.pdf)
- **[Measured]** All three agreed on negative treatment in only 53 of the 357, so they disagreed in 85%. Most misses were wrong labels, not absences: of the 85 references Shepard's failed to mark as negative, 78 were mislabelled and 7 omitted. — [same](https://www.aallnet.org/wp-content/uploads/2018/12/LLJ_110n4_02_hellyer.pdf)
- Limits: one reader, 73 Ninth Circuit cases, reports from 2017. LexisNexis publishes its own studies favouring Shepard's, which are **[Vendor]**. — [LexisNexis](https://www.lexisnexis.com/community/insights/legal/b/thought-leadership/posts/study-confirms-shepard-s-delivers-more-citation-research-analysis-than-keycite)

**AI and overruled law**
- **[Measured]** Zhang, Savelka and Ashley tested five LLMs on 236 US Supreme Court overruling pairs, supplying the full text of the later opinion. Asked which case was overruled, the best model scored 73.31% (Gemini 2.5 Pro); GPT-5 scored 71.19%. — [arXiv 2510.20941](https://arxiv.org/html/2510.20941v1)
- **[Measured]** Asked to confirm a stated overruling, GPT-5 scored 75.42% and Gemini 2.5 Pro 42.37%. Many failures were "unknown" answers counted as wrong; they were not claims that the old case was still valid. On the reversed time-order control both scored 100%. — [same](https://arxiv.org/html/2510.20941v1)
- **[Measured]** On 239 citing relationships with the citing text supplied, the best LLM reached 79.1% on broad labels (Gemini 2.5 Flash) and 67.7% on fine labels (GPT-5-mini). — [arXiv 2605.17691](https://arxiv.org/pdf/2605.17691). It reuses a subset of Hellyer's annotations under a different label scheme, so **do not** set 79.1% beside Shepard's 33% as if they were one contest.
- **[Measured]** Stanford tested legal AI tools with their own retrieval on over 200 queries. They hallucinated in 17% to 33% of responses, less than GPT-4. — [Magesh et al.](https://arxiv.org/html/2405.20362v1)
- **[Measured]** Legal AI from the companies that own the citators still relied on dead law. Lexis+ AI gave the "undue burden" abortion test as good law after Dobbs. — [Stanford HAI](https://hai.stanford.edu/news/ai-trial-legal-models-hallucinate-1-out-6-or-more-benchmarking-queries). Westlaw's tool sometimes stated propositions from overruled cases without citing them; the authors suspect red-flagged citations are suppressed, which hides the claims most likely to be false. — [Magesh et al.](https://arxiv.org/html/2405.20362v1)

**Do people keep using specialist layers when general AI exists?**
- **[Reported]** Unfavourable: 62% of Texas attorneys used AI in 2026, up from 30% in 2024. Among users, 63% used ChatGPT and 30% used Westlaw/CoCounsel, the top legal-specific tool. — [State Bar of Texas](https://blog.texasbar.com/2026/06/articles/news/texas-attorneys-ai-use-more-than-doubled-since-2024-state-bar-of-texas-survey-finds/)
- **[Snippet]** 63% of respondents to the Law360 Pulse 2026 survey (506 attorneys) used at least one general-purpose AI tool at work. — [Law360](https://www.law360.com/articles/2454609/what-attorneys-really-think-about-ai)
- **[Vendor, Snippet]** Favourable but self-interested: 81% of lawyers feel more comfortable with AI grounded in legal sources. — [LexisNexis](https://www.lexisnexis.com/community/pressroom/b/news/posts/lawyer-preference-for-ai-grounded-in-legal-sources-rises-to-81)

### Inferences
- The two LLM overruling studies test **reading** a replacement when both sides are handed over. Our failed tests are about **finding** the replacement. Finding is where a curated index or watcher can add value; reading is a skill any strong model shares with us.
- The Stanford result shows that owning a citator is not enough. The status check must be a hard step before the answer, and a replaced source must be shown as replaced, never silently hidden.
- Lawyers have moved toward general AI even with specialist tools available. "Specialists always win" is not supported. A specialist layer has to be fast, free at the point of need, and visibly checkable.
- Safe pitch line: "Law has had a separate layer for this for decades. Notices have none."

### Gaps
- No study found that compares web-enabled ChatGPT or Gemini with KeyCite or Shepard's on currency, and no measure of how often web-enabled chatbots return outdated notices.
- GPT-4's exact rate in the Stanford legal tools study could not be extracted. The 58% to 82% figure often quoted comes from an earlier, separate study.
- No independent accuracy study of SCC Online or Manupatra, no SCC Online documentation of its symbols, and no citator usage figures were found.

## 2. Crossmark and Retraction Watch: mechanism, scale, and evidence on people or AI citing retracted papers

### Takeaway
This is the closest precedent. A later notice changes the status of a document people already hold, the issuer often fails to say so in a machine-readable way, and an independent curated list fills the gap. It also gives the best before-and-after evidence that adding a status source improves an AI tool.

### Cited Findings
- When an article is retracted, the publisher issues a separate notice with its own DOI and records the link to the old one. — [Crossref docs](https://www.crossref.org/documentation/register-maintain-records/maintaining-your-metadata/registering-updates/) (seen in search result)
- The API exposes both directions: the notice carries `update-to` and the retracted work carries `updated-by`. A `source` field says whether the publisher or Retraction Watch supplied the link. — [Crossref Retraction Watch docs](https://www.crossref.org/documentation/retrieve-metadata/retraction-watch/)
- Retraction Watch updates every working day. It finds entries by searching databases, publisher sites and the web, and from community reports. Crossref says it holds many retractions its members had not reported. Crossref acquired it in September 2023 and made it public. — [same](https://www.crossref.org/documentation/retrieve-metadata/retraction-watch/)
- **[Measured]** Across 7,813 retracted PubMed papers, only 722 of 13,252 post-retraction citation contexts (5.4%) acknowledged the retraction. — [Hsiao & Schneider 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC9520488) (abstract read through Europe PMC)
- **[Measured]** One paper retracted in 2008 for falsified data: 96% of 112 later citations did not mention the retraction. The authors blame the information environment, since many databases did not show the notice clearly. — [Univ. of Illinois](https://news.illinois.edu/retracted-scientific-paper-persists-in-new-citations-study-finds/)
- **[Measured]** ChatGPT (GPT-4o-mini) assessed 217 retracted or otherwise concerning papers 30 times each. None of the 6,510 reports mentioned a retraction or relevant error. Claims from retracted papers got a positive answer about two thirds of the time. — [Univ. of Sheffield](https://sheffield.ac.uk/ijc/news/new-research-suggests-chatgpt-ignores-article-retractions-and-errors-when-used-inform-literature); [paper](https://eprints.whiterose.ac.uk/id/eprint/229642)
- **[Reported test]** Using questions based on 21 retracted papers, MIT Technology Review found retracted papers cited with no warning by Elicit (5), Perplexity (11), Ai2 ScholarQA (17) and Consensus (18). — [MIT Technology Review, Sept 2025](https://www.technologyreview.com/2025/09/23/1123897/ai-models-are-using-material-from-retracted-scientific-papers)
- **[Reported test]** After Consensus added several retraction sources, a retest on the same papers found 5 cited, down from 18. — [same](https://www.technologyreview.com/2025/09/23/1123897/ai-models-are-using-material-from-retracted-scientific-papers)
- Zotero flags retracted items in a user's library and warns when one is cited in a word processor, including later when citations are refreshed. It covers only items with a DOI or PMID. — [Zotero](https://www.zotero.org/blog/retracted-item-notification/) (seen in search result)

### Inferences
- 18 to 5 is the best single number for "why a status layer?". It is a small, uncontrolled journalist's retest, and 5 still got through. Present it that way.
- The ChatGPT study used a small 2024 model that was asked to rate papers. It does not prove current models with web search behave the same.
- Not mentioning a retraction does not prove the author was unaware of it.
- Retractions work because papers have DOIs. Notices have no such identifier, so the app must build one: issuer + reference number + date + subject + file hash.

### Gaps
- No controlled study found showing that Crossmark or Zotero alerts reduce citations to retracted papers.
- No current count of Retraction Watch records found on the pages read.

## 3. Aviation notices, recalls and dependency alerts: does "watch on behalf of everyone who holds version X" work, and what about alert fatigue?

### Takeaway
Yes, watching works where the version is exactly identified and the fix is one step. It fails when alerts are noisy or the changed fact is buried: people drop the tool or miss the fact although they were sent it.

### Cited Findings
**Dependabot (best measured case)**
- **[Measured]** 90 days after adoption, average technical lag fell from 48.99 to 25.38 days across 613 npm projects, and 35.7% of projects had zero lag. The authors' regression discontinuity test found the effect significant. — [He et al., IEEE TSE](https://arxiv.org/pdf/2206.07230)
- **[Measured]** Merge rate was 70.13% for regular updates and 74.53% for security updates. Median merge time was about four hours for regular updates; security ones took longer. — [same](https://arxiv.org/pdf/2206.07230)
- **[Measured]** 11.3% of projects (206 of 1,823) dropped it. Of the 27 that documented a reason, notification fatigue was the most common (9). 68.4% of those that left moved to another bot or a custom workflow, so they kept the idea. — [same](https://arxiv.org/pdf/2206.07230)
- **[Measured]** Developers were split on overload: 31.1% agreed it opens more PRs than they can handle, 47.0% disagreed. — [same](https://arxiv.org/pdf/2206.07230)

**NOTAMs (best cautionary case)**
- **[Measured, official investigation]** In July 2017 Air Canada 759 lined up with an occupied taxiway at San Francisco. The NTSB's probable cause was that the crew mistook the taxiway for the runway because they were unaware of a parallel runway closure, "due to their ineffective review of NOTAM information". Air Canada's ineffective presentation of NOTAM information was a contributing factor, alongside fatigue and others. — [NTSB AIR-18/01](https://www.ntsb.gov/investigations/AccidentReports/Reports/AIR1801.pdf)
- The closure NOTAM was in the flight release. The first officer could not recall reviewing it; the captain said he saw it, but did not recall it when needed. — [same](https://www.ntsb.gov/investigations/AccidentReports/Reports/AIR1801.pdf)

**Vehicle recalls (analogy only)**
- **[Snippet]** US vehicle recalls have a weighted average completion of 65.8% (recalls begun 2012 to 2022). — [NHTSA](https://www.nhtsa.gov/sites/nhtsa.gov/files/2025-01/recall-completion-rates-report-update-01172025.pdf) (page blocked)

### Inferences
- Alert only when a field the student depends on changed (date, fee, venue, eligibility, document list), not on every new upload.
- Show one line first: "Exam moved from 28 Dec to 16 Dec", then the proof. The Air Canada case is about presentation and recall, not missing data.
- Our watcher is harder than Dependabot because a package manager declares the exact version. A photo of a notice does not, so a wrong match is a real risk and the match needs its own confidence and a user check.

### Gaps
- No measured share of NOTAMs that are irrelevant, no evidence on drug label or Class I drug recall alerts to patients, and nothing on CVE advisories separately from Dependabot was found.
- None of these studies involve students or public notices.
- A pooled override rate of about 80% for drug interaction alerts appeared in a search summary, but the source paper could not be confirmed. Do not use it.

## 4. Official machine-readable versioning: what is covered and what gap is left for college and exam notices?

### Takeaway
Governments already publish typed "this changes that" data, but for legislation. Even the UK's system relies on editors to apply most changes and openly shows changes "not yet applied". No equivalent for college or exam notices was found.

### Cited Findings
- legislation.gov.uk models each change as an "effect": effect type (inserted, repealed, modified and so on), affecting provision, affected provision, in-force dates, commencement authority and whether it has been applied. Effects are available as XML feeds. — [Data documentation](https://legislation.github.io/data-documentation/model/effects.html)
- Editors apply most effects manually; only some kinds, such as repeals and commencements, can be automated. A known change can be listed as unapplied. — [same](https://legislation.github.io/data-documentation/model/effects.html)
- **[Snippet]** Its lists cover changes made by UK legislation enacted from 2002 onward, and in most cases appear within two weeks of publication. — [legislation.gov.uk/changes](https://www.legislation.gov.uk/changes)
- **[Snippet]** The EU's ELI defines relations such as "amends", "repeals" and "consolidated by" between legal acts. — [EUR-Lex ELI glossary](https://www.eur-lex.europa.eu/eli-register/glossary.html); [implementing ELI](https://eur-lex.europa.eu/content/eli-register/implementing_eli.html)
- **[Snippet]** India Code says ministries and departments update and upload subordinate legislation themselves, and information is "as is" and "as available". — [India Code disclaimer](https://www.indiacode.nic.in/disclaimer.jsp?locale=en) (now redirects; text not re-read)
- **[Snippet]** In 2017 a Lok Sabha committee reported practical problems keeping track of all orders after gazette printing ended. — [Committee on Subordinate Legislation](https://eparlib.nic.in/bitstream/123456789/65888/1/16_Subordinate_Legislation_18.pdf)
- **[Snippet]** Colleges state changes in prose, not data. A Delhi University notice of 13 March 2026 issues an "addition/correction" to a date sheet issued on 6 January 2026. — [DU Examination Wing](https://exam.du.ac.in/exam/exam/uploads/2026/03/20260313095047_1ac3a1ff.pdf) (could not be opened)
- **[Reported]** Newest does not always mean replaced. On 14 December 2026 J.C. Bose University, Faridabad moved papers of 19 and 21 December to 25 and 27 December for a youth festival. On 16 December it withdrew that notice, so the **original** dates applied again. — [UNI](https://www.uniindia.com/north-india/education-haryana-university-exams/278999); [Careerindia](https://www.careerindia.com/news/jc-bose-university-exam-schedule-2026-official-update-on-reverted-exam-dates-011-70273.html)

### Inferences
- The gap is an inference from not finding any such system, and from the scope of those found (legislation). Phrase it as "we found none".
- The J.C. Bose case is the best demo and test case. The first notice was live, then replaced, then live again. An app that marks it "replaced" once and stops there would be wrong after 16 December. The app needs a chain with a "withdraws" link, not a simple old and new pair.
- Suggested link types, copied from law: **replaces, amends part, extends date, adds to, withdraws (restores earlier), clarifies**. Suggested answers: **Current as of [time checked], Replaced, Partly changed, Withdrawn, Not found on official site, Cannot tell**.
- Copy the UK "known but not yet applied" honesty: always show when the official page was last checked. "No later notice found" is not "still valid".

### Gaps
- Several legislation.gov.uk pages returned empty; coverage by document type was not confirmed.
- No study found on versioning quality in India Code or e-Gazette, and no count of ELI adoption by country.
- The original J.C. Bose circulars were not located, only news reports.

## 5. What harms from outdated notices are documented in India?

### Takeaway
Real harm from a replaced schedule is documented in individual cases, including one that reached the Delhi High Court. Fake notices are far better documented but are a different problem. No figure for how common outdated-notice harm is was found.

### Cited Findings
**A. Replaced notice caused harm (directly supports the app)**
- **[Reported]** *Vipin v. University of Delhi*, W.P.(C) 3049/2020. An LL.M. paper set for 28 December 2019 was moved **earlier**, to 16 December. The revised sheet was only put on the website. He missed what was his last permitted attempt. A Division Bench let him sit the exam, noting the change was not sent by email, SMS or any other mode; the single judge later allowed his petition. — [Prime Legal, March 2021](https://blog.primelegal.in/students-must-be-duly-notified-about-the-pre-ponement-of-exams-delhi-high-court). The judge left open whether the reasoning applies to other facts. Listing: [LatestLaws](https://www.latestlaws.com/judgements/delhi-hc/2021/february/2021-latest-caselaw-680-del)
- **[Reported]** Ludhiana, May 2017: about a dozen private BA students arrived on 23 May for a Panjab University political science paper already held on 20 May under a revised date sheet. The college said it was on the notice board; students said a re-appearance would cost up to Rs 2,000 each. — [The Tribune](https://www.tribuneindia.com/news/archive/ludhiana/private-pupils-miss-pol-science-exam-411759). The article's dates conflict: it puts the revised sheet (1 May) before the original (5 May).

**B. Old genuine notice recirculated (directly supports the app; no measured harm)**
- **[Reported]** On 2 April 2021 CBSE told students to ignore a notice dated 1 April 2020 that was circulating again before the 2021 boards: "Students should ignore this old circular of last year and not be misled". — [Business Today](https://www.businesstoday.in/amp/latest/trends/story/cbse-issues-clarification-regarding-class-10-12-board-exams-292431-2021-04-02)

**C. Forged notices (authenticity, a different problem)**
- **[Reported]** May 2025: a notice claiming all university exams were cancelled went viral. UGC said "UGC confirms this notice is fake". — [BOOM](https://www.boomlive.in/amp/fact-check/university-grants-commission-ugc-viral-exam-cancellation-notice-war-situation-fact-check-28497)
- **[Reported]** 10 June 2026: PIB Fact Check called a circular about the NEET (UG) 2026 re-examination fake. — [The Logical Indian](https://thelogicalindian.com/fake-neet-ug-2026-re-exam-notice-sparks-confusion-among-aspirants-pib-debunks-viral-circular/). Another outlet describes the fake as being about the re-exam's pattern and instructions, so do not say the re-exam itself was fake. — [Careers360](https://news.careers360.com/re-neet-2026-fake-notice-viral-claim-pib-fact-check-exam-pattern-nta-reneet-admit-card-city-slip-scribe-notice-bank-account-details) **[Snippet]**
- PIB's advice in these cases is to rely only on official sources. — [The Logical Indian](https://thelogicalindian.com/fake-neet-ug-2026-re-exam-notice-sparks-confusion-among-aspirants-pib-debunks-viral-circular/)

**D. Never saw any notice (does not support a scan app)**
- **[Reported]** At least 500 students at DAVV, Indore missed supplementary exams in December 2023; the timetable was only uploaded to the website. The university refused a special exam. About 40,000 did see it and sat the exams. — [Free Press Journal](https://www.freepressjournal.in/amp/indore/indore-as-davv-gears-up-for-results-students-ask-when-exams-were-held)

**Who carries the burden?**
- **[Snippet]** Courts vary. In a 2025 Delhi High Court admission matter the student was expected to keep checking the university website. — [Delhi High Court PDF](https://delhihighcourt.nic.in/app/showFileJudgment/DIS11022025CW3892025_191456.pdf) (not opened; the summary did not state clearly which listed judgment said this)
- **[Snippet]** Deadline extensions are routine, for example the ICCR scholarship deadline moved to 22 April 2026 and National Scholarship Portal dates extended for 2025-26. — [PIB](https://pib.gov.in/PressReleasePage.aspx?PRID=2330936) and [NSP notice, J.C. Bose Univ.](https://www.jcboseust.ac.in/assets/files/nspnotice_5SmBmEz.pdf) (attribution between these two results not confirmed)

### Inferences
- *Vipin* is the best human story: a student holding a genuine, official, **outdated** date sheet. A preponed date is the most dangerous kind of change, because checking on the day is too late. Rank date-moved-earlier as the top alert.
- Do not use PIB fake-notice cases as proof of demand for a currency check. They support a second question, "is this really from the issuer?", which checking the official site partly answers.
- DAVV shows a limit judges may raise: a scan app helps only people who already hold a notice. Following an issuer's page would be needed for the rest.

### Gaps
- No survey or official count of students harmed by outdated notices was found, and no documented fee or scholarship loss caused specifically by an old circular.
- The High Court text itself could not be read; facts come from a legal blog. Get the judgment before showing it to judges.
- None of the evidence shows that an app like this would have prevented these cases.
