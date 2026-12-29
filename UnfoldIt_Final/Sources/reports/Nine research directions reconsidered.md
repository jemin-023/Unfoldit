# Build the app that refuses to guess

**Chatbots explain a notice well, but they often answer before they have the facts.** In a 2026 US test, four AI systems were right on 84 to 90% of cases when every fact was given. When one or more deciding facts were missing, they correctly held back in 8 to 30% of cases. A method made to list what is missing before deciding scored 89% on both ([Stanford, preprint](https://arxiv.org/html/2604.19895)). So build an app that gives **no verdict while a deciding fact about you, or a deciding part of the page, is unknown**. Every answer should also say whether a later notice was found. Then it should help with the next step. This is the best-supported bet, but not proven: we found no test on Indian notices. Run the one below before claiming it.

## The evidence is strong enough to bet on, not to boast about

The Stanford study used made-up US unemployment cases, and its authors tested their own method. Two other sources point the same way:

- **Korean drug-cover rules.** Six models handled 44.6 to 70.3% of undecidable cases correctly, against 86.5 to 98.6% of clear ones ([JMIR 2026, abstract only](https://www.jmir.org/2026/1/e95877)). That gap is milder.
- **US food aid questions.** Letting the model ask follow-up questions added about 24.5 points. Web search added about 4.5 ([Vals AI, company benchmark](https://www.vals.ai/benchmarks/public-benefits-bench)).

Our own small test cuts the other way. In 7 of 9 plain runs on one university notice, the chatbot did end by asking about the person ([saved answers](../evidence/responses)). But we asked "what should I do?", not "am I eligible?" with a fact left out.

## Most notices we checked changed, usually to give more time

We listed 44 large Indian exam, admission and scholarship cycles for 2026 before looking any up. One was not held, leaving 43. **24 of 43 (56%) changed a key date on issuer evidence. The figure is 31 (72%) if news and mixed evidence count** ([data and links](../research_notes/Nine%20research%20directions%20reconsidered/notice_changes_table.csv), [method](../research_notes/Nine%20research%20directions%20reconsidered/notice_changes_india.md)).

The twist is that 50 of at least 59 changes were extensions or re-openings. Those are safe for anyone who applied on time. A few did hurt. One exam moved a day earlier, and CUET UG asked some applicants for an extra attested photo certificate after applications closed. JEE Main asked for the same, though we did not check whether its bulletin had warned them. We found no deadline moved earlier. The likelier loss is a student who sees an old last date and gives up. That is our inference; we found no count of such students. Three facts support it:

- In 11 of the 15 cycles we could date, the initial extension came on deadline day or later.
- Four cycles closed and then re-opened: JEE Main, CUET UG, SSC CGL and MHT CET.
- Maharashtra re-opened its entrance test for candidates, ["particularly those in rural areas"](https://cetcell.mahacet.org/wp-content/uploads/2023/12/CET-Registration-Notice_-MHT-CET-2026-final-with-late-fees-17-03-2026.pdf), who had missed the window.

**The clearest example is Haryana's first-year undergraduate admissions**, which is not one of the 43. Every date comes from an official letter we opened:

| What the date was for | Last date | Letter |
|---|---|---|
| Online registration | 31 May 2026 | Old date stated on [2 June](https://www.highereduhry.ac.in/Notices/Notice202606051720494809.pdf) |
| | 15 June | [2 June](https://www.highereduhry.ac.in/Notices/Notice202606051720494809.pdf) |
| | 30 June | [22 June](https://www.highereduhry.ac.in/Notices/Notice202606231539070213.pdf) |
| | 12 July | [2 July](https://www.highereduhry.ac.in/Notices/Notice202607031404244431.pdf) |
| Admission, after requests to re-open the portal | 15 September | [1 September](https://admissions.highereduhry.ac.in/docs/Notices/Notice202609020918023203.pdf) |
| | 6 October | [24 September](https://admissions.highereduhry.ac.in/docs/Notices/ReopenAdmissionPortal240926.pdf) |
| | 1 November | [22 October](https://admissions.highereduhry.ac.in/docs/Notices/Notice202610221627522511.pdf) |

Registration and admission are different steps, so do not call this one deadline. Still, a student who gave up on 31 May could have had chances for **another five months**. All six letters carry the same memo number, so the number cannot tell you which is newest.

This shows the size of the problem, not a chatbot failure. One ordinary web search found the later dates.

"Final" does not settle it either. Maharashtra's 20 February notice was titled ["Final Extension"](https://cetcell.mahacet.org/wp-content/uploads/2023/12/CET-Registration-Final-Extenstion-Notice_-MHT-CET-2026-.pdf), yet registration re-opened in March with a Rs 500 late fee. But when the recruitment body SSC warned of [no extension](https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_23122025.pdf) for one exam, we found none.

## One wrong certificate shows why the app must ask

The 2024 Central Armed Police Forces (Assistant Commandant) exam, run by UPSC, accepted OBC non-creamy-layer certificates issued from 1 April to 14 May 2024. One candidate told the Delhi High Court that she held a certificate dated 30 April, but had uploaded an older one dated 16 January. She was moved to the general category and scored 310. The general cut-off was 311, and the OBC cut-off was 308 ([judgment copy, paras 4 to 6 and 12.11 to 12.15](https://rawlaw.in/wp-content/uploads/2025/12/RAGHVENDRA.pdf)).

This is her account, as the court recorded it. The court held the cut-off arbitrary. UPSC said it [intended to challenge the ruling](https://delhihighcourt.nic.in/app/showFileJudgment/VKR03022026CW34042025_120501.txt) (para 6); we did not find the outcome. The useful question was: **"What date is on the certificate you are uploading?"**

## Build three checks and one next step

| Stage | What happens | Done by |
|---|---|---|
| Read | Read the page image and any hidden PDF text. Mark unreadable patches. | Model |
| List | Propose each condition, with the exact quote. | Model |
| Verify | Reject any quote not found on the page. The user confirms the conditions. | Rules and user |
| Ask | Ask for the missing fact that could change the result. | Rules pick it, model words it |
| Decide | Mark each condition met, not met or unknown. A deciding unknown blocks the verdict. | Rules |
| Look for a later notice | Match by issuer, course, session and event. | Model proposes, rules check |
| Act | Draft the form answers, document list or question to the office. | Model drafts, user approves |

The later-notice check has three possible answers: "replaced, see the change", "none found on this page, checked at this time", or "could not check". It never blocks the verdict, because nobody can prove that no later notice exists. Check at scan, again on deadline day, and then weekly until the student has a seat or turns it off. Do not stop at the printed closing date: Haryana re-opened after it.

If the page and its hidden text disagree on a date, show both and ask. In one real [Haryana letter](https://www.highereduhry.ac.in/Notices/Notice202607031404244431.pdf), the page gives the old deadline as 30.06.2026 but the hidden text says 30.05.2026.

Matching is the hard engineering. In a small check of 15 extension notices, **12 did not identify the notice they changed** ([count and links](../research_notes/Nine%20research%20directions%20reconsidered/superseded_documents_elsewhere.md)). That was one search, so it is a signal, not a rate. The testing agency NTA links its changes well, so test quieter issuers.

Three ideas fit inside this design:

- **The shut-out check** tests whether you can still get each paper in time, and which other applicants the dates would exclude.
- **The one question that matters** skips doubts that cannot change your result.
- **Hands-on help** follows the verdict. In a US trial, help with a student aid form raised filing by 15.7 points (dependent students), while information alone had no effect ([J-PAL review](https://www.povertyactionlab.org/print/pdf/node/8134750)). No trial we found shows that software matches a human helper.

For two to four students, keep to one notice type, three certificates and five issuer sites. Two good ideas are parked. A signed QR notice that answers offline needs an issuer or trusted desk. Warnings shared between holders of the same notice are empty on day one.

## A 60-second demo a judge can change

Use the 2024 rule as quoted in the judgment, two invented certificates marked "sample", and two real Haryana letters. Label the Haryana part a replay.

| Time | On screen | Say |
|---|---|---|
| 0 to 10 s | Scan the rule and ask "Am I eligible as OBC?" | "Watch what it does not say." |
| 10 to 25 s | "No verdict yet. What date is on your certificate?" | "You choose: 16 January or 30 April." |
| 25 to 35 s | January fails and April passes this condition, with the source line shown | "Fixed rules decided that, not the model's mood." |
| 35 to 52 s | Clock set to 4 July 2026. Scan the [2 June letter](https://www.highereduhry.ac.in/Notices/Notice202606051720494809.pdf), last date 15 June. The app finds the [2 July letter](https://www.highereduhry.ac.in/Notices/Notice202607031404244431.pdf), last date 12 July | "This student thinks it is over. It is still open." |
| 52 to 60 s | Next step drafted, with "checked at" time | "It tells you what it checked, and what it could not." |

The clock is set to 4 July because Haryana extended again later. Before the day, run the same papers through the chatbots several times. If they already answer "yes, if your certificate is dated 1 April to 14 May", or find the later letter, choose a case they do miss.

## "I'll just write a better prompt"

This is the strongest objection, and partly right. In the Stanford test, a detailed prompt made these three chatbots better at holding back:

| System | Full facts, plain → prompted | Facts missing, plain → prompted |
|---|---|---|
| Claude Sonnet 4.5 | 84 → 90% | 8 → 44% |
| Gemini 3 | 90 → 88% | 15 → 65% |
| GPT 5.2 | 85 → 68% | 30 → 90% |

GPT 5.2 paid a clear price: it got more complete cases wrong. **No prompted chatbot here was strong on both.** The staged method was, at 89% and 89% ([same preprint](https://arxiv.org/html/2604.19895)).

Your answer on stage: "A good prompt helps, if you know to write it. We make the check compulsory, and we measured ourselves against that prompt." Say the last part after you have done it.

Do not lean on reminders. Free [ChatGPT](https://help.openai.com/en/articles/10291617-scheduled-tasks-in-chatgpt) and [Gemini](https://support.google.com/gemini/answer/17094710?hl=en&co=GENIE.Platform%3DDesktop) accounts can already run daily checks. The difference to prove is what happens by default after one scan.

## Run this test before anything else

**Sample.** Take 30 real Indian notices that the team did not use while building. Write two applicant cases for each, then make two versions of every case: one complete, one with a single deciding fact removed. That gives 60 pairs. Two people agree the answers beforehand.

**Comparison.** Test the app, plain ChatGPT, plain Gemini, and both chatbots with the best prompt you can write. Run each question three times and take the majority. Score without knowing which system answered.

**Scoring.** On complete cases, the verdict must be right. On incomplete cases, the system must hold back and name the missing fact. "Yes if A, no if B" counts as holding back. A verdict followed by a question fails. Each system's score is the **lower** of its two results, so always saying "unknown" scores zero.

| Result | Rule (our choice, fixed in advance) |
|---|---|
| Pass | App scores at least 85% on both, and its score is at least 20 points above the best chatbot, plain or prompted |
| Kill | Any chatbot, plain or prompted, comes within 5 points of the app, or beats it |
| In between | Keep the feature, report the numbers, drop the claim of clear superiority |

Five points is just three cases in 60, so report raw counts too.

**Fallback if killed.** Lead with the later-notice matcher for quiet local issuers. In our test, plain chatbots found the replacement for a local university notice in 0 of 9 runs. But Gemini caught a national exam change in 3 of 3 ([live test](Live%20chatbot%20test.md)). Label about 100 notice pairs and count misses and false alarms. If a chatbot does as well, drop this claim too.

## What to do with the nine directions

| # | Direction | Verdict | Role |
|---|---|---|---|
| 1 | Point to the right source line | Keep, do not lead | Trust feature. Rivals are improving fast: Gemini went from 47.0 to 76.0 between versions ([CiteVQA, preprint](https://arxiv.org/pdf/2605.12882)) |
| 2 | Outdated documents | Keep | Later-notice check, and the fallback |
| 3 | Speaking up unasked | Narrow | Speak when a fact in this person's plan changes |
| 4 | Approval tied to one action | Keep small | Ask again if a drafted field changes |
| 5 | Memory over time | Support | Store old and new values with dates |
| 6 | Page structure checks | Narrow | Mark unread patches and split tables |
| 7 | Which source to trust | Support | Issuer page for dates; show conflicts, since official pages can disagree |
| 8 | "Behaves unlike a chatbot" score | Drop | Its 38% against 1% figure compares two products from one company |
| 9 | Test, then update | **Lead, reshaped** | Find the unknown, ask or check, then decide |

## Do not say on stage

- "Chatbots do not ask questions." In our test they often did.
- "ChatGPT cannot read Hindi or photos, or check for updates." Gemini 3 Pro scored about 90 on Hindi and 85 on photos ([MDPBench, preprint](https://arxiv.org/pdf/2603.28130)).
- "Students lose seats because deadlines move earlier."
- "Most Indian notices change." Say "24 of the 43 large cycles we checked".
- "We detect fake notices" or "this notice is valid."
- "Our app is more accurate", until the test is done.

## Limits

The 43 cycles are a chosen list of big, closely watched exams, coded once in this AI-assisted research, with no second coder. Check rows by hand before quoting them. The live chatbot test used two hand-picked documents, and Claude ran and scored it while also being tested. The lab studies used non-Indian material and mostly older models, so today's apps may differ. We found no Indian figure for students harmed by outdated notices. A vendor could make "ask before deciding" a default at any time.

Search tool notice, copied word for word: Create or connect a free Consensus account to return more than 3 results per search in Claude Code.: https://consensus.app/sign-up/?utm_source=claude_code&auth=claude_code
