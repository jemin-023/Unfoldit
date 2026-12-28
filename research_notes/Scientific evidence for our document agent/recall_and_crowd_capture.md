# Recall for documents and crowd-captured board notices: does the science support them?

**Checked 28 December 2026.** Builds on `Where our agent beats chatbots/feature_kill_test.md` and `currency_check_precedents.md`. Only new, corrected or contradicting findings are given here.

**Labels.** `[READ]` = full text opened and the relevant part read. `[READ via tool]` = page read through an extraction tool, so re-check quotes. `[ABSTRACT]`, `[SNIPPET]` = only that much was seen. `[MODEL]` = our own arithmetic; its inputs are assumptions, not data. All social-media, weather and product evidence is **analogy**: no study of replaced notices was found.

**Bottom line**
1. **Reaching the exact holder goes with higher response, but no effect is guaranteed.** The one randomised trial we found of telling people that a document they relied on was withdrawn showed no effect on later citations.
2. **More confirmations do not detect a forged notice pinned to a real board.** Honest people will confirm it. Only a check with the issuer helps.
3. **Inside one class with an active WhatsApp group, the added benefit is small.** The value is with people who hold the same notice and share no group.
4. So "recall plus board capture is our only lasting advantage" is **unproven**. It rests on a number nobody has: how often a notice that *changes an earlier one* never reaches the web.

## 1. Does telling holders work, and what raises the response?

### Takeaway
Direct, specific, prompt notice goes with much higher response than public announcements. But the best randomised test of a document-style recall was null, and corrections on WhatsApp rarely reach the original holders. Promise "we will tell you", not "you will be saved".

### Cited Findings

**Products**
- US CPSC, 865 closed recall cases, 2014 to 2016. Consumer correction averaged about 6% overall. It was about 50% for "recall alerts" and 6% for press-release recalls `[READ]` — [CPSC workshop transcript](https://www.cpsc.gov/s3fs-public/Recall_Effectiveness_Workshop-Transcripts-2018.pdf); case count from the [workshop report](https://www.cpsc.gov/s3fs-public/Recall_Effectiveness_Workshop_Report-2018.pdf). **Not causal:** a recall alert is only allowed when the firm can contact all or virtually all buyers directly.
- The often-quoted 65% in the same data counts manufacturers and shops as well as consumers `[READ]` — [workshop report](https://www.cpsc.gov/s3fs-public/Recall_Effectiveness_Workshop_Report-2018.pdf). Do not quote it as a consumer rate.
- 1,221 US vehicle recalls: quicker notice of the remedy goes with higher completion `[ABSTRACT]` — [Verghese et al. 2026](https://consensus.app/papers/details/w:c27500d8-6d03-4c6c-b41a-e790735b0c6c/?utm_source=claude_desktop)
- Vehicle letters containing words such as "death", or "free of charge", had higher correction rates `[ABSTRACT]` — [Bae 2022](https://consensus.app/papers/details/w:3bff0f59-9317-46cc-a569-3136d2e41131/?utm_source=claude_desktop). Milder wording than the regulator's went with lower rates `[ABSTRACT]` — [Benítez-Silva et al. 2013](https://consensus.app/papers/details/w:2df976d0-b441-40d6-ada5-25a33666a647/?utm_source=claude_desktop)
- An older vehicle study *suggests* repeated notices where response is low. It did not test them `[ABSTRACT]` — [Hoffer et al. 1994](https://consensus.app/papers/details/w:910989b3-b40d-4ff5-ad6f-2bc4cc1dd8bc/?utm_source=claude_desktop)
- Food recall by mass media: 45% of 633 people surveyed knew. Of those who knew, 23% were unsure whether the food was safe `[ABSTRACT]` — [Patrick et al. 2007](https://consensus.app/papers/details/w:87ef8e87-8ff7-44be-ab3a-3498c701990a/?utm_source=claude_desktop)

**Stored item matched against a growing "bad" list (closest software analogue)**
- Google's Password Checkup, 667,716 users, 28 days: 316,531 breached logins found. Users reset the password after 26% of warnings and actively ignored 26% `[READ]` — [Thomas et al., USENIX Security 2019](https://usenix.org/system/files/sec19-thomas.pdf). *Authors are mostly Google staff; users chose to install it.*

**Documents: the strongest contrary evidence**
- **RetractoBot, a randomised trial.** 7,958 retracted papers had their citing authors emailed; 7,963 did not. 246,749 emails were deliverable. After one year the difference in new citation rate was **-0.007 (95% CI -0.055 to 0.041): no detectable effect** `[READ via tool, conference abstract]` — [Peer Review Congress](https://peerreviewcongress.org/abstract/notifying-authors-that-they-have-cited-a-retracted-article-and-future-citations-of-retracted-articles-the-retractobot-randomized-controlled-trial/)
- In the same trial, 80.6% of 15,667 people who replied had not known of all the retractions they were told about (same source). *Self-selected: about 6% of the emails sent.*

**Messaging apps in India**
- Viral messages from private groups: 60 of 158 misinformation posts in India had already been fact-checked. Across India and Indonesia, corrections inside the group were almost absent `[READ, relevant part]` — [Garimella et al.](https://arxiv.org/pdf/2407.08172); [Consensus](https://consensus.app/papers/details/w:87d28a8d-2a68-49d7-b299-02665f38f403/?utm_source=claude_desktop)
- **Randomised field study on people's real WhatsApp groups in India:** only the fact-check from a **close contact** improved accuracy significantly over the control group; those from a local journalist and a national tipline did not. *The abstract does not report a direct test between the three* `[ABSTRACT; full text not found]` — [Hosamane et al., CHI 2026](https://consensus.app/papers/details/w:ce76e8b6-1435-448a-b241-1fb31caed7f1/?utm_source=claude_desktop)
- People pass on corrections more when these come from strong ties `[ABSTRACT]` — [Pasquetto et al. 2022](https://consensus.app/papers/details/w:07021327-d4df-4ff7-91c4-2220b9865313/?utm_source=claude_desktop)
- Online experiment in India, about 5,100 people: that a correction is present matters more than how well it is sourced `[ABSTRACT]` — [Badrinathan et al. 2023](https://consensus.app/papers/details/w:a3a4f5aa-92a5-4447-9dd4-43c2c2239c66/?utm_source=claude_desktop)
- A bot that messaged 3,898 people who had shared misinformation on X: most ignored it or reacted badly `[ABSTRACT]` — [Burel et al. 2024](https://consensus.app/papers/details/w:29a0130b-2d33-459d-9b71-fd2a306a6786/?utm_source=claude_desktop)
- Corrections work less well after a time lag and when the original source was credible `[ABSTRACT, meta-analysis, 32 studies]` — [Walter & Tukachinsky 2019](https://consensus.app/papers/details/w:a733605b-ff5c-458a-bf51-b7e45254cba5/?utm_source=claude_desktop)

### Inferences
- **RetractoBot does not kill recall, but it kills "alerts obviously work".** Its emails often concerned papers already written, and its outcome was citations per paper, not what the reader learned. Our student has a live deadline and a direct interest. That is a reason to hope, not evidence.
- An official-looking old notice is a *credible original source*, the harder case for corrections. Show the later document, not just our word.
- Copy from the evidence: name the exact paper, say what changed, state the consequence, give one next step, send fast.
- **The app should also hand the correction to a known person** (class representative), since only close contacts showed a significant gain. This is suggestive, not proven.

### Gaps
- No recall-fatigue study with a number was found. The US vehicle completion report and GAO-24-106356 refused access.
- No evidence on push notifications versus SMS or WhatsApp for this use.

## 2. How accurate and fast is crowd verification, and how many confirmations are needed?

### Takeaway
Two independent people who saw the real board fix misreadings and lone pranks. Beyond two, extra confirmations add almost nothing if the witnesses could be coordinated or the paper itself is forged.

### Cited Findings
- **X Community Notes, 1.8 million notes:** only 11.5% reached any agreed verdict. Median 15.3 hours from post to first helpful note. The top 10% of writers produced 58% of notes. At least five ratings are needed `[READ via tool, preprint]` — [arXiv 2510.12559](https://arxiv.org/html/2510.12559v2)
- **Bridging, step by step:** each rating is modelled as overall mean + rater friendliness + note helpfulness + (rater viewpoint × note viewpoint). A note shows only if its helpfulness term exceeds 0.4 and its viewpoint term is below 0.5 in size `[READ via tool, preprint]` — [Truong et al.](https://arxiv.org/html/2511.02615)
- **Attack, in simulation:** about 20% coordinated bad raters suppressed every targeted note; about 25% polluted the published set fully. With polarised raters the critical share fell to 5 to 20% (same source).
- On real X data, up to 10.7% of lower-quality notes could be pushed over the line with fewer than 10 ratings `[ABSTRACT]` — [ICML 2026](https://icml.cc/virtual/2026/poster/64544)
- **iNaturalist** needs at least two identifiers with two thirds agreeing. Its own experiments put accuracy at 95% to 97% `[SNIPPET, self-reported]` — [iNaturalist](https://www.inaturalist.org/blog/90263)
- **Waze:** crash reports came 2 min 41 s before the highway patrol's on average, but report accuracy could not be validated `[SNIPPET]` — [UCLA](https://www.uclahealth.org/news/release/waze-users-accident-reports-could-cut-emergency-response-time-in-half). It covered 43.2% of Iowa's official crash and congestion records `[SNIPPET]` — [Iowa State](https://dr.lib.iastate.edu/entities/publication/c399b90b-c4a9-410f-9600-ef8e655f91d3)
- **Learning from duplicates:** over 100,000 New York and 900,000 Chicago reports, the rate of *repeat* reports on one incident was used to estimate how long incidents go unreported, with no outside truth data `[ABSTRACT]` — [Liu et al. 2023](https://consensus.app/papers/details/w:3a78a7ba-5c10-4aa7-bc20-d57ef005bfd3/?utm_source=claude_desktop)
- **Models:** Dawid-Skene estimates each worker's error rate and the truth together, and assumes independent errors. Work on arbitrary adversaries needs more than half the workers to be honest and ordinary `[ABSTRACT]` — [Kleindessner & Awasthi 2018](https://consensus.app/papers/details/w:ec93b58b-4084-40de-95db-3a906c1645b1/?utm_source=claude_desktop). Existing methods are weak to one person with many accounts; grouping suspicious accounts helps `[ABSTRACT]` — [Lin et al. 2019](https://consensus.app/papers/details/w:b6d31b8d-acd1-4061-a258-72c0d7d61b2c/?utm_source=claude_desktop)

### Inferences

**Worked table `[MODEL]`.** Chance that a reported "newer notice" is real after *k* confirmations and no denials.

Formula: posterior = π·s^k ÷ [π·s^k + (1−π)·(φ·s^k + c + (1−φ−c)·e^k)]

- π = chance it is real before anyone confirms
- s = 0.9, a true notice is confirmed by a person who looks
- e = 0.1, a false one is wrongly confirmed
- c = share of false items backed by a coordinated ring
- φ = share of false items that are physically pinned, so honest people confirm them

| Situation | π | k=1 | k=2 | k=3 | k=5 |
|---|---|---:|---:|---:|---:|
| Misreading or lone prank | 0.5 | 0.900 | 0.988 | 0.999 | 1.000 |
| | 0.8 | 0.973 | 0.997 | 1.000 | 1.000 |
| Ring behind 20% of fakes | 0.5 | 0.763 | 0.796 | 0.784 | 0.747 |
| | 0.8 | 0.928 | 0.940 | 0.936 | 0.922 |
| Half of fakes are pinned | 0.5 | 0.643 | 0.664 | 0.666 | 0.667 |
| | 0.8 | 0.878 | 0.888 | 0.889 | 0.889 |
| **All fakes are pinned (targeted attack)** | 0.5 | 0.500 | 0.500 | 0.500 | 0.500 |
| | 0.8 | **0.800** | **0.800** | **0.800** | **0.800** |

- Last row is the fake "newer notice" attack. **Five honest witnesses move the probability by zero**, because they verify that the paper is on the board, not that the office issued it. An old genuine notice left pinned behaves the same way.
- One issuer-side check does what the crowd cannot. If it passes 95% of real notices and 1% of forged ones (assumed), 0.80 becomes 0.997.
- With so few reports per notice, Dawid-Skene cannot estimate each student's reliability. Use fixed cautious values, then a simple per-person tally of confirmed and overturned reports.
- **Do not build bridging.** It needs many ratings and a viewpoint axis; a class has neither. Replace it with an *independence* rule: different accounts, different photos, different class groups, separate times.
- "Two people tapped confirm" on one shared photo counts as **one** observation.

### Gaps
- s, e, c, φ and π are guesses for our setting. Experiment 2 measures the first two.
- Wikipedia and OpenStreetMap accuracy were not checked. FixMyStreet evidence found was on *who* reports, not accuracy: Brussels use differed by district, to the disadvantage of poorer areas `[ABSTRACT]` — [Pak et al. 2017](https://consensus.app/papers/details/w:65ac2e95-5fe8-4229-afd0-9f39e92e03e6/?utm_source=claude_desktop)

## 3. False alert or missed alert: where should the threshold be?

### Takeaway
Evidence on "crying wolf" conflicts, so do not claim either way. Cost settles it: **a crowd photo may warn, but it must never move a deadline later or mark an exam cancelled.**

### Cited Findings
- **For the effect:** US tornadoes, 1986 to 2004. A one-standard-deviation rise in false-alarm ratio went with 12% to 29% more expected deaths `[ABSTRACT]` — [Simmons & Sutter 2009](https://consensus.app/papers/details/w:3895002f-9d50-4cb1-b765-5e8150f660d3/?utm_source=claude_desktop). Japanese towns with more flood false alarms had larger losses `[ABSTRACT]` — [Sawada et al. 2026](https://consensus.app/papers/details/w:a3457d91-4c28-430d-be7d-e4f0041bbe37/?utm_source=claude_desktop)
- **Against it:** four surveys, 4,162 people. Actual county false-alarm ratios did not predict protective action `[ABSTRACT]` — [Lim et al. 2019](https://consensus.app/papers/details/w:a27ce480-6975-4a59-b874-0e3be03cae48/?utm_source=claude_desktop)
- **Unexplained false alarms hurt; understandable ones did not.** Simulator, 80 drivers `[ABSTRACT]` — [Naujoks et al. 2016](https://consensus.app/papers/details/w:3cad9e81-c07c-482a-84f5-13e22a9160a1/?utm_source=claude_desktop)
- Trimming false alarms slightly made no difference, but **showing the uncertainty improved both compliance and decisions** `[ABSTRACT, lab]` — [LeClerc & Joslyn 2015](https://consensus.app/papers/details/w:d7e6d0af-48c0-4985-b93d-3a5a77247432/?utm_source=claude_desktop)
- Drivers of opting out of phone alerts: frequency, relevance, message content `[ABSTRACT, interviews and surveys]` — [Sutton et al. 2025](https://consensus.app/papers/details/w:06602924-7276-426c-bfba-869105a758c0/?utm_source=claude_desktop)
- **Low-precision alerts can still pay off.** In the UK Covid app, 5% to 7% of notified contacts tested positive in late 2020 (a lower bound on true infection). It is estimated to have averted about 1 million cases in its first year, range 450,000 to 1.4 million `[READ via tool]` — [Kendall et al. 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC9947127). *Modelled estimate.*

### Inferences

Send when probability > cost of false alert ÷ (cost of false alert + cost of missed alert). Costs below are illustrative `[MODEL]`.

| Action | False : missed cost | Needs p above | Minimum evidence |
|---|---|---:|---|
| "A newer notice may exist. Check with the office" | 1 : 20 | 0.05 | One readable photo from an eligible reporter |
| Pull a reminder **earlier** | 2 : 20 | 0.09 | One photo and one independent witness |
| Push a reminder **later** | 20 : 2 | 0.91 | **Issuer check** (official page, or office reply) and team review |
| Mark cancelled or withdrawn | 20 : 2 | 0.91 | **Issuer check** and team review |

- **Direction matters more than count.** A fake "extended" notice makes people miss the real deadline. A fake "moved earlier" costs haste. Every step in the DU chain is an extension, so our main demo is the dangerous direction.
- **Safe-side rule:** until an issuer check, keep the *earlier* date live and show the later one as "claimed, unconfirmed".
- The 0.91 bar cannot be met by crowd counting under a pinned forgery (section 2). Hence the rule is about *type* of evidence, not number of taps.
- For exam dates there may be no safe side. Show both and ask the student to check.
- A withdrawal must be shown on every phone that showed the alert, and say what was wrong. Naujoks suggests an explained error costs less trust.

### Gaps
- All cry-wolf papers were seen as abstracts only. No study of alert withdrawal in an app was found.

## 4. How many users are needed before one student's find helps another?

### Takeaway
At 10% installed in a class of 60, the app helps fewer than one extra person per change. Pool holders **by notice across groups**, not by class, and do not depend on volunteers photographing boards.

### Cited Findings
- **Few contribute, but 90-9-1 is a rule of thumb.** In four health networks, under 25% of members ever posted; superusers wrote about 75% of content `[ABSTRACT]` — [van Mierlo 2014](https://consensus.app/papers/details/w:0b5b9049-bc63-4f3e-b1f6-c484269f7648/?utm_source=claude_desktop). On Twitter, silent users were about 3 in 4, not 9 in 10 `[ABSTRACT]` — [Antelmi et al. 2019](https://consensus.app/papers/details/w:a776937b-e96d-4e65-9f03-0b1e72bc356a/?utm_source=claude_desktop)
- In seven crowd science projects most people took part once `[ABSTRACT]` — [Sauermann & Franzoni 2015](https://consensus.app/papers/details/w:f6a04cac-c613-4555-9995-29897b3205a6/?utm_source=claude_desktop)
- **Two-sided apps can work at partial uptake.** The UK Covid app settled at about 29% of over-16s before the summer 2021 peak `[READ via tool]` — [Kendall et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC9947127). Each extra percentage point of uptake was estimated to cut cases by 0.8% (model) or 2.3% (statistics) `[SNIPPET]` — [Wymant et al. 2021](https://www.nature.com/articles/s41586-021-03606-z)

### Inferences

**Finding `[MODEL]`.** Chance that at least one app user captures the newer notice = 1 − (1 − q)^M. M = app users who could see it; q = chance each captures it.

| q | M for 50% | M for 80% | M for 95% | M for 80% if **two** finders are required |
|---:|---:|---:|---:|---:|
| 1% | 69 | 161 | 299 | 299 |
| 2% | 35 | 80 | 149 | 149 |
| 5% | 14 | 32 | 59 | 59 |
| 10% | 7 | 16 | 29 | 29 |

Requiring two finders nearly doubles the users needed. So send "check this" on one, and treat the second as an upgrade.

**Extra people helped in a class of 60 `[MODEL]`.** Assumes half of users hold the old notice and 60% open the alert. *g* = share the class group already told.

| Installed | q | g = 0 | g = 50% | g = 80% | g = 95% |
|---:|---:|---:|---:|---:|---:|
| 10% | 5% | 0.4 | 0.2 | 0.1 | 0.0 |
| 25% | 10% | 3.5 | 1.7 | 0.7 | 0.2 |
| 50% | 10% | 8.6 | 4.3 | 1.7 | 0.4 |

**The same case across the city `[MODEL]`.** q = 5%, scattered applicants, g = 20%: 30 users gives 5.6 people helped; 100 users gives 23.9. This assumes any user could see the newer notice; many never pass that board.

- **Sell it to people outside the group:** PhD and admission applicants, private and distance students, first-years before groups form, parents.
- **Seed rather than wait:** arrange one reporter per board, visiting twice a week, instead of hoping for q = 5% from volunteers.
- Better still, make capture a by-product: a student who scans the *new* notice for their own answer triggers recall for holders of the old one.

### Gaps
- q, g and the open rate have never been measured. No study was found on how completely Indian class WhatsApp groups carry official notices. **g is the number most likely to kill the idea.**

## 5. How can we alert holders without knowing who holds what?

### Takeaway
Send the whole list of replaced notices to every phone and match there. The list is small and public, so this is both simpler and more private than hash prefixes or private set intersection.

### Cited Findings
- **Hash prefix (k-anonymity) leaks.** For password checking, knowing the prefix made remote guessing up to 12 times more effective in some settings `[ABSTRACT, preprint]` — [Li et al. 2019](https://arxiv.org/pdf/1905.13737v1)
- **Private set intersection costs.** Google's hybrid took a median 8.5 seconds per check and an estimated $85,500 a year for 500,000 users; serving data was 94% of cost `[READ]` — [Thomas et al.](https://usenix.org/system/files/sec19-thomas.pdf)
- **India's DPDP Act.** Exempt: an individual's personal or domestic use, and data made public by the person herself or by someone *legally obliged* to publish it `[READ via tool]` — [s. 3](https://dpdpa.com/dpdpa2023/chapter-1/section3.html)
- Consent must be free, specific, informed, unconditional and unambiguous, cover only necessary data, and be about as easy to withdraw as to give `[READ via tool]` — [s. 6](https://dpdpa.com/dpdpa2023/chapter-2/section6.html). These duties start **13 May 2027** (same source).
- Children: verifiable parental consent, and no tracking or behavioural monitoring, also from 13 May 2027 `[READ via tool]` — [s. 9](https://dpdpa.com/dpdpa2023/chapter-2/section9.html)
- Startup relief needs a government notification and a registered firm. None was known as of 25 December 2026 `[READ via tool]` — [s. 17](https://dpdpa.com/dpdpa2023/chapter-4/section17.html)
- Maximum penalties: Rs 250 crore for poor security, Rs 200 crore for failing to report a breach or breaching children's duties `[READ]` — [PIB, November 2025](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc20251117695301.pdf)

### Inferences

| Design | Server learns | Works offline | Effort | Verdict |
|---|---|---|---|---|
| List of user and notice | Everything, incl. exam attempts, category, hardship | No | Low | Avoid as default |
| Push topic per notice | Which device follows which notice (push provider too) | No | Low | Acceptable for a demo; say so |
| Hash prefix | A small set of candidates | No | Medium | Weak: few notices, easy to guess |
| Private set intersection | Almost nothing | No | High | Overkill for a public list |
| **Full list on phone** | That the app fetched a list; and which notice, only if the user taps to load its photo | Yes | Low | **Build this** |

**Why the full list fits:** passwords number billions, replaced notices do not. At 200 bytes each, 10,000 links are 2 MB `[MODEL]`; daily changes are a few kilobytes.

**Buildable design**
1. Each notice gets a **case key**: issuer, subject, programme, session, notice date, critical date. A file hash cannot match two photos of the same paper; keep it only for exact copies.
2. The phone stores the case keys of scanned papers, locally.
3. When a link is confirmed, the server sends one content-free push to *all* devices: "list updated". The phone downloads the signed changes.
4. The phone matches. Exact key: alert. Partial key: "Is this your notice?" The newer photo loads only on a tap, because that request reveals which notice the phone holds.
5. The phone moves the reminder under the rules in section 3. Alert text is built on the phone.
6. Backup: a check on app open, because phones may delay background work.
7. Counting "how many hold this" needs opt-in, and only shows from 10 upwards.

**Costs of this choice:** the server cannot target holders or know who was missed. So abuse limits must act on *what enters the list*, and a withdrawal is a new signed list entry, shown by every phone that displayed the alert. Test delivery on our own devices.

**Photos of boards**
- Blur names, roll numbers, phone numbers and signatures **on the phone before upload**, then ask the user to check. Refuse result, defaulter, category and fee-due lists.
- Do not assume a list on a college board is exempt. The college must be under a *legal* duty to publish it, and the student's app is not the college. *Our reading, not legal advice.*
- The personal-use exemption covers the student, probably not our service (our reading).
- Some first-years are 17. Ask age; keep on-phone matching as the default for all; no behaviour tracking.

### Gaps
- The statute was read on a commentary site, not the Gazette. No lawyer was consulted.
- Push reliability on low-cost Android phones was not researched.

## 6. How many notices never reach the web, and how should we count them?

### Takeaway
No figure was found, and official audits do not measure it. The planned 50-notice count is too small and measures the wrong thing: it finds *offline* notices, not *offline notices that change an earlier one*.

### Cited Findings
- **RTI section 4 audit, 2018**, commissioned by the Central Information Commission: 838 of 2,092 authorities replied (40%). 35% scored E (below 60%); 19% scored A `[READ]` — [Tiwari & Ansari](https://hcililongwe.gov.in/content/1575894558Transparency%20Audit%20of%20Disclosures%20Under%20Section%204%20of%20the%20RTI%20Act%20by%20the%20Public%20authorities.pdf). It scores website categories such as budgets and officers, not whether each notice was posted.
- **Delhi University scored 88% (B)** and Jamia Millia Islamia 27% (E) in it (same source).
- The Supreme Court in 2023 recorded the *petitioner's* submission that only 33% of authorities had been audited in four years. It is not a court finding `[READ]` — [Kishan Chand Jain judgment, para 18](https://api.sci.gov.in/supremecourt/2021/20285/20285_2021_16_1501_46153_Judgement_17-Aug-2023.pdf)
- The reverse problem is documented: at DAVV, Indore, over 1,500 students reportedly missed exams in 2024 because they did not see notices that *were* on the website `[SNIPPET]` — [Free Press Journal](https://www.freepressjournal.in/indore/indore-communication-gap-leaves-1500-davv-students-unable-to-appear-for-exams-systemic-failures-highlighted)

### Inferences
- DU's 88% shows a good score can sit beside unlinked, image-only extension notices. **Do not use RTI scores as evidence for our problem.**
- DAVV points to *unseen* online notices, a problem board photos do not solve.

**What is wrong with "50 notices from three boards; 10 or more means go" `[MODEL]`**

| True offline share | Chance of 10+ in 50 | Chance of 2 or fewer |
|---:|---:|---:|
| 5% | 0% | 54% |
| 10% | 3% | 11% |
| 20% | **56%** | 0% |
| 30% | 96% | 0% |

- At a true 20% it is a coin toss. If 10 of 50 are offline, the 95% interval is **11% to 33%**. If 0 of 50, the true share can still be up to about 7%.
- Notices on one board resemble each other. With a within-board correlation of 0.1, 50 notices from 3 boards carry the information of about 20; from 10 boards, about 36.
- Using our own 12.3% change share (titles, not a random sample) and a 20% offline share, 50 notices contain about **one** offline change. The count cannot test the claim.

**Better count, two parts**
- **Part A, general.** 100 notices, 10 boards (exam cell, department, hostel, library, accounts, at two or more colleges), 10 each. Number every notice on the board, pick by random number.
- **Part B, changes only.** Ask 8 to 10 class representatives to search the past semester's group for "postponed", "revised", "extended", "rescheduled", "cancelled". Take 60 distinct changes, at most 8 per class. Collect only the notice, never the chat.
- **Part A records:** is it a change; on the official site at 0, 24 and 72 hours; in the class group within 24 hours (this gives *g*).
- **Part B records:** on the official site today or in the Internet Archive. A page may have been posted and removed, so write "not found", not "never posted".
- **Both:** found by ChatGPT and by Gemini with one fixed prompt; readable text or image.
- **Two people code separately** and compare before resolving.
- **Count four outcomes:** web and found; web but missed; group only; board only. "Late to the web" is its own result, because hours matter.
- **What each part can prove.** Every Part B item reached a group by construction, so it can support "newer versions that are not on the web, caught from forwards". It cannot support board capture or measure *g*. Only Part A can, and 100 notices would hold only about 12 changes, so report that descriptively.
- Results describe these colleges, not India.

### Gaps
- No Indian study of physical board use was found in one search. Digital-divide evidence was not re-researched; see `Making complex information actionable/inaccessibility_and_channels.md`.

## 7. If board capture fails, what lasting advantages remain?

### Takeaway
Two survive: disagreement between copies held by different people, and dated records of what a page once said. Neither is proven useful. Everything else is speed, care or convenience.

### Cited Findings
- WhatsApp tiplines often received content before it appeared in large public groups. So ordinary, self-interested submissions can work as an early sensor `[ABSTRACT]` — [Kazemi et al. 2022](https://consensus.app/papers/details/w:5d1ba0ed-245a-45ab-a87c-b6ab2c05f4b9/?utm_source=claude_desktop)
- Only close-contact fact-checks improved significantly over control (section 1).

### Inferences

| Candidate | Could a perfect private chatbot do it? | Main weakness | Verdict |
|---|---|---|---|
| **Self-interested scans of forwards** as source of new versions | No, if the version is not public | Needs users of the same case | **Structural. Replaces most volunteer board photos** |
| **Copies disagree** ("others hold a different date") | No | Can be two valid notices; needs both scanned | **Structural.** Warning only |
| **What the page said that day** | Not if nobody saved it | Users may never need it; legal weight unknown | **Structural for the past.** Cheap |
| **Office replies reused** | No, if unpublished | Empty at launch | Structural, slow |
| **Correction carried by a known class contact** | It could draft it | A pinned message does the same | Temporary; evidence suggestive |
| **Checked chain of public notices** | Yes, in time | Better agents | Temporary |

### Gaps
- No user evidence that students want any of these.

## 8. What should UnfoldIt build, test and stop claiming?

### Takeaway
Build recall as an explained, reversible, on-phone alert fed by ordinary scans. Treat board photos as a warning source, not as truth. Run the two-part count before leading with either.

### Cited Findings
- See sections 1 to 7.

### Inferences

**(a) Design decisions**
1. **Four states:** *Reported* (one photo), *Seen by two* (independent), *Issuer confirmed*, *Withdrawn*. Only the third can move a date later or cancel.
2. **Store for each link:** old key, new key, type (replaces, extends, amends part, withdraws), scope ("few departments"), direction (earlier, later), evidence type, reporters, checker, time, reversal reason.
3. **Confirm screen asks facts, not trust:** "What last date is printed?" and "Which board?" typed without showing the first answer. Requires a fresh in-app photo.
4. **Limits on what enters the list:** a small cap on open unconfirmed links per account, higher after a clean record; one report per device per notice; near-identical photos count once; a team member releases each entry.
5. **Alert text:** "Your 27 Nov notice may be out of date. A photo from [board] says 20 Dec for some departments. Not confirmed. Keep 10 Dec until you check."
6. **Reversals are list entries** with a reason, shown on every phone that showed the alert.

**(b) New ideas**

| Idea | Closest prior art | Why it might fail |
|---|---|---|
| **Safe-side rule:** crowd evidence may tighten a date, never loosen it | Expected-cost warning thresholds; we found no notice app doing it | Exam dates have no safe side; people may stop trusting an app that will not show good news |
| **Scan as sensor:** a scan of the new version recalls the old | WhatsApp tiplines | Too few users per case |
| **Whole replaced-list on the phone** | Zotero's partial matching (`feature_kill_test.md`); Password Checkup | Case-key matching errors; delayed background work |
| **"Board last seen 2 days ago"**, from repeat-report rates | Liu et al. on city reports | Too few reports. At one report a day per notice, silence for 3 days still leaves 5% unseen; at 0.5 a day, 22% `[MODEL]` |
| **Correction carrier:** app drafts, class representative sends | Pasquetto; Hosamane | A pinned message needs no app |

**(c) Experiments, thresholds fixed now**

1. **Two-part count** (section 6).
   - **Part B, 60 changes. 9 or more not found on the web:** lead with "newer versions that are not on the web, caught when someone scans a forward". **3 or fewer:** drop that claim. 4 to 8: keep the feature, claim nothing.
   - At a true 20% this passes 87% of the time; at 10%, 14%. That assumes independent items; with about 7 per class the real certainty is lower.
   - **Part A, 100 board notices:** do not lead with board capture on this alone. Extend until at least 30 *change* notices are seen; then lead only if 9 or more are absent from the web at 72 hours *and* not in the class group.
   - If groups carried **over 80%** of Part A changes within 24 hours, stop pitching to classes and target people outside groups.
2. **Forgery and confirmation test.** On a closed trial board, visibly marked as a trial, away from other students, with consent: 20 real changes, 10 pinned forgeries, 10 old genuine notices; 10 students confirm. A teammate plays the office and answers checks from a sealed list, with two planted wrong or missing answers.
   - Pass: **0 of 20** bad items move a date later or cancel anything, at least 18 of 20 real ones reach *Seen by two*, and all wrong alerts are withdrawn on every test phone within 10 minutes.
   - Even 0 of 20 leaves a true failure rate of up to about 14% (one-sided 95%).
   - Expect most pinned forgeries to be "confirmed". That is the finding to show, not hide.
3. **Does recall change what people know?** About 190 students scan one notice and are randomised: app alert, or usual channels only. A staged, disclosed change follows. Measure the correct date 48 hours later.
   - 93 per arm detects 50% against 70% (80% power). With only 42 per arm, 40% against 70% is the smallest reliable gap.
   - Pass: the 95% interval for the difference lies above zero. Otherwise do not say recall works.
   - Keep the arms in different classes if possible, or the group chat will spread the answer. That lowers power, so treat a class-level run as a pilot.

**(d) Contradictions with current claims**
- *"Recall is our lasting advantage"*: already rated temporary in `feature_kill_test.md`. The trial evidence now also makes its **effect** uncertain.
- *"Idea A is structural, build"*: true only if offline **changes** are common. Unmeasured.
- *"A confirmed notice may move a date"*: too loose. Say **issuer-confirmed**.
- `currency_check_precedents.md` lists as a gap that no controlled study tested retraction alerts. RetractoBot now does, and the result is null.
- *"10 of 50 not on the web, lead with A"*: replace with experiment 1.

**Pitch line that the evidence allows**
> "Scan it once. If someone finds a newer version, your phone tells you, shows you the photo, and says whether the office has confirmed it."

### Gaps
- **Links:** many `[ABSTRACT]` papers carry only their Consensus link; the publisher page was not opened.
- **Not opened:** full texts of Hosamane, Simmons, Lim, LeClerc, Liu and the vehicle papers; GAO and NHTSA reports; the original DPDP Gazette text.
- **Not found:** any measured harm rate from replaced notices; any study of recall for administrative documents; any offline-only rate.
- Every `[MODEL]` table changes if the assumed inputs change. The direction of the conclusions depends mostly on φ (pinned forgeries) and g (what the group already carries).
- Six Consensus searches returned results; papers seen only there are marked `[ABSTRACT]`.
