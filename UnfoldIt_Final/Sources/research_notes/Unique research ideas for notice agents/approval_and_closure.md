# Approval bound to a notice, and closing gaps with the office (directions E, F; ideas 1 and 6)

Checked 28 December 2026. Labels: [opened] = text read, directly or through a page reader; [abstract]; [snippet]; [inference]. "Not found" means not found in the searches made. This is not legal advice.

**Verdicts**
- **Idea 6 (minimal premise set): dead as a mechanism.** Published in September 2026, and decades old in databases. A narrower measurement problem survives.
- **Idea 1, owner "issuer": must be split.** A desk reply, a published correction and a court are different owners with different power.
- **Best new idea: ask the office to publish the answer, not to email it.**

## 1. What do the two named papers claim?

### Takeaway
Both exist. One is a strong security paper that already covers approval lapse. The other is a position paper with no experiment.

### Cited Findings
- **Commit-time authorization (CTA):** Igor Santos-Grueiro, "Temporary Authority, Permanent Effects: Commit-Time Authorization for LLM Agents", v2 of 31 Oct 2026. An action needs one complete, current justification at the moment it takes effect: live grant, current premises, finished dependencies, exact binding, eligible path. The tool is called COMMITGATE. [opened] — [arXiv 2607.10487](https://arxiv.org/abs/2607.10487)
  - Of 17 fixed advisories, 12 involved an approval that never covered the effect and 5 an approval that survived a changed fact. 13 of the 17 concern one product, and the author says they "estimate no general failure rate". [opened]
  - Without a change signal, all five models mostly completed tasks with unauthorized effects. Timely notice prevented nearly all of these for three models. [opened]
  - Claims scoped to the effect's own facts kept all nine benign cases; coarse service-wide counters refused them all. [opened]
  - Limit: omitted dependencies can admit wrong effects, and unrelated ones can reject valid effects. The policy must declare them. [opened]
- **Closure gap:** Maximiliano Armesto and Christophe Kolb, "Toward a Science of Intent: Closure Gaps and Delegation Envelopes for Open-World AI Agents", v2 of 3 May 2026. Its four gaps are **semantic, evidentiary, procedural, institutional**. It "reports no new empirical evaluation". Table 1 already maps each gap to a move: ask, retrieve, use an approved path, or escalate. [opened] — [arXiv 2604.25000](https://arxiv.org/html/2604.25000)

### Inferences
- The user's list (temporal, procedural, evidentiary, institutional) is not the paper's list. Do not attribute it to them.

## 2. Minimal premise set: what is left?

### Takeaway
"Cancel only if a fact the approval rests on changed" is already built and tested. What remains is upstream: the premises are machine-read from a notice, and the change usually arrives in a different document.

### Cited Findings
- **Closest prior work: Authorization Closure Graph (ACG)**, Tongji University, 26 Sep 2026. It invalidates only affected authority, preserves the rest, and asks for the smallest missing approval. A BOUNDED node keeps approval while a limit holds: an $80 quote satisfies a $100 cap. On its constructed ClosureBench cases, Safe Task Success was: reuse old approval 25.0, reset everything 37.5, ACG 91.7. Stated limit: it needs correct dependency specifications and authoritative observations. [opened] — [arXiv 2609.32428](https://arxiv.org/pdf/2609.32428)
- **Database views (1986):** conditions for updates that cannot affect a derived result. [snippet] — [Blakeley, Coburn, Larson](https://www.vldb.org/conf/1986/P457.PDF)
- **Build systems:** if a rerun step gives the same output, later steps are skipped ("early cutoff"). [snippet] — [Build Systems à la Carte](https://www.microsoft.com/en-us/research/uploads/prod/2018/03/build-systems-a-la-carte.pdf)
- **Truth maintenance:** Doyle recorded the reasons for each belief; de Kleer tracked sets of assumptions. [snippet] — [Doyle 1979](https://dspace.mit.edu/entities/publication/5377b306-4ecc-4687-b1f5-78cbb4a0543a)
- **Why-provenance:** the minimal witness basis is the formal name for a minimal premise set. [snippet] — [Buneman, Khanna, Tan](https://repository.upenn.edu/cis_papers/210)
- **Stale approvals over time:** "Approved Too Late" estimates how long an approval stays valid. [abstract] — [arXiv 2608.26306](https://arxiv.org/abs/2608.26306)
- **Typo or real change?** RegTrack labels 4,772 pairs of EU provisions with six change types, to tell formatting edits from changed obligations. [abstract] — [ACL SRW 2026](https://aclanthology.org/2026.acl-srw.68/)

**Estimate from our own table** ([31 changed cycles](../Nine%20research%20directions%20reconsidered/notice_changes_table.csv); my count):

| Rule for cancelling "submit by the old deadline" | Result |
|---|---|
| Cancel on any change | Needless in the **20 of 31** cycles where only the application deadline moved, and later |
| Watch the deadline field only | Misses a recorded change elsewhere in **11 of 31**: JEE Main, NEET UG, CUET UG, GATE, SSC CGL, SSC GD, MHT CET, KCET, GUJCET, OJEE, AMU |
| Watch the approved file's hash | **Under-cancels too.** UPSC Civil Services and BHU changed on a web page or separate notice while the original still shows the old date |

### Inferences
- The 11 are misses of a change, not proven harms. Some came after the application closed, and OJEE's eligibility change was a loosening.
- Bound approval cannot work without finding the newer notice. **Direction E depends on Direction A.**
- A moved deadline should notify, not cancel. "Deadline is on or after today" survives an extension; "deadline equals 8 March" does not.

### Idea card: "same fact, different paper" (what survives)
- **Prior work:** ACG and CTA for the mechanism; RegTrack for edit types.
- **Open:** false and missed cancellations when premises are extracted from photos and matched across a bulletin, a separate extension notice and a portal page. No measurement of this was found.
- **Why not a chatbot:** a chat can compare two files it is given. It has no enforced block at the moment of sending. The gap is one of product state, not intelligence.
- **Likeliest failure:** the same page read twice gives two values, so approvals flicker. Second: the model omits a premise, so the lapse never fires.
- **Smallest test:** 20 notices, three versions each: re-scan, typo fix, one real change. Read each twice. Compare hash, all fields, one field, and declared conditions. Pass: no missed real change and at most 1 needless cancel in 40. Kill it as a claim if "all fields" does as well.
- **Pitch status:** a safety property, not a headline.

## 3. Does an office reply close a gap?

### Takeaway
Only sometimes. A reply that contradicts a clear bulletin is unsafe to act on. A reply on a point the bulletin leaves silent is useful, but still weaker than a published correction. **No case was found holding a university bound by an email reply.**

### Cited Findings
- **Sonam Rawal v University of Delhi (24 Jan 2023).** The online form listed her degree as eligible; the bulletin did not. The bulletin prevailed: it has the force of law, and "there is no estoppel against law" (paras 27-28). The court also noted that she **"did not even seek clarification"** (para 29). [opened] — [judgment copy](https://courtkutchehry.com/judgments/sonam-rawal-vs-university-of-delhi-and-ors), [SCC Online](https://www.scconline.com/blog/post/2023/01/30/delhi-high-court-rules-information-bulletin-has-the-force-of-law-eligibility-criteria-given-in-bulletin-of-information-will-prevail-over-the-one-given-in-admission-prospectus-legalnews-legalresearch-l/)
- **Suvan Yaduvanshi v University of Delhi (3 Nov 2026)** follows it: no estoppel or legitimate expectation against the bulletin, even where the university's own form was inconsistent (para 48). [opened] — [judgment](https://www.livelaw.in/pdf_upload/2026/11/03/jsm03112026cw131672025175523-709703.pdf)
- **Silence helps the candidate. Shah v AIIMS (2 Feb 2026):** the prospectus was "totally silent" on training split across institutes, so AIIMS could not add words; its rejection was quashed (paras 40-53). [opened] — [Delhi High Court](https://delhihighcourt.nic.in/app/showFileJudgment/JSM02022026CW782026_160733.txt)
- **Vagueness helps the candidate. Irfan Ahmad Hakak v UT of J&K, 2026 INSC 1104 (5 Oct 2026):** the employer "did not make any effort to clarify the ambiguity", so it is read for a candidate who prima facie qualifies. The job offer was upheld, but the direction on back-dated benefits was disturbed. The judgment is marked non-reportable and concerns recruitment, not admission. [opened] — [judgment](https://www.verdictum.in/pdf_upload/2026/10/10/87742sc-1785973.pdf)
- **An email "no" is not always final. Jarwal v JoSAA (28 Apr 2026):** one clarification email to IIT Guwahati went unanswered. IIT Roorkee later emailed that he was ineligible. The court let him sit the exam provisionally. Interim order only. [opened] — [order](https://livelaw.in/pdf_upload/2026/05/04/highcourtorder-671491.pdf)
- **The duty to look stays with the candidate.** Admission was lost despite a claim that fee emails went to spam. [opened] — [Meena v DTU, 23 Dec 2026](https://delhihighcourt.nic.in/app/showFileJudgment/77723122026LPA8932026_120526.pdf). A spot-round notice placed on the home page, not the usual tab, was enough. [opened] — [Kumar v DU, 9 Oct 2025](https://delhihighcourt.nic.in/app/showFileJudgment/59309102025CW137592025_191904.txt)

### Inferences
- Status ladder: published bulletin or corrigendum, then a written desk reply, then a phone call. The app should never turn a verdict to "settled" on a desk reply that contradicts the notice. It should say "ask them to publish this".
- These are mostly Delhi decisions found by keyword. Other courts may differ.

## 4. Which facts can only the office settle?

### Takeaway
Six types appear in the cases. For only some is a desk reply enough.

### Cited Findings and classification
The type labels and the last column are my [inference]. The cases show that each type occurs, not how often.

| Gap | Example | Who settles it | Is a desk reply enough? |
|---|---|---|---|
| Rule is silent | Shah: split training | Issuer, then court | Helps; publication is better |
| Rule is vague | Hakak: "3 years' experience" | Issuer, then court | Helps |
| Two official sources conflict | Sonam Rawal: form against bulletin | Bulletin prevails; issuer corrects | **No**, if it contradicts the bulletin |
| Application of a rule to one person | Jarwal: was the seat "accepted"? | Issuer, then court | Informative, contestable |
| Equivalence of a degree | [Guru Nanak Dev University v Katwal (2008)](https://practicalacademic.blogspot.com/2008/10/from-supreme-court-of-india_197.html): needs a specific published order. [opened, summary] | Academic body | **No**; ask for the order |
| Live state: seats, payment received, document accepted | [CUET PG FAQ](https://sanskrit.nic.in/uploads/2023_03_24_Notification_CUET_(PG)_2023_FAQ.pdf): documents are verified by the concerned university, not at application. [opened] | Office or portal | Yes, with date and reference |

### Reply rates
- Indian figures already collected (MPs 9.5%, CPGRAMS, RTI) are in [who_replies_and_routing.md](../Reasons%20to%20choose%20us%20over%20chatbots/who_replies_and_routing.md); not repeated here.
- US cities answered 54% of email requests. [abstract] — [Epstein et al. 2021](https://consensus.app/papers/details/w:fa901fe8-99eb-461a-a03a-7b1f570245a8/?utm_source=claude_code)
- An email to 547 US state agencies produced 377 analysed responses, **including auto-replies**, so this is not a human reply rate. [abstract] — [Tsai et al. 2022](https://consensus.app/papers/details/w:d6e6f0af-52ba-43ef-b37f-a43847970cbd/?utm_source=claude_code)
- Even where questions are part of the job, silence is common: construction queries had a median reply time of 9.7 days, and about 35% got no reply in Asia. [opened] — [Navigant 2013](https://www.cmaanet.org/sites/default/files/resource/Impact%20%26%20Control%20of%20RFIs%20on%20Construction%20Projects.pdf)

### Gaps
- No email or mystery-shopper audit of Indian universities or administrative offices was found, here or in earlier notes. The team's 40-college test would be the first such figure we know of.
- No NTA or UGC helpline reply rate was found. RTI and CPGRAMS records were not mined for gap types.

## 5. Has routing an unknown to its owner been done?

### Takeaway
Partly. User-or-world routing is published. Issuer and time as owners, with a rule for how far each owner's answer counts, was not found.

### Cited Findings
- **ProUR** routes each doubt to ACT, CLARIFY (the user) or VERIFY (the environment). [abstract] — [arXiv 2609.32255](https://arxiv.org/abs/2609.32255)
- **LHAW** labels missing information outcome-critical, divergent or benign, close to "skip unknowns that cannot flip the verdict". [snippet] — [arXiv 2602.10525](https://arxiv.org/pdf/2602.10525)
- **"Ask Early, Ask Late, Ask Right"** studies when to ask. [snippet] — [arXiv 2605.07937](https://arxiv.org/html/2605.07937)
- **Learning to defer** picks among several experts by quality and cost. [snippet] — [arXiv 2504.12988](https://arxiv.org/html/2504.12988v4)
- **ConRAP** writes clarification questions for contracts; evaluators found 70% useful. [abstract] — [arXiv 2403.08053](https://arxiv.org/abs/2403.08053)

### Idea card: owner **and** authority
- **Open:** an answer can come from the right owner and still not settle the point. No paper found scores that.
- **Why not a chatbot:** a good prompt can probably name the owner once. It will not hold the unknown open for days, or refuse to upgrade a weak reply, unless built to.
- **Likeliest failure:** a strong model with a one-page prompt routes equally well, leaving only a product feature.
- **Smallest test:** 40 real unknowns, two human labellers, five owners plus "would this answer settle it?". Compare against a prompted chatbot. Kill if the chatbot is within 5 points.

## 6. Sharper idea: the public clarification request

### Takeaway
**Do not ask the office for an answer. Ask it to publish one line that settles clause X for everyone, before the deadline.** One reply then helps every holder of the notice and sits closer to the notice's own authority.

### Cited Findings
- Indian government buying already works this way. A bidder asks in writing, and "Copies of the query and clarification shall be sent to all prospective bidders". [opened] — [Finance Ministry manual, June 2022 update, printed p. 94](https://old.nitdelhi.ac.in/wp-content/uploads/2024/08/Manual-for-Procurement-of-Goods.pdf). A 2024 edition exists; its wording was not checked.
- Courts have faulted a candidate for not asking (Sonam Rawal, para 29) and an employer for not clarifying (Hakak).

### Idea card
- **How it works:** the app finds a clause that is silent or conflicting and flips this user's verdict. It drafts one question with both readings and their results: "Clause 4.3: does training at two institutes count? (a) yes (b) no. Please publish the answer on the notice page." The user sends it. The app watches the page and applies a published answer to every holder.
- **Prior work:** tender queries, construction information requests, ConRAP. No equivalent for admission or exam notices was found; no dedicated search was made.
- **What is new:** choosing the question by verdict flip, wording it so either answer settles it, and tracking private reply and published correction as different states.
- **Why not a chatbot:** it can write the email. It does not pool holders, watch for publication or carry the answer to others.
- **Evidence value [inference]:** a dated question before the deadline may help show the candidate was diligent. No case found turned on one. Never promise legal benefit.
- **Likeliest failure:** offices ignore requests to publish. Also, an adverse answer creates a record against the user and may hurt others, so warn before sending. Many holders sending the same text would look like spam: send one, not a hundred.
- **Smallest test:** split the planned 40-college email test: 20 ordinary questions, 20 two-option questions asking for publication. Score reply, whether it settles the clause, and publication. Twenty per arm shows only large differences. Any publication is a strong demo; zero publications and three or fewer settling replies kills it.

### Gaps
- Whether two-option wording raises reply rates: no experiment found.

## Search log
Consensus: 1 search used. Its message, word for word: "Create or connect a free Consensus account to return more than 3 results per search in Claude Code.: https://consensus.app/sign-up/?utm_source=claude_code&auth=claude_code"
