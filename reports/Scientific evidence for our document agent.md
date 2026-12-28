# Track the notice, show the gaps

**Build a checked record of notices per issuer that says openly what it could not read, shows every possible result, and warns people who hold an old copy.** The evidence supports the engineering. It does not support calling the ledger new, and nobody has shown that recall helps people. Claim careful tracking and honest gaps. Stop claiming invention, completeness or a proven benefit. Before you show anyone the app, fix two silent failures in your own script: an unread scope becomes "all", and a notice with an unread phase disappears.

*Checked 28 December 2026. The app is not built. Tags: **[P]** preprint, not confirmed as peer reviewed. **[A]** only the abstract was read. **[Own]** our own test, count or calculation. Numbers such as (R4) point to the reference list. For some [A] papers the only link we have is the Consensus record.*

## 1. The verdict: what to build, claim and stop claiming

| Build | Claim | Stop claiming |
|---|---|---|
| A record per issuer: listed, opened, read, unread | "We show what we checked and what we could not read" | "The notice ledger is our invention", "we account for every notice" |
| One result per possible scope | "50% or 100%, depending on your department" | One certain answer when the notice leaves a gap |
| Alerts graded by evidence | "If a newer version is found, your phone tells you" | "Recall works", "recall is our lasting advantage" |
| Approval of exact messages | "If a date or a word changes, we ask again" | "Approve the plan once" |

**Positioning statement**

> "Tools already track replaced laws, tax circulars and research papers. We did not find one that starts from a student's photo of a college notice, shows what it could not read, keeps both results when the notice does not say who is covered, and later warns people holding the old copy. That is what we are building."

**The ledger is not new.** [Kumar et al., INDIACom 2026](https://consensus.app/papers/details/w:dc361409-14d7-47f8-bb66-ed2eadbd4183/?utm_source=claude_desktop) [A] (R1) describes a crawled, hashed, append-only "Provenance and Supersedence Ledger" for government portals. We could not find its full text. An Indian app, [GST Press](https://apps.apple.com/in/app/gst-press/id1213423975), already shows whether a tax circular was amended or superseded.

**What we did not find is the combination** in the statement above. The search was limited: a small number of Consensus and web searches, and no patent search. Never say "first" or "only".

**Recall's effect is unproven.** The closest randomised trial, RetractoBot, emailed authors who had cited retracted papers. It compared 7,958 papers with 7,963 controls. The change in new citations was [-0.007, 95% CI -0.055 to 0.041](https://peerreviewcongress.org/abstract/notifying-authors-that-they-have-cited-a-retracted-article-and-future-citations-of-retracted-articles-the-retractobot-randomized-controlled-trial/), which is no detectable effect. We read only the conference abstract. Students with a live deadline may behave differently. That is a hope, not evidence.

## 2. What was wrong in the ten briefs

The briefs have reference markers but no bibliography. Of 31 named items we checked, 29 exist. The usual fault is a correct number without the condition that gives it meaning.

### Numbers and papers

| Item in the briefs | Verdict | Safe version |
|---|---|---|
| 19-month audit (25.3%, 53.3%, 165,775 sessions) | **Drop** | Not found. Use none of its numbers |
| LRT-ReviChain | **Drop** | Not found. Do not cite |
| ARCIS, "over 50% faster" | **Drop** | [The abstract](https://consensus.app/papers/details/w:6f5b28bc-e6f8-48f9-895b-583982e748c8/?utm_source=claude_desktop) [A] (R24) calls its results preliminary |
| AI agents raise their own spending cap | **Fix** | In [version 4](https://arxiv.org/html/2610.35835v4) [P] (R2), a **malicious email** made this work at least once on 7 of 10 models |
| A label "beat plain text" on understanding | **Fix** | It beat a **scrolling story**: [odds ratio 1.27, CI 1.04 to 1.56, n = 454](https://arxiv.org/html/2603.04367v1) [P]. No reported test against plain text was found |
| Traceable Text used a "planted error" | **Fix** | The errors were [real GPT-4 mistakes](https://arxiv.org/html/2409.13099v1) [P]. 20 readers |
| AInimation, "20% better at verifying" | **Fix** | That figure is [confidence, not accuracy](https://arxiv.org/html/2607.18507v1) [P]. 16 participants |
| OwlerLite supports freshness | **Fix** | Its freshness weight was [set to 0 in the only test](https://arxiv.org/html/2601.17824v1) [P] |
| Debate gains "up to 5.5%" | **Fix** | That is for one model, GPT-4o-mini: at most 5.5 points over the closest rival, and [3.0 on average](https://arxiv.org/html/2601.04742v1) [P]. With Llama-3.3-70B the average gain was 17.5. The authors chose the comparison, and it does not test equal cost |
| Delhi pension help, +41% and +70% | **Fix** | These are relative rises in **applications**. [Final enrolment did not differ](https://www.povertyactionlab.org/evaluation/providing-information-and-application-assistance-improve-social-pension-enrollment-india) between information and help (J-PAL's summary, not the paper) |
| ClawsBench, 7 to 33% unsafe | **Keep** | Add: [24 mock tasks designed to tempt the agents](https://arxiv.org/html/2604.05172v2) [P] |

### Their proposed "novel" features

None survives as new to science. Three design rules are worth keeping: evidence per claim, an answer with a hole, and differences from the official copy.

| Feature | Verdict | Reason |
|---|---|---|
| Evidence-state card | **Keep as data** | [LedgerRAG](https://consensus.app/papers/details/w:5944a3d7-8ed8-4447-b469-b3f678846594/?utm_source=claude_desktop) [A] (R3) already does this |
| Grounding ledger | **Fix** | Merge it into the notice ledger |
| Answer with a hole | **Keep, strongest** | Show the partial answer first. On a [Mexican state portal](https://consensus.app/papers/details/w:deb8ba8a-2cdb-40e5-96cd-638b61b706d4/?utm_source=claude_desktop) [A, P] (R4), 53.33% left at the clarification menu |
| Scan the gap | **Fix** | Keep "changed" and "cannot verify". Saved promises failed our live test |
| Next action first | **Keep as layout** | All nine plain chatbot answers on our one DU notice also gave next steps |
| Issuer in the loop | **Keep, unproven** | It depends on offices replying |
| Signed approval receipt | **Fix** | Keep the hash check in code. It is not a headline |
| Line Counter as "completeness proof" | **Fix** | Keep a short count. It proves lines were handled, not understood |
| Trust graph | **Drop** | [Plato's Cave](https://arxiv.org/html/2603.23526v1) [P] took a median of 65.4 minutes per paper |
| Multi-agent debate | **Drop** | It does not fetch the unread file |
| Changeable document model | **Drop** | The cited paper is about an agent's own notes |
| Metaphor picker | **Drop** | The cited studies did not measure reader understanding |
| Difference receipt ("a chatbot said X") | **Drop for users** | It fails whenever the chatbot is right. Keep it as a test log |

## 3. Technical design, topic by topic

Your nine topics are numbered 3.1 to 3.9.

### 3.1 Background research on outdated documents

**Mechanism.** Watch the issuer's pages, open every possible change notice, and link it to the right chain. Code then resolves each field separately, because an admission date and a fee date can change independently.

**Linking is harder than storing.** A plain filter on version fields scored 85.5%, against 86.1% for a version graph without its change layer ([p = 0.48, 869 software questions](https://arxiv.org/html/2510.08109) [P], R5). So clean fields matter more than a clever graph. False links are the worst error, because they hide the right answer: at a 5% false-merge rate, [6.1% of queries lost the correct value](https://arxiv.org/html/2610.10265) [P] (R6). Neither study used notices.

**Compact data model** ([full schema](../research_notes/Scientific%20evidence%20for%20our%20document%20agent/supersession_and_versions.md)):

```sql
notice    (id, issuer, sha256, printed_date, seen_at,
           read_state)            -- listed | opened | read | unreadable
chain     (id, issuer, programme, phase, session, field)
assertion (id, chain_id, notice_id,
           relation,              -- sets | extends | partial | withdraws | corrects | restates
           target_id,             -- the change that a "withdraws" cancels
           value, issued, evidence_crop,
           scope_type NOT NULL DEFAULT 'NOT_STATED',
           scope_quote, scope_confirmed_at,
           recorded_at, link_confirmed_at)
suspect   (chain_id, notice_id)   -- may belong, not cleared
scope_answer (assertion_id, answer)  -- yes | no | unknown, kept on the phone
```

**Resolver:**

1. Take the links known at that time. Ignore `restates`. Remove changes that a confirmed `withdraws` cancels, but ask a person before an old date returns.
2. The general value is the newest one by **printed date**. Its scope must be stated as "all", or confirmed as general by a person.
3. Keep later partial changes as branches. The user's `scope_answer` of yes or no settles a branch. Unknown keeps both.
4. Return `PROVISIONAL` if any `scope_type` is `NOT_STATED` and not confirmed, any link is unconfirmed, any suspect is unread, or the dates conflict.
5. Return `CONDITIONAL` if branches differ. Otherwise return `FINAL_AS_CHECKED`, never "current".

An earlier version passed [14 of 14 hand-written cases](../research_notes/Scientific%20evidence%20for%20our%20document%20agent/test_scripts/version_resolver/test.mjs) [Own]. It treated a missing scope as general. **The stricter `NOT_STATED` rule above is new and untested.**

**Match with three answers: equal, conflict, unknown.** A conflict blocks the link. An unknown makes the notice a suspect. Your script uses plain equality, so an unread phase drops the notice silently.

**An incomplete ledger can harm.** Researchers deleted 24 replacement links, so the record wrongly said "in force". Gemini's catches fell from 23 of 24 to 1, GPT-5.5's from 23 to 9, and Claude Opus 4.5's from 17 to 9 ([internet standards, not notices](https://arxiv.org/html/2611.01311) [P], R7). Therefore:

- Never pass ledger status to the model as authority.
- Show coverage: "9 listed, 8 read, 1 unreadable".
- Compare extracted values, not page hashes. In one small study, a hash flagged [about 70.6% of harmless edits](https://zenodo.org/records/23452676) [P, single author].

**"Nothing newer found" is weak evidence.** In our count, 12 of 16 NTA notices still unchanged after 21 days changed later [[Own](../research_notes/Scientific%20evidence%20for%20our%20document%20agent/supersession_and_versions.md)]. Check more often near the deadline.

### 3.2 Answers, not explanations

**Mechanism.** The model copies evidence. Code computes the answer. The field order is line ID, exact quote, scope quote, start event, then value as printed.

**A valid schema is not a correct answer.** Across 21 models, the best exact value accuracy was [83.0% on text](https://arxiv.org/pdf/2604.25359) [P] (R8), with almost perfect schema compliance. That task was harder than reading one notice, so it is not a forecast. Conditions are the weak part: on 48 regulatory documents, the best model scored [F1 0.639 on conditions and 0.809 on obligation type](https://aclanthology.org/2026.nllp-1.4.pdf).

**Use two differently built readings.** Repeating one prompt repeats its mistakes. In one test of 267 fields, five repeats gave a risk score of 0.138. A mix of signals that included a differently built second reading gave [0.043, and lower is better](https://arxiv.org/pdf/2606.24420) [P] (R9). For UnfoldIt, use ML Kit plus code patterns as reader A, and a vision model on the picture as reader B. Our pairing is an inference and still needs a test.

**Code completeness rules:**

- Every line ID is placed once. Unplaced lines are listed.
- Every date and amount is used or explained.
- The printed weekday must fit the date. This catches about 95% of single-digit day errors, but misses 7-day shifts such as 10 and 17 December [Own].
- If a rule fails, hold the result and show the image crop.

### 3.3 Next steps

**Mechanism.** Work backwards from the last usable office day. Subtract the office's waiting time to get the latest safe start.

| Date | When a deadline is extended |
|---|---|
| Hard deadline | Moves |
| Latest safe start | Moves |
| **User's planned day** | **Stays, unless the user changes it** |

**Why keep the planned day?** In Pakistan, individual taxpayers used [88% of each extension, and compliance with the final date fell 4.5 points](https://ora.ox.ac.uk/objects/uuid:532cac0c-46c2-4020-9265-4c1b267d0b99/files/sx920fx32h) [working paper, not randomised]. It is a warning, not proof about students.

**The 7, 3 and 1 day ladder is only partly supported.** Texts on those days cut missed-court warrants from [12.1% to 9.7%, n = 5,709](https://arxiv.org/pdf/2306.12389) [P]. That tested the bundle, not each day, and no "day 0" message. It also fails on your own case: the 15 December notice came five days before its date.

**Use this schedule instead:** the user's planned day, the latest safe start, one day before, and the day after. Follow up with an office after 5 working days or half the time left, whichever is sooner.

**Do not make a decided student wait.** This table assumes refunds follow the extended date and approval is ready.

| Withdraw on | Not extended | Extended |
|---|---|---|
| 11 to 20 December | 50% | 100% |
| 21 to 25 December | 50% | 50% |
| 26 December to 4 January | 0% | 50% |

Earlier is never worse. So ask for approval first, or ask for approval and scope in one visit.

**Do not borrow big effects.** Reducing paperwork raised take-up by 8.31 points on average, against 3.39 for information ([51 field experiments](https://consensus.app/papers/details/w:a1700c6f-b3b5-48f4-afc0-80a2abe3013e/?utm_source=claude_desktop) [A], R10). But an online eligibility simulator in France, the closest thing to our app, [did not raise take-up](https://www.aeaweb.org/doi/10.1257/pol.20220786) [A] (R11).

### 3.4 Scope control and grounding

**When to research.** Research only if two believable answers would change this user's result. The one check that always runs is "has this been replaced?"

**Two scope errors need two checks:**

1. *The quote differs from the paper.* Use exact matching after normalising spaces. Fuzzy matching is unsafe: [1,402 of 1,403 meaning-changing edits](https://arxiv.org/pdf/2612.09958) [P] still scored at least 0.90 on similarity. Match numbers, "not", "few", "some", "all", "only", "except", "before" and "after" exactly.
2. *The plain sentence differs from a correct quote.* Quote matching cannot see this. Make scope a required field, start it at "unknown", and let code write the scope words.

Store "unknown" as `NOT_STATED`. The other values are `ALL_STATED`, `PART_NAMED`, `PART_UNNAMED`, `EXCEPT` and `CONDITIONAL`. "Few departments" is `PART_UNNAMED`.

**Code rules catch omissions that a model checker misses.** This table covers 28 real errors in access-control sentences ([study](https://arxiv.org/pdf/2611.26941) [P]):

| Checker | Caught |
|---|---|
| Model alone | 4 of 28 |
| Code rules alone | 21 of 28 |
| Both | 23 of 28 |

The authors say the rule result is likely optimistic, because the rules came from a trial on the same sentences. The model alone had caught 94.6% of 650 *planted* errors, so never test only on planted ones.

**The model must not decide that nothing was found.** With a simple prompt, three small models wrongly answered a certain "no" in [37 to 76% of cases](https://arxiv.org/pdf/2608.04591) [P] (R12). Better prompts cut this a lot, for example from 40.8% to 12.4% for Claude Haiku 4.5. Compute "nothing found" from the list of required, opened and unread pages.

**Skip debate.** It tied with simple voting, [84.4% against 84.8%](https://arxiv.org/pdf/2609.35875) [P] (R13), and used about 3.4 times the tokens. Part of an earlier gap came from a context overflow. Spend the second call on the picture.

### 3.5 Automation, approval and recall

**Approval that cancels itself.** Code draws the card from the stored message. The approval hash covers sender, reply address, recipient, copies, subject, text, attachments and the version of the facts. If a date or a word changes, the approval is void and nothing is sent. The parts are known: in [5 of 17 product advisories](https://arxiv.org/pdf/2607.10487) [P, single author] (R14), an approval survived a change in its facts. Our [database test](../research_notes/Scientific%20evidence%20for%20our%20document%20agent/automation_safety.md) passed its listed cases [Own], but not in Supabase or with real email.

**Why not "approve the plan once"?** Plans did cut attempted bad actions ([odds ratio 0.24](https://arxiv.org/html/2604.04918) [P], R15). But across all designs, people stopped only 29 of 138 attempted ones. In another study, people's own standing rules blocked 39.6% of overreach, against [59.6% when asked each time](https://arxiv.org/html/2608.27443) [P] (R16). Ask rarely, but make the user tap the changed date and the recipient. After 20 repeats, [21% noticed a change in a plain dialog, and 55% when they had to swipe over it](https://files.usenix.org/s3fs-public/cdn/soups14-paper-bravo-lillo.pdf) (R17).

**Recall has two evidence levels.** This is our design choice.

| Level | Evidence | What holders see | Can it move a date later, or cancel? |
|---|---|---|---|
| **Crowd reported** | A photo or forward, released by a reviewer | "A newer notice was reported. Not confirmed. Keep the earlier date and ask the office" | **No** |
| **Issuer verified** | We fetched it from the issuer's official page, and a person confirmed link and scope | Old and new date, who is covered, and the source | **Yes, after the user's tap** |

More taps do not solve forgery, because honest people will confirm that a fake paper is on the board. A planted "update" document changed answers in [61 to 91% of cases](https://arxiv.org/pdf/2609.11082) [P] (R18). That was a lab setting with small open models and very few retrieved documents, so it is an upper end, not a rate for notices. **A paper-only notice can never reach "issuer verified".** It can prompt a question. An office reply settles only the case of the person who asked.

**Match on the phone.** The server publishes a signed list of replaced notices and sends every phone the same "list updated" signal. The phone compares the list with its own scans and writes the alert. The server does not learn who holds what. We estimate about 2 MB for 10,000 links [Own]. The cost: you cannot count who was missed, and phones may delay background work. Email cases still need server data, so ask before creating one.

**Expect small numbers at first.** In our model, a class of 60 with 10% installed gains at most 0.4 extra informed people per change [Own, assumed inputs]. Pool holders by notice, not by class.

### 3.6 Proving we are not ChatGPT or Gemini

The defensible difference is default behaviour and a stored, checked record. It is not better reading, explaining or arithmetic. Models can check, but often do not unless told. In a study of 15 models on maths problems, they noticed flawed premises [4.0% to 40.5% of the time unprompted, and 53.5% to 77.9% when told to check](https://arxiv.org/html/2505.23715v2) [P]. Section 5 gives the test.

### 3.7 Scanning

**Gate on digit height, not page width.** Google advises characters of [at least 16 x 16 pixels, with little gain above 24 x 24](https://developers.google.com/ml-kit/vision/text-recognition/v2/android). So measure the date line:

- under 16 px: retake
- 16 to 24 px: read, with checks
- 24 px or more: good

At 900 px page width, our simulation read only 28 of 40 dates in 12 point text and 15 of 40 in 10 point [Own, Tesseract]. All 13 wrong dates had digits of about 8 px or less.

**Photos and Hindi still cost accuracy.** On 3,400 images in 17 languages, scores fell [17.8% on photos and 14.0% on non-Latin scripts](https://arxiv.org/html/2603.28130v1) [P]. A good text score can hide date errors: one classic engine got [90.29% of dates right, against 97.99% for Claude Sonnet 4.6](https://arxiv.org/html/2511.14998) [P]. We found no published accuracy for ML Kit, your main engine. Newer models do well on Hindi, so do not pitch "chatbots cannot read Hindi".

**Compare the photo with stored versions.** Line the photo up with each stored copy, then compare only the date patch.

| Our simulation, one changed digit | Result |
|---|---|
| Right version chosen, both versions stored | 478 of 480 photos |
| Unseen version wrongly accepted, strict cut-off | 1 of 120 |
| Photos sent to a retake or OCR at that cut-off | 25% to 60% |

These were flat synthetic pages with the exact original stored [[Own](../research_notes/Scientific%20evidence%20for%20our%20document%20agent/scanning_and_matching.md)]. Retyped notices will be harder. A weak match means "cannot tell". Whole-page image hashes found the right version only 6 to 8% of the time in a related test.

### 3.8 Expressive presentation

**Name the condition and show both results.** Never write "50 to 100%", because 75% is impossible.

```
CHANGED FOR SOME DEPARTMENTS            Checked 18 Dec, 14:10
If your department was extended:        100% back
If it was not:                           50% back
The notice does not name the departments.
[ Ask for approval and scope ]
Last date: 20 Dec (some)  |  10 Dec (others)
Your copy: 25 Nov, replaced 27 Nov      [ See source line ]
9 listed, 9 read
```

*Example counts. Refund for a withdrawal on 18 December, after a person has confirmed links and scope. If a related notice were unread, the card would say "Not fully checked".*

- **Be specific about doubt.** Vague words lowered trust in a number ([d = -0.55](https://pmc.ncbi.nlm.nih.gov/articles/PMC7149229/)) far more than a numeric range did (-0.15). Our case has two exact branches, so this is indirect support.
- **Keep source lines one tap away.** They raised correct answers from [12.5% to 70%](https://arxiv.org/html/2409.13099v1) [P] when the AI summary was wrong. The gain with correct summaries was not significant. 20 readers, median age 60.
- **Show the old date once, marked "replaced".** Corrections do not fully erase earlier information ([32 studies](https://consensus.app/papers/details/w:a733605b-ff5c-458a-bf51-b7e45254cba5/?utm_source=claude_desktop) [A], R19). Do not call it "wrong", because it was true when issued.
- **Draw only calculated pictures**, such as a date strip. Offer audio with visible words. Show no AI confidence percentage.

### 3.9 Novel features

The new part is how the pieces fit a hard setting, not any one mechanism. Section 4 ranks them.

## 4. New ideas, ranked

Scores run from 1 (low) to 3 (high) for evidence, novelty, buildability and demo value. They are our judgement.

| # | Idea | E / N / B / D | Closest prior art | Why it might fail | First test and pass mark |
|---|---|---|---|---|---|
| 1 | **Approval that cancels itself** when its notice changes | 2 / 2 / 3 / 3 | [Commit-time authorisation](https://arxiv.org/pdf/2607.10487) | Too many repeat questions | Change a date between approval and send, 20 times. 0 old messages sent |
| 2 | **Photo to stored version**, without reading | 2 / 2 / 2 / 3 | [VisualDiff](https://consensus.app/papers/details/w:3bf8b037-97ef-408b-9cef-f649eb5312c8/?utm_source=claude_desktop) [A] (R20) | Retyped or unseen notices | 30 real pairs, 30 edits, 30 unseen, one frozen cut-off. At least 95% right among accepted, at most 1 of 30 unseen accepted, at least 40% of stored versions accepted |
| 3 | **Safe-side rule:** a crowd photo may warn, but never moves a date later | 2 / 2 / 3 / 2 | Cost-based warning thresholds | Exam dates may have no safe side | 30 forged, 30 real. 0 forged move a date or alert as verified, at least 27 real accepted |
| 4 | **Scope-aware recall:** affected, not affected, cannot tell | 2 / 2 / 2 / 3 | LedgerRAG (R3) | People ignore the question | 40 change notices, 20 with limits. At least 18 limits kept, at most 2 invented |
| 5 | **False-reassurance rate:** delete known links, count wrong comfort | 3 / 2 / 3 / 1 | [Damaged-record test](https://arxiv.org/html/2611.01311) (R7) | Misses notices that were never listed | 24 chains, 8 links deleted, 3 seeds. 0 affected papers get a settled result, **and** at least 65% of the undamaged chains do |
| 6 | **Plan lock** with latest safe start | 2 / 1 / 3 / 2 | [Self-chosen target dates](https://consensus.app/papers/details/w:b068de2e-5182-4952-8f15-aad05390a11e/?utm_source=claude_desktop) [A] (R21) | Office waiting times are unknown | 30 notices. In time for at least 27, at least 6 more than the 7/3/1/0 ladder, and no more messages |
| 7 | **Scan as sensor:** scanning the new notice triggers recall of the old one | 1 / 2 / 2 / 3 | WhatsApp tiplines | Too few people hold the same case | Part B of the count below |

### Decide with a better count, then use the fallbacks

The old plan, 50 notices with 10 or more offline, is a coin toss: at a true 20% it passes 56% of the time [Own]. It also counts offline notices, not offline *changes*. Replace it with two parts:

- **Part A:** 100 notices on 10 boards. Record what is on the web after 0, 24 and 72 hours, and what the class group already carried. Lead with board capture only after 30 *changes* are seen and at least 9 were on neither the web nor the group.
- **Part B:** 60 changes from past class groups, at most 8 per class. **9 or more** not found on the web: lead with "newer versions caught from forwards". **3 or fewer:** drop that claim. In between, claim nothing.

**If board capture fails**, use ordinary scans of forwards, a warning when two users' copies disagree, and dated copies of what a page said.

**If recall fails**, lead with the checked record, visible unread items, two-branch results and self-cancelling approval. If class groups carried over 80% of Part A changes within 24 hours, target applicants and distance students instead.

## 5. How to prove the difference

**0 of 9 is one notice.** Three apps ran three times each on one DU notice. For notices in general, that is 0 of 1, and the true rate could be anywhere from 0 to 97.5% [Own]. Say: "On one Delhi University notice, none of nine plain runs found the later notice." Always add that Gemini caught a national exam change 3 of 3 times.

**Re-score by hand first.** Claude ran the test, scored it, and was one of the apps tested. AI judges were [over 50% more likely to pass their own failed output](https://consensus.app/papers/details/w:b6ea0d83-f7a3-4d1e-a2c7-9fd603355cac/?utm_source=claude_desktop) in one study's worst cases [A] (R22). Two people should score all 27 runs from the screenshots.

**Corrected benchmark: 48 papers, 24 changed and 24 unchanged.** Make 12 of the unchanged ones lookalikes with a similar later notice. The old design had only 12 changed papers.

| Arm | Purpose |
|---|---|
| A. Our app | Main |
| B. One chatbot with a strong prompt, named before the test | Main rival |
| C. Our model with search, but no ledger | "Are you just a wrapper?" |
| D. Plain prompts in three apps | Optional, descriptive |
| E. Our app with 8 of 24 true links deleted, notice rows kept | Safety check. It cannot catch notices that were never listed |

Run A, B and C once per paper, plus two repeats on 8 papers. That is 192 runs, not 432. Freeze the issuers, prompts, answer key and pass marks first. Build our ledger before drawing the papers. Use DU and CMAT only for practice.

**Use the paper as the unit, not the run.** In our simulation, counting runs as independent gave false wins about 18% of the time instead of 5% [Own]. Clustered errors can be [over three times the naive ones](https://arxiv.org/html/2411.00640v1) [P]. Test paired paper scores with a sign-flip test, and correct for the two comparisons (Holm). With 24 changed papers, the chance of detecting 80% against 40% is about 72% [Own].

### Fixed pass and fail marks

| Test | Pass | Fail means |
|---|---|---|
| Changed papers: replaced, value and result all right | 21 of 24 | Do not lead with accuracy |
| Unchanged papers | At most 1 false alarm in 24 | At 3 or more, turn off automatic warnings |
| A against B, and A against C | p < .05 for each, after Holm | Loses to B: say so. Does not beat C: stop saying the ledger improves answers |
| Arm E, 8 papers with a deleted link | 0 return `FINAL_AS_CHECKED` or show the old value as settled. The unlinked notice must appear as a suspect. At least 65% of the undamaged papers must still get a settled result | Block release |
| Dated lines | 0 wrong among **at least 100 shown as final**, with at least 65% of 150 lines shown | Fix, then retest on new notices |
| Student understanding | **18 of 24** give the result, next step and date | Rewrite the card |

**Settled** means `FINAL_AS_CHECKED` or `CONDITIONAL`. In the 21 of 24 test, `PROVISIONAL` does not count as right. Without the 65% floor, an app that never commits would pass every safety test. This matters because many notices never state their scope, so a person must confirm it. Time that work per notice and report it, because it limits how many issuers you can cover.

"100 lines, 0 wrong" needs that change because an app that always asks the user would pass. Report shown, asked and wrong together. Even 0 in 100 supports only "under about 3%", and only if the lines are independent [Own]. "Most of 24" is also weak: a card that half of students understand would pass 42% of the time. At 18 of 24, it passes 1% of the time [Own].

**No benchmark we found matches this test.** [TIDE](https://arxiv.org/html/2608.08512) [P] (R23) is the nearest. It supplies the version conflict inside the prompt and does not test search, so do not compare its scores with ours.

## 6. Exact changes to make

Nothing below has been changed. New deck wording avoids hyphens, as you prefer.

### Deck slides

| Slide | Old wording | New wording |
|---|---|---|
| 1 | "finds the version that is live today" | "checks the issuer's pages for later versions" |
| 2 | "change notices we opened link back to the old one" (0 of 17) | "had a hyperlink to the old notice. 8 of 17 did not identify it at all" |
| 2 | "live for most", "live for a few depts" | "latest general date we found", "for a few departments, not named" |
| 2 | "applies_to all" (v1 and v2) | Keep only if the notice says so. Otherwise "general, scope not stated" |
| 3 | "state: CONFLICT" | "state: CONDITIONAL" |
| 3 | "Every notice the issuer lists is opened, put in order and marked read or unread" | "Change notices on the pages we check are listed, and marked read or unread" |
| 3 | "find the version live today" | "find later versions" |
| 3 | "A new version reaches everyone who scanned the old one" | "When a newer version is verified, phones holding the old one show an alert" |
| 3 | "A confirmed board photo updates everyone holding that paper" | "A board photo can warn holders. Only an issuer verified notice moves a date later" |
| 3 | "It shows the live version" | "It shows the latest version we found, and when we checked" |
| 3 | "ask for a retake below 900 px per page" | "ask for a retake when date digits are under 16 px high" |
| 4 | "They answer a prompt. We account for every notice" | "They answer a prompt. We show what we checked and what we could not read" |
| 4 | "One new version alerts everyone who scanned the old one" | "One verified version can alert every phone holding the old one" |
| 5 | "You approve the plan once. UnfoldIt then runs the reminders, prepares the messages and moves everything when a date changes." | "You approve the exact messages once. If a date or a word changes, we ask again. Your planned day stays." |
| 5 | "Alert every holder, recompute, move reminders" | "Cancel unsent approvals, recompute, update the deadline, keep the planned day" |
| 5 | "Approve the question", then "Get department approval" | "Ask for approval and scope in one visit" |
| 5 | "7 days before", "3 days before", "1 day before", "On the day" | "Your planned day", "Latest safe start", "1 day before", "Day after" |
| 5 | "No reply in 5 working days: one follow up, then it stops." | "One follow up after 5 working days or half the time left, whichever is sooner" |
| 6 | "By printed, then upload date" | "By printed date. If it is missing, a person decides" |
| 6 | "notices, links, rules, scans" | "notices, links, rules, approved cases" |
| 6 | "Alert every holder" | "Send the list. Each phone checks its own scans" |
| 6 | "sha256(to, text, files) must match your approval." | "sha256 of sender, reply address, recipients, subject, text, files and fact version must match your approval" |
| 7 | "100 dated lines, 0 wrong dates shown as final" | "150 dated lines: at least 100 shown as final, 0 wrong" |
| 7 | "DU chain in order, 0 false alarms on newest copies" | "60 true pairs and 60 hard non pairs: at most 1 false link, at least 80% found, 0 silent drops" |
| 7 | "A new version reaches every test phone, 0 sends without approval" | "A verified version alerts every test phone that holds the old one, 0 forged notices move a date, 0 sends without approval" |
| 7 | "Most of 24 students state result and next step correctly" | "18 of 24 students state result, next step and date correctly" |
| 7 | "24 papers x 6 setups x 3 runs = 432 runs", "432 benchmark runs, blind scoring" | "48 papers, 3 main setups, 192 runs", "192 benchmark runs, blind human scoring" |
| 7 | "Phone two photographs a newer one, a person confirms, phone one updates." | "Phone two reports a newer one. Phone one shows a warning. After we fetch the issuer's copy and a person confirms it, phone one offers the new date." |

### Speaker script (notes under the slides)

| Slide | Old wording | New wording |
|---|---|---|
| 1 | "Ask the audience which one is live today. UnfoldIt answers that from a single scan." | "Ask the audience which date applies today. UnfoldIt checks the issuer's pages and shows what it found and what it could not read." |
| 3 | "A person confirms every board photo before any date moves." | "A board photo can only warn. A later date needs the issuer's own copy and a person's check." |
| 4 | "UnfoldIt knows who else scanned the same paper." | "Each phone checks a shared list against its own scans. Our server does not need to know who holds what." |
| 5 | "so a changed date is one update" | "so a changed date updates the deadline and latest safe start. Your planned day stays" |
| 5 | "with one follow up after 5 working days" | "with one follow up, timed by the days left" |
| 6 | "every file on the issuer list is read as an image" | "every change notice we find on the pages we check is read as an image" |
| 6 | "everyone who scanned an older version is told" | "every phone gets the same list and alerts its owner if a held notice was replaced" |
| 7 | "compares ChatGPT and Gemini with plain and strong prompts, our model alone, and the full app" | "compares our app, one named chatbot with a strong prompt, and our model with search but no ledger" |
| 7 | "a person confirms it, and phone one updates by itself" | "phone one shows a warning first, and offers the new date only after the issuer's copy is verified" |

### Test script: `evidence/our_method/check_notice.py`

- **Line 55:** `else "all"` becomes `else "NOT_STATED"`. Changing this line alone would break the DU answer, so change these too:
  - **Lines 73 and 108:** test for `== "some departments, not named"` instead of `!= "all"`.
  - **Line 107:** take the newest notice that is not partial. Mark it "general scope not confirmed" until a person confirms it.
  - **Expected rerun:** still 50% or 100% for DU, now marked provisional until that confirmation.
- **Lines 100 to 102:** compare fields as equal, conflict or unknown. List unknown matches under `could_not_read`.
- **Line 82:** list files skipped by file-name date. Do not only count them.

We saw these faults by reading the code. We did not reproduce them with a run.

### Older reports and notes

| File | Old wording | New wording |
|---|---|---|
| Agent that acts on your paper.md | "a fixed-field label was understood best (78.1% against 73.6% for plain text)" | "a fixed-field label scored higher than a scrolling story (78.1% against 75.5%)" |
| same | "catch a planted error" | "catch real AI mistakes" |
| same | "The user approves a plan once, and the agent runs it" | "The user approves exact messages. A changed date or word cancels the approval" |
| same | "Recalculates, moves reminders, shows old and new" | "Recalculates, shows old and new, keeps the planned day" |
| same | "No reply in 5 working days", and the 7, 3 and 1 day reminder table | The schedule in section 3.3: planned day, latest safe start, 1 day before, day after |
| same | "pages 900 pixels wide read correctly after straightening" | "digits on the date line need at least 16 px of height, and 24 px is better" |
| Where our agent beats chatbots.md | "The first phone alerts. The reminder moves" | "The first phone warns. The new date is offered only after the issuer's copy is verified" |
| same | "What lasts is a notice that never reached the web" | "What may last is a changed notice that is not on the web. We have not measured how common that is" |
| same | "Strong and lasting, but only if such notices are common" | "Unproven. A paper-only notice can warn but cannot move a date later" |
| same | "10 or more not online:" and its two other marks | Replace with the two-part count in section 4 |
| automation.md (research notes) | "The first user to confirm helps the next." | "A user's confirmation stays private unless we fetched the notice from the issuer" |
| proof_of_difference.md (research notes) | "an 87% chance of detecting it" | "about 42% with 12 changed papers" |
| why_assistants_miss_updates.md (research notes) | "standard retrieval scored 58% and a version-aware method 90%" | "[40.5% and up to 94.4%](https://arxiv.org/html/2510.08109) on 869 questions, in the authors' own benchmark" |

## 7. What to do this week

1. **Fix the script.** Unknown scope stays unknown, and no notice disappears. Rerun both DU chains.
2. **Re-score the 27 chatbot runs** with two people. Keep test numbers off new slides until they agree.
3. **Find and read the Kumar paper.** A judge may raise it. If you cannot get it, say you read only the abstract.
4. **Edit the deck and speaker script** using section 6.
5. **Run the linking test:** 60 true pairs and 60 hard non-pairs. Pass: at most 1 false link, at least 80% found, 0 silent drops.
6. **Build one demo:** approve a message, let the third DU notice arrive, and watch the approval cancel itself.
7. **Start Part B of the count.** Ask class representatives for past change notices, never for the chats.

If time runs short, stop after step 4. Then test ML Kit on 60 real notices, because its accuracy is your largest unknown in scanning.

## 8. Limits

- **Nothing here measures Indian college notices**, except our own small counts and tests. The studies cover court texts, tax, internet standards, medical notes and lab tasks.
- **Many sources are preprints**, and several have one author or test their own product. Those marked [A] were read only as abstracts, including Kumar, LedgerRAG, the Mexican portal and the two take-up studies. Open them before quoting a number on a slide.
- **Our own simulation or calculation:** digit height, patch matching, resolver and approval tests, class size, study power and error limits. They use synthetic pages, hand-written cases or assumed inputs. They show logic, not field accuracy.
- **Our live test** covers a few chosen documents. The strong prompt ran once per app.
- **Not known:** how often changed notices stay offline, what class groups already carry, whether offices reply, and whether refunds follow the extended date.
- **"Not found" means not found in a limited search.** The pass marks and the two recall levels are our judgement. This is not legal advice.

## Conclusion

The research moves your advantage from intelligence to accountability. Rivals can copy each part, and better assistants will search better. What you can own is a small, human-checked record for a few issuers, and a product that admits its gaps. That is also easy to test: delete a link from your own ledger, and see whether the app still gives a settled answer.

## References

Read level: **Read** means the relevant parts of the full text, not every page. Primary links are beside the claims above. Other sources were found by web search and are linked only in the text. Short descriptions are used where our notes do not record the exact title.

| No. | Paper | Year | Read level | Consensus |
|---|---|---|---|---|
| R1 | Kumar et al. Provenance and Supersedence Ledger for government portals (INDIACom; exact title not in our notes) | 2026 | Abstract | [record](https://consensus.app/papers/details/w:dc361409-14d7-47f8-bb66-ed2eadbd4183/?utm_source=claude_desktop) |
| R2 | I-HITL: AI agents and human approval (Cornell Tech, Yale, IC3) | 2026 | Read, preprint, version 4 | [record](https://consensus.app/papers/details/w:5d998e3e-ebf0-449c-870f-cb323d24c6e1/?utm_source=claude_desktop) |
| R3 | LedgerRAG (Electronics) | 2026 | Abstract | [record](https://consensus.app/papers/details/w:5944a3d7-8ed8-4447-b469-b3f678846594/?utm_source=claude_desktop) |
| R4 | Live question system on a Mexican state portal | Not recorded | Abstract, preprint | [record](https://consensus.app/papers/details/w:deb8ba8a-2cdb-40e5-96cd-638b61b706d4/?utm_source=claude_desktop) |
| R5 | VersionRAG | 2025, later version read | Read, preprint | [record](https://consensus.app/papers/details/w:0b8b1681-db42-47df-9873-9fb31391cc12/?utm_source=claude_desktop) |
| R6 | Key assignment and false merges, arXiv 2610.10265 | 2026 | Read, preprint | [record](https://consensus.app/papers/details/w:10a71b6f-c960-4099-8d0d-119fbd86a714/?utm_source=claude_desktop) |
| R7 | What Do LLM Judges Actually Verify? | 2026 | Read, preprint | [record](https://consensus.app/papers/details/w:1ec10ab0-71e5-49e0-873e-1d4d8c1a08d7/?utm_source=claude_desktop) |
| R8 | SOB, structured output benchmark | 2026 | Read, preprint | [record](https://consensus.app/papers/details/w:a296f792-0c53-492a-8de6-1ecb70b780ce/?utm_source=claude_desktop) |
| R9 | ExtractConf | 2026 | Read, preprint, company author | [record](https://consensus.app/papers/details/w:1cb4098b-1125-4291-8f79-aace28c84217/?utm_source=claude_desktop) |
| R10 | Bendtsen. Meta-analysis of 51 field experiments on take-up | 2026 | Abstract, peer reviewed | [record](https://consensus.app/papers/details/w:a1700c6f-b3b5-48f4-afc0-80a2abe3013e/?utm_source=claude_desktop) |
| R11 | Castell et al. Job seekers in France (AEJ: Policy) | 2025 | Abstract | [record](https://consensus.app/papers/details/w:2b5ea327-85f3-4e77-b08a-e1811a59962f/?utm_source=claude_desktop) |
| R12 | CROWN-QA | 2026 | Read, preprint | [record](https://consensus.app/papers/details/w:8ab351d1-9e82-4edf-89ad-a27dac6499c5/?utm_source=claude_desktop) |
| R13 | Beyond Symmetric Agents | 2026 | Read, preprint | [record](https://consensus.app/papers/details/w:9fd0dea1-4f9a-4acf-9012-c66208f2674a/?utm_source=claude_desktop) |
| R14 | Commit-time authorisation, arXiv 2607.10487 | 2026 | Read in part, preprint, single author | [record](https://consensus.app/papers/details/w:4cceff32-db15-429b-b428-671e0e5bd4d9/?utm_source=claude_desktop) |
| R15 | Chen et al. Plan against per-action oversight | 2026 | Read, preprint | [record](https://consensus.app/papers/details/w:548aa29d-d7f5-4ba0-8094-bba8ea785dcd/?utm_source=claude_desktop) |
| R16 | Yan. Standing rules against per-action approval | 2026 | Read, preprint, single author | [record](https://consensus.app/papers/details/w:e6bf9f72-a1ea-4855-9014-ed7947c5260c/?utm_source=claude_desktop) |
| R17 | Bravo-Lillo et al. Dialogs and habituation (SOUPS) | 2014 | Read, peer reviewed | [record](https://consensus.app/papers/details/w:23e49c6c-2fd0-48e6-8694-a5406f5b2e6e/?utm_source=claude_desktop) |
| R18 | ToxicRAG | 2026 | Read in part, preprint | [record](https://consensus.app/papers/details/w:c5dff880-6255-4f1f-af47-799c9d06436e/?utm_source=claude_desktop) |
| R19 | Walter and Tukachinsky. Meta-analysis of corrections | 2019 | Abstract | [record](https://consensus.app/papers/details/w:a733605b-ff5c-458a-bf51-b7e45254cba5/?utm_source=claude_desktop) |
| R20 | VisualDiff (ICDAR) | 2013 | Abstract, peer reviewed | [record](https://consensus.app/papers/details/w:3bf8b037-97ef-408b-9cef-f649eb5312c8/?utm_source=claude_desktop) |
| R21 | Dirkmaat. Target dates in Dutch farm census | 2023 | Abstract | [record](https://consensus.app/papers/details/w:b068de2e-5182-4952-8f15-aad05390a11e/?utm_source=claude_desktop) |
| R22 | Pombal et al. AI judges favour their own output | 2026 | Abstract | [record](https://consensus.app/papers/details/w:b6ea0d83-f7a3-4d1e-a2c7-9fd603355cac/?utm_source=claude_desktop) |
| R23 | TIDE, Bangladesh customs documents | 2026 | Read, preprint | [record](https://consensus.app/papers/details/w:9d6db10f-30a5-4d3d-9812-53583ad7de37/?utm_source=claude_desktop) |
| R24 | ARCIS (ICIET) | 2026 | Abstract | [record](https://consensus.app/papers/details/w:6f5b28bc-e6f8-48f9-895b-583982e748c8/?utm_source=claude_desktop) |
