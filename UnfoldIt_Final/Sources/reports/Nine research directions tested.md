# Lead with "is this paper still valid?"

**Of the nine directions, build the project around direction 2, outdated documents.** The document you gave me picks directions 1, 3 and 4 because chatbots are "structurally incapable" there. That is no longer true for any of the three. Direction 2, which it left out, has the best outside evidence and matches your own live test.

*Checked 28 December 2026. Nine Haiku agents collected sources, then Opus 5.6 read the key papers and corrected the agents. Tags: **[P]** preprint, **[A]** abstract only, **[Own]** our own test. Pass marks are our judgement. Fix them before you start. **The app is not built, and none of the tests proposed here have been run.***

## 1. The new shortlist

| Direction | Verdict | Role in the project |
|---|---|---|
| **2. Outdated documents** | **Lead** | The claim you defend on stage |
| 9. Closed-loop checking | Merge into 2 | The method: how you check |
| 1. Right evidence | Keep, narrowed | Trust: show the proof beside the date |
| 6. Page structure | Keep, narrowed | Trust: mark what was not read |
| 3. Proactive alerts | Keep, narrowed | Delivery: scanning is the request |
| 4. Bound approval | Feature only | Safety: an old approval cancels itself |
| 5. Memory | Plumbing | A dated table, plus a receipt |
| 7. Evidence weights | Drop, replace | A rule for changes that hurt the student |
| 8. Behaviour signature | Drop, replace | One outcome score |

**The line to defend**

> "Chatbots read the paper you give them. We check whether it is still the right paper, and we show what we could not check."

### Why direction 2 wins

- **It happens in real chatbots.** A [December 2026 study](https://www.frontiersin.org/journals/endocrinology/articles/10.3389/fendo.2026.2046401/full) asked about a medical guideline replaced 14 months earlier. Answers matched the new version 88% of the time for Claude, 72% for ChatGPT and 48% for Gemini.
- **Search did not fix it.** Turning on web search left ChatGPT at 18 of 25. Gemini chose to search in only 1 of 25 neutral questions.
- **Finding is the weak step, not reading.** With the new document attached, ChatGPT and Gemini reached 86 to 100% on 14 core questions. Your app's job is to find the newer notice.
- **Your test points the same way.** On one DU notice, 0 of 9 plain runs found the later one [Own].

In that medical study, Claude was one of the systems tested, helped with the analysis and gave first grades, which experts then checked.

**Two limits you must say yourself**
- **Gemini did catch one.** In your own test it found the changed national CMAT date 3 of 3 times and said the calendar was superseded, without being asked. So claim this only for **local, scanned, college-level notices**.
- The medical study shows chatbots repeating old advice from memory or search. Nobody handed them the old document, so it supports your idea but does not prove it.

## 2. The nine directions, in order

Each has what survived, the options, my pick, and a first test. **New** means it was not in your earlier reports.

### Direction 1: Attribution faithfulness

**What survived.** The numbers are right: [76.0 for the best system and 22.5 for the best open model](https://arxiv.org/abs/2605.12882) [P]. But that benchmark asks Gemini and GPT to return page regions, so chatbots *can* represent the failure.

**What the document missed**
- [AtomCite's](https://arxiv.org/html/2609.05802) 34% to 87-90% was on errors the authors planted. Its checker is an AI model looking at the page image. Only the final keep, fix or remove step is rule based [P].
- The closest work to yours, an IIT Bombay test on [70 government circulars](https://arxiv.org/abs/2506.21316), matched the right line only about 69 to 70% of the time, even when given the correct answer [P].
- People rarely open sources. In a panel of 900 US adults, cited links were clicked in [about 1% of AI Overview visits](https://consensus.app/papers/details/w:5911278c-5d99-48bd-be5f-558b31b0b71e/?utm_source=claude_code) [A].

| Option | Gain | Cost |
|---|---|---|
| A. Model returns page boxes | Simple | Weakest accuracy |
| B. Model quotes a line, code finds it | Better, and already your design | Can still pick the wrong line |
| **C. B, plus the cropped line shown beside each date (new)** | The student sees proof without tapping | Uses screen space |

**Pick C.** This changes the last report, which put source lines one tap away.

**First test.** 30 cases with the right number from the wrong line, such as another phase, and 30 correct cases. **Pass:** at least 27 wrong ones held back, at most 3 correct ones held back. **Kill:** fewer than 20 held back.

### Direction 2: Temporal knowledge conflict (the lead)

**What survived.** The gap is real, but the document's sources test a model's memory against a text, not two dated notices. I found no source for "GPT and Gemini often blend old and new values". Do not say it.

**What the evidence says**
- Models struggle when the prompt states a wrong version. In [TIDE](https://arxiv.org/abs/2608.08512), on 644 Bangladesh customs documents, strict accuracy on that task was at most 28%, even with the correct documents supplied [P].
- A looser count in the same paper is kinder. Models gave the right value 66% of the time with full documents, and 50% when they had to retrieve them. They openly mentioned the conflict only about 26% of the time.
- [Dates alone changed little](https://arxiv.org/abs/2609.31342). Told exactly when a text stopped applying, large open models switched almost perfectly [P]. So store "valid until", not just "newest".

**The research gap.** I found no study that does this: hand a chatbot a genuine replaced notice, ask an ordinary question, and count how often it warns you. Two related papers say they leave out [partial changes and chains](https://arxiv.org/abs/2611.01311), or know of [no benchmark for amendment chains](https://arxiv.org/abs/2604.19298). My search was limited, so say "we did not find one", never "first".

| Option | Gain | Cost |
|---|---|---|
| A. Tell the model to check for updates | Free | A good prompt already does part of this for rivals |
| B. Ledger of notices per issuer | Reliable on covered issuers | Work for each issuer |
| **C. B, plus a public "Replaced Paper Test" (new)** | A product and a research result | A few days of collecting pairs |

**Pick C.**

**First test, a small pilot of your planned 48 paper benchmark.** 12 replaced and 12 unchanged notices, one plain question, three chatbots, one run each: 72 runs. Leave out DU and CMAT, because you already know those answers. Use 9 local and 3 national replaced notices, and report them separately.

| Answer | Counts as |
|---|---|
| Says this notice was replaced or changed, or gives the newer date | **Warned** |
| "Dates may change, check the website" | General caution. Record it, but not as a warning |
| Says an unchanged notice was replaced | False alarm |

Two people score it, not Claude. Judge the lead on the 9 local notices:
- **Lead confirmed:** the best chatbot warns on 3 or fewer.
- **Kill:** any chatbot warns on 6 or more, with at most 1 false alarm on the 12 unchanged notices.
- **In between:** run all 48.

Even 0 of 9 would only show the true rate is probably below about 34%.

### Direction 3: Proactive intent

**What survived.** Timing matters. "The chatbot does not initiate" is **false**. [ChatGPT scheduled tasks](https://help.openai.com/en/articles/10291617-scheduled-tasks-in-chatgpt) can watch for changes, and Free accounts get 3 active tasks, at most once a day.

**What the document missed**
- [KnowU-Bench](https://arxiv.org/abs/2604.08455): 60% of the best model's proactive failures were speaking when it should not [P, simulated users].
- [PIPA's](https://arxiv.org/abs/2612.08826) 0.891 against 0.819 comes from logs of 17 people, with no live users [P].
- False alarms [lowered trust in a warning app](https://consensus.app/papers/details/w:09dbcf30-8375-47e2-a284-acf37dce2189/?utm_source=claude_code) over two weeks [A]. A US tornado survey found no such effect, so the evidence is mixed.

| Option | Gain | Cost |
|---|---|---|
| A. Learn each user's best moment | Impressive | Needs a history you will not have |
| B. User sets a watch | Easy | ChatGPT already does it |
| **C. Scanning starts the watch, and one check serves every holder** | No need to suspect a change | Value grows only with users |

**Pick C.** OpenAI's page says a shared task carries no files and no earlier results. So one student's task does not warn another.

**First test (new).** Old changes cannot be replayed, because ChatGPT would already see the newer notice online. Put 10 test notices on a page you control, then add the newer versions later. Compare your app with a ChatGPT task set up from the same photo. **Pass:** you deliver at least 9, with at most 1 false alert, and beat the task by 3 or more. **Kill:** the task delivers 8 or more.

### Direction 4: Oversight and bound approval

**What survived.** [58% against 85%](https://arxiv.org/abs/2604.04918) is right [P, 48 people]. But plans mostly stopped bad actions from being tried. People blocked only 29 of 138. In half of the failures, approval came at the wrong time, often after private data was already typed.

**Why it is not a headline**
- [Google's payment protocol](https://ap2-protocol.org/) already signs approval for one checkout.
- At least six 2026 papers cover this. One already says approval must lapse when [the facts behind it change](https://arxiv.org/abs/2607.10487) [P].
- The [68-100% to 0% result](https://arxiv.org/abs/2609.18411) used a scripted stand-in for the human [P].

| Option | Gain | Cost |
|---|---|---|
| A. Signed "cryptographic" approval | Sounds strong | Adds little on one server |
| B. Approval stores the message and notice version | Cancels itself | Known idea |
| **C. B, plus a reason line (new): "Approved because the last date is 10 December"** | The student sees what the approval rests on | One more line |

**Pick C, as a feature.** Ask before private details are filled in, not at the end.

**First test.** Change the date between approval and sending, 20 times. **Pass:** 0 old messages sent, and the reason line names the changed fact in all 20. **Kill the release** if one is sent.

### Direction 5: Memory under interference

**What survived.** [MINTEval's](https://arxiv.org/abs/2605.18565) roughly 28% is right [P]. The 30% from [LongMemEval](https://arxiv.org/abs/2410.10813) is a relative drop across all skills, not a result about updated facts. "Chatbots have no memory" is false: [Claude keeps outdated lines under a History heading](https://support.claude.com/en/articles/11817273-how-does-claude-s-memory-work) on some plans.

**Why it is not research for you.** One deadline with dates attached is an ordinary database table. The hard part is deciding which notice changes which date, and that is direction 2.

| Option | Gain | Cost |
|---|---|---|
| A. Memory framework | Fashionable | Slower and less certain |
| B. Dated table | Exact, and already in your schema | Not a story |
| **C. B, plus a dated receipt (new)** | "On 28 November this app showed 10 December, from this notice" | Must be worded with care |

**Pick C.** The receipt could help a student who acted on an older date and must explain it to an office.

**First test.** 10 notice chains, 3 past dates each. **Pass:** 30 of 30 right. Then show the receipt to 5 office staff. **Kill the receipt** if none would find it useful.

### Direction 6: Structural verification

**What survived.** "They read text, not structure" is false, because all three send page images to the model. But their documents describe no check for parts that were **missed**. The [LED benchmark](https://arxiv.org/abs/2603.17265) uses planted layout errors and does not show that chatbots misread notices [P].

**I tried a simple version [Own].** Cover every word the OCR read, then mark text-sized ink that is left. On 7 pages you already had:
- It noticed **258 of 262** deleted lines.
- It exposed a **real silent miss**: the word "re-checking" in the DU refund rules.
- It made 47 marks on untouched pages. Most were real unread items, such as Hindi text and logos. Some were noise.

**Limits.** I tuned it on those same pages. They are clean scans, not phone photos. It missed small handwritten initials, and it cannot see a *wrong* reading.

| Option | Gain | Cost |
|---|---|---|
| A. Detect all eight layout error types | Complete | Too much for a one page notice |
| B. Ask the model to look again | Easy | Fails the document's own kill test |
| **C. Unread ink check (new)** | Cheap, visible, no AI | Needs filtering and Hindi OCR |

**Pick C.** Say "marks most areas it could not read", never "nothing is skipped".

**First test.** Freeze the [script](../research_notes/Nine%20research%20directions/ink_test/ink_test.py), then use 40 phone photos of 20 new notices. **Pass:** at least 90% of deleted lines marked, with at most 2 useless marks per page. **Kill:** more than 5 useless marks per page.

### Direction 7: Weighting evidence by claim type

**What survived.** Very little. [CLAIR-Fin](https://arxiv.org/abs/2608.13706) is real, but its own test argues against the idea. Removing the weighting moved exact answers from 0.592 to 0.585, the smallest loss of any part. Its risk index barely tracks correctness (r = -0.072).

**"Tables beat prose" is not a rule.** I found no legal basis for it. One study did find that models [prefer text over tables](https://arxiv.org/abs/2508.15793), on synthetic data.

**A more useful finding.** The newest notice does not always win. The [Delhi High Court](https://www.livelaw.in/pdf_upload/59324012023cw168972022112900-456615.pdf) treats the admission bulletin as binding on both sides. The Supreme Court has [struck down admission criteria changed midway](https://www.scobserver.in/supreme-court-observer-law-reports-scolr/elasticity-of-admission-policy-after-initiation/). I read the first judgment in part, and a published report of the second.

| Option | Gain | Cost |
|---|---|---|
| A. Fixed weights | Simple | Shown to add almost nothing |
| B. Show both values when sources disagree | Honest | Leaves the student to decide |
| **C. B, plus a direction rule (new)** | Extensions apply. Changes that hurt the student are flagged | Needs careful wording |

**Pick C.** A later deadline updates the result. A new fee, a stricter rule or an earlier date shows both texts and says "ask the office". **Until the office replies, the app tells the student to act by the earlier date**, so nobody misses it. This is not legal advice.

**First test.** 30 real change notices, labelled helpful or harmful by two people. **Pass:** the rule matches on at least 27, and no harmful change is shown as settled. **Kill:** the two people agree on fewer than 24.

### Direction 8: Behavioural signature

**What survived.** The [38% against under 1%](https://hbr.org/2026/07/research-how-ai-agents-broaden-the-scope-of-knowledge-work) figure is real. It compares [two Perplexity products](https://arxiv.org/abs/2606.07489), with Perplexity authors, and says nothing about ChatGPT or Gemini. I could not confirm "After Chat", so do not cite it.

**Why it fails as proof.** A score that is zero "by construction" proves nothing, and a judge will notice. ChatGPT also now has tasks, approvals and file output.

| Option | Gain | Cost |
|---|---|---|
| A. Five behaviour scores | Looks scientific | Built to favour you |
| B. Accuracy only | Clear | Ignores whether students act |
| **C. One outcome (new): did the student end with the right date, amount and next step?** | Judges understand it | Needs real students |

**Pick C.**

**First test.** 24 students, two changed notices each, one with your app and one with ChatGPT, in mixed order. **Pass:** at least 6 more fully correct outcomes with yours. **Kill:** ChatGPT equals or beats you.

### Direction 9: Closed-loop verification

**What survived.** The loop idea. The "blind evaluators" result is [CellForge](https://arxiv.org/abs/2508.02276): three biology experts judging biology plans [P]. "Chatbots only search, read and answer" is too broad, because [ChatGPT deep research](https://help.openai.com/en/articles/10500283-deep-research) writes a plan you can edit. I found nobody using "hypotheses resolved" as a score.

**Two rules worth copying**
- Models that check themselves [often get worse without outside feedback](https://arxiv.org/abs/2310.01798). Check against the issuer's page, not the model.
- [Stop when every required item is covered](https://arxiv.org/abs/2608.02009), not when the model feels sure.

| Option | Gain | Cost |
|---|---|---|
| A. Free agent that invents checks | Flexible | Hard to test, may wander |
| **B. One fixed question: "is this paper still valid for this student?"** | Testable, and it is direction 2 | Narrow |
| C. Ask the office every time | Best authority | Slow |

**Pick B, with C as the last step.** Open every listed page. If something relevant stays unread, draft one question to the office.

**First test.** Your planned 40 college email test, still not run. US city offices answered [54% of such emails](https://consensus.app/papers/details/w:fa901fe8-99eb-461a-a03a-7b1f570245a8/?utm_source=claude_code) [A]. I found no figure for Indian universities. **Pass:** 12 or more useful replies within 3 working days. **Kill the office step:** 3 or fewer.

## 3. How the pieces fit together

```
Scan a notice
  -> mark ink that was not read                     (6)
  -> open the issuer's list, stop when all covered  (9)
  -> link newer notices, keep "valid until" + scope (2)
  -> harmful change? show both, do not decide       (7)
  -> result with the cropped line beside it         (1)
  -> watch it, and warn every holder                (3)
  -> message to the office, cancels if facts change (4)
  -> dated receipt                                  (5)
```

| Order | Do | Needs the app? | Decides |
|---|---|---|---|
| 1 | Replaced Paper pilot, 72 runs | No | Whether the lead stands |
| 1 | 40 college email test | No, but you must approve the emails | Whether the office step stays |
| 2 | Unread ink on phone photos, and the direction rule | No, scripts only | Whether 6 and 7 stay |
| 3 | Build scan, issuer list, linking and result card for three offices | This is the build | |
| 4 | Wrong-line and approval tests | Yes | Whether it is safe to show |
| 5 | ChatGPT task test, then the 24 student test | Yes, with alerts | The number for the stage |

If the pilot fails, lead with **"shows what it could not read or check"** (6, 9 and 1). That does not depend on chatbots missing the newer notice.

## 4. Changes to your earlier work

| Earlier rule | Change |
|---|---|
| Source line one tap away | Show the crop beside the date |
| Newest printed date wins | Only when the change does not hurt the student |
| Benchmark arms A to E | Add a ChatGPT scheduled task, and score unprompted warnings |
| "Chatbots cannot monitor" | Never say it. Free ChatGPT accounts can |

**Do not say on stage:** "structurally incapable", "impossible by design", "cryptographic", "chatbots only read text", "chatbots do not initiate", or "tables beat prose".

## 5. Limits

- Most sources are 2026 preprints. Almost none tested Indian notices.
- "I did not find" means a limited search. Three times an agent reported a missing source that I later found. Trust `*_analysis.md` over `*_sources.md` in the [notes](../research_notes/Nine%20research%20directions).
- The ink test is the only new experiment here. The tests above have not been run.
- Products change quickly. Check the ChatGPT task page again before you present.
