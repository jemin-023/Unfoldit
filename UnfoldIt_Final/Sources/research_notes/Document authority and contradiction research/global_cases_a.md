# Global cases A: US benefits, EU AI Act, EU GDPR, UK planning, Canadian tax

Checked 29 December 2026. Not legal advice.

**How each source was read**
- [full text]: raw text of the official document read directly.
- [page]: the page was opened through a fetch tool that returns a summary with short quotes. Reliable for facts, not for long wording.
- [abstract]: abstract only.
- [snippet]: search result only. Treat as a lead, not verified.

Blocked to automated reading: Justice Laws website, Tax Court site, Justia, clearinghouse.net, ICO disclosure log. Timed out: Local Government Ombudsman site. Returned empty: legislation.gov.uk and some EUR-Lex pages. No block was worked around. The Income Tax Act was read from Justice Canada's own open data on GitHub.

## 1. For each case: what paper arrives, what rule sits above it, what shape is the hierarchy, and what are the deadlines?

### Takeaway
The five cases have five different authority shapes, so "a higher rule beats the notice" is not a general design. In UK planning and Canadian tax a wrong paper generally stays in force until someone overturns it in time. The deadline also starts from a different event in each case, so a date cannot be worked out by one shared rule.

### Summary table

| Case | Paper | Rule above it | Shape | Clock starts |
|---|---|---|---|---|
| US SNAP | State agency notice of adverse action | Federal statute and 7 CFR 273, with state choices inside it | Simple, with state options inside federal minimums | Hearing: action in the prior 90 days. To keep benefits: within the notice period |
| US SSA | Federal notice, for example an overpayment | 20 CFR 404 and 416, then SSA's own manual (POMS) | Simple. One agency, no state layer | Receipt, presumed 5 days after the notice date |
| EU AI Act | Usually none to the citizen. Conformity papers sit with the provider | Regulation 2024/1689, then harmonised standards | Contested | No citizen clock found |
| EU GDPR | Controller's reply to a request | GDPR arts 12 and 15, then court rulings, then EDPB guidance | Simple at the top, contested on exceptions | The day the controller receives the request |
| UK planning (England) | Decision notice, with conditions | 1990 Act, 2015 Order, policy, and earlier permissions on the same land | Not a ladder. Several papers can bind at once | Date on the notice. The appeal must be received in time |
| Canada tax | Notice of assessment or reassessment | Income Tax Act | Simple, but the paper stands even with errors | Day the notice was sent, not received |

### Cited Findings

**US SNAP**
- Advance notice: at least 10 days from mailing to the date the action takes effect — [7 CFR 273.13(a)(1)](https://www.ecfr.gov/current/title-7/section-273.13) [full text, December 2026]
- The notice must explain, in easily understandable language: the action, the reason, the right to a fair hearing, a phone number, continued benefits, and the risk of owing money back. It must mention free legal help if available — [7 CFR 273.13(a)(2)](https://www.ecfr.gov/current/title-7/section-273.13) [full text]
- Exceptions exist. Some cases need no individual notice, for example mass changes — [7 CFR 273.13(b)](https://www.law.cornell.edu/cfr/text/7/273.13) [page]
- A hearing can be requested on any action in the prior 90 days. The current benefit level can be disputed at any time in the certification period. A request can be oral — [7 CFR 273.15(g),(h)](https://www.ecfr.gov/current/title-7/section-273.15) [full text]
- Benefits continue if the hearing is requested within the notice period and certification has not expired. If the household loses, it owes the overissuance — [7 CFR 273.15(k)](https://www.ecfr.gov/current/title-7/section-273.15) [full text]

**US SSA**
- Reconsideration must be requested in writing within 60 days after receiving the notice. A late request can be allowed for good cause — [20 CFR 404.909](https://www.ecfr.gov/current/title-20/section-404.909) [full text]
- Receipt means 5 days after the date on the notice, unless the person shows otherwise — [20 CFR 404.901](https://www.ecfr.gov/current/title-20/section-404.901) [full text]
- For SSI, payment continues if the appeal is filed within 10 days after receipt. The full appeal window is 60 days — [20 CFR 416.1336](https://www.ecfr.gov/current/title-20/section-416.1336) [full text]
- An overpayment notice has a fixed list (a) to (j), including how and when the overpayment happened, the waiver right, the reconsideration right, and that recovery begins if neither is requested within 30 days — [20 CFR 404.502a](https://www.ecfr.gov/current/title-20/section-404.502a) [full text]
- **Unresolved difference:** an SSA message says it usually allows 90 days to ask for a lower rate, a reconsideration or a waiver — [SSA EM 25029](https://secure.ssa.gov/apps10/reference.nsf/lnx/04252025032443PM) [snippet]. The regulation says 30. Follow the date printed on the notice
- SSA announced 100% withholding in March 2025, then set 50% for notices sent from 25 April 2025. Older notices keep 10% — [SSA EM 25029](https://secure.ssa.gov/apps10/reference.nsf/lnx/04252025032443PM) [snippet; the page returned 404 when opened]

**EU AI Act**
- The dates moved this year. High-risk rules now apply from 2 December 2027 (Annex III uses) and 2 August 2028 (Annex I products). The change entered into force on 27 July 2026 — [Regulation (EU) 2026/1744](https://eur-lex.europa.eu/eli/reg/2026/1744/oj/eng) [page]
- A system that follows a harmonised standard cited in the Official Journal is presumed to comply, only as far as the standard covers the requirement — [art 40(1)](https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-40) [page]
- For Annex III points 2 to 8 the provider checks itself. No outside body is involved — [art 43(2)](https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-43) [page]
- One AI standard is cited so far: EN 18286 on quality management, by Implementing Decision (EU) 2026/2274. Most others are still in development — [European Commission, updated 25 November 2026](https://digital-strategy.ec.europa.eu/en/policies/ai-act-standardisation) [page]
- What a citizen does get: deployers must tell people they are subject to an Annex III system that makes or assists decisions about them — [art 26(11)](https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-26) [page]. An affected person can ask for "clear and meaningful explanations" — [art 86](https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-86) [page]
- Article 86 itself applies from 2 August 2026 according to an [Austrian ministry guide](https://www.sozialministerium.gv.at/dam/jcr:fee5156e-c97d-44ab-8aeb-70bc5f21d578/Final_Enlightenment%204.0_Business%20manual_April2025_2026-01-22.pdf) [snippet]. The rules that define "high-risk" start in December 2027, so what article 86 gives a person before then is unclear (our reading)
- A harmonised standard cited in the Official Journal "forms part of EU law owing to its legal effects". Following it is still "not compulsory" in general — [C-588/21 P, 5 March 2024, paras 70 and 74](https://law.resource.org/pub/eu/docket/2024-03-05.CJEU%20Judgement.pdf) [full text of those paragraphs]
- A challenger must show the product fails the standard, or that the standard is not fit for purpose — [same judgment, para 76](https://law.resource.org/pub/eu/docket/2024-03-05.CJEU%20Judgement.pdf) [full text]

**EU GDPR**
- The controller must act within one month of receiving the request. It can add two months for complex or numerous requests, but must say so within the first month — [art 12(3)](https://gdpr-info.eu/art-12-gdpr/) [page; unofficial copy of the text]
- If it refuses, it must give reasons and mention the right to complain and to go to court, within one month — [art 12(4)](https://gdpr-info.eu/art-12-gdpr/) [page]
- National law cannot make a patient pay for a first copy of medical records — [FT v DW, C-307/22, 26 October 2023](https://eur-lex.europa.eu/eli/C/2023/1109/oj) [snippet]
- The UK is now a separate regime. Since 19 June 2026 organisations there must run a data protection complaints process — [ICO](https://ico.org.uk/about-the-ico/media-centre/news-and-blogs/2026/06/new-data-protection-complaints-law-now-in-force/) [snippet]

**UK planning (England only)**
- Refused householder and minor commercial applications: appeal within 12 weeks of the notice date. Conditions you object to, and most other types: 6 months. Advertisement consent: 8 weeks — [GOV.UK appeals guide, section 4.1](https://www.gov.uk/guidance/planning-appeals-procedural-guide-for-appeals-relating-to-applications-dated-on-or-after-1-april-2026) [page]
- An enforcement notice on the same development can cut the time to 28 days. Late appeals are not accepted — [same guide, sections 4.1 and 4.2](https://www.gov.uk/guidance/planning-appeals-procedural-guide-for-appeals-relating-to-applications-dated-on-or-after-1-april-2026) [page]
- A new procedure applies to applications dated on or after 1 April 2026, so the application date decides which guide applies — [GOV.UK appeals guide](https://www.gov.uk/guidance/planning-appeals-procedural-guide-for-appeals-relating-to-applications-dated-on-or-after-1-april-2026) [page]
- The notice must give full reasons for a refusal and for each condition, and enclose an appeal notification — [2015 Order, art 35(1) and (3)](https://cdn.threerivers.gov.uk/files/2026/06/4c6f3a40-73c7-11f1-a6c5-8fcfca81d74c-CD4.63%20-%20Article%2035%20The%20Town%20and%20Country%20Planning%20(Development%20Management%20Procedure)%20Order%202015.pdf) [full text, legislation.gov.uk print of 29 June 2026 hosted by a council]
- Default start limit is 3 years unless the council sets another. Work that breaches a pre-commencement condition is unlawful — [GOV.UK, use of conditions](https://www.gov.uk/guidance/use-of-planning-conditions) [page]

**Canada tax**
- An individual can object until the later of (i) one year after the filing-due date and (ii) 90 days after the notice was sent. Others get 90 days — [Income Tax Act 165(1)](https://laws-lois.justice.gc.ca/eng/acts/i-3.3/section-165.html) [full text, [Justice Canada XML](https://github.com/justicecanada/laws-lois-xml), current to 12 November 2026]
- Some reassessments get 90 days only — [165(1.1)](https://laws-lois.justice.gc.ca/eng/acts/i-3.3/section-165.html) [full text]
- A late objector can apply within one more year. They must show inability or real intention to object, fairness, and prompt action — [166.1(7)](https://laws-lois.justice.gc.ca/eng/acts/i-3.3/section-166.1.html) [full text]
- After a refusal, the taxpayer has 90 days to go to the Tax Court — [166.2(1)](https://laws-lois.justice.gc.ca/eng/acts/i-3.3/section-166.2.html) [full text]
- The CRA normally has three years from the original notice to reassess an individual. Misrepresentation, fraud, a waiver and other listed cases extend this — [152(3.1)(b) and 152(4)](https://laws-lois.justice.gc.ca/eng/acts/i-3.3/section-152.html) [full text]
- After objecting, the taxpayer can appeal to the Tax Court within 90 days of the CRA's decision, or once 90 days pass with no decision — [169(1)](https://laws-lois.justice.gc.ca/eng/acts/i-3.3/section-169.html) [full text]
- An assessment is "deemed to be valid and binding notwithstanding any error, defect or omission", unless changed on objection, appeal or reassessment — [152(8)](https://laws-lois.justice.gc.ca/eng/acts/i-3.3/section-152.html) [full text]
- **Change coming, not law.** Budget 2026 proposes one year from the notice, or two years from the filing-due date for individuals if later. Late applications would be abolished. It would cover assessments sent from three months after royal assent — [Budget 2026 tax measures](https://budget.canada.ca/2026/report-rapport/tm-mf-en.html) [full text]
- Bill C-43, the first Budget 2026 bill, was still in House committee, with no royal assent — [LEGISinfo](https://www.parl.ca/legisinfo/en/bill/45-1/c-43) [page]. A text search of its first reading version found no change to section 165 or 166.1 — [Bill C-43](https://www.parl.ca/DocumentViewer/en/45-1/bill/C-43/first-reading) [full text, string search only]

### Inferences
- **The paper can beat the rule for a while.** Canada's 152(8) says so directly. In England the ombudsman has noted that only the High Court can quash a decision notice (section 2). So the app should say "this looks inconsistent with the rule, and here is the deadline to challenge it", never "the rule wins".
- **The deadline anchor is local.** Four anchors appear: date on paper (UK), date sent (Canada), presumed receipt (SSA), and receipt of the person's own request (GDPR). A stored fact should therefore carry its anchor type, not only a date.
- **Being newer is not enough.** For SSA withholding, UK appeals and the Canadian proposal, the old rule still governs older papers. The question is "which version governs a paper of this date", not "which version is newest".

### Gaps
- Section 78 of the 1990 Act and the C-307/22 ruling were not opened. GDPR article 12 was read on an unofficial site.
- State SNAP manuals were not checked. State rules vary.
- Whether any 2026 EU proposal has changed the GDPR access right was not established. noyb describes proposed restrictions, not adopted ones.
- Scotland, Wales and Northern Ireland planning rules differ and were not checked.

## 2. What does the paper commonly leave out or get wrong, and who was affected?

### Takeaway
The strongest number is new. In September 2026 SSA's auditor found that 58 of 126 sampled overpayment notices (46%) broke SSA's own policy. This is the best foreign evidence for the user's "the notice is broken, not the reader" idea.

### Cited Findings

**US SSA**
- 58 of 126 randomly sampled overpayments lacked a compliant notice. The auditor projects more than 469,000 of about 1 million in fiscal year 2023 — [SSA OIG 152407, 1 September 2026](https://www.oversight.gov/sites/default/files/documents/reports/2026-09/152407.pdf) [full text]
- Causes overlap: 30 lacked required information, 26 had wrong or conflicting information, and 8 had no evidence that a notice was sent — [same report](https://www.oversight.gov/sites/default/files/documents/reports/2026-09/152407.pdf) [full text]
- Of the 26 wrong or conflicting notices, 20 were system-generated. In some, the chart did not match the stated debt — [same report](https://www.oversight.gov/sites/default/files/documents/reports/2026-09/152407.pdf) [full text]
- All 17 reviewed manual notices that used the template had the correct appeal and waiver wording — [same report](https://www.oversight.gov/sites/default/files/documents/reports/2026-09/152407.pdf) [full text]
- Person affected: one notice went to the wrong individual, and SSA took the money from the wrong person's benefits — [same report](https://www.oversight.gov/sites/default/files/documents/reports/2026-09/152407.pdf) [full text]

**US SNAP**
- **Walter Barry, Michigan.** A disabled adult lost food aid because someone else used his identity in a crime. He proved this at a hearing and his benefits still stayed off. State policy cut off anyone with an open felony warrant. Federal law required a finding that the person was fleeing. A class of about 20,000 was certified in 2015, the appeal court affirmed in 2016, which cleared the way to restore an estimated $60 million — [ACLU of Michigan](https://www.aclumich.org/cases/food-assistance-cut-without-due-process/) [page; ACLU was his counsel]
- The appeal court also found the state's notice procedure violated due process — [Barry v. Lyon, 6th Cir. 2016](https://law.justia.com/cases/federal/appellate-courts/ca6/15-1390/15-1390-2016-08-25.html) [snippet]
- A study of 71 US court dockets on benefit algorithms found errors arise when legal rules are turned into code — [Gules-Guctas 2025, Public Administration Review](https://consensus.app/papers/details/w:3ab69e82-393c-4750-ac77-7d45a47d145e/?utm_source=claude_desktop) [abstract, peer reviewed]
- **Against the idea:** in a field experiment with 65,000 Los Angeles applicants, flexible interviews raised approvals by 6 percentage points. The barrier there was the process, not the paper — [Giannella et al. 2023, NBER](https://consensus.app/papers/details/w:ba60484e-26d5-4338-a361-260ee51419f0/?utm_source=claude_desktop) [abstract, working paper]
- **Against the idea:** 59 interviews in New York found that the choice to appeal depended on treatment by staff, stigma and social networks — [Lens 2009](https://consensus.app/papers/details/w:5952153e-5121-48f4-9ec1-195b376fefc5/?utm_source=claude_desktop) [abstract, peer reviewed]

**EU GDPR**
- Of 121 access requests, 16.5% got a satisfactory reply, 53.7% an incomplete one, and almost 30% none — [noyb, 16 April 2026](https://noyb.eu/node/1626) [page]. noyb is a campaign group and the requests come from its own cases, so this is not a general failure rate.
- Requests to vendors of 225 apps, 2015 to 2019, were fulfilled in 15% to 53% of cases. 7% to 13% of answers were deceptive or misleading — [Kröger et al. 2020](https://consensus.app/papers/details/w:0d6c88db-cdf9-4e79-983d-35fffab69d26/?utm_source=claude_desktop) [abstract, peer reviewed]
- **Against:** in a review by 30 regulators of 1,185 controllers, two thirds of regulators rated compliance average to high — [EDPB](https://www.edpb.europa.eu/news/cef-2024-edpb-identifies-challenges-to-the-full-implementation-of-the-right-of-access_en) [page]. The controllers answered a questionnaire, so this is partly self-reported.
- **Person: a YouTube user.** The January 2019 complaint said YouTube gave only part of his data and left out purposes, storage periods and recipients. The Austrian regulator ordered full access about five and a half years later — [noyb, 29 August 2025](https://noyb.eu/node/1568) [page; noyb represented him]
- **Bank customer, Croatia:** a bank was fined EUR 146,667 for refusing to give a customer a copy of their data — [EDPB report](https://www.edpb.europa.eu/system/files/documents/2025-01/edpb_cef-report-2024_20250116_rightofaccess_en.pdf) [full text]

**UK planning**
- **Lambeth, 2019.** A notice listed a food sales ban as "Proposed Wording" but did not repeat it in the numbered conditions. The Court of Appeal held it was not a binding condition. The Supreme Court held that it was, on an "ordinary reading" of the same page — [2019 UKSC 33, paras 5, 24 to 29](https://caselaw.nationalarchives.gov.uk/uksc/2019/33/data.pdf) [full text]
- Conditions in the older 2010 permission also stayed binding, although the new notice did not mention them. This was the judge's provisional view — [para 38](https://caselaw.nationalarchives.gov.uk/uksc/2019/33/data.pdf) [full text]
- **Neighbour, Cotswold, 24 May 2022.** The council issued a notice without a condition its committee had agreed. The ombudsman found fault but no further remedy, and noted that only a High Court challenge within 6 weeks can quash the notice — [LGO 21 014 506](https://www.lgo.org.uk/decisions/planning/planning-applications/21-014-506) [snippet]
- Richmondshire copied the wrong plan references into a notice — [LGO 22 011 975](https://www.lgo.org.uk/decisions/planning/planning-applications/22-011-975) [snippet]
- Only 65.3% of appeals received January to March 2026 were valid on first submission, up from 52.1% a year earlier. Reasons are not given — [Planning Inspectorate, 20 August 2026](https://www.gov.uk/government/statistics/planning-inspectorate-ministerial-measures-experimental-statistics-20-august-2026/planning-inspectorate-ministerial-measures-experimental-statistics-20-august-2026) [page]

**Canada tax**
- **Christine Ng, 2025 TCC 172.** CRA mailed a reassessment to her old address on 4 November 2019. She learned of it in 2024. The court accepted that she never received it and acted quickly, and still dismissed her application, because CRA proved mailing — [Legal 500 article](https://www.legal500.com/intelligence/canada/tax/ng-v-the-king-2025-tcc-172-%E2%80%93-missing-a-cra-notice-is-not-an-excuse-tax-court-reinforces-strict-deadlines-to-gst-objections) [page; law firm summary, judgment not opened]. This was a GST/HST case, so it illustrates the mailing rule and is not an income tax ruling.
- **Phoning may not help.** Auditors' test calls to CRA got accurate answers to general individual tax questions 17% of the time — [Auditor General, October 2025](https://www.canada.ca/en/auditor-general/our-work/audit-reports/canada-revenue-agency-contact-centres.html) [page]. The base is small: about 50 of 167 calls — [press coverage](https://www.ctvnews.ca/canada/article/cra-call-centres-offered-too-many-taxpayers-bad-advice-auditor-general-says/) [snippet]
- **Against:** the government says CRA grants a late extension "in almost every case" when asked within the extra year — [Budget 2026](https://budget.canada.ca/2026/report-rapport/tm-mf-en.html) [full text]. So the harm falls on people who miss both windows.

**EU AI Act**
- One search found no citizen case under the AI Act. Most high-risk duties do not apply until December 2027 — [Regulation (EU) 2026/1744](https://eur-lex.europa.eu/eli/reg/2026/1744/oj/eng) [page]
- **Nearest real person, under GDPR and not the AI Act.** An Austrian customer was refused a EUR 10 a month phone contract after an automated credit check. The EU court said the customer must be told how the data was used. It said it could be appropriate to show how different data would have changed the result — [Dun & Bradstreet Austria, C-203/22, 27 February 2025](https://curia.europa.eu/jcms/upload/docs/application/pdf/2025-02/cp250022en.pdf) [full text of the press release]

### Inferences
- The SSA audit measured notices against a written checklist, 20 CFR 404.502a and POMS. That is gap listing in its strongest form: the law itself says what must be on the page.
- Lambeth is the best single test case for the whole project. Senior judges read one page and disagreed about whether a condition existed. A tool should show both readings, not a verdict.
- C-203/22 gives outside support for the file's "what would change my answer" panel. The court describes that kind of explanation, but as a duty on the company that decided, not on a reader's app.
- Ng shows a harm no paper reader can fix, because the person never had the paper.

### Gaps
- No percentage was found for defective SNAP notices, UK decision notices or Canadian reassessments.
- The ICO publishes total complaints (76,743 in 2025/26) but no subject access share was found [snippet].
- The Barry judgment was not opened, so its wording on the notice is not quoted.

## 3. Which UnfoldIt design elements does each case need, and what is impossible?

### Takeaway
Gap listing against a legal checklist is the most portable element: required for SSA, SNAP, GDPR and UK planning. The newest notice check splits in two. Finding a later private letter is impossible from outside in most cases. Finding which rule version governs a paper of this date is possible, and matters almost everywhere.

### Matrix (our judgement, based on sections 1 and 2)
Rows are cases, as the user's file asks. "Newest notice check" is split because one word hid two different jobs.

| Case | Newest letter to you | Rule version for this date | Higher rule | Scope | Gap listing | Next step draft | Approval binding |
|---|---|---|---|---|---|---|---|
| US SSA | **Impossible**: later letters are private | **Required**: 10% or 50% withholding depends on notice date | **Required**: regulation lists the duties | **Required**: SSI and retirement rules differ | **Required**: items (a) to (j) are set by law | **Required**: reconsideration or waiver | **Useful**: statements go to an agency |
| US SNAP | **Impossible**: private | **Useful**: not checked state by state | **Required**: state policy broke federal law in Barry | **Required**: state options differ | **Required**: contents set by 273.13(a)(2) | **Required**: hearing request | **Useful**: keeping benefits can create a debt |
| EU AI Act | **Not applicable**: no letter arrives | **Required**: dates moved in July 2026 | **Impossible** as a verdict: most standards are unfinished | **Required**: Annex I or III, provider or deployer | **Not applicable** to a citizen | **Useful**: an art 86 request, effect unclear before December 2027 | **Not applicable** |
| EU GDPR | **Not applicable**: one reply to one request | **Useful**: EU and UK rules have split | **Required**: judged against arts 12 and 15 | **Useful**: regime and exceptions | **Required** for form, **impossible** for hidden data | **Required**: follow-up or complaint | **Useful**: controls what identity data is sent |
| UK planning | **Required**: later permissions change the answer | **Required**: 1 April 2026 split | **Useful**: form and reasons only, policy is judgement | **Required**: application type sets the deadline | **Required**: reasons for each condition | **Useful**: appeals use an official online form | **Useful**: an appeal is a formal act |
| Canada tax | **Impossible**: private | **Useful** now, **required** if the proposal passes | **Required**: sets deadline and validity | **Required**: individual or corporation | **Useful**: no contents list was found in the sections read | **Required**: written objection | **Useful**: facts are stated to the tax authority |

"Approval binding" follows the project's own earlier notes: the approval is tied to a hash of the recipient, text and attachments, and one changed character stops the send. Earlier rounds found it already published and kept it as a safety feature. No source tested it for these cases. It was never more than useful, so the file's "unknown" leans towards "not needed to answer a notice, only to send something".

### The impossible list: what software cannot decide from the paper

**No access to the fact**
1. **Whether a later private letter exists** (US, Canada). It sits in the person's account or post.
2. **Whether the letter was ever sent, or when** (US, Canada). SSA's auditor found no evidence of a notice in 8 of 126 cases. In Ng, mailing was proved with CRA's internal records.
3. **Whether a data reply is complete** (GDPR). Only the controller knows what it holds. Software can see that a category is absent, not that a record is hidden.
4. **Whether the figure behind the decision is true** (US, Canada). Barry's notice rested on another person's crime. The paper alone could not show that.

**A person must judge**
5. **Good cause, or a real intention to object** (SSA 404.909, Canada 166.1(7)). These depend on the person's evidence and an official's view.
6. **Whether a data request is "complex"** (GDPR art 12(3)). The facts are inside the controller.
7. **Whether a condition is necessary or reasonable, or what an unclear one means** (UK). In Lambeth the courts split on one page.
8. **Whether an AI system truly conforms** (AI Act). The presumption covers only what a standard covers, and the technical file is not public.

**The law blocks the simple answer**
9. **"This notice is wrong, so ignore it."** Unsafe in Canada because of 152(8), and unsafe in England while the notice has not been quashed.
10. **Whether to keep benefits during an appeal** (SNAP). The rule can be explained, but the choice risks a debt and turns on the chance of winning.

### What is invariant and what is local (these five cases only)

| Element | Verdict | Reason |
|---|---|---|
| Gap listing against a legal checklist | Invariant in method, local in content | US, EU and UK rules each say what the paper must contain |
| Scope question | Invariant | It changed the answer in all five |
| Showing the source line | Invariant | Lambeth turned on exact wording |
| Next step | Invariant in need, local in form | Hearing, objection, complaint, online appeal |
| Higher rule | Local shape | Five cases, five shapes |
| Newest letter | Local | Works for public notices, fails for private letters |
| Rule version for this date | Probably invariant | Mattered or could matter in all five |

### What each supported element must prove (the file's own rule)

| Element | (a) Claim it allows | (b) What would falsify it | (c) Closest prior art |
|---|---|---|---|
| Legal checklist gap listing | "This notice lacks an item the rule requires" | On real notices scored by an expert, it finds no more true gaps than a chatbot given the same rule | SSA OIG audit method. FNS annotated model notices |
| Deadline with its anchor | "Your last day is X, counted from Y under rule Z" | Wrong date on more than an agreed share of labelled notices, or no better than one good prompt | CRA's objections decision tree. GOV.UK's appeals table |
| "Wrong but still in force" warning | "This looks inconsistent, and it still counts until challenged" | Readers act no differently, or wrongly ignore the notice | Citizens Advice style guidance. No tool found in our limited search |

### Inferences
- None of these three needs a stored authority graph. A chatbot given the regulation text could attempt all three. Whether it does them reliably on real notices is untested here.
- Templates fix one narrow fault. All 17 templated manual notices carried the rights wording. But 14 of the 30 incomplete notices and 20 of the 26 inaccurate or conflicting ones came from SSA's own systems, and staff templates would not fix those.

### Gaps
- The matrix is one researcher's coding. A second person should mark it independently.
- No real notices were run through any tool for this strand.

## 4. Which existing tools already serve that person, and how well?

### Takeaway
SNAP is already crowded and measured, and the best model there scores about 77%. The other cases have official forms and general chatbots. No independent accuracy test of a notice checker was found for them.

### Cited Findings
- **SNAP, Propel.** A 2025 prototype used Claude to explain notices and rate their urgency. The January 2025 post says it was not deployed and shows two examples, not a systematic test — [Propel](https://www.propel.app/insights/using-ai-for-snap-notices/) [page]
- **SNAP, benchmark.** On Public Benefits Bench the top model scored 76.93% on 21 December 2026 (230 test questions). In the June 2026 study, denial questions scored 41.2%. The authors say no model is accurate enough to work unsupervised — [Vals AI](https://vals.ai/benchmarks/public-benefits-bench) [page]. These are questions, not photographed notices.
- **SNAP, web search.** In the same study, asking follow-up questions improved scores far more than web search did — [Vals AI](https://vals.ai/benchmarks/public-benefits-bench) [page]
- **SNAP, Code for America** is piloting a Claude-based tool for benefits delivery — [Govexec, May 2026](https://www.govexec.com/technology/2026/05/anthropic-code-america-pilot-ai-tools-snap/413464/) [snippet]
- **UK planning.** The official appeal service is online. Government AI tools such as Extract serve council planners, not homeowners — [MHCLG Digital, June 2026](https://mhclgdigital.blog.gov.uk/2026/06/19/using-ai-to-support-planning-decisions-what-it-means-for-planners-and-residents/) [snippet]
- **Canada.** CRA's chatbot gives general information only and does not handle personal files — [CRA](https://www.canada.ca/en/revenue-agency/corporate/contact-information/cra-chatbot.html) [snippet]. CRA also has an [objections decision tree](https://www.canada.ca/en/revenue-agency/services/about-canada-revenue-agency-cra/complaints-disputes/file-objection-cppei-appeal-minister/income-tax-decision-tree.html) [snippet]
- **SSA.** One search found legal aid toolkits with sample letters and SSA's own waiver form, but no app that checks the notice — [DC Legal Aid toolkit](https://www.legalaiddc.org/legal-info/social-security-overpayments-toolkit) [snippet]
- **Airline claims (the swap case in section 5)** are crowded. Firms such as AirHelp take about 35% of the payout, and more if a court is needed — [comparison site](https://www.thetraveler.org/the-truth-about-claimflights-fees-and-success-rates/) [snippet]. Success rates are self-reported
- **GDPR.** One search found no tool that checks whether a reply is complete. That is not proof that none exists.

### Inferences
- The follow-up question result supports UnfoldIt's "ask when a deciding fact is missing". It also shows that ordinary chat already benefits from it.
- SNAP is the best place to compare against others, and the worst place to claim novelty.

### Gaps
- No accuracy figures were found for tools in SSA, GDPR, UK planning or Canadian tax.
- Paid legal and tax products were not reviewed.

## 5. Which suggested cases fit a citizen product badly, and what should replace them?

### Takeaway
Drop EU AI Act conformity assessment as a citizen case. The best replacement is the airline's reply to an EU flight compensation claim, as a test case and not as a market, because paid claim firms already serve it. Keep the other four, with narrower definitions.

### Cited Findings
- **Why the AI Act fails:** for most Annex III uses the provider checks itself ([art 43(2)](https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-43)) [page], and most high-risk duties start in December 2027 ([2026/1744](https://eur-lex.europa.eu/eli/reg/2026/1744/oj/eng)) [page]. No citizen receives a conformity paper.
- **The swap, law today:** EUR 250, 400 or 600 by distance, usually for arrival 3 hours or more late, unless extraordinary circumstances apply. The airline must prove the cause and must give a written notice of rights — [Your Europe, European Commission](https://europa.eu/youreurope/citizens/travel/passenger-rights/air/index_en.htm) [page]. Regulation 261/2004 itself came back empty and was not read
- Today there is no single EU claim deadline. National limits apply to court claims, and a passenger can go to the national body after 2 months without a reply — [Your Europe](https://europa.eu/youreurope/citizens/travel/passenger-rights/air/index_en.htm) [page]
- **The coming change:** a revised air passenger regulation, (EU) 2026/2202, was published on 2 October 2026 and applies from 23 October 2027 — [European Parliament](https://www.europarl.europa.eu/legislative-train/spotlight-JD21/file-common-rules-on-compensation-to-passengers) [snippet; another summary implies a slightly different date]
- Its final text sets EUR 250, 400 or 600. The passenger has nine months from departure to claim. The airline has 30 days to pay or justify refusal — [PE-CONS 39/2/26 REV 2, revised art 7(1) and 7(9)](https://data.consilium.europa.eu/doc/document/PE-39-2026-REV-2/en/pdf) [full text of the Council document, not the Official Journal version]
- A refusal must name the extraordinary circumstance and explain how it caused the disruption — [same document](https://data.consilium.europa.eu/doc/document/PE-39-2026-REV-2/en/pdf) [full text]

### Fit of each case

| Case | Verdict | Change |
|---|---|---|
| US benefits | Good | Split into SSA and SNAP. Lead with SSA overpayment notices |
| EU AI Act | Bad | Replace with airline refusal letters, as a test case only |
| EU GDPR | Fair | Limit to form: late, no reasons, no complaint route |
| UK planning | Fair, few users | Limit to homeowner refusals and conditions |
| Canada tax | Good | Lead with the objection deadline |

A second UK option is the Universal Credit decision letter, which reaches many more people. A charity says these letters often misstate appeal rights — [CPAG](https://cpag.org.uk/sites/default/files/2023-08/You%20reap%20what%20you%20code%20chapter%203-%20communicating%20decisions.pdf) [snippet]. No error rate was found.

### Corrections to the user's file

| Its statement | Result |
|---|---|
| AI Act: "Standards are not law; hierarchy is contested" | **Partly wrong.** The EU court says a standard cited in the Official Journal forms part of EU law, though following it is generally voluntary (C-588/21 P, paras 70 and 74). "Contested" is fair |
| GDPR: "Rights are in the regulation, not the letter" | **Partly wrong.** A refusal letter must itself state the reasons and the complaint route, art 12(4) |
| US: "State vs federal conflict; appeal deadlines" | **Confirmed** for SNAP (Barry). It does not apply to SSA notices, which are federal |
| Canada: "Deadlines, interest, objection rights" | **Confirmed** for deadlines and objection rights. Interest was not checked |
| UK: "Conditionality" | **Confirmed** (Lambeth). "Material change" was not checked |

### Inferences
- The airline letter is a good test because the same letter is judged by different rules before and after 23 October 2027, and the new law prescribes both the deadline and the contents of a refusal. Whether the stated cause is true stays impossible to check from the letter alone.

### Gaps
- The Official Journal text of 2026/2202 came back empty and should be checked before use.
- No complaint numbers were collected for airline refusals.

---
Two Consensus searches were run, 30 results each. Message returned by the tool, word for word:

Upgrade to Consensus Pro to include more data like study design and key takeaways for every result.: https://consensus.app/pricing/?utm_source=claude_desktop
