# User features B ("what would change my answer") and C ("who can settle this"), and the 2.5 test

Checked 29 December 2026. Tags: [full text] = the relevant parts of the document were opened and read. [abstract] = abstract only. [snippet] = search result only. "Calculation" and "Inference" are ours.

**Verdicts**

| Feature | Useful? | New? | Buildable? | Advice |
|---|---|---|---|---|
| B, flip panel | Probably, if it shows ranges and few rows. Close evidence is mixed; we found no test on notices | No. The Claude app made one for our exact case without being asked, from second-hand rules | Yes. Plain date arithmetic once dates and rules are right | Build a small one. Sell the checked dates, not the table |
| C, router | The need is well evidenced, mostly for "when can I go up, and by when?" rather than "which body?". Benefit to the user is not measured | No. Several tools exist | Yes for one university at a time | Build for DU refunds only. Stronger than B |
| File's reason in 2.5 ("require a stored model of the authority chain") | | | | **Wrong as written** |

## 1. What do user studies say about counterfactual and threshold displays?

### Takeaway
Show **ranges, not single points**, and show several cases rather than one. People like counterfactuals more than they learn from them. The best result (ranges) also made people lean on the AI more. We found no test on notices, dates or refunds.

### Cited Findings

**In favour**
- Ranges beat single points. Between subjects, crowd-sourced, N = 252, lay people. The region type raised objective understanding, subjective understanding and confidence. Presentation style changed response time, not understanding. Peer reviewed, FAccT 2024. No effect size: the PDF text was unreadable [abstract] — [VanNostrand et al.](https://par.nsf.gov/biblio/10620852)
- Ranges beat no explanation; points did not. N = 236, Mechanical Turk, house prices. Error against control: interval coefficient -0.164, p < 0.05; point -0.123, p = 0.079; feature importance -0.097, p = 0.163. Preprint [full text, results section] — [Röber et al. 2026](https://arxiv.org/abs/2604.09573)
- Several examples beat one, for understanding and satisfaction. Lab study, N = 112, loan example. Peer reviewed, IUI 2023 [abstract] — [Bove et al.](https://consensus.app/papers/details/w:5c27c4fc-ee1a-4b42-aadc-f9246b850fb2/?utm_source=claude_desktop)
- Counterfactuals helped people's **own decisions** more than causal explanations did (Experiment 2 of four, total n = 731). Peer reviewed, 2023 [abstract] — [Celar and Byrne](https://consensus.app/papers/details/w:ac241bea-744f-4f42-9b6c-c3d8aaa12b5e/?utm_source=claude_desktop)
- Less over-reliance on wrong AI output, by 21% against feature highlights. Only 7 therapists and 10 lay people. Lay performance still fell 14.0 F1 points when the AI was wrong [abstract] — [Lee et al. 2023](https://consensus.app/papers/details/w:b932f982-8ae4-43e6-a08c-09a0d306e13f/?utm_source=claude_desktop)

**Null or negative**
- Liked, not better understood. Counterfactuals beat no explanation on accuracy but **did not beat a plain "because"**, though satisfaction and trust were higher. Study 1, N = 127. Categories were understood more readily than continuous numbers [abstract] — [Warren et al. 2023](https://consensus.app/papers/details/w:8f722fd1-b819-4845-9304-db342fa9345a/?utm_source=claude_desktop). Same split in Celar and Byrne, Experiment 1.
- The interval group chose the AI over themselves more often (coefficient 3.989, p < 0.01). They were **no better at predicting the AI**. With key facts hidden, no group differed, and all relied on the AI in over half of trials [full text, results section] — [Röber et al.](https://arxiv.org/abs/2604.09573)
- No significant performance gain (24 participants, maintenance task) [abstract] — [Gentile et al. 2024](https://consensus.app/papers/details/w:06632d8a-a5cf-4abb-b753-112dec63c24d/?utm_source=claude_desktop)
- Did not appear to improve calibrated trust [abstract] — [Wang and Yin 2021](https://consensus.app/papers/details/w:cb129f66-40ec-4463-b474-dd3297d49d41/?utm_source=claude_desktop)
- Letting users move sliders gave **no gain** in understanding or satisfaction, and the highest mental demand and frustration (N = 64) [abstract] — [Kölmel et al. 2026](https://consensus.app/papers/details/w:711b3732-b7b7-42b6-b76d-a41a92a8a7a2/?utm_source=claude_desktop)
- People preferred causal explanations when short of time, counterfactuals when fixing a problem (N = 17) [abstract] — [Trapp et al. 2025](https://consensus.app/papers/details/w:422c0e98-41f2-4338-8e85-a21551fa8ecf/?utm_source=claude_desktop)

**Closest to our case: public authority decisions**
- Two pre-registered survey experiments (N = 1,200, senior company officers in Japan) compared input, group, case and **counterfactual** explanations of a refused grant and a tax inspection. Any explanation helped attitudes somewhat, but the detailed results "are not robust" across the two. It measured perception, not understanding. Peer reviewed, 2024 [abstract] — [Aoki et al.](https://consensus.app/papers/details/w:99d7980a-3561-48b8-baf0-603744f4d628/?utm_source=claude_desktop)
- For benefit decisions, a think-aloud test with 36 citizens compared four screens. The one with process, reasons **and how to contest** did best on comprehension, trust and perceived actionability. Small; no numbers in the abstract. Supports joining B and C. 2026 [abstract] — [Arash et al.](https://consensus.app/papers/details/w:517fb236-dd30-45f1-965c-6ed1d0c8fcc2/?utm_source=claude_desktop)

**Showing real people real thresholds**
- Randomised, 43,000 US tax credit recipients. Half were told how their credit changes with earnings. **No significant average effect** on later earnings; effects varied by the preparer who explained it [abstract] — [Chetty and Saez](https://consensus.app/papers/details/w:3cebe289-3798-4a86-a68e-3e50f6f4f176/?utm_source=claude_desktop)
- Contrast: a Norwegian letter about where welfare thresholds sit raised the earnings response from 0.06 to 0.15 (quasi-experimental) [abstract] — [Kostøl and Myhre 2021](https://consensus.app/papers/details/w:77dbe537-5a2e-4d52-84ea-008261e0133d/?utm_source=claude_desktop)

**Plain wording**
- Bureaucratic language raised learning and compliance costs even with identical rules (pre-registered experiment, N = 2,243) [abstract] — [Bækgaard and Tankink 2023](https://consensus.app/papers/details/w:b84ed99e-b6ad-4373-bb18-e59527aed8e0/?utm_source=claude_desktop)

### Inferences
- Almost all of these explain an opaque model's guess. Ours explains a written rule. Transfer is our inference.
- "Dates 11 to 25 December: 50%" is a range turned into a category, which is what the studies favour. Do not build sliders.
- Test correct action, not liking.

### Gaps
- Effect sizes for most papers: abstract only. Röber 2026 and LexKairos are preprints; the others cited in this section appeared in journals or conference proceedings.
- No study found on notices, deadlines or refunds.
- Röber's abstract says "within-subjects" but its text assigns people randomly to one of four groups. Treat the design label as unclear.

## 2. Can boundaries be computed from rules, and is it new?

### Takeaway
Easy to compute and well known. Reading the rule and choosing the right last date is the hard part.

### Cited Findings
- Dutch tax work lists **"What if: describes the system's decision when an input value changes"** as a standard question for rule-based legal systems. Its own version could not yet answer "what if" and "why not". 2023 [full text, relevant parts] — [Zuurmond et al.](https://arxiv.org/abs/2310.16704)
- Newer Dutch work turns rule-engine traces into citizen explanations with a decision graph. Exposing the deciding conditions improved faithfulness. Explanations citizens found understandable were not always judged legally correct by experts [abstract] — [Bos et al. 2026](https://consensus.app/papers/details/w:a2e57ede-665a-4e72-ae7f-7a45b7c81e31/?utm_source=claude_desktop)
- Counterfactuals exist for rule-based smart homes (Trapp, above). For opaque models this is called actionable recourse, with standard tools such as [DiCE, 2020](https://consensus.app/papers/details/w:a6bcfc4e-817c-4bef-88fc-75093b942f09/?utm_source=claude_desktop) [abstract]. 100 methods were already surveyed in 2021 [abstract] — [Keane et al.](https://consensus.app/papers/details/w:d9f9b2b8-60d4-4e74-97bf-5ab1891d1912/?utm_source=claude_desktop)

### Inferences
For a rule with few conditions: list every threshold, test the day before, the day of and the day after, for each candidate value of each unknown fact, then merge equal neighbours. No AI is needed for that step. This also exposes gaps in the rule (section 3).

### Gaps
We did not run title and GitHub searches for "flip table for notices", so we make no "not found" claim.

## 3. The DU Ph.D. refund flip table

### Takeaway
Today (29 December) the answer runs from 0% to 80% depending on two things: whether the department was extended, and which rule is followed. The department question changes DU's answer only on some dates. That tells the app when asking is worthwhile.

### Cited Findings (all opened)
- DU, 1 June 2026, rows f to h: Ph.D. withdrawal "with the approval of the Head of the Department". 100% on or before the last date of the Phase, 50% on or before 15 days after, then nothing [full text, scan viewed] — [DU rules](https://www.du.ac.in/uploads/2026/01062026-notice-fee-refund.pdf) (our saved copy: evidence/inputs/du_refund_rules.pdf)
- Last dates for Phase I: [25 November](https://www.du.ac.in/uploads/new-web/17112026_Extension-of-lastdate-of-admission-to-PhD-Programme.pdf), then [10 December](https://admission.uod.ac.in/userfiles/downloads/2026/26112026_Extension-LastDate.pdf) (image only, read by eye), then [20 December "for few departments"](https://admission.uod.ac.in/userfiles/downloads/15122026_Extension_Notice.pdf). The last one says students "may contact their respective departments" [full text]
- UGC 2018, clause 4.1.3: 100% if 15 days or more before, 90% less than 15 days before, 80% 15 days or less after, 50% more than 15 and up to 30 days after, 0% later. The clock is when notice of withdrawal "is **received in the HEI**" [full text, viewed] — [UGC 2018](https://www.ugc.gov.in/pdfnews/5437737_UGC-Notice-reg-Fees-refund-Eng.pdf)
- UGC's 2024 letter sends admission schedules running past 31 October to that table. The October 2025 letter keeps the policy in force until replaced [full text] — [UGC letters](https://www.ugc.gov.in/pdfnews/1857727_Fee-Refund-Policy-2025-26.pdf)

**Table 1. Refund by withdrawal date (our calculation, run in code)**

| Last date that applies | DU 100% | DU 50% | DU 0% | UGC 90% | UGC 80% | UGC 50% | UGC 0% |
|---|---|---|---|---|---|---|---|
| 25 Nov (replaced) | to 25 Nov | 26 Nov to 10 Dec | from 11 Dec | 11 to 24 Nov | 26 Nov to 10 Dec | 11 to 25 Dec | from 26 Dec |
| 10 Dec | to 10 Dec | 11 to 25 Dec | from 26 Dec | 26 Nov to 9 Dec | 11 to 25 Dec | 26 Dec to 9 Jan | from 10 Jan |
| 20 Dec (few departments) | to 20 Dec | 21 Dec to 4 Jan | from 5 Jan | 6 to 19 Dec | 21 Dec to 4 Jan | 5 to 19 Jan | from 20 Jan |

UGC's 100% row ends on 10 November, 25 November and 5 December for the three dates in turn. The UGC table does not cover the last date itself (point 2 below).

**Table 2. Two example days**

| Withdrawal | Department not extended (10 Dec) | Department extended (20 Dec) |
|---|---|---|
| 18 December | DU 50%, UGC 80% (8 days after) | DU 100%, UGC 90% (2 days before) |
| 29 December (today) | DU 0%, UGC 50% (19 days after) | DU 50%, UGC 80% (9 days after) |

The merged report's section 2 figures are **confirmed**, including 23 days after 25 November (DU 0%, UGC 50%).

**When the department question matters under DU's rule**
- 11 to 20 December: 50% or 100%
- 21 to 25 December: **no difference**, 50% either way
- 26 December to 4 January: 0% or 50%
- From 5 January: no difference, 0%

**New points the merged report lacks**
1. **Approval date.** DU's rows mention Head of Department approval and do not say whether the request date or approval date counts. Someone who applied on 25 December and was approved on 28 December could be at 50% or 0%. UGC's table uses the date notice is received.
2. **A hole in the UGC table.** It covers days before and days after, but not a withdrawal **on** the last date. DU does cover that day (100%). A flip table must show "not stated", not guess.
3. **The higher rule is not always better.** DU pays 100% against UGC's 90% in the 14 days before the last date.
4. UGC allows a deduction of up to 5% (maximum Rs 5,000) only in the 100% row.

**Status of the UGC rule**

| Test | Finding |
|---|---|
| Applies to this student? | Text covers "Research Programs" of section 2(f) universities. DU appears to fall within that |
| Binding? | It claims "regulatory force" and "mandatory compliance", under sections 12(d) and 12(j). We found no court ruling testing it |
| Floor or exact rule? | It says institutions "shall follow" the five tiers. It never calls itself a floor |
| In force on 18 December 2026? | By its own words yes, until replaced. But the letters print 2024 and 2025 cut-off dates, so carrying them to 2026-27 is a reading. We found no 2026-27 UGC circular. One university says it follows the 2025-26 policy meanwhile [snippet] — [GSV](https://gsv.ac.in/wp-content/uploads/2026/08/GSV_Withdrawal-and-Fee-Refund-Policy-2026-27.pdf) |

### Inferences: when a flip table misleads
- It mixes three kinds of row. **You choose** (withdrawal date), **you must find out** (department covered) and **the rules disagree** (DU or UGC) need separate treatment.
- It shows dates already gone as if they were options.
- It looks complete while an unlisted fact (approval) can also flip the answer.
- It rests on a replaced date. A perfect table built on 25 November is wrong in every row.
- It invites waiting until the last safe day. Show a "do it by" day earlier than the boundary.
- It could tempt someone to misstate a fact. Label found facts "ask", never "choose".

### Gaps
Whether refunds follow the extended date is our reading. DU has not said so in anything we opened.

## 4. Do people go to the wrong body, and does signposting help?

### Takeaway
Yes, in large numbers. Mostly they go **too early**; a clearly wrong body is less common in these figures. Good evidence that routing tools improve outcomes for users is thin.

### Cited Findings

| Body and year | Base | Too early | Wrong body or outside remit | Too late |
|---|---|---|---|---|
| RBI central intake, 2025-26 | 9,46,600 closed as not admissible, **89.09%** of those processed | **45.54%** of these | Unclear. 28.51% were "addressed to other authorities and not directly to the Ombudsman", which can include mail where RBI was only copied. **Do not quote as wrong-body errors** | not extracted |
| RBI Ombudsman offices, 2025-26 | 3,77,001 disposed; 1,61,212 not admissible (42.76%) | 51,398, or 31.88% of these | 4.46% of these outside RBI's remit | not extracted |
| UK student adjudicator (OIA), 2025 | 20% of complaints not eligible (16% in 2024) | **70% of these**, so about 14% of all (calculation) | not given | not given |
| UK Parliamentary and Health Ombudsman, 2025-26 | 41,109 decisions | 27,778 "not ready for us", **67.6%** (calculation). The report defines this as having come "too soon" | 3,584 outside remit, 8.7% (calculation; matches the 14% fall in its text) | table layout unclear in our copy |

Sources [full text, relevant parts]: [RBI annual report](https://rbi.org.in/scripts/PublicationsView.aspx?id=24129), [OIA 2025](https://www.oiahe.org.uk/media/xfljp10u/oia-annual-report-2025.pdf), [PHSO 2025-26](https://assets.publishing.service.gov.uk/media/6a57943131fb6daf31413738/The_Ombudsman_s_annual_report_and_accounts_2025_to_2026.pdf)

- Against a simple reading: OIA says most early complainants **had** started the internal process and felt they had waited too long. They needed "how long must I wait", not "where do I go" (same OIA report; the last sentence is our inference).

**Tools and measured results**

| Tool | Measured | Not measured |
|---|---|---|
| Civil Resolution Tribunal Solution Explorer (Canada): questions, then options, templates and the right form | 35,146 uses in 2024-25; 298,494 in total [full text, relevant parts] — [CRT report](https://civilresolutionbc.ca/wp-content/uploads/CRT-Annual-Report-2024-2025.pdf) | Whether people reached the right place |
| Justice Connect sorter (Australia, evaluated May 2019), up to 7 questions | Screens out about 65% of users as clearly ineligible; reports 22 to 44% efficiency gains; 78 survey replies [full text, relevant parts] — [interim evaluation](https://justiceconnect.org.au/wp-content/uploads/2026/01/Justice-Connect-Intake-Interim-Evaluation.pdf) | User outcomes. Self-reported |
| FETCH, AI legal referral (US) | 419 real queries: right category in top two **97.37%**, "slightly above GPT-5" [abstract] — [Steenhuis 2025](https://consensus.app/papers/details/w:38ddf1e0-a035-41b1-836c-82fff2b12570/?utm_source=claude_desktop) | Deadlines, contacts, outcomes |
| US legal aid portals | Evaluators say user outcomes are unknown and hard to measure [snippet] — [Pew](https://www.pewtrusts.org/-/media/assets/2022/09/national_evaluation-summary-report_final.pdf) | |
| Administrative justice map (UK) | Interactive picture of redress paths, a close visual relative of features A and C [abstract] — [Roberts et al. 2021](https://consensus.app/papers/details/w:2c15da46-4d6b-4da8-a574-cf04dcf28b1a/?utm_source=claude_desktop) | We saw no outcome result |
| CPGRAMS and the National Consumer Helpline (India) | See the earlier note who_replies_and_routing.md: about 44% of people reached for central ministries were resolved and satisfied; the helpline publishes successes only | |
| UGC fee refund cell | Over 4,250 complaints resolved, Rs 25.51 crore refunded; no date or total received [snippet] — [Careers360](https://news.careers360.com/ugcs-fee-nivaran-cell-resolves-over-4250-complaints-refunds-rs-2551-crore-students) | Success rate |

### Gaps
- No e-Samadhan totals and no national count of missed student appeal windows found (one search this round, two earlier).
- Rechtwijzer results were not found in one search.
- FETCH sorts the *type of legal problem*, not the right appeal body.

## 5. People who lost out by going to the wrong body or missing a window

### Takeaway
Five documented cases. The first is an Indian admission refund, almost our exact scenario.

### Cited Findings
1. **Wrong forum, Indian college refund (Anupama College of Engineering, Supreme Court, Civil Appeals 17802 and 17803 of 2017).** A student paid, withdrew within a week and before the last date of admission. The District Consumer Forum ordered a refund of Rs 5,000 plus 7% interest. The Supreme Court set the consumer orders aside: admission and fee matters "cannot be entertained by the Consumer Forum" [full text of the later order that quotes it, paras 27 and 28] — [NCDRC, Manu Solanki](https://nios.ac.in/media/documents/notification/yr2025/Misc/ManuSolanki_judgement.pdf)
2. **Wrong forum, Indian medical students (Manu Solanki v Vinayaka Mission University, NCDRC, 20 January 2020).** Students said they were misled about recognition of their MBBS. Complaints filed in 2012 were dismissed as "not maintainable" in 2020 (same document; it dates them 2012 in para 53 but 2017 in para 1). Their appeal was admitted by the Supreme Court [snippet] — [Tribune](https://www.tribuneindia.com/news/nation/sc-to-examine-whether-educational-institutions-come-under-consumer-protection-act-159117). We found no final ruling, so **the law is unsettled**. The order excludes coaching institutes from its bar.
3. **Waited for the internal appeal (Dunlop v Co-operative Group, UK, reasons 24 July 2026).** Dismissed on 29 May 2024, he pursued an internal appeal decided in September. The three-month tribunal limit had run. The judge: "entirely understandable but, unfortunately, does not extend the statutory deadline" [full text] — [judgment](https://assets.publishing.service.gov.uk/media/6a6774cb0fc317ee5d5ab79a/Mr_J._Dunlop_v_The_Co-operative_Group_Limited_6016213_2024_Full_Reasons.pdf)
4. **Missed the window, then got bad advice (Nwana v Accomplish Group, UK, 2 January 2025).** He did not know the limit, which passed on 6 March 2024. On 21 March he was "advised (incorrectly)" that he had an extra month. That advice did not cause the first miss, but the tribunal said it did not excuse the further delay either. Claim dismissed, 5 weeks and 3 days late [full text, relevant parts] — [judgment](https://assets.publishing.service.gov.uk/media/679b8e436bb4c44f0805e804/Mr_V_Nwana_v_Accomplish_Group_LTD_-_1304293.2024_-_Judgment.pdf)
5. **Given a wrong deadline by a judge (Bowles v Russell, US Supreme Court, 2007).** The order said 17 days; the law allowed 14. He filed within the 17 and lost, 5 to 4 [snippet] — [Justia](https://supreme.justia.com/cases/federal/us/551/205)

Counterweight: courts sometimes forgive good-faith time in the wrong forum. India's Supreme Court did in *Purni Devi v Babu Ram* [snippet] — [JSA](https://jsalaw.com/wp-content/uploads/2024/06/JSA-Prism-Dispute-Resolution-June-2024-Purni-Devi.Final0138.pdf). So write "may be lost", not "will be lost".

### Inferences
- Case 5 shows the biggest product risk: **a confident wrong deadline can cost someone the case.** Case 4 adds that bad advice may be no excuse.
- "Exhaust the internal step first" is right for the UGC Ombudsperson and the OIA, and wrong for a UK employment tribunal. The rule must be stored for each body.

## 6. Feature C: settlers, the routing rule and a worked Indian route

### Takeaway
Route by the **type of question**, not by the institution. Sending "is my department covered?" to an ombudsperson would itself be the wrong-body mistake.

### Taxonomy (our design; the Indian examples use the sources below)

| Settler | Settles | Example here | Do not send |
|---|---|---|---|
| 1. The named office | A missing fact | The department, named in the 15 December notice | A legal dispute |
| 2. The issuer | What its own notice means | DU Admission Branch | A complaint against itself, if a review body exists |
| 3. Internal review | "You applied your rule wrongly" or "your rule falls below UGC's" | Student Grievance Redressal Committee (SGRC) | A simple question |
| 4. Ombudsperson | Appeal from step 3 | DU Ombudsperson | A first complaint |
| 5. Regulator | Non-compliance by the institution | UGC, through e-Samadhan | A quick personal ruling |
| 6. Record route | "Show me the document" | RTI request | "What does it mean?" |
| 7. Court | A binding ruling | High Court, with a lawyer | Anything steps 1 to 4 can still fix |

**Routing rule**
1. Does the open question change this person's answer today? If no, do not route.
2. Missing fact: go to the named office, else the issuer.
3. Two rules disagree, or the office refused: go to internal review, quoting both clauses.
4. Refused there, or no decision in time: go to the appeal body. Check its window first.
5. Before any "wait", look for a clock already running elsewhere. If there is one, show both.
6. If the body, window or contact is not verified, say so and show no date.

### Worked route: DU Ph.D. refund
UGC's 2023 rules [full text]: [Gazette copy](https://thc.nic.in/Central%20Governmental%20Regulations/University%20Grant%20Commission%20(Redressal%20of%20Grievances%20of%20Students)%20Regulations,%202023.pdf)

| Step | Who | Time limit | Source |
|---|---|---|---|
| 0 | Send the written withdrawal now; keep proof of receipt | Next DU boundary is **4 January** if the department was extended | Table 1 |
| 1 | Department: "Was our last date 10 or 20 December?" and "Which date counts, request or approval?" | None found | 15 December notice |
| 2 | Refund claim to the university | UGC: refund within **15 days** of a written application | UGC 2018, 4.1.5 |
| 3 | SGRC, through [DU's grievance form](https://app.uod.ac.in/sgr). DU has a separate **SGRC for admissions** | Institution passes it on within **15 days**; report "preferably" within **15 working days** | Regs 8(ii), 5(viii); [DU, 29 May 2023](https://www.du.ac.in/uploads/new-web/31052023_sgrc-notification-2023-rep.pdf) |
| 4 | [DU Ombudsperson](https://www.du.ac.in/index.php?page=ombudsperson), ombudsperson@du.ac.in, reappointed for three years from 25 April 2026 ([notice](https://www.du.ac.in/uploads/2026/072026_Ombudsperson.jpeg)) | **Student has 15 days from receiving the SGRC decision.** Then up to 30 days | Regs 5(ix), 7(i), 7(iv) |
| 5 | UGC e-Samadhan | 20 working days for student grievances | [UGC charter](https://www.ugc.gov.in/Home/CitizenCharter) [read in part] |

- Best fit is grievance xviii: action "contrary to the regulations and/or guidelines" of UGC. Grievance xiii covers refund delay or denial, but only for a student who withdraws "within the time mentioned in the prospectus, subject to guidelines". A student outside DU's window may not fit it.
- DU's online form lists categories such as Examination and Fellowship. We saw no refund or admissions option, only "Any Other", and have not confirmed that it reaches the admissions SGRC.
- The Ombudsperson hears appeals "only after the student has availed all other remedies" under the rules (7(i)). If the SGRC does not decide in time, the case "may be referred" by the **university** (8(v)). The rules give the student no clear way up after silence. The app should say so.
- The Ombudsperson may recommend action over a false or frivolous complaint (8(x)).
- In the 2023 list the admissions SGRC is **chaired by the Dean of Admissions**, the office that signs these notices. Terms are two years, so membership has probably changed. We did not find a newer list.
- Do not send a college refund to a consumer forum without advice (cases 1 and 2).

### Gaps
- No outcome data for DU's SGRC or Ombudsperson found.
- Whether e-Samadhan needs the SGRC first is not stated in the part we read.
- Court time limits were not researched.

## 7. The 2.5 test: could one sentence to a free chatbot do it?

### Takeaway
**The file's claim is wrong.** B needs the rule text, the right dates and arithmetic. C needs a current list of bodies, windows and contacts. Neither needs a stored authority chain. A chat can also search and build such a chain when asked.

### Cited Findings
**Our own 25 December test** (one run per app, same detailed prompt, which asked for later notices, the refund, what is unclear and whom to ask; it never asked for a flip table) [full text, evidence/responses/t3_du_strong_*.md]:

| | Claude app | ChatGPT | Gemini |
|---|---|---|---|
| Flip table | **Yes, unasked, arithmetic right**: last date 18 Dec or later 100%; 3 to 17 Dec 50%; 2 Dec or earlier 0%. **Inputs unverified**: it could not read the scanned DU rules or the second extension, used a news report, and noted a conflicting 30-day summary | Two cases, 100% or 0%. Missed 10 December, so **missed 50%, the answer for departments not extended** | No |
| Request or approval date | Raised | Raised | Raised |
| UGC table | Listed all the slabs, and said 50% could be argued up to 30 days after. Did not apply the 80% slab | No | No |
| Whom to ask first | Department, then Admission Branch | Same, plus Finance | Admissions desk and department |
| SGRC, Ombudsperson or appeal window | **Not mentioned** | **Not mentioned** | **Not mentioned** |

The plain prompt in that test never mentioned withdrawal or refunds, so it says nothing about B.

**Outside evidence on advice quality**
- Which?, September 2025: 6 tools, 40 questions, 228 answers. Scores 55 to 71 out of 100 (ChatGPT 64, Gemini 69). Gemini did not advise getting legal advice before small claims court. Its page has no ombudsman or deadline example [read through an extraction tool] — [Which?](https://www.which.co.uk/policy-and-insight/article/chatgpt-and-gemini-among-ai-tools-giving-risky-consumer-advice-which-finds-aBnBP0l2CE0T)
- LexKairos, 2026: even the best of eight models had notable limits on "complex reasoning in time limits" in Chinese law. Preprint [abstract] — [LexKairos](https://consensus.app/papers/details/w:a2978137-acc1-4f27-9f5e-2f7ee36082b4/?utm_source=claude_desktop)
- Colombian law, 1,042 items, 15 models: free-text correctness never above 0.45; only about half of cited norms correct. Preprint [abstract] — [Manrique et al. 2026](https://consensus.app/papers/details/w:2738fbb7-8116-4a98-9114-b081690927b9/?utm_source=claude_desktop)
- Pointing the other way: FETCH's 97% is only "slightly above GPT-5". Plain referral by topic is close to solved.

### Inferences

| | One sentence that gets it | What a chat still lacks by default | Verdict |
|---|---|---|---|
| A, chain view | "List every official document on this refund, highest authority first, and say where they disagree." Not tested here | Checked links and dates, same result each time | Passes only as a maintained record |
| B, flip panel | "Show how my refund changes with each possible last date and withdrawal date." | Correct inputs: Claude could not read the scans and ChatGPT lost a branch. That, not the table, is the gap | **Fails the file's test** |
| C, router | "Who do I appeal to if DU refuses, and by when?" **Not tested** | Checked contacts, a clock that starts when the decision arrives, a reminder | **Unproven. Strongest of the three** |

"Not mentioned" is not "cannot". The prompt asked whom to ask, not where to appeal. What is left is ordinary product work: reading the scanned originals, on by default, checked inputs, exact dates, tracked clocks. Say that, not "a chat cannot".

### Gaps
No study found that directly scores assistants on appeal body plus deadline. **Cheapest next test:** ask three free apps the C sentence, three times each, and score body, order, 15-day window and contact against section 6.

## 8. Best version of each feature

### Takeaway
B is one small panel inside the answer. C is one line with a clock. Join them: **ask only when the answer flips.**

### Inferences (our design)

**B. "What would change this"**
- At most three rows, as date ranges, today's row marked, past dates greyed out.
- Three labels: *You choose*, *You need to find out*, *The rules disagree*.
- One line underneath: "Not settled by the documents: whether the approval date counts."
- Computed by code, with the source clause on each row. Hide it when nothing flips.

> **If you withdraw today, 29 December**
> You need to find out: department not extended, DU rule gives **0%**. Extended to 20 December, **50%**, until 4 January.
> The rules disagree: the UGC table shows 50% or 80% for the same two cases.
> Not stated: whether the date you apply or the date your Head approves counts.

**C. "Who can settle this"**
- One next step, not a map: who, what to send, by when, what comes after.
- Two clocks: how long they have, and how long you have.
- Every contact shows its source and the date checked. No verified window, no date.
- Start with DU refunds, then add one university at a time.

| | B | C |
|---|---|---|
| (a) Claim it allows | "We show which facts change your result, and the exact dates it changes." | "We send you to the body that can decide this, in the right order, with your own deadline." |
| (b) What would falsify it | 40 students, half with the panel, half with the plain answer. Fails if the panel group is not better at stating the refund for a changed date and picking the right next action. Also fails if any boundary is wrong on 30 hand-worked cases, or if people trust a planted wrong date more | 30 scenarios marked by someone who knows the rules. Fails if a free chatbot with the C sentence matches it on body, order and window, or if any stated deadline is wrong |
| (c) Closest prior art | Zuurmond 2023 "what if"; VanNostrand 2024 regions; the Claude app's own table | CRT Solution Explorer; Justice Connect sorter; FETCH; Roberts 2021 map |

Sample sizes and pass marks are our choice, not from a power calculation.

### Gaps
Neither feature has been shown to a student, as far as the project notes say.

## 9. Checks on the user's file, workstream 2

| Statement in the file | Result |
|---|---|
| B "makes the agent feel like a reasoner" | Supported as a *feeling*. Studies show more liking and trust than understanding |
| B is "stronger" than "what your paper leaves out" | NOT ESTABLISHED. No comparison found |
| The settler "is often not the issuer" | Partly. For a missing fact it usually is the issuer or a named office. In the data, people more often skip the issuer too early |
| An email that contradicts a clear bulletin may not protect the student | Weakly consistent with case 5 (US court order). No Indian test found here |
| A, B and C pass the chatbot test because they need a stored authority chain | **WRONG** for B, by our own test. Wrong reason for C |
| Stanford preprint, H2G-RAG, World Bank design | Not checked here; other notes cover them |

---
Consensus message, copied word for word:

Upgrade to Consensus Pro to include more data like study design and key takeaways for every result.: https://consensus.app/pricing/?utm_source=claude_desktop
