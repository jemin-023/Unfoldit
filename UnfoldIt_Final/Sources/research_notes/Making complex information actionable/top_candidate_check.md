# Top candidate check: claim-denial helper (A), complaint router (B), mismatch checker (C)

Checked 24 December 2026. India only.

**Labels.** [source] = primary document or the maker's own page opened. [secondary] = news report opened. [snippet] = search result only, not verified. "Vendor claim" = the maker says so. Web pages, including the RBI report, were read through an extraction tool; PDFs marked [source] were read directly.

## Overall: which candidate survives?

### Takeaway
None of the three is new. A has the best evidence of harm but is already crowded, with several near-identical student builds from 2026. B has the best-documented problem and simple, checkable rules, but parts of it are taken and its users mostly complain by email. C has the weakest link between its headline number and what the tool fixes.

### Inferences
- **Suggested direction: combine the narrow parts of A and B.** Build a "will this complaint be accepted?" check for two routes only: bank to RBI Ombudsman, and refused health claim to Insurance Ombudsman. Both ask the same things: did you complain to the company first, has the wait passed, is the deadline still open, is it already in court? Fixed rules answer these; AI reads the letter and drafts.
- **Overlap:** the insurance half already exists: ClaimNirnay runs six admissibility checks and Bima Nyay computes deadlines. The bank-to-RBI half is the only part where I found no rival tool.
- If the team picks A alone, defend measured accuracy, not the idea. Never pitch it as "first".

## Who already does A, the claim-denial helper?

### Takeaway
Very crowded. At least three free tools already read a refusal letter, check the rules and draft letters. I found none with proven real-world use.

### Cited Findings

| Rival | What it does | Cost | What it lacks |
|---|---|---|---|
| [Bima Nyay](https://github.com/karlmehta/code-for-a-billion/issues/68) (hackathon, 8 Nov 2026) [source, vendor claim] | Photo of letter; checks IRDAI rules; similar past awards; deadlines; right Ombudsman office; insurer grievance **and** Ombudsman complaint; Hindi and English | Free | No field users; tested on six synthetic letters; awards are 2004-2014; policy upload not mentioned |
| [ClaimBack](https://github.com/mahak867/claimback) (hackathon, 2026) [source, vendor claim] | Reads letter, **policy** and bill; asks up to three questions; quotes the clause; drafts grievance; calendar file; English, Tamil, Hindi | Free | Separate Ombudsman draft not described; agent loop still "planned" |
| [Claimology](https://github.com/jaideeprao22/Claimology) (2026) [source, vendor claim] | Letter reader; grievance, Ombudsman complaint, doctor's certificate and checklist in one Word file; bill check | Free, open source | Some clinical content still marked draft; awards are 2004-2014 |
| [ClaimNirnay](https://claimnirnay.vercel.app/) [source, vendor claim] | Six admissibility checks, similar awards, letters | Free | Shows 20 fictional sample awards |
| [Reappeal](https://www.tryreappeal.com/) [source, vendor claim] | Reads letter, policy and bills; drafts, files and follows up | 10% of money recovered | Shows no track record of its own |
| [Insurance Samadhan](https://www.businesstoday.in/amp/personal-finance/insurance/story/this-startup-helps-customers-fight-insurance-claim-rejection-243124-2020-01-28) [snippet, vendor claim] | Human-run dispute service; its Polifyx app scans policies | ₹500 plus 9% in 2020; current fee not confirmed | Takes a cut; its "99% success" is unaudited |
| [Ditto](https://joinditto.in/articles/health-insurance/how-to-appeal-for-a-rejected-health-insurance/) [snippet, vendor claim] | Handles escalation for people who bought through it | No extra charge | Own customers only |

- Also seen: [UnDeny](https://undeny.vercel.app/), [ClaimNyay AI](https://github.com/shabbu8111999/ClaimNyay-AI) and [ClaimBhai AI](https://claimresolveai.com/) [snippet].
- **Accuracy is the weak point.** Bima Nyay predicted past outcomes correctly 64% of the time, against 59% for a simple base rate. It declined to answer 513 of 1,157 cases — [submission](https://github.com/karlmehta/code-for-a-billion/issues/68) [source, vendor claim]

### Inferences
- **Remaining gap:** testing on real, post-2024 refusals; saying honestly "this refusal looks valid"; listing missing evidence; and reaching families, for example through a hospital help desk.
- Predicting who wins is a trap. Checking rules, dates and missing papers is safer.

### Gaps
- I did not run any of these tools. ClaimBuddy and Beshak services were not confirmed. General assistants (ChatGPT, Gemini, Claude) were not tested on a sample letter; the team should do this first.

## Who already does B, the complaint router?

### Takeaway
Partly taken. Government tools route inside their own system, and at least one paid site drafts across about 20 categories. I found no tool that checks a bank complaint against the RBI scheme before it is sent. That rests on two targeted searches, so it is not proof of absence. For insurance, such checks already exist (see A).

### Cited Findings
- **CPGRAMS "Samadhan Didi"** (30 May 2026) asks questions, picks the ministry and category, and sends the grievance on — [Newsonair](https://newsonair.gov.in/union-minister-jitendra-singh-launches-ai-enabled-cpgrams-voice-chatbot-samadhan-didi/) and related coverage [snippet]. It serves the CPGRAMS system.
- **Jagriti**, the consumer ministry's assistant (24 December 2024), guides filing by voice or text in English and Hindi. The article does not mention choosing between regulators — [Analytics India Magazine](https://analyticsindiamag.com/ai-news-updates/indias-consumer-affairs-ministry-launches-ai-assistant-for-complaint-filing) [secondary]
- **Nyaykar** covers about 20 categories, shows the escalation order, accepts 11 Indian languages and drafts letters. Checking is free; two letters cost ₹49. No acceptance check is mentioned — [Nyaykar](https://www.nyaykar.in/complaint/insurance) [source, vendor claim]
- **RTI Wiki** has a static "which regulator" table with no questionnaire (November 2026) — [RTI Wiki](https://righttoinformation.wiki/which-regulator-to-complain-to-india-sebi-rbi-irdai-trai-dgca-hub) [source]
- **RBI's own portal** already runs a "limited system-based initial validation" on online complaints — [RBI FAQ, July 2026, Q7](https://www.rbi.org.in/commonman/Upload/English/FAQs/PDFs/RBIOS01072026.pdf) [source]. People who file online are partly covered.
- **The failing complaints arrive by email.** The central intake's 10,81,604 complaints came 95.12% by email and 4.88% by post. Portal complaints go straight to Ombudsman offices — [RBI report 2025-26, Appendix 2.1](https://rbi.org.in/Scripts/PublicationsView.aspx?id=24129) [source]
- **The rules just changed.** The 2026 scheme replaced the 2021 one on 1 July 2026. A person must complain to the bank first, wait 30 days (or a longer network limit) unless a reply comes, and then file **within 90 days** — [RBI FAQ, Q1, Q16, Q17](https://www.rbi.org.in/commonman/Upload/English/FAQs/PDFs/RBIOS01072026.pdf) [source]. Do not reuse deadlines from guides to the 2021 scheme.

### Inferences
- **Remaining gap:** a check before the email is sent, plus a dated plan under the 2026 rules.
- A web tool may never reach people who simply email RBI. Being found at that moment is B's main risk. Moving them to the portal may be the most useful output.

### Gaps
- No independent accuracy data was found for any government bot. e-Jagriti was not examined in depth.

## Who already does C, the mismatch checker?

### Takeaway
Prototypes and paid human services exist. I found no proven automated checker for provident fund claims.

### Cited Findings
- Earlier notes list a live scholarship paperwork checker, SevaFix, Defect Guard and a Jhabua pilot (see existing_products.md, sections 4-5).
- Provident fund: one extended search found guides and paid services such as [getmyEPF](https://www.getmyepf.com/services/kyc-update) [snippet], but no automated comparison tool.
- **The agency is closing the gap itself.** EPFO has dropped the cheque-image requirement and added upfront checks to stop ineligible claims — [EPFO release, March 2025](https://www.epfindia.gov.in/site_docs/PDFs/EPFO_PRESS_RELEASES/PressRelease_StepsTakenByEPFO_ClaimSettlement_17032025.pdf) [snippet]
- EPFO's stated reasons for rejection include **ineligible withdrawal type**, not only mismatched details — [Angel One, late 2024](https://angelone.in/blog/twenty-one-percent-epfo-claims-rejected-or-returned) [snippet]

### Inferences
- The share of rejections caused by mismatches is unknown, so the 174 lakh figure must not be presented as C's addressable problem.

## Are the key figures confirmed?

### Takeaway
The Ombudsman council's own report gives different figures from the press; use the council's. The refusal counts and the EPFO counts are still secondary.

### Cited Findings

| Figure in earlier notes | Status | What to write |
|---|---|---|
| Health claims refused: 29.51 lakh (FY25), 31.08 lakh (FY26) | **Still secondary** | "According to a Lok Sabha reply reported by [Deccan Chronicle](https://www.deccanchronicle.com/nation/health-insurers-rejected-135-cr-claims-between-fy22-26-2016221)". The [IRDAI 2024-25 report](https://irdai.gov.in/annual-reports) opened, but its claims table was not reached |
| FY25 Ombudsman complaints: 53,184 | **Replace.** Press figure credited to IRDAI, not opened | **53,102** received — [Ombudsman council report 2024-25, printed pp. 31, 34](https://cioins.co.in/annualreports/AnnualReport2024-2025.pdf) [source] |
| About 64% on health | **Replace**, same reason | **32,655, or 61.5%** — same report, pp. 31, 40 [source; my percentage] |
| About 71% resolved for policyholders | **Not reproduced; depends on the base** | See below |
| EPFO: 796 lakh filed, 174 lakh rejected, 2024-25 | **Still secondary** | [Business Today](https://www.businesstoday.in/personal-finance/news/story/epfos-instant-pf-withdrawal-promise-has-a-catch-one-in-five-claims-still-gets-rejected-541466-2026-07-07), citing the EPFO report without a table or link |
| RBI 45.54% and 28.51% | **Confirmed at source**, but the 28.51% needs rewording | See below |

**Health complaints closed by Ombudsmen in FY25: 29,156** — [same report, p. 40](https://cioins.co.in/annualreports/AnnualReport2024-2025.pdf) [source]

| Outcome | Number |
|---|---|
| Mediated recommendation | 9,418 |
| Award for the complainant | 6,129 |
| Award for the insurer | 4,898 |
| Withdrawn | 3,664 |
| Not entertainable | 5,047 |

- My arithmetic: recommendations plus favourable awards are 15,547. That is **53% of all closed** health complaints, or **76% of those that reached a recommendation or an award**. In contested awards alone, complainants won 56%. A recommendation is a mediated settlement, not necessarily full payment.
- **Contrary trend.** On claim-rejection complaints across all insurance types, the favourable share fell from 63.3% (FY24) to 54.57% (FY25) and 53.46% (FY26). The base is complaints received — [Cafemutual, 28 Aug 2026, citing a Lok Sabha reply](https://cafemutual.com/news/insurance/38665-fewer-policyholders-are-winning-claim-rejection-cases) [secondary]
- **RBI base.** Out of 9,46,600 complaints closed at the central intake, 45.54% were closed as First Resort Complaints and 28.51% because they were addressed to other authorities — [RBI Ombudsman report 2025-26, para 2.6](https://rbi.org.in/Scripts/PublicationsView.aspx?id=24129) [source]. That is about 4.31 lakh and 2.70 lakh (my arithmetic; RBI prints no counts).
  - **Do not call the 28.51% "wrong authority".** The matching ground covers complaints not addressed directly to the Ombudsman, including emails where RBI is [only marked in copy](https://www.rbi.org.in/commonman/Upload/English/FAQs/PDFs/RBIOS01072026.pdf) (FAQ Q16) [source; the match is my reading].
- EPFO's November 2024 ratio of 21.59% covers claims "rejected **or returned**" — [Angel One](https://angelone.in/blog/twenty-one-percent-epfo-claims-rejected-or-returned) [snippet], so 174 lakh may include returns.

### Inferences
- Escalation gap restated: 32,655 health complaints against 29.51 lakh refusals is about **1.1%** (one side still secondary). Not every refusal is wrong.
- Safe line for a slide: "In FY25, about half of the health complaints Ombudsmen closed ended in a settlement or award for the policyholder." Avoid "7 or 8 in 10 win".
- About 17% of closed health complaints were not entertainable, which supports an acceptance check.

### Gaps
- The December 2026 Lok Sabha reply was not located. A teammate can settle FY25 from the health chapter of the IRDAI report.

## Which refusals can be contested, and which rules help?

### Takeaway
Best targets: refusals that break a clear rule or lack evidence. Poor targets: refusals that apply a plain limit.

### Cited Findings
- Main grounds, per the government (27 July 2026): breach of policy terms; sum insured used up; misrepresentation, non-disclosure or fraud; hospital stay not medically needed or too short. Partial cuts come from sub-limits, co-payment, room rent and non-medical items — [Lok Sabha Q.1203](https://sansad.in/getFile/lsapps/loksabhaquestions/annex/188/AU1203_Z7OCVp.pdf) [source]
- Rules in the [IRDAI health circular, 29 May 2024](https://mail.caalley.com/irda24/Master_Circular_on_Health_Insurance_Business_29052024.pdf) [source text, read on a third-party copy]:
  - **Clause 13:** after 60 months of continuous cover, no claim can be contested for non-disclosure or misrepresentation, except established fraud. Ported cover counts.
  - **Clause 17(a):** no claim may be refused without approval of the product committee or its three-member Claims Review Committee.
  - **Clause 17(b):** a refusal or cut must cite the specific policy terms.
  - **Clause 20:** insurers must obey an award within 30 days or pay ₹5,000 a day.

### Inferences

| Ground | Realistic to contest? | What decides it |
|---|---|---|
| Non-disclosure, cover over 60 months | Strong | Policy start and porting dates |
| No clause cited, or no committee approval shown | Strong for demanding a proper reply, not for payment itself | The letter |
| "Not medically necessary" or stay too short | Medium | Treating doctor's note and records |
| Waiting period or pre-existing illness | Medium | Dates and diagnosis history |
| Late papers | Mixed | Reason for delay. One [2012 award](https://cioins.co.in/GIC/mediclaim/Mediclaim-Book18.pdf) upheld a 20% cut for filing on day 43 instead of day 30 [source] |
| Sum insured used up, room-rent cap, clear exclusion | Weak | Arithmetic errors only |

### Gaps
- Whether the 2024 circular was amended later was not checked. No official count of refusals by ground exists in the sources seen.

## What public material could test a demo?

### Takeaway
A has a real test set, but it is old, exposes names and rarely includes the policy text. B can be tested against published rules. C needs synthetic documents.

### Cited Findings
- The Ombudsman council still hosts award books. [Mediclaim Book 18](https://cioins.co.in/GIC/mediclaim/Mediclaim-Book18.pdf) has 407 pages; the entries read are from October 2012. They give the refusal reason, sometimes the clause, and the result [source]. **They print complainants' names and medical details.**
- Two newer files (April 2021, May 2023) appear in search but no longer open.
- [Claimology](https://github.com/jaideeprao22/Claimology) offers 4,543 health awards from 2004-2014 under an MIT licence. Labels were machine-written [source, vendor claim].
- [Alei](https://github.com/Ashmit-rai17/alei) covers 7,650 awards, 3,831 of them refusals, but 83% are death claims and all its health awards come from one book. Identifying details survived redaction in 22 of 64 audited awards [source, vendor claim].

### Inferences
- Good test for A: hand-label 50 redacted awards for ground, clause and missing evidence. Do not score on "who won". Old awards predate the 2024 rules.
- Good test for the combined check: write 60 short cases from the official rules (RBI FAQ Q16-18, Rule 14), have a second person label them, and publish the error rate.

### Gaps
- Current policy wordings and blank complaint forms were not opened; confirm before the demo.

## What legal limits apply?

### Takeaway
Drafting for the user to send is the safer design. Filing or appearing for them is restricted, and the rules differ by forum.

### Cited Findings
- **Insurance Ombudsman:** a complaint may be made by the person or through legal heirs, nominee or assignee. It must follow a written complaint to the insurer and come within one year of the reply or of the one-month silence. It is barred if the same matter is before a court or consumer forum — [Rules 2017, Rule 14, amended to Nov 2023](https://cioins.co.in:8082/notification/Insurance%20Ombudsman%20Rules,%202017(%20as%20amended%20till%2009.11.2023).pdf) [source]
- **Lawyers there:** on 1 July 2026 the Karnataka High Court dismissed the Ombudsman office's appeal. It agreed with a Telangana ruling that a lawyer may appear at the award stage but not during mediation — [WA 1534/2026](https://www.livelaw.in/pdf_upload/2026/07/16/17-687275.pdf) [source]
- **RBI Ombudsman:** a representative authorised in writing may file, but not an advocate unless personally aggrieved. Filing is free and no third-party agency is needed — [RBI FAQ, Q20-21](https://www.rbi.org.in/commonman/Upload/English/FAQs/PDFs/RBIOS01072026.pdf) [source]

### Inferences
- The user should review, sign and send. Charge no success fee, promise no outcome, and keep health data on the device where possible.

### Gaps
- Whether paid drafting by non-lawyers breaches the Advocates Act was not settled. Data-protection duties were not researched. Ask a law teacher.

## Final comparison

| | A. Claim-denial helper | B. Complaint router | C. Mismatch checker |
|---|---|---|---|
| **Nearest rival** | ClaimBack and Bima Nyay (free); Reappeal (10%) | Nyaykar (₹49 for two letters); Samadhan Didi for CPGRAMS; ClaimNirnay for the insurance check | Scholarship paperwork checker; SevaFix |
| **Remaining gap** | Tested accuracy on recent refusals; honest "looks valid" result; reach | Check before emailing RBI, with 2026 dates (no rival found); insurance half already exists | Regional-language papers; on-device; accuracy |
| **Evidence strength** | Strong on outcomes (source); refusal count secondary | **Problem size strongest** (source); no evidence that a tool reduces it | Weakest: count secondary, mismatch share unknown |
| **Demo test data** | Real awards, but 2004-2014 and with names | Official rules; cases must be written | Synthetic only |
| **Harm if wrong** | High: false hope, missed deadline, health data exposed | Medium: a missed 90-day or one-year limit | Medium: identity data exposed; wrong record changed |
| **Verdict** | Go only if narrowed and measured | Best base if narrowed to bank first, insurance second; reach unproven | Third choice |
