# Linkless supersession, hazard and hole detection

28 December 2026. Labels: [opened] source read; [abstract]; [snippet] search summary only; [own check] I read the notice or page myself; [inference].

**Verdicts**

| Idea | Verdict |
|---|---|
| Linking two notices with no stated link | Method is **not new** |
| "Latest notice wins" is wrong; a later notice is a **patch to some fields for some people** | **Best lead.** Real Indian case below |
| Hazard (chance a notice will change) | Method **not new**. Useful only for timing rechecks |
| Serial number holes | **Not new**, and unusable for most issuers checked |
| Old value mismatch as a hole detector (mine) | Useful integrity check, not a headline |

## 1. Who already infers replacement or partial amendment without a link?

### Takeaway
At least two systems link versions from content alone and report F1 above 0.9. The one I could read in full is built for whole revised documents, and its joining rule should reject a one-line corrigendum.

### Cited Findings
- **GVD** (September 2026) is the nearest prior work. It groups enterprise documents into version families with no stated link, then labels rule pairs as duplicate, contradiction, refinement or new. Family grouping F1 is 0.971 on 300 pairs, rule relations 0.94 on 500 pairs. Baselines on grouping: SBERT cosine 0.704, RETSim 0.943. [opened] — [arXiv 2609.17696](https://arxiv.org/pdf/2609.17696)
  - A document joins a family only if at least 75% of its rules match the old document **and** 75% of the old document's rules match it (equation 6). [opened]
  - It was tested on 61 full revisions and 20 re-uploads of English guidelines, with rules already checked by a person. The method section describes no use of dates, reader group or effective period; contradictions go to a human. [opened]
- **Contract amendments** (Song, 2021): F1 91% on 1,124 contract and amendment pairs in English and French, after OCR and entity extraction. [abstract] — [Consensus record](https://consensus.app/papers/details/w:29458166-24bf-48b2-b441-153148de1246/?utm_source=claude_code)
- **CARMA** (2026) is the nearest work on *scoped* amendments. In a synthetic simulation, when amendments are future-dated or narrowly scoped, a graph with correct links recovers every clause, while a recency rule reaches only 54 to 85%. The graph's advantage disappears once link and date errors pass 5 to 23%. [abstract] — [Consensus record](https://consensus.app/papers/details/w:6f8a8949-84b5-4b25-89b8-5ab9282bca8a/?utm_source=claude_code)
- **Controlling Authority Retrieval** (2026): search by scope, not similarity. Dense search found the full current set for 17.2% of overruled US cases; the two-stage method 92.6%. [abstract] — [Consensus record](https://consensus.app/papers/details/w:ca935d15-5cf7-4a37-84e5-90fbb9328a2a/?utm_source=claude_code)
- **CLASH** (November 2026) finds contradictions between clauses across policy documents, F1 0.840 to 0.921. Whole-document prompting and NLI reach at most 0.340. Context around the clause is what helps. [abstract, from the PDF] — [arXiv 2611.36774](https://arxiv.org/pdf/2611.36774)
- **Applying amendments** (NLLP 2025): 908 amendment and law pairs from Germany. Text similarity 93 to 99%, but exact match only 50.3% for one step and 20.51% for chains. [abstract] — [ACL Anthology](https://aclanthology.org/2025.nllp-1.29)
- **Temporal record linkage** learns how likely each attribute is to change, so a changed value does not count as evidence against a match. [snippet] — [Li et al.](https://ifi.uzh.ch/dbtg/Staff/peili/paper506-li-final.pdf); [Hu et al., 2017](https://users.cecs.anu.edu.au/~christen/publications/hu2017pakdd.pdf)

### Inferences
- A corrigendum that restates 1 of 30 rules scores about 3% on GVD's second condition, so it would start a new family. This is arithmetic from its equation, not a test.
- The transferable signal is from record linkage: in notices the *deadline* should be expected to differ, while issuer, programme, session and event should not.

### Gaps
- The Li paper timed out, so I have no figures from it. No tool found for "implied repeal" by name (2 web searches). Truth discovery and temporal knowledge base updating were not searched.

## 2. Is "AsOf" real, and do Indian tools cover exam notices?

### Takeaway
AsOf is real, but it is a small personal project, and it mostly reads stated links. I found no Indian tool that checks whether an exam notice someone holds has been replaced; that search was thin.

### Cited Findings
- **AsOf**: a question-answering tool over about 2,000 RBI documents, 2018 to 2026, with 1,145 extracted links. Zero stars and 4 commits when read. [opened] — [GitHub](https://github.com/abdurhaq/asof)
  - Links come from cue phrases beside a reference number ("in supersession of"), repeal lists, and **yearly re-issues with the same title**. The last is a simple linkless rule. [opened]
  - Its own table: outdated documents in the top 6 fall from 60.8% to 0.4%, and amendment recall rises from 22.9% to 98.6%. The questions were **generated from the same link graph it searches**, and link precision is unmeasured. [opened]
- RBI publishes its own repeals; a July 2026 notice repeals 628 circulars. [snippet] — [RBI index](https://www.rbi.org.in/scripts/BS_CircularIndexDisplay.aspx?Id=13663)
- Sarkari Result lists new last dates by hand. One search showed no feature that checks a notice the user holds. [snippet] — [Sarkari Result](https://sarkariresult.com/)

### Inferences
- RBI supersession is easier than ours because RBI states most links.

### Gaps
- SEBI, IndiaCode, Taxmann, Careers360, UMANG and DigiLocker were not tested. `rivals_shipped.md` covers some of them. Say "not found", never "none exists".

## 3. Hazard: can we say how likely a notice is to change?

### Takeaway
Predicting which facts will change, and holding back because of it, is published work. What is left is a small set of Indian issuer base rates, useful for deciding *when* to recheck.

### Cited Findings
- **NewsEdits 2.0** predicts which facts in an old article will be updated from its text alone. Its predictions bring a model's abstention on outdated documents to "near oracle" accuracy. [abstract, no figures given] — [arXiv 2411.18811](https://arxiv.org/abs/2411.18811)
- **Zhang and Choi** (EMNLP 2023) predict how long a fact stays true and use it to drop outdated facts. [abstract] — [arXiv 2305.14824](https://arxiv.org/abs/2305.14824)
- Web crawlers have long modelled page change as a Poisson process and set revisit rates from it. [snippet] — [survey, arXiv 1901.02660](https://arxiv.org/pdf/1901.02660)
- Our own counts: a deadline was later extended or a portal re-opened for 14 of 20 NTA openings and 14 of 40 BCECE openings. The first extension came on or after deadline day in 11 of 15 dated cycles. — `../Where our agent beats chatbots/how_often_notices_change.md`, `../Nine research directions reconsidered/notice_changes_india.md`

### Inferences
- A constant change rate is the wrong model here, because changes bunch at the deadline. Recheck on the last day, the day after, and for some weeks beyond.
- **Do not show students "70% likely to be extended".** It invites waiting. Show "NTA often changes this date; we will check again on the 20th".
- Our counts are too small for a real survival model.

### Gaps
- No study found that predicts deadline extensions for conferences, tenders or tax (2 web searches, 1 Consensus search). Tax was not searched separately.

## 4. Hole detection: do serial numbers reveal unseen notices?

### Takeaway
The idea works, and an Indian activist already used it. Among the issuers checked, only CBSE Academic has a clean public series, and it has no holes to find.

### Cited Findings
- An RTI activist compared serial numbers of Telangana government orders with the website. A petitioner's total was 42,462 of 1,04,171 not uploaded. (The article says 35%; its own figures give about 41%.) [opened] — [The Week, 2019](https://www.theweek.in/news/india/2019/09/18/what-telangana-government-is-hiding-ask-bjp-and-rti-activists.amp.html)

| Issuer list | What the numbers allow |
|---|---|
| [CBSE Academic](https://cbseacademic.nic.in/circulars.html) | 2026: 88 of 88 present. [2025](https://cbseacademic.nic.in/circulars2025.html): 97 of 97. Reading only "Acad" gives **false holes** at 13, 31, 42 and 45 in 2026, because "Skill" circulars share the counter [own check] |
| [NTA](https://nta.ac.in/NoticeBoardArchive), [AICTE](https://www.aicte.gov.in/bulletins/circulars), [VTU](https://vtu.ac.in/en/category/examination/) | No reference number on the list page [opened] |
| Karnataka Examinations Authority | The same number, ED/KEA/Press Note/2026, on three different notices [own check] |
| [Kerala DTE](https://dtekerala.gov.in/tools/pinned/24/) | Shows a selection from a department-wide series, so gaps mean nothing [opened] |
| Haryana, Calicut | Later letters reuse the old number: useless for holes, but useful as a thread ID [own check] |

### Inferences
- **A better hole signal: the old value.** A change notice that says "extended from X" implies some notice set X. If we never saw X, one is missing.
  - KCET, 21 February: says the date "was extended upto 22-02-2026". Someone holding only the original (16 February) can tell a middle notice exists, though the serial numbers are identical. [own check] — [KEA](https://cetonline.karnataka.gov.in/keawebentry456/ugcet2026/ugcet_APP_21022026english.pdf)
  - Haryana, 2 July: says the date was 30.06, while the 2 June letter said 15.06, so a letter lies between. It also cites that letter, dated 22.06. [own check] — [Haryana](https://www.highereduhry.ac.in/Notices/Notice202607031404244431.pdf)
- **Limits.** Of 16 change notices I opened, 9 state the old value, 8 cite an earlier notice, and 5 do neither. Adding the earlier 15-notice sample (2 letters overlap), **16 of 29 do neither**. Both are convenience samples, so quote counts, not rates.
- **It cannot find a missing *latest* notice**, which is what the user asks. Only reading the issuer's list and rechecking can. A missing middle notice matters only if it changed something the later one is silent on.
- **A mismatch is evidence, not proof.** The Haryana page shows 30.06, but its hidden text layer says 30.05. A misread creates a false hole.

### Gaps
- Old value checking for notices: not found after 3 web searches. Consolidation research does try to detect clashing amendments [snippet], so do not claim novelty.
- Certificate transparency and authenticated absence need the issuer to run a log, so they do not fit here (inference, not researched). Capture-recapture assumes independent sources, and aggregators copy each other (inference).

## 5. What is left for partial supersession, and what is the sharpest contribution?

### Takeaway
**A later notice is a patch to some fields for some people, not a new version.** The question to answer is "what is in force for *you*, at *your* step?"

### Cited Findings
**KCET 2026: same notices, two students, opposite answers** [own check]

| Notice | Apply by | Pay by | For whom |
|---|---|---|---|
| [13 February](https://cetonline.karnataka.gov.in/keawebentry456/ugcet2026/ugcet_APL_EXT_13022026english.pdf) | 22 February | 24 February | Not yet applied or paid |
| [21 February](https://cetonline.karnataka.gov.in/keawebentry456/ugcet2026/ugcet_APP_21022026english.pdf) | 27 February | 3 March | Not yet applied |
| [4 March](https://cetonline.karnataka.gov.in/keawebentry456/ugcet2026/20260304173950english.pdf) | (not mentioned) | 7 March | "**only** to pay the fees", for those who "have already registered and submitted" |

- On 5 March, a student who submitted but has not paid still has time. A student who never applied is out. "Latest date is 7 March" is wrong for the second.
- The 4 March notice cites no earlier notice and no old value.

**Other real partial changes** [own check]
- [JEE Main, 12 March](https://nta.ac.in/Download/Notice/Notice_20260312130354.pdf): re-opened only for those who had not submitted or paid. Existing applicants cannot edit.
- [CUET UG, 23 February](https://nta.ac.in/Download/Notice/Notice_20260223124456.pdf): re-opened, but **no correction facility** for forms submitted then.
- [NCHM JEE, 25 March](https://nta.ac.in/Download/Notice/Notice_20260325204921.pdf): names the December notice but not the [15 January extension](https://nta.ac.in/Download/Notice/Notice_20260115163131.pdf). **Even a stated link can skip the middle of the chain.** Everything else "shall remain unchanged".
- [CMAT, 20 December](https://nta.ac.in/Download/Notice/Notice_20261220153030.pdf): its schedule includes a Rs 500 late fee window. I did not check whether the original notice already had one.

### Inferences
**Proposed contribution: person-level patch resolution**
1. Read each later notice as a patch: field, new value, who, which step, old value if stated.
2. Link by issuer, programme, session and event. Use the old value and reused memo numbers as extra evidence.
3. Keep silent fields as **"carried forward, not restated"**, a separate status from "confirmed".
4. Apply the patches to the user's state (applied? paid?) and answer for that person.
5. If the user's state is unknown and changes the answer, ask one question: "Have you already submitted the form?"

- **Closest work:** GVD (whole revisions), CARMA (scoped amendments, synthetic only).
- **What stays open:** real notices, mostly without links, where the change depends on the reader's own progress.
- **Why not a chatbot?** Given all three KCET notices, a strong model may well answer correctly. **This is untested.** The likely difference is finding the chain and stating which facts were only carried forward. Do not claim more before testing.
- **Likeliest failure:** a wrong link. CARMA's 5 to 23% break-even suggests a poor linker is worse than plain recency.

**Smallest decisive test**
- 20 real chains, each with two student profiles; a second person labels the answers.
- Compare latest-wins, a chatbot with search, a chatbot given all notices, and our resolver. Repeat with one middle notice removed.
- **Pass:** the resolver beats the chatbot on questions where the two students' answers differ, with no more wrong "you are out" answers.
- **Kill:** the chatbot given all notices ties, in which case our value is only finding the chain, and we should say so.

**Safe one-line pitch:** "The newest notice is not always the one that applies to you."

### Gaps
- **Withdrawal of a change:** no real example among the notices opened. Do not present it as common.
- How often changes are limited to a group is unknown; these cases were picked, not sampled.
- KEA said *applying* would not be extended again, and only the fee date moved. It is not a broken promise.

## Method notes
- 16 notices were read. 15 of them (plus one KEA bulletin that was not read) were fetched as single PDFs with curl to a scratch folder because most are image-only, which goes beyond the brief's "read with WebFetch" rule.
- All 3 Consensus searches were used. Its message, copied as shown: "Create or connect a free Consensus account to return more than 3 results per search in Claude Code.: https://consensus.app/sign-up/?utm_source=claude_code&auth=claude_code"
