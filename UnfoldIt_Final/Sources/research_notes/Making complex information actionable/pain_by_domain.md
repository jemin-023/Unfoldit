# Where complex information hurts ordinary people most, by domain

Research date: 24 December 2026. India first, global evidence second. Older figures are dated in the text.

**How to read the verification labels**

| Label | Meaning |
|---|---|
| **[read at source]** | The primary document, or the authors'/evaluator's own page about their study, was opened. |
| **[read at source, abstract only]** | Only the abstract of the primary study was opened. |
| **[secondary report opened]** | A news or trade article quoting the primary was opened. The primary (IRDAI, EPFO, MHA, a Lok Sabha reply) was not. Treat as unverified against the original. |
| **[snippet only]** | Seen only in a search result. Do not quote as verified. |

Most pages were read through an automated page-extraction tool, not line by line. Check exact wording before quoting. Read directly as text: the SNAP paper (abstract), the nudge-unit paper (abstract), the Bihar flood paper (parts), the CPGRAMS explainer and the Insurance Ombudsman Rules.

Several Indian government sites (pib.gov.in, eparlib.sansad.in, rsdebate.nic.in) refused or timed out, so some official Indian numbers below rest on news reports of them.

---

## Overall answer: which domains matter most

### Takeaway
The strongest case for a tool is where a person holds a specific document, a clear next step exists, the step has a deadline or a format rule, and most people do not take it. On that test the leading domains are **health-insurance claim denials**, **benefit, provident-fund and scholarship applications that fail on document mismatches**, and **hospital discharge and prescription instructions**. Cyber fraud has the largest measured money loss, but deception causes it, not complex text.

### Comparison table
Ratings are my judgement (inference). The number behind each rating is cited in the domain sections.

| Domain | Severity per case | Frequency / people affected | Clarity of next action | Data availability for a prototype | How much is caused by hard-to-understand information? | Fit for a tool |
|---|---|---|---|---|---|---|
| **Health-insurance claim denial** | High (hospital bill falls on family) | 29.51 lakh repudiated FY25; 31.08 lakh FY26 | **Very high**: write to insurer, wait one month, then Ombudsman within one year | High: policy wordings and rules are public; letters come from users | High for the escalation step; medium for the denial itself | **Very strong** |
| **PF, scholarship and welfare applications** | Medium to high (lost savings, study, pension) | ~174 lakh of ~796 lakh EPF claims rejected in 2024-25 (PF only; no equivalent count for schemes) | High: fix the named mismatch, re-file | High: rules, forms and error reasons are public | Medium: the listed causes are records that disagree, not hard text; agency delay also matters | **Very strong** |
| **Discharge notes and prescriptions** | Very high (possible death) | 25% had good understanding at discharge; 36.8% poorly understood prescriptions | High: dose, warning sign, follow-up date | Medium: sample documents need consent | High, but documents are often incomplete, so there is nothing to simplify | **Strong, high safety burden** |
| **Cyber fraud and job scams** | High | ₹22,495 crore and ~24 lakh complaints in 2025 | **Very high**: call 1930 at once | Medium | Low: deception, fear and speed | Strong for recovery steps; weak for "simplifying" |
| **Crop insurance and farm/disaster alerts** | High | 9.28 lakh farm-level rejections in 2019-20 (old, snippet only) | **Very high**: report localised loss within 72 hours | High (rules, helpline, weather data) | Medium | Strong; needs voice and local channels |
| **Court and police notices** | Very high (warrant, jail, default judgment) | India: 76% of prisoners are undertrials; no Indian data found on people misreading notices | Medium: "appear on date X, get legal aid" | Low to medium | High for civil notices; low for undertrials (surety, court capacity) | Strong evidence abroad, thin data in India |
| **Grievances and appeals** | Medium | RBI intake closed 9.47 lakh complaints as non-maintainable in 2025-26 | Very high: right body, right order | Very high | High: people take the wrong step first | **Very strong and under-served** |
| **Loan terms and mis-selling** | Medium to high | Loans are the largest RBI Ombudsman category, 32.09% | Medium: compare total rupee cost, exit in the cooling-off period (digital loans) | High (standard key fact statement) | Medium | Medium to strong |
| **Employment bonds and rent agreements** | Medium (₹2 lakh in the leading case) | No reliable Indian count found | Medium: negotiate before signing | High (text supplied by user) | High | Medium; good demo, weak impact data |
| **Terms of service and privacy policies** | Usually low per person | Nearly everyone | **Low**: usually accept or leave | Very high | High, but simplifying has been shown not to help | **Weak** |
| **Electricity bills, tax notices** | Low to medium | Very wide | Medium | High | High in one Tamil Nadu study (snippet only) | Medium; evidence gap |

### Cited Findings
- Across 126 randomised trials covering over 23 million people, nudges in academic papers raised take-up by 8.7 percentage points on average. Trials run at scale by two US nudge units raised it by only 1.4 points. The authors attribute the gap largely to publication bias — [NBER Working Paper 27594, July 2020; later in Econometrica 2022](https://www.nber.org/papers/w27594) **[read at source, abstract only]**
- Evidence on hands-on help against information alone is **mixed, leaning towards help with completing the form**. Sources are in the Government and Education sections.
  - For: US food aid (6% with no contact, 11% with information, 18% with information plus help) and US college-aid forms (help worked, information alone did not).
  - Mixed: in Delhi, help raised completed *applications*, but pension *enrolment* rose about equally in all three arms, including information only.
  - Against: trained agents in South India raised awareness but not applications. Two US trials reaching over 800,000 students found no effect, even with one-to-one advice.

### Who is hurt, by which document, and what they miss
Compiled from the domain sections below; sources are there. "Not found" means no evidence was located.

| Domain | Who is hurt | Documents | Missed action or deadline |
|---|---|---|---|
| Discharge and medicines | Chronic-disease patients, often over 60; caregivers; less-educated patients | Discharge note, prescription, label | Right dose; follow-up visit (13% planned to return only if unwell) |
| Lab reports, consent | People with low numeracy (US data); surgical patients | Lab report, consent form | Contacting a doctor about an abnormal result; asking about risks |
| Health insurance | Families holding a refused or cut claim | Policy wording, rejection letter | Written complaint to insurer; Ombudsman within one year |
| Loans, mis-selling | Borrowers; life-insurance buyers | Key fact statement, sanction letter, policy | Comparing total cost; exiting in the cooling-off or free-look period |
| Bills, tax | Household consumers; filers | Electricity bill, tax message | Checking slab or subsidy; revising a return. Size of harm: not found |
| PF and welfare | Salaried workers with old records; widows; informal workers | Claim form, Aadhaar, PAN, bank proof | Correcting mismatches before filing |
| Grievances | Bank customers; citizens dealing with states | Complaint form, closure letter | Complaining to the right body first; appealing a poor closure |
| Court and police notices | Defendants without lawyers; undertrials | Summons, notice, bail order | Appearing on the date; asking for legal aid. Indian count: not found |
| Contracts | First-job seekers; tenants | Bond, offer letter, rent agreement | Negotiating before signing. Indian count: not found |
| Terms, privacy | Almost all internet users | Terms of service, privacy policy | Usually no realistic alternative |
| Scholarships, admissions | First-generation and Scheduled Caste students | Scholarship form, certificates, notices | Complete filing; fixing a "defective" form. National count: not found |
| Job fraud, cyber fraud | Job seekers; first-time investors; older people | Offer letter, app, fake notice | Verifying before paying; calling 1930 at once |
| Farming, disasters | Insured farmers; flood-prone households | Crop policy, alert message | Reporting localised loss in 72 hours; protecting the home |

### Inferences
- Rank domains by *missed next step*, not by how hard the text is. Hard text with no available action (privacy policies) is a poor target. Moderately hard text with a clock on it (a claim rejection, a 72-hour crop-loss rule) is a good one.
- Expect a real product to move outcomes by a few percentage points, not tens. A credible pitch should say so.
- The two causes to separate for judges are: (a) people who did not understand, which a tool can fix, and (b) agencies that delay, underfund or refuse, which a tool can only document and escalate.

### Gaps
- No source compares harm across these domains on one scale. The ranking is my synthesis.
- No Indian study was found that measures how much money or health is lost *because* a document was not understood.

---

## Health: discharge summaries, prescriptions, lab reports, consent forms, medicine labels

### Takeaway
Discharge is the highest-stakes moment. In three Indian public hospitals only one in four patients left with a good understanding of their care. Labels with pictures have the best evidence of any fix found in this review.

### Cited Findings
**Discharge (India)**
- 546 patients with chronic disease in three public hospitals in Himachal Pradesh and Kerala, surveyed 2014-15. Only 31% of discharge notes held all four key items (diagnosis, medicines, lifestyle advice, follow-up). Only 3% of patients recalled being told all four aloud. 25% were judged to have a good understanding of nearly all important details — [PLOS ONE 2020](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0230438) **[read at source]**
- 13% planned to go back to a provider only if they felt unwell again — [same study](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0230438) **[read at source]**. This is the missed action: the follow-up visit.
- Low-quality discharge notes were associated with higher odds of death by 18 weeks (adjusted odds ratio about 3.0) — [same study](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0230438) **[read at source]**
  - **Contrary evidence inside the same study:** there were only 25 deaths, the design is observational, and no significant link with readmission was found. Poor *verbal* communication went with *lower* odds of self-reported deterioration. Do not write "bad notes triple deaths".

**Prescriptions (India)**
- 380 outpatients or caregivers at a Kolkata tertiary hospital (published 2025): 36.8% had poor overall understanding of their prescription (95% CI 32.1-41.8). Only 59.2% had good or excellent understanding of dosage and 40% of frequency — [Indian Journal of Pharmacology 2025](https://doi.org/10.4103/ijp.ijp_359_24) **[read at source, abstract only]**
- 3,158 outpatient prescriptions at an Indian tertiary hospital, June-August 2024: only 64.5% of medicine entries stated a dose — [Indian Journal of Pharmacology 2025](https://doi.org/10.4103/ijp.ijp_201_25) **[read at source]**

**Lab reports (global)**
- 1,817 US adults aged 40-70. An estimated 77% of people with higher numeracy and literacy could tell that a diabetes test result was out of range, against 38% of those with lower skills — [J Med Internet Res 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC4137189) **[read at source, abstract only]**

**Consent forms (India)**
- 221 surgical patients in Navi Mumbai (2023): 94.1% said they understood the form, but only 41.2% had been told about possible complications — [Cureus 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10337701) **[read at source, abstract only]**. This shows self-reported understanding is unreliable.
- A small interview study in Tamil Nadu (14 patients, 8 doctors) rated understanding "moderate at best". Many patients saw the form as protection for the hospital — [Indian Journal of Medical Ethics 2012](https://ijme.in/articles/how-informed-is-informed-consent-findings-from-a-study-in-south-india/?galley=html) **[read at source]**

**What fixes work**
- 87 Xhosa-speaking outpatients in South Africa, randomised (2005). Text plus pictograms gave 95% average understanding against 70% for text only, and 54% against 2% had adherence above 90% — [Patient Education and Counseling 2005](https://pubmed.ncbi.nlm.nih.gov/15950838/) **[read at source, abstract only]**. Small, short (3-5 days) and old.
- 491 US parents, randomised (2017): 83.5% made at least one dosing error. Text-only instructions gave more large errors than text plus pictogram (adjusted odds ratio 1.9). Matching the dosing tool to the dose mattered most — [Pediatrics 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5495522/) **[read at source, abstract only]**

**Public health cover (India)**
- Rural Bihar, 802 households (2023): 78.9% of eligible participants knew of the Ayushman Bharat (PM-JAY) hospital scheme, but only 1.3% of all eligible participants had used it — [Cureus 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10081073/) **[read at source, abstract only]**. Low use partly reflects that few people need hospital care in a given period, so do not read 1.3% as a failure rate.
- Three Uttar Pradesh districts, 1,151 people (2024): about 40% of applicants had trouble getting the card, against 9% when using it — [J Family Med Prim Care 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11368257) **[read at source, abstract only]**

### Inferences
- The failure is often *missing* information, not dense information. If a prescription has no dose, a simplifier must stop and tell the patient to ask, not fill the gap.
- The best output is a dosing calendar, a list of danger signs and a booked follow-up, checked by asking the patient to repeat it back.

### Gaps
- No large recent Indian trial of simplified discharge notes was found. The best Indian discharge data is ten years old.
- No Indian data was found on harm from misread lab reports or medicine labels.

---

## Legal and contracts: rent, employment bonds, court and police notices, terms of service, privacy

### Takeaway
Court notices have the best evidence that redesign changes behaviour. Privacy and terms-of-service simplification has the best evidence that it does *not*. Indian data on contracts and on misunderstood notices is thin.

### Cited Findings
**Court and police notices**
- New York City redesigned its court summons and tested text reminders. Failure to appear was 41% with the old form; the new form cut it by 6.4 percentage points. Reminders cut it by 8 points on average from a 38% base, and the best messages by 10 points (26%) — [J-PAL summary](https://www.povertyactionlab.org/evaluation/text-message-reminders-decreased-failure-appear-court-new-york-city) **[read at source]**
- The published paper reports reductions of 13% to 21% and 30,000 fewer arrest warrants over three years — [Science 2020](https://pubmed.ncbi.nlm.nih.gov/33033154/) **[read at source, abstract only]**
- US debt lawsuits: over 70% ended in default judgment in places with data, and under 10% of defendants had a lawyer (2010-2019) — [Pew 2020](https://www.pew.org/en/research-and-analysis/reports/2020/05/how-debt-collectors-are-transforming-the-business-of-state-courts) **[snippet only; page refused access]**
- Los Angeles evictions, 2023: more than half of tenants filed no answer and about one-third of cases ended in default judgment. A randomised trial of a redesigned notice with text reminders is running — [Stanford](https://news.stanford.edu/stories/2026/08/ai-tools-tenant-cases-los-angeles-superior-court) **[snippet only]**

**People in jail awaiting trial (India)**
- 76% of prisoners are undertrials. Legal-aid spending is ₹6.46 per person a year. Community paralegal volunteers fell 38% in five years — [Common Cause on India Justice Report 2025](https://commoncause.in/publication_details.php?id=850) **[secondary report opened; Common Cause is a report partner]**
- April-June 2024: review committees recommended 15,777 undertrials for release; 7,421 were released (about 47%) — [IndiaSpend via Newslaundry, citing NALSA](https://www.newslaundry.com/2024/12/30/in-india-less-than-half-of-undertrial-prisoners-identified-for-release-are-actually-released) **[secondary report opened]**
- About 5,000 undertrials were in jail despite being granted bail (end 2022) — [ThePrint](https://theprint.in/india/5000-undertrial-prisoners-were-in-jails-despite-being-granted-bail-1417-released-nalsa-to-sc/1345726) **[snippet only; outlets disagree on how many were later freed, 1,417 or 1,147]**

**Global access to justice**
- 49% of people had a legal problem in the past two years, 29% sought any advice and 17% took it to an authority or third party — [World Justice Project 2019](https://worldjusticeproject.org/sites/default/files/documents/WJP%20Access%20to%20Justice-Online%20Version%20%281%29.pdf) **[snippet only]**. India's figures were not found.

**Employment bonds (India)**
- In May 2025 the Supreme Court upheld a ₹2 lakh payment for leaving Vijaya Bank within three years. It rejected the argument that this was an unfair standard-form contract, and called the sum not excessive for a senior manager — [LiveLaw](https://www.livelaw.in/amp/supreme-court/employment-bond-valid-doesnt-violate-s27-contract-act-supreme-court-upholds-rs-2-lakh-penalty-premature-resignation-292226) **[secondary report opened; judgment not opened]**. The case concerned a public-sector bank. How far it extends to private freshers' bonds is unsettled in the sources seen.

**Terms of service and privacy policies**
- 543 people joined a fictitious social network: 74% skipped the privacy policy, and 98% missed clauses such as giving up a first-born child — [SSRN abstract](https://papers.ssrn.com/abstract=2757465) **[snippet only; page refused access]**
- **Contrary evidence, important:** a randomised test found that best-practice simplification of privacy disclosures had little or no effect on understanding, willingness to share data, or beliefs about rights — [Journal of Legal Studies 2016](https://chicagounbound.uchicago.edu/jls/vol45/iss3/3) **[read at source, abstract only]**

### Inferences
- What worked in New York was putting the date, place and consequence first, plus a reminder. That is an *action* design, not a summary.
- "Simplify the privacy policy" is the most crowded and least supported idea in this space. A tool should instead do something, such as opting out, setting a cancellation reminder or filing a complaint.
- Undertrial detention is severe, but its main causes in the sources are surety, court process and weak legal aid. An information tool helps paralegals spot eligible people; it will not fix bail.

### Gaps
- No Indian figures were found on people missing court dates because they misunderstood a notice.
- No reliable Indian survey was found on tenants' understanding of rent agreements or deposit disputes, or on how many freshers sign bonds.

---

## Insurance and finance: health claims, loans, mis-selling, tax, bills

### Takeaway
Health-insurance denial is the clearest gap between harm and action in India. Around 30 lakh claims a year are refused, only about 34,000 health disputes reached the Ombudsman in FY25, and policyholders win most of the disputes that are decided.

### Cited Findings
**Denials**
- Health claims repudiated: 16.37 lakh (FY22), 21.65 lakh (FY23), 36.40 lakh (FY24), 29.51 lakh (FY25), 31.08 lakh (FY26). Total over 1.35 crore, about 9 in 100 reported claims — [Deccan Chronicle, 21 Dec 2026, citing a Lok Sabha reply](https://www.deccanchronicle.com/nation/health-insurers-rejected-135-cr-claims-between-fy22-26-2016221) **[secondary report opened]**
- FY25: 3.26 crore claims processed, 87% settled, 8% repudiated, about 5% pending — [Insurance Business, July 2026, citing IRDAI](https://www.insurancebusinessmag.com/asia/news/life-insurance/irdai-cannot-explain-why-health-insurance-claims-go-unpaid-583814.aspx) **[secondary report opened]**
  - **Conflict:** 8% of 3.26 crore is about 26 lakh, not 29.51 lakh. The two reports probably use different denominators. Use "about 8-9%".
- FY25 repudiated claims were worth about ₹11,412 crore — [The420](https://the420.in/?p=96420) **[snippet only]**. FY24 disallowed plus repudiated claims were about ₹26,000 crore — [Business Standard](https://www.business-standard.com/finance/personal-finance/health-insurance-claims-rejection-up-19-10-in-fy24-irdai-report-124122700754_1.html) **[snippet only]**
- IRDAI does not hold insurer-wise data on *why* claims are refused, for example "exclusion" or "not medically necessary" — [Insurance Business](https://www.insurancebusinessmag.com/asia/news/life-insurance/irdai-cannot-explain-why-health-insurance-claims-go-unpaid-583814.aspx) **[secondary report opened]**. This is a data gap a tool could fill.

**Escalation**
- FY25: Ombudsman offices received 53,184 complaints, about 64% on health; about 71% were resolved in the policyholder's favour — [Insurance Business](https://www.insurancebusinessmag.com/asia/news/life-insurance/irdai-cannot-explain-why-health-insurance-claims-go-unpaid-583814.aspx) **[secondary report opened]**
- FY26: 41,055 complaints disposed of, nearly 79% in the policyholder's favour — [Angel One, May 2026, citing IRDAI](https://www.angelone.in/news/market-updates/insurance-ombudsmen-resolves-over-41-000-grievances-in-fy26) **[secondary report opened]**
- The route and its clock: complain to the insurer in writing first. If it rejects, gives an unsatisfactory reply, or is silent for one month, complain to the Ombudsman within one year. The Ombudsman may excuse delay — [Insurance Ombudsman Rules 2017, Rule 14, 2021 consolidated text](https://cioins.co.in/notification/INSURANCE%20OMBUDSMAN%20RULES,%202017%20AS%20AMENDED-FINAL%20COPY.pdf) **[read at source]**. The version amended to 9 November 2023 keeps these time limits and raises the award cap from ₹30 lakh to ₹50 lakh — [amended rules](https://cioins.co.in:8082/notification/Insurance%20Ombudsman%20Rules,%202017(%20as%20amended%20till%2009.11.2023).pdf) **[read at source]**.

- General and health insurers also received 88,841 claim-related grievances on the regulator's Bima Bharosa portal in FY25 — [Outlook Money, citing IRDAI](https://www.outlookmoney.com/insurance/insurance-claims-mis-selling-account-for-most-insurance-complaints-in-fy25-reveals-irdai-annual-report) **[secondary report opened]**. This includes non-health claims such as motor.

**Policyholder survey**
- 28,700 responses on claims in the last three years (published January 2025): 25% fully approved, 33% partly approved, 20% rejected, with a further 16% line mislabelled in the source — [LocalCircles](https://m-www.localcircles.com/a/press/page/health-insurance-claims-processing) **[read at source]**
  - **Caution:** this is a self-selected platform survey, and "invalid reasons" is the respondents' own view. It is far above the official 8-9% repudiation rate. The two measure different things.

**Mis-selling and loans**
- Life-insurance unfair-practice complaints rose from 23,335 (FY24) to 26,667 (FY25), or 22.14% of life complaints — [Outlook Money, citing IRDAI](https://www.outlookmoney.com/insurance/insurance-claims-mis-selling-account-for-most-insurance-complaints-in-fy25-reveals-irdai-annual-report) **[secondary report opened]**
- **Loan rules.** For digital loans, the lender must give a Key Fact Statement. The borrower may exit without penalty in a cooling-off period of at least one day by repaying principal plus proportionate interest. The lender may keep a disclosed one-time processing fee — [RBI Digital Lending Directions, May 2025, paras 8 and 10](https://www.rbi.org.in/Scripts/BS_ViewMasDirections.aspx?id=12848) **[read at source; check for later consolidation]**
- **Insurance exit rule.** Life and health policies have a 30-day free-look period and a Customer Information Sheet since 2024 — [Business Today](https://www.businesstoday.in/personal-finance/insurance/story/insurance-policy-irdai-issues-guidelines-on-holders-protection-rights-for-life-health-plans-check-details-444666-2024-09-05) **[snippet only; an older government page still says 15 days]**
- Loans and advances were the largest RBI Ombudsman category in 2025-26 (32.09%), then credit cards (17.95%) — [RBI Ombudsman Annual Report 2025-26](https://rbi.org.in/Scripts/PublicationsView.aspx?id=24129) **[read at source]**
- Only 27% of Indian adults were financially literate in the 2019 national survey — [RBI Bulletin](https://www.rbi.org.in/Scripts/BS_ViewBulletin.aspx?Id=21865) **[snippet only; 2019 data]**
- US payday borrowers shown fees added up in dollars over time cut take-up by about 10% over four months — [Bertrand & Morse](https://bfi.uchicago.edu/working-paper/information-disclosure-cognitive-biases-and-payday-borrowing/) **[read at source, abstract only]**. A modest effect, from showing *rupees over time* instead of a rate.

**Money people forget to claim**
- ₹86,917 crore of unclaimed bank deposits had moved to RBI's DEA Fund by 30 June 2026; ₹17,414.68 crore had been reimbursed — [Outlook Money, citing a Rajya Sabha reply](https://www.outlookmoney.com/banking/rs-86917-crore-in-unclaimed-bank-deposits-sbi-accounts-for-largest-share) **[secondary report opened]**
  - **Conflict:** other reports give ₹72,454 crore (January 2026) and ₹98,073 crore (January 2026) **[snippet only]**. Gross and net are probably mixed. Forgotten accounts, more than complexity, drive this.

**Electricity bills and tax notices**
- CEEW reports low consumer understanding of bills and tariffs in Tamil Nadu, and says the bill omits tariff slabs and subsidy detail — [CEEW](https://www.ceew.in/publications/making-electricity-bills-consumer-friendly) **[snippet only; page refused access]**
- A 2024 tax-department message campaign led 24,678 taxpayers to revisit returns and disclose ₹29,208 crore of foreign assets — [Finance Ministry](https://pib.gov.in/PressReleasePage.aspx?PRID=2195261) **[snippet only]**. A specific, personal notice with a deadline can work, though these are wealthier taxpayers facing penalties.

### Inferences
- **Escalation gap:** 64% of 53,184 is about 34,000 health complaints, against 29.51 lakh repudiations in the same year, or roughly **1.2%**. One step earlier, 88,841 claim grievances reached the regulator's portal, at most about 3% of the repudiation count. The two complaint counts may overlap, and the portal figure includes motor and other claims. Not every repudiation is wrong, and not every complaint is about a repudiation, so this is an indication of size, not a rate of injustice.
- The 71-79% success rate is among people who chose to escalate, probably the stronger cases. It should not be promised to users.
- A tool is well suited here: the inputs (rejection letter, policy wording) are documents, the rule is public and the output is a letter.

### Gaps
- The IRDAI annual report itself was not opened. Whether the 2025-26 edition is out was not confirmed.
- No study was found on whether borrowers understand India's key fact statement or use the cooling-off period.
- No evidence was found on harm from ordinary income-tax notices.

---

## Government: notices, forms, schemes, grievances and appeals

### Takeaway
Two failures dominate: applications rejected over mismatched details, and complaints sent to the wrong body or in the wrong order. Both are easy to check before submission. Evidence that human help raises completed applications is good but not uniform.

### Cited Findings
**Wrong first step (strongest official Indian evidence found)**
- In 2025-26, RBI's central intake received 10,81,604 complaints and closed 9,46,600 (89.09% of those processed) as non-maintainable. 45.54% were closed as "First Resort Complaints", meaning the person had not first complained to the bank. 28.51% were addressed to other authorities — [RBI Ombudsman Annual Report 2025-26, dated 2 Dec 2026](https://rbi.org.in/Scripts/PublicationsView.aspx?id=24129) **[read at source]**
- A complainant can return if the bank does not reply within 30 days — [same report](https://rbi.org.in/Scripts/PublicationsView.aspx?id=24129) **[read at source]**
- Even when a complaint was maintainable, 45.25% were rejected, mainly because no service deficiency was found — [same report](https://rbi.org.in/Scripts/PublicationsView.aspx?id=24129) **[read at source]**

**Rejected claims**
- EPFO members filed about 796 lakh claims in 2024-25 and nearly 174 lakh were rejected (about 22%, down from nearly 29% in 2021-22). Named reasons: name spelt differently across Aadhaar, PAN and EPFO; date-of-birth mismatch; unverified bank account; multiple account numbers; missing exit date — [Business Today, July 2026, citing EPFO's annual report](https://www.businesstoday.in/personal-finance/news/story/epfos-instant-pf-withdrawal-promise-has-a-catch-one-in-five-claims-still-gets-rejected-541466-2026-07-07) **[secondary report opened]**
  - **Contrary:** some reports cite under 1%. The article says that covers only a narrow class of office-level rejections. Counts are claims, not people; repeat filings inflate them.

**Does help work?**
- Delhi widow pension, over 1,200 eligible women, mostly illiterate. About two-thirds of eligible people were not enrolled. Help with the form raised completed applications by 6.2 points (41%); help plus accompaniment by 10.6 points (70%), from 15%. Information alone helped only literate women — [J-PAL](https://www.povertyactionlab.org/evaluation/providing-information-and-application-assistance-improve-social-pension-enrollment-india) and [working paper page](https://bfi.uchicago.edu/working-paper/perils-of-the-paperwork-the-impact-of-information-and-application-assistance-on-welfare-program-take-up-in-india/) **[read at source]**
  - **Contrary detail in the same study:** actual *enrolment* rose about 6.2 points across all three arms with no meaningful difference between them. Getting supporting documents was the main remaining barrier.
- **Contrary evidence:** trained, paid agents helping households with 16 schemes in South India raised awareness but not applications or benefits received — [Economic Development and Cultural Change 2022](https://econpapers.repec.org/RePEc:ucp:ecdecc:doi:10.1086/713880) **[read at source, abstract only]**
- US food aid, 30,000 older people, randomised: 6% enrolled with no contact, 11% with information, 18% with information plus help. Those who responded were better off and healthier than average enrollees — [QJE 2019](https://economics.mit.edu/research/publications/take-and-targeting-experimental-evidence-snap) **[read at source, abstract]**. The tool may reach the less needy first.

**Grievance system**
- CPGRAMS handled around 27 lakh grievances in 2024. The time limit is 21 days, average disposal is 14 days in 2026, and an appeal must be resolved within 30 days. Government-reported satisfaction was 76% for January-June 2026 — [Government explainer, 9 Aug 2026](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/aug/doc2026821966201.pdf) **[read at source]**
  - **Contrary, and important:** the government's own call-back data for *states* (January-November 2025) covers 2,84,876 feedback calls. Only 1,27,905 (about 45%) were marked resolved, and just over 58% of those were satisfied. That is about 74,460, or roughly 26% of all feedback (my arithmetic from the monthly table) — [DARPG state report no. 40, November 2025](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/dec/doc20251215731401.pdf) **[read at source]**. The 76% figure is for a later period and its base is not stated, so the two are not directly comparable. "Disposed" does not mean "solved".
- The government launched its own AI voice chatbot for CPGRAMS, "Samadhan Didi", on 30 May 2026, and the portal accepts 22 scheduled languages — [same explainer](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/aug/doc2026821966201.pdf) **[read at source]**. A plain "file a grievance by voice" tool would now compete with the state.

**Construction workers' welfare fund**
- About 5.65 crore registered workers and ₹1,12,331 crore of cess collected by March 2024 — [Rajya Sabha reply](https://rsdebate.nic.in/bitstream/123456789/749657/1/PQ_265_25072024_U411_p363_p364.pdf) **[snippet only]**. Nearly half was reported unused in 2023 — [Business Standard](https://business-standard.com/india-news/welfare-boards-coffers-remain-full-construction-workers-woes-continues-123040301104_1.html) **[snippet only]**

### Inferences
- If the RBI percentages apply to all 9,46,600 closures, roughly 4.3 lakh complaints skipped the first step and 2.7 lakh went to the wrong authority in one year, at one regulator. The extraction tool indicated that is the base; confirm in the report.
- A *pre-submission check* (do my documents agree?) attacks the rejection reasons directly. Explaining the scheme does not.
- Discovery apps that list schemes solve the smaller problem. Documents and completion are where people get stuck.

### Gaps
- No national count was found of scheme applications rejected by reason.
- EPFO's annual report was not opened.

---

## Education and careers: admissions, scholarships, exam notices, college rules, job fraud

### Takeaway
Help with completing the form can raise college enrolment. Mass reminders did not. In India, scholarship numbers fell sharply in 2025-26, but the cause is disputed and is not only awareness.

### Cited Findings
- US experiment with 26,162 people in low-income families. About eight minutes of help filling the financial-aid form raised college enrolment for dependent students by 8.1 points, from 34.2%. Information alone had no measurable effect. Cost was about $88 per participant — [J-PAL](https://www.povertyactionlab.org/evaluation/role-application-assistance-and-information-college-decisions-results-hr-block-fafsa?lang=en) **[read at source]**. The gains came from pre-filling data the family had already given. The US review body raised concerns about sample attrition — [What Works Clearinghouse](https://ies.ed.gov/ncee/wwc/Docs/QuickReview/fafsa_060110.pdf) **[snippet only]**
- **Contrary evidence:** two trials reaching over 800,000 US students with reminders and messages found no effect on aid or enrolment, for any subgroup, whatever the framing, even with offers of one-to-one advice — [University of Virginia summary](https://batten.virginia.edu/research/nudging-at-scale-experimental-evidence-from-fafsa-completion-campaigns/) **[read at source, abstract only]**
- Scheduled Caste post-matric scholarship: 48 lakh students in 2024-25, 36 lakh in 2025-26, against a target of 76 lakh. The ministry cited poor awareness. A Dalit organisation cited the online system and centre-state funding — [The Wire, March 2026](https://m.thewire.in/article/education/12-lakh-fewer-sc-students-get-scholarships-under-pms) **[secondary report opened]**. Figures were as of 19 March 2026, so late payments may raise them.
- Experts also blame mandatory Aadhaar links and payment delays — [Careers360, August 2025](https://news.careers360.com/89-lakh-drop-sc-st-obc-scholarship-students-aadhaar-card-link-pre-post-matric-pms-yasasvi-shreshta-nsp-ssp-portal-delays-nep) **[snippet only]**

**Job fraud**
- Indeed survey of 1,161 Indian workers and job seekers (July 2026): 93% had met a suspicious job offer, 51% were not confident they could spot a genuine recruiter, 3% reported losing money — [Free Press Journal](https://freepressjournal.in/mumbai/93-of-indian-job-seekers-encounter-recruitment-scams-finds-indeed-survey) **[secondary report opened]**. Indeed has a commercial interest. Another report says 46% of Gen Z respondents lost money **[snippet only]**, which is hard to square with 3% overall. Do not use it.
- 6,998 Indians were rescued from scam centres in Cambodia, Laos and Myanmar between 2022 and 2025, and the foreign ministry has warned about fake job offers there — [Scroll, citing Parliament](https://scroll.in/latest/1090539/scroll_in) **[snippet only; page refused access]**

### Inferences
- The useful step is "pre-fill and check", not "remind".
- For job offers, the action is a verification check (is this recruiter registered, is a fee being asked) before paying or travelling.

### Gaps
- No Indian national count was found of scholarship applications rejected as defective, or of students who missed admission deadlines through misunderstanding.
- No official figure was found for losses from job or task fraud.

---

## Other domains: financial scams, farming, disaster warnings, consumer rights

### Takeaway
Scams cause the largest measured loss, and speed of reporting is the key action. Farm and flood alerts show that *how* a message is delivered (local people, voice, trusted sources) matters as much as wording.

### Cited Findings
**Cyber fraud**
- 2025: ₹22,495 crore reported lost in 24,02,579 complaints. 2024: ₹22,848 crore. 2023: ₹7,465 crore — [Dynamite News, Feb 2026, citing a Home Ministry reply](https://www.dynamitenews.com/national/cyber-frauds-mount-to-rs22495-crore-in-2025-over-rs8000-crore-saved-through-rap) **[secondary report opened]**. Another report gives 28.15 lakh cases; it probably covers all cybercrime, not only financial fraud **[snippet only]**.
- The rapid-reporting system had saved over ₹8,189 crore in total from 2021 to December 2025 — [same report](https://www.dynamitenews.com/national/cyber-frauds-mount-to-rs22495-crore-in-2025-over-rs8000-crore-saved-through-rap) **[secondary report opened]**; over ₹11,158 crore by 30 June 2026 — [Home Ministry](https://pib.gov.in/PressReleasePage.aspx?PRID=2290377) **[snippet only]**. These are cumulative, not yearly.
- Investment fraud was 76% of money lost in 2025, digital arrest 9%, sextortion 4% — [ThePrint](https://theprint.in/india/cybercrime-saw-24-spike-in-2025-indians-lost-rs-22495-crore-mainly-in-investment-scams/2859930) **[snippet only]**
- A trial with 3,000 people in India found a 15-minute scam-spotting game improved recognition right away and at 21 days, by more than awareness videos and tips. Users first became over-suspicious of genuine offers, which faded by day 21 — [ShieldUp preprint, 2025](https://arxiv.org/html/2503.12341v1) **[read at source; preprint, authors include Google staff, no numeric effect sizes seen in the text]**

**Farming**
- Crop insurance: farmers must report *localised* loss (hail, landslide, flooding) and post-harvest loss within 72 hours. Widespread drought or flood needs no individual report — [Lok Sabha](https://eparlib.nic.in/bitstream/123456789/977813/1/AU3866.pdf) and [Rajya Sabha](https://rsdebate.nic.in/bitstream/123456789/714185/1/PQ_253_05022021_U483_p50_p50.pdf) replies **[snippet only]**
- Farm-level claims rejected: 92,869 (2017-18), 2,04,742 (2018-19), 9,28,870 (2019-20). Late reporting is one of several listed reasons and is not counted separately — [Rajya Sabha reply 2021](https://rsdebate.nic.in/bitstream/123456789/714185/1/PQ_253_05022021_U483_p50_p50.pdf) **[snippet only; old data]**
- Digital farm advice raised yields by 4% and the odds of using recommended inputs by 22% across studies — [Science 2019](https://www.pubmed.gov/31831641/) **[read at source, abstract only]**

**Disaster warnings**
- Bihar, 319 village councils, randomised. Trained volunteers passed on flood alerts by loudspeaker, flags and WhatsApp. Households got more alerts, trusted them more, and medical costs fell about 30% — [Jagnani & Pande, April 2024 draft](https://campuspress.yale.edu/rpande/files/2024/04/Google_Floods-bcdf49042e23059a.pdf) **[read at source; working paper]**
  - **Contrary detail:** no improvement in economic wellbeing, more false alarms, and a 2019 pilot that only told one local leader had no effect.

**Consumer rights**
- E-commerce complaints to the National Consumer Helpline rose to 5.1 lakh in 2025 from 4.4 lakh. The helpline secured over ₹74 crore of refunds on 1,00,466 complaints between April 2025 and July 2026 — press reports of Consumer Affairs data **[snippet only; no single source page confirmed]**

### Inferences
- For fraud, a text simplifier is the wrong product. A "stop and check" step before payment, and a fast incident pack after it, fit the evidence.
- The Bihar result suggests a phone tool alone may fail and should equip a trusted local person.

### Gaps
- No causal study was found linking faster 1930 calls to recovery rates.
- No post-2020 count of crop claims rejected for late reporting was found.

---

## Idea seeds

Every idea below ends in a completed action, not a summary. Ideas 1-11 are not browser extensions; idea 12 is. The order reflects my view of strength of evidence plus feasibility for a student team.

### 1. Claim Fightback (health-insurance denial to appeal)
- **User:** a family whose health claim was refused or cut.
- **Trigger moment:** the rejection letter arrives by email, PDF or WhatsApp.
- **Output:** the refusal reason matched to the exact policy clause, a list of missing evidence, a ready-to-send complaint to the insurer, and a dated tracker for the one-month and one-year clocks. It says honestly when the refusal looks valid.
- **Action enabled:** written complaint to the insurer, then an Ombudsman filing.
- **Evidence:** 29.51 lakh repudiations against about 34,000 health complaints at the Ombudsman in FY25; 71% decided for policyholders; Rule 14 time limits.
- **Form:** WhatsApp or web app.

### 2. Right Door (complaint router)
- **User:** anyone with a problem with a bank, insurer, telecom, shop or government office.
- **Trigger moment:** "I want to complain", before anything is filed.
- **Output:** a few questions, then the correct first body, the required order, a drafted complaint, and an automatic reminder on day 30 with the escalation already drafted.
- **Action enabled:** a complaint that is accepted instead of closed.
- **Evidence:** RBI closed 9.47 lakh complaints as non-maintainable in 2025-26; 45.54% skipped the first step and 28.51% went to the wrong authority.
- **Form:** voice and chat bot; could sit inside bank or consumer helplines.

### 3. MatchFirst (document mismatch checker)
- **User:** PF members, scholarship applicants, pension applicants.
- **Trigger moment:** just before pressing submit.
- **Output:** photos of documents compared field by field on the phone (name spelling, birth date, bank status, exit date). A red or green result with the exact correction form and the order to fix things.
- **Action enabled:** correct the mismatch, then file once.
- **Evidence:** about 174 lakh EPF claims rejected in 2024-25 with mismatches named as causes; Delhi study found documents were the main remaining barrier.
- **Form:** mobile app with on-device processing, because these are identity documents.

### 4. Discharge Buddy (bedside teach-back)
- **User:** a patient and caregiver leaving hospital, plus the ward nurse.
- **Trigger moment:** the 15 minutes before discharge.
- **Output:** a picture-based medicine calendar in the home language, danger signs, a booked follow-up, and three voice questions the caregiver must answer. Any missing item is flagged to the nurse, never guessed.
- **Action enabled:** correct doses, return visit, early return on danger signs.
- **Evidence:** 25% good understanding and 31% complete notes in three Indian hospitals; pictogram trials.
- **Form:** nurse tablet plus printed sheet and voice calls.

### 5. Dose Sticker (pharmacy pictogram label)
- **User:** outpatients with handwritten prescriptions, especially low-literacy.
- **Trigger moment:** medicine is handed over at the counter.
- **Output:** a printed sticker with sun and moon symbols, number of tablets and end date, confirmed by the pharmacist, with a QR code that reads it aloud.
- **Action enabled:** taking the right dose at the right time.
- **Evidence:** 36.8% poor understanding in Kolkata; 95% against 70% understanding with pictograms; missing doses on prescriptions.
- **Form:** label printer plus pharmacist app.

### 6. 72-Hour Crop Alarm
- **User:** insured farmers and village-level helpers.
- **Trigger moment:** hail, cloudburst or local flooding detected near the insured plot.
- **Output:** an outbound call in the local language: "Is your crop damaged? You have until Thursday 4 pm." It collects crop, survey number and photos and prepares the report for the helpline or app.
- **Action enabled:** loss reported inside the window, with proof of the time.
- **Evidence:** the 72-hour rule; 9.28 lakh farm-level rejections in 2019-20 with late reporting among the reasons; Bihar evidence for trusted local relay.
- **Caution:** the rejection data is old and snippet only. Validate with farmers first.
- **Form:** voice calls plus volunteer dashboard.

### 7. First Hour (fraud recovery)
- **User:** a person who has just been cheated, or a relative.
- **Trigger moment:** money has left the account.
- **Output:** a one-tap script for the 1930 call, transaction details pulled from forwarded SMS messages, a bank dispute letter, and an evidence bundle for the police portal.
- **Action enabled:** a complete report within minutes.
- **Evidence:** ₹22,495 crore reported lost in 2025; rapid reporting has saved over ₹8,189 crore since 2021.
- **Form:** phone app or helpline kiosk that works with a relative's phone.

### 8. Pause Call (pre-payment scam check and practice game)
- **User:** older people, job seekers, first-time investors.
- **Trigger moment:** someone on a call or chat asks for a fee, deposit or secrecy.
- **Output:** the user forwards the message or presses one button. It asks three questions, shows the matching scam pattern, and connects a chosen family member before payment. Between events, short practice scenarios build the skill.
- **Action enabled:** stop, verify, or refuse to pay.
- **Evidence:** ShieldUp trial in India; 51% of job seekers unsure how to spot a real recruiter; investment fraud dominates losses.
- **Caution:** must be tested for false alarms, since training first raised distrust of genuine offers.
- **Form:** WhatsApp bot plus trusted-contact app.

### 9. Notice to Next Step (court and police notices)
- **User:** a person who receives a summons, legal notice or police notice.
- **Trigger moment:** the paper is served.
- **Output:** a photo becomes a one-page card with date, place, what happens if you do not go, and what to carry. It adds reminders, checks free legal-aid eligibility and prepares a request to the district legal services authority. It checks for signs of a fake "digital arrest" notice.
- **Action enabled:** appearing on the date with legal help.
- **Evidence:** New York form redesign cut missed court dates by 6.4 points and reminders by 8-10 points; ₹6.46 per person legal-aid spend in India.
- **Caution:** no Indian data on missed dates through misunderstanding.
- **Form:** WhatsApp bot and posters at court complexes.

### 10. Paralegal Release Finder
- **User:** jail paralegal volunteers and district legal services staff.
- **Trigger moment:** the periodic undertrial review meeting.
- **Output:** case sheets checked against release rules, a ranked list of possibly eligible prisoners with the reason, and draft applications for a lawyer to verify.
- **Action enabled:** a bail or bond-relaxation application is filed.
- **Evidence:** 15,777 recommended but 7,421 released in April-June 2024; an expert in the report called identification manual and ad hoc.
- **Caution:** needs institutional access, so it is hard for a student demo without synthetic data.
- **Form:** offline desktop tool.

### 11. Eight-Minute Form (assisted scholarship filing)
- **User:** first-generation students and the school or college clerk.
- **Trigger moment:** results day or fee-payment day, when documents are already in hand.
- **Output:** one interview in the home language fills several scholarship forms, checks bank and Aadhaar status, and produces a tracker for "marked defective" with the exact fix.
- **Action enabled:** a complete application filed on the spot.
- **Evidence:** eight minutes of form help raised US enrolment by 8.1 points while information alone did nothing; SC post-matric beneficiaries fell to 36 lakh against a 76 lakh target.
- **Caution:** part of the Indian fall is due to funding and state delays, which the tool cannot fix.
- **Form:** college kiosk or clerk app.

### 12. Total Rupees (loan and policy checkpoint) — browser or phone overlay
- **User:** a borrower on a loan app or a buyer on an insurance page.
- **Trigger moment:** the "Accept" screen.
- **Output:** the total cost in rupees over the user's own repayment pattern, one cheaper comparison, the cooling-off or free-look end date added to the calendar, and a saved copy of the terms as evidence.
- **Action enabled:** decline, compare, or cancel in time.
- **Evidence:** RBI's cooling-off period of at least one day for digital loans, which is short enough to miss; showing fees added up over time cut payday borrowing by about 10%; loans are RBI's largest complaint category; life mis-selling complaints rose to 26,667.
- **Caution:** simplification alone failed in the privacy trial, so the product must change the decision step, not only the words.

### Ideas the evidence argues against
- **Privacy-policy or terms-of-service summariser:** a randomised test found little or no effect from simplification, and users have no real alternative action.
- **Scheme-listing or scheme-discovery app on its own (weaker case, not ruled out):** awareness gains did not turn into applications in South India, and information alone raised applications only among literate women in Delhi. Against this, information alone did raise US food-aid enrolment from 6% to 11%.
- **Mass reminder bot with no form help:** no effect in trials reaching over 800,000 students.

**Not judged here:** scratchcards and quiz-style formats. Evidence on that format was *not searched for* in this assignment, so these notes neither support nor reject it. One related finding is positive: the ShieldUp scam game beat passive tips. By inference, eligibility-style questions look most useful when they lead directly to a filled form.
