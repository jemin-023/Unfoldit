# How often Indian public notices for students change, and who gets hurt

Date of work: 28 December 2026. Row by row data: `notice_changes_table.csv` (44 rows, issuer links). Rules fixed before counting: `notice_changes_protocol.md` (SHA-256 begins dd973740) and `notice_changes_protocol_amendment.md` (f1e3240b), both written before any row was coded.

## What share of cycles changed at least once, and how fast?

### Takeaway
Of 43 large student cycles held in 2026, **at least 24 (56%) officially changed a key date after first publication, on issuer evidence; 31 (72%) if news and mixed evidence are added.** 6 showed no change, 2 are still open with none so far, 4 are unknown. In 11 of the 15 cycles we could date, the first extension came on the deadline day or after it.

### Cited Findings
**The count (original, one coder)**

| | Cycles | Share of 43 |
|---|---|---|
| Changed at least once, all evidence | 31 | 72% |
| **of which the change is shown by an issuer document or page (O)** | **24** | **56%** |
| of which new value on issuer page, old value from an indexed copy, news or a college notice (M) | 3 | 7% |
| of which news only (N) | 4 | 9% |
| No change found, after reading issuer pages | 6 | 14% |
| Still open, none so far | 2 | 5% |
| Unknown | 4 | 9% |
| Not held (SSC MTS 2026, left out of the 43) | 1 | |

- Three O rows (WBJEE, IGNOU, NMMSS) have an issuer notice announcing the extension, but the old date comes from news.
- Range using all evidence: 72% if every unknown was unchanged; 81% (35 of 43) if every unknown changed.
- Cleanest subset, the 18 cycles of the four national bodies whose notice lists were read (NTA, SSC, UPSC, IBPS): 11 changed (61%), 5 unchanged, 2 open.
- By issuer: NTA 8 of 9, SSC 2 of 3, UPSC 1 of 4, IBPS 0 of 2. [NTA notice archive](https://nta.ac.in/NoticeBoardArchive), [SSC](https://ssc.gov.in), [UPSC exam pages](https://www.upsc.gov.in/active-examinations/), [IBPS PO XVI](https://www.ibps.in/index.php/management-trainees-xvi/)
- 15 of the 31 changed more than once. IGNOU's July 2026 deadline moved at least 6 times, from [31 July](http://rchyderabad.ignou.ac.in/news/detail/1/Extension_of_Last_Date_for_Fresh_Admissions_of_July_2026_till_31_07_2026-673) to [13 October](https://www.ignou.ac.in/pages/6).
- NMMSS moved to [30 September](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2305633), [31 October](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2317657), [15 November](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2330936), and the portal now shows [31 December](https://scholarships.gov.in/All-Scholarships).

**Timing**
- Days from first notice to first change, for the 16 cycles where both are dated: median 26.5, range 10 to 53. This mostly reflects how long application windows are.
- In 15 cycles both the old deadline and the first extension notice are dated on issuer documents. In **9 the extension was issued on the deadline day itself, in 2 after it had passed**, and in 4 before it (1, 1, 3 and 10 days).
- Same day examples: [UGC NET, 20 May](https://nta.ac.in/Download/Notice/Notice_20260520174345.pdf), [CUET UG, 30 January](https://nta.ac.in/Download/Notice/Notice_20260130182928.pdf), [KEAM, 31 January](https://cee.kerala.gov.in/keam2026/noti_view/7/Upload1), [JNU, 22 July](https://www.jnu.ac.in/sites/default/files/admission/Notice_extension_of_UG-COP_Prog.pdf).

**Closed did not mean closed**
- Four cycles shut and then re-opened briefly: [JEE Main Session 2](https://nta.ac.in/Download/Notice/Notice_20260312130354.pdf) (closed 25 February, open again 12 to 13 March), [CUET UG](https://nta.ac.in/Download/Notice/Notice_20260223124456.pdf) (23 to 26 February), [SSC CGL](https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/CGLE_Reopen_23062026.pdf) (23 to 25 June) and MHT CET (19 to 20 March).
- MHT CET's notice of 20 February was titled ["Final Extension"](https://cetcell.mahacet.org/wp-content/uploads/2023/12/CET-Registration-Final-Extenstion-Notice_-MHT-CET-2026-.pdf). It re-opened a month later [with a Rs 500 late fee](https://cetcell.mahacet.org/wp-content/uploads/2023/12/CET-Registration-Notice_-MHT-CET-2026-final-with-late-fees-17-03-2026.pdf).

**Method, so it can be repeated**
1. 44 named cycles, 2026 edition, listed before looking anything up: 14 national entrance tests, 10 recruitment exams, 8 state entrance tests, 6 central scholarships, 6 universities.
2. Counted: a later official notice altering an already stated application or fee deadline, exam date, fee, eligibility or required document rule, or seat number.
3. Not counted: anything first called tentative or indicative, correction windows, admit card, answer key, result and counselling dates, single centre re-tests.
4. "No change" needed issuer pages read across the cycle. Failing to find a change by search alone was coded unknown.
5. Scanned notices were read with optical character recognition; every date used was checked in the notice text.

### Inferences
- A safe line: "We checked 43 large Indian exam, admission and scholarship cycles of 2026. At least 24 officially changed a key date after publishing it, and 31 if we include news reports." Say "large national and state cycles", not "Indian public notices".
- What the rule leaves out: counting tentative values would add IBPS PO (indicative vacancies [6,715](https://www.ibps.in/wp-content/uploads/Detailed-Notification_CRP-PO-XVI_Final_V1_30.06.2026.pdf) rising to [8,302](https://www.ibps.in/wp-content/uploads/Annexure-I_PO_Updated-on-24.12.2026.pdf)) and IBPS CSA, SSC CHSL (proposed start 30 November became 3 December), and Engineering Services (the UPSC [calendar](https://www.upsc.gov.in/uploads/2026/03/Annual-Calendar-2026-E.pdf) gave a 7 October close, the notice 16 October).

**Deviations from the written protocol**
- The code M (new value on the issuer page, old value from elsewhere) was added during coding. It is kept out of the headline.
- UPSC's calendar says its dates are "liable to alteration". We treated that as tentative, though the protocol did not name that wording.
- Delhi University was first coded "no change" for the main CSAS process only. A review step found its [B.Tech registration](https://admission.uod.ac.in/userfiles/downloads/2026/15062026_BTech_Extension.pdf) was extended, so it is now "changed". AMU and Delhi University both count on the strength of some courses only.

### Gaps
- Unknown: NEET PG and GPAT (the issuer site refused automated access), PMSSS, PM YASASVI Top Class College.
- **Bias towards more changes:** a change is easier to prove than its absence; these are big, much watched cycles; NTA supplies 9 rows and tends to extend; the author knew in general that extensions are common.
- **Bias towards fewer changes:** issuers overwrite or remove notices. CLAT's [extension notice](https://consortiumofnlus.ac.in/clat-2026/notifications/Deadline-Extension-Notification.pdf) now returns 404, JEE Advanced and GUJCET show only 2027, and the scholarship portal changes the date in place without saying so. Fee and eligibility rules were not compared line by line, so rule changes are probably undercounted.
- One coder, one day, no independent second coder. A review of the coding changed four rows (Delhi University, OJEE, CUET UG, JEE Main). The sample is a chosen list, not a random sample, so no margin of error applies.

## What share of changes would hurt someone who acted on the first version?

### Takeaway
Few. Of at least 59 changes counted, 50 (85%) were extensions or re-openings, safe for anyone who applied on time. Three cycles (7%) had a change that could trap someone holding the first version: one earlier exam date and two new document steps, one of them not fully checked. This is evidence against pitching the idea as "old notices make you miss deadlines".

### Cited Findings
- By cycle (31 changed; a cycle can be in several rows):

| Effect on someone using the first version | Cycles |
|---|---|
| Deadline extended or re-opened | 29 |
| Exam moved later, or cancelled and held again | 3 |
| Exam moved **earlier** | 1 |
| New document step added after applications closed | 2 (CUET UG; JEE Main likely) |
| Eligibility loosened or fee refunded | 1 (OJEE) |
| Higher fee or stricter eligibility found | 0 |

- **Earlier exam:** on 22 May 2026 SSC moved the GD Constable exam of 28 May [one day earlier, to 27 May](https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/notice_ctgd_22052026.pdf), giving 5 days' notice. We found no report of candidates missing it.
- **Same holiday, opposite change:** the cause was a revised Bakrid holiday. NTA answered the same order by [postponing](https://nta.ac.in/Download/Notice/Notice_20260524180310.pdf) its 28 May CUET papers to [31 May and 6 to 7 June](https://nta.ac.in/Download/Notice/Notice_20260527195858.pdf). A student could not have guessed the direction.
- NEET UG was held on 3 May, [cancelled on 12 May](https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/05/202605122066418251.pdf) and [held again on 21 June](https://nta.ac.in/Download/Notice/Notice_20260516152513.pdf). NTA put registrations at about [22.79 lakh](https://nta.ac.in/Download/Notice/Notice_20260502215114.pdf). This was front page news, so it is a weak case for a new tool.
- AMU moved a test from 1 to 5 May with 5 days' notice and said admit cards printed with the old date [stay valid](https://www.amucontrollerexams.com/page/view/test-date-of-bachelor-diploma-in-allied-healthcare-brtt-has-been-revised-1777175202). The paper in the student's hand was officially valid and showed the wrong day.
- **New step after applying:** on 7 April NTA told some CUET applicants, whose live photo did not match Aadhaar records, to upload an attested photo certificate [by 10 April](https://nta.ac.in/Download/Notice/Notice_20260407133038.pdf), later [16 April](https://nta.ac.in/Download/Notice/Notice_20260414164445.pdf), and to bring a printed copy to the exam. We searched the [CUET bulletin](https://cdnbbsr.s3waas.gov.in/s3d1a21da7bca4abff8b0b61b87597de73/uploads/2026/01/202601031633478370.pdf) and found no such step. JEE Main had [the same step](https://nta.ac.in/Download/Notice/Notice_20260102173857.pdf); its bulletin was not checked. Affected applicants were also sent a link by email.
- **A change that helped:** two days before its deadline OJEE [widened its M.Tech eligibility table](https://cdnbbsr.s3waas.gov.in/s36832a7b24bc06775d02b7406880b93fc/uploads/2026/03/20260320367786451.pdf) to more degrees, for example 23 listed for computer science against about 12 before. Someone who had read the first table could wrongly think they were not eligible.

### Inferences
- The larger loss is the opposite of the expected one: a person who sees an old "last date" gives up while the window is open or about to re-open. This is reasoning from the pattern; we found no measured count of such people.
- A new step added after applying is the trap a reminder cannot catch, because the first paper never mentioned it.
- Exam day changes are rarer but far more costly per person: 4 of 43 cycles (9%), all in 2026.
- Issuer pages can disagree with themselves. UPSC's Civil Services [notice PDF](https://www.upsc.gov.in/uploads/2026/05/Civil-Services-Preliminary-Examination-2026-Notice-E.pdf) still says 24 February while the [web page](https://www.upsc.gov.in/active-examinations/civil-services-preliminary-examination-2026/) says 27 February. BHU's [original page](https://admission.bhu.ac.in/en/notice/registration-for-undergraduate-admissions-2026/ckgr9qd2xdq1qkmud380paqh) still says 25 July, its [later schedule](https://storage.bhu.ac.in/strapi-media/uploads/Tentative_Sechedule_for_UG_9b641b8b32.pdf) 27 July. A tool that trusts one official document can be wrong.

### Gaps
- The 59 is a minimum; some issuers made changes we could not date.
- Effects are coded from the notice, not from what applicants actually did.

## Which types of notice change most?

### Takeaway
Application deadlines, by a wide margin. Entrance tests and universities changed most; UPSC and IBPS recruitment changed least.

### Cited Findings
| Group | Held | Changed | No change | Open | Unknown |
|---|---|---|---|---|---|
| National entrance tests | 14 | 11 | 1 | 0 | 2 |
| Recruitment exams | 9 | 3 | 4 | 2 | 0 |
| State entrance tests | 8 | 7 | 1 | 0 | 0 |
| Central scholarships | 6 | 4 | 0 | 0 | 2 |
| Universities | 6 | 6 | 0 | 0 | 0 |

- By field: application deadline 29 of 43 cycles (67%); exam date 4 of 43 (9%); new document step 2 of 43; eligibility or fee 1 of 43 (loosened); seats and vacancies changed at IBPS but were labelled indicative.
- Some issuers hold their dates. SSC warned GD applicants that [no extension would be given](https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_23122025.pdf), and none was found. Telangana's [final date table](https://eapcet.tgche.ac.in/TGEAPCET/EAPCET_Dates.aspx) matches its [first notification](https://eapcet.tgche.ac.in/TGEAPCET/Doc2026/Paper%20Notification%20of%20TG%20EAPCET%20-%202026.pdf).

### Inferences
- Groups are small (6 to 14), so treat the ranking as a hint. NTA's habits drive the first row.

### Gaps
- School boards, state scholarships, private universities and local offices were not sampled.

## What is the best supported evidence of real harm in India?

### Takeaway
Documented cases exist, but we found no Indian figure for how many people are hurt by outdated notices. The evidence that supports an "outdated notice" idea is thin: only BITSAT 2026, from education news, shows people acting on a superseded document. The best documented case is a Delhi High Court judgment where a student missed a later notice and lost.

### Cited Findings
**(a) Missed or were caught out by a later notice or change (the only tier that supports an "outdated notice" idea)**
- **Hitesh Kumar v University of Delhi, 9 October 2025.** An LL.M. applicant watched the "PG Admission" tab, where he said 21 earlier notices had appeared. The Spot Round III notice was only on the home page. He said he had 167 marks against a minimum of 158 "in the third round of counselling". The court dismissed his petition: a duty lay on him ["to remain vigilant"](https://delhihighcourt.nic.in/app/showFileJudgment/59309102025CW137592025_191904.pdf) and check every place. The judge also relied on his late filing and the full seats. He missed a new notice; he did not rely on a superseded one.
- **BITSAT, April 2026.** Admit cards were issued and withdrawn on 10 April and re-issued on 11 April. Some students came on the old date and [were refused entry](https://news.kollegeapply.com/news/bitsat-2026-admit-card-confusion-hits-students-at-centres). An [absentee slot](https://news.careers360.com/bitsat-2026-absentee-slot-admit-card-released-download-hall-ticket-bits-pilani-exam-date-april-19) followed on 19 April. Education news only, no number of students, and no BITS statement seen.
- **Meghalaya High Court, 2026 (WP(C) 8 of 2026).** An institute refused a first ranked homeopathy applicant because admissions had ended on 22 December 2025. Five days later the national regulator extended the date to 23 January 2026. The court [ordered his admission](https://www.livelaw.in/high-court/meghalaya-high-court/meghalaya-high-court-directs-homeopathy-institute-admit-candidate-denied-delay-reporting-543618) for the next session. The original trigger was arriving two minutes late, not the notice.

**(b) Missed a deadline that had not changed (does not support the idea directly)**
- **Atul Kumar, Supreme Court, 30 September 2024.** A student lost an IIT Dhanbad seat when a Rs 17,500 payment was not completed by 5 pm; the court [ordered his admission](https://api.sci.gov.in/supremecourt/2024/43463/43463_2024_1_61_56159_Judgement_30-Sep-2024.pdf). He knew the deadline.
- **Calcutta High Court, 2026.** A rural applicant said a teacher recruitment notice was published only online and he learned of it ten months late. The court found it had also run in newspapers and [refused](https://www.livelaw.in/high-court/calcutta-high-court/calcutta-high-court-rejects-obc-candidates-plea-to-reopen-portal-for-primary-teacher-recruitment-application-556797).

**(c) Figures showing scale, not harm from old notices**
- Karnataka's CET had 287,909 registrations at [13 February](https://cetonline.karnataka.gov.in/keawebentry456/ugcet2026/ugcet_APL_EXT_13022026english.pdf) and 315,713 at [21 February](https://cetonline.karnataka.gov.in/keawebentry456/ugcet2026/ugcet_APP_21022026english.pdf), a rise of 27,804. The original close was 16 February, so some of these would have applied anyway.
- Maharashtra's CET Cell said its re-opening answered candidates, ["particularly those in rural areas"](https://cetcell.mahacet.org/wp-content/uploads/2023/12/CET-Registration-Notice_-MHT-CET-2026-final-with-late-fees-17-03-2026.pdf), who had missed the window. This is an issuer saying in writing that people miss it.
- NMMSS offers one lakh new scholarships a year. After two extensions, [90,483 fresh applications](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2330936) had come in by 30 October 2026. The ministry gives no reason, and applications can still arrive.

### Inferences
- Courts mostly put the duty to keep checking on the applicant. "You are expected to check every page, every day" is a sourced problem statement and stronger than any harm statistic we have.
- Pitch the need as: is this still the current version, has it been extended or moved, and has a new step been added? Do not pitch it as "students lose seats because deadlines come forward". We found one earlier exam date, and no earlier deadline, in 43 cycles.
- Free assistants can already set reminders, and nationally publicised changes (NEET, CUET) are easy for them. The quieter rows (AMU, OJEE, KEAM, scholarship portal) are a fairer test of a difference.

### Gaps
- **Not found: any Indian count of applicants harmed by relying on an outdated notice.** Queries tried: "Supreme Court OR High Court corrigendum website admission candidate missed revised date"; "High Court candidate not aware corrigendum uploaded on website"; "indiankanoon corrigendum last date admission was not aware"; "website-only notice counselling date preponed candidate missed admission"; "students reached exam centre wrong date rescheduled"; "exam preponed India 2026 students missed exam"; "High Court corrigendum published only on website candidates deprived". This does not show that none exists.
- **Not found: official totals of rejected or defective National Scholarship Portal applications for 2024 to 2026.** Queries: "Lok Sabha answer National Scholarship Portal applications rejected defective"; "Rajya Sabha OR Lok Sabha reply scholarship applications rejected pending verification"; "CAG report scholarship applications rejected pending". Two CAG chapters opened covered failed payments, not notices. sansad.in was not searched directly and no RTI reply was found.
- No SSC total for rejected applications was found.
