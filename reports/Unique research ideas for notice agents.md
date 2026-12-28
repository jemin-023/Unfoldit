# Fix the notice, not the reader

> **Correction, 28 December 2026.** Jemin's research found that the national UGC table also applies to refunds. For a withdrawal on 18 December it gives 80% (last date 10 December) or 90% (20 December), against DU's own 50% or 100%. For 28 December it gives 50%, where DU's rule gives nothing. Read "50% or 100%" and "the true answer is nothing" below as DU's rule only. This weakens the refund example in contribution 3. The merged findings are in [UnfoldIt complete research report](UnfoldIt%20complete%20research%20report.pdf).

**On 15 December, Delhi University extended its Ph.D. deadline "for few departments" and did not say which.** We asked Claude about the older notice three times and told it to check for changes. It found the new notice all three times. All three times it stopped at the same point: which departments? ChatGPT also found it, but wrote of "the specified departments", although the notice specifies none. No better prompt can answer that. Only the university can.

That is the pattern in this whole round. Claude read notices well, usually warned that they may be old, and usually found the newer one when told to look. Where an answer stayed unsettled, the cause was usually the notice. So the best contribution we see is a tool that **finds the gap that changes a student's answer, then gets the issuer to publish one answer for everyone**. That moves your Direction F (closure) from last to first. This is our inference from small tests, and it is unproven.

## Most technical advantages failed in our own tests

We gave Claude extracts from real notices, mostly typed out. **This table is Claude models only.** ChatGPT and Gemini are covered below it.

| What we asked | Result |
|---|---|
| Reason over the old and new notice together | 13 of 13 uncontested questions right, in each of 3 runs |
| Warn that a lone old notice may be outdated | 7 of 7, in each of 2 batch runs, in this setup |
| Find the later notice by web search, first set | 8 of 8, with 0 false alarms on 4 unchanged notices |
| Same, for six quiet Delhi University (DU) rounds | 2 of 6 with a plain question, 5 of 6 when told to check* |
| Say who a change applies to, plain question | 2 of 5 |
| DU Ph.D. notice above | Missed in 1 plain run, found in 3 of 3 when told to check |
| Notice that a page is missing | 2 of 2, but both still opened with the wrong refund |

*One of the two plain finds still gave an outdated fee date.

Details: [reasoning and warnings](../research_notes/Unique%20research%20ideas%20for%20notice%20agents/blind_test/RESULTS.md), [search](../research_notes/Unique%20research%20ideas%20for%20notice%20agents/finding_test/RESULTS.md), [quiet notices](../research_notes/Unique%20research%20ideas%20for%20notice%20agents/finding_test/QUIET_RESULTS.md), ["for whom"](../research_notes/Unique%20research%20ideas%20for%20notice%20agents/finding_test/WHOM_RESULTS.md), [last checks](../research_notes/Unique%20research%20ideas%20for%20notice%20agents/finding_test/FINAL_CHECKS.md).

**Then we asked ChatGPT and Gemini about the same seven DU papers, signed out** ([results](../research_notes/Unique%20research%20ideas%20for%20notice%20agents/finding_test/rivals/RESULTS.md)).

| Later notice found | ChatGPT | Gemini |
|---|---|---|
| Neutral question | **0 of 7** | 2 of the 5 it answered |
| Told to check for a later notice | **6 of 7** | 6 of 7 |

On the neutral question ChatGPT gave the old dates every time and never advised checking. A judge may say it simply answered from the text it was given, which is fair: the student does not know there is anything to ask. One added sentence closed most of the gap. So these apps can find the notice, but often do not look.

**For Direction A the honest claim is "we check every time, without being asked".** It holds against signed-out ChatGPT on these seven papers. For Gemini it is unsettled: two errors mean its true score could be 2 to 4 of 7. It is a default, not a technology, and a rival could copy it. An earlier [live test](Live%20chatbot%20test.md) points the same way: 0 of 9 plain runs on this DU chain found a later notice.

## The gaps are in the notices

We read 81 change notices. **41 neither quote the old value nor cite the earlier notice.** Of 64 changes whose earlier notice we had, 33 reuse its reference string, and only 7 of those carry a real serial number ([pilot](../research_notes/Unique%20research%20ideas%20for%20notice%20agents/pilot/README.md)).

Those are missing links. Defects that change an answer look rarer, and their rate is unmeasured. 35 of 38 application extensions say nothing about eligibility, but only 7 of 27 extended exam and scholarship cycles we read have a rule tied to the closing date. Without the two we already knew, it is 5 of 25. Of the seven, we read six official extensions, and five are silent ([count](../research_notes/Unique%20research%20ideas%20for%20notice%20agents/prevalence/README.md)).

Four cases:

- **DU Ph.D., 15 December 2026.** The [notice](https://admission.uod.ac.in/userfiles/downloads/15122026_Extension_Notice.pdf) moves 10 December to 20 December "for few departments", names none, and leaves its own reference number blank. A student who withdrew on 18 December gets 50% back, or 100% if their department was covered. This assumes the [refund rules](https://www.du.ac.in/uploads/2026/01062026-notice-fee-refund.pdf) follow the extended date.
- **KEAM 2026 (Kerala entrance).** An ex-servicemen quota certificate must be dated ["not earlier than six months from the last date"](https://cee.kerala.gov.in/keam2026/pdf/Prospectus.pdf). The last date then moved from 31 January to 6 February, and the [extension](https://cee.kerala.gov.in/keam2026/noti_view/7/Upload1) does not mention certificates. One dated 2 August 2025 passes on the old date and fails on the new one. The group is narrow, and some would say the new date governs.
- **UPSC Civil Services 2026.** The [notice](https://www.upsc.gov.in/uploads/2026/05/Civil-Services-Preliminary-Examination-2026-Notice-E.pdf) wanted certain certificates by the closing date, "i.e. 24th February, 2026". Applications then ran to 27 February. The first official answer we found, 27 February, is in the [5 November result notice](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2333275). A June notice we could not open may say so too.
- **UGC NET June 2026.** A routine [26 May notice](https://nta.ac.in/Download/Notice/Notice_20260526121738.pdf) moves the correction window from 25 to 27 May to 26 to 28 May. It never says so. It is the only fully silent change we confirmed, so we have no rate.

## Contribution 1: find the defect, then get it published

The app looks for a silent, clashing or vague clause whose readings give this student different results. It drafts one question that any answer settles:

> "Your notice of 15 December extends Ph.D. admission to 20 December for few departments. Is the Department of ____ covered: (a) yes or (b) no? Please publish the list of departments on the notice page."

The student sends it. The app watches the page, records private replies and public answers separately, and shows a published answer to everyone holding that notice.

Issuers sometimes do add the missing line. JNCASR, a Bengaluru research institute, extended a job deadline on [13 May](https://www.jncasr.ac.in/sites/default/files/Join_Us/Opportunities/2026-05/CORRIGENDUM_0.pdf) without mentioning age. [Eight days later](https://www.jncasr.ac.in/sites/default/files/Join_Us/Opportunities/2026-05/Notification.pdf) it published that age counts at the new date. We do not know what prompted it.

The closest detector is [CLASH](https://arxiv.org/abs/2611.36774). It found five real contradictions in public documents, three of them in a university's regulations. [ConRAP](https://arxiv.org/abs/2403.08053) writes clarification questions about contracts for internal staff. A [2026 paper](https://aclanthology.org/2026.lrec-1.651) finds passages policyholders could misread and writes queries. **None of these abstracts, which are all we read, describes sending a question to the issuer or publishing the answer. None covers notices.**

Public answers have models: [WhatDoTheyKnow](https://www.mysociety.org/2013/09/13/who-uses-whatdotheyknow/) lets anyone read replies to UK information requests. Indian [procurement rules](https://old.nitdelhi.ac.in/wp-content/uploads/2024/08/Manual-for-Procurement-of-Goods.pdf) send each query and answer to all bidders. India told central agencies in 2014 to [post RTI replies online](https://www.livelaw.in/rti-queries-replies-posted-online) (snippet only). In five searches we did not find the combination for student notices.

A chatbot can spot the doubt and write the email. Gemini offered to "draft a formal query to DU Admissions" on its own. By itself, it does not ask once for many people, track whether the issuer answered in public, or carry that answer to the next student. **That loop is the claim, not the detection.** It is an argument about how the products work, not something we tested. Sharing is empty on day one, so version one must work with one student and one public page. The likeliest failure: offices ignore the request.

## Contribution 2: an answer that expires

A perfect answer can be wrong by evening. **Of 55 dated changes, 11 came before the old deadline, 27 on the day and 17 after it.** So asking early often could not give the right answer. No prompt fixes that.

Every answer therefore carries a "checked at" time and goes stale by default. The app rechecks on deadline day, the day after, and for some weeks beyond. It also logs what each source said and when, because UGC NET never announced its change and four sources we tried overwrite their page in place.

[ChatGPT scheduled tasks](https://help.openai.com/en/articles/10291617-scheduled-tasks-in-chatgpt) already offer checks, if you set them up. [NewsEdits 2.0](https://arxiv.org/abs/2411.18811) predicts which facts in an article will change (abstract only). What is left is rechecking by default, plus an Indian record of silent changes. It fails if official pages block checks.

**Test:** follow 24 open notices past their deadlines, against a one line ChatGPT scheduled task for each. A person checks every page daily as the answer key. Marks are our choice:

- **Pass:** we catch at least 8 in 10 changes within a day, raise at most 2 false alerts, and catch at least 2 more changes than the task.
- **Kill:** the task catches as many as we do. With fewer than 5 changes, extend the test.

## Contribution 3: hold the first line

We gave Claude only page 1 of DU's [refund rules](https://www.du.ac.in/uploads/2026/01062026-notice-fee-refund.pdf). It says 50% back up to 30 days after the last date. The Ph.D. limit of 15 days is on page 2. A Ph.D. student, 18 days late, asked what they would get. The true answer is nothing.

Both runs spotted that pages were missing. **Both still opened with "50%".** The same happened when we showed only the old SSC CGL notice and asked about OBC status: three of three runs opened with "yes", then advised checking for an extension. The true answer was no. The doubt was right and the first line was wrong.

That is some support for your earlier lead, the app that refuses to guess, though Claude did hold back correctly on all three clearly unsettled questions when it had both notices. Its 60 pair test has still not been run. We saw this pattern afterwards, in five runs on two cases, so treat it as a hypothesis. The closest work is a [Stanford preprint](https://arxiv.org/html/2604.19895) whose method lists missing facts before deciding. What is left is the human side: do students act on the first line and skip the caveat?

**Test:** 40 students, split at random. Half see the chatbot style answer, half see "No answer yet: page 2 is missing". Ask what they would do next. Marks are our choice:

- **Pass:** at least 6 fewer wrong decisions in the second group.
- **Kill:** a difference of 2 or fewer. Then it is only a design choice.

## Run these tests next

**This week, part one: 30 notices, two labellers.** Take every change notice from a few issuers until you reach 30. Working apart, two people mark missing links, silent changes, clashing dates, unnamed groups and rules left hanging by a moved date, and whether each changes a student's answer. Report agreement, then settle differences. Give the same files to our tool and to ChatGPT, Gemini and Claude with one good prompt.

**Three weeks, part two: 40 colleges, one email each.** Use a real doubt from each college's own notice. At random, word 20 as ordinary questions and 20 as two-option questions ending "please publish the answer". **The students send these themselves, after checking each one.** Remind once on day 5 and count at 15 working days: any reply, a settling reply, a published answer.

| Question | Pass (our choice) | Kill (our choice) |
|---|---|---|
| Are answer-changing defects common enough? | 6 or more of 30 notices | 2 or fewer: drop the lead |
| Is our detector better than a prompt? | At least 3 more agreed defects, no more false alarms | An assistant finds as many: keep only the loop |
| Will offices publish? (the 20 "please publish" emails) | 2 or more public answers | No public answers and 3 or fewer settling replies: drop the lead |

Anything between is a feature, not a claim. Twenty emails per group show only big gaps.

## A 60 second demo, labelled "replay of real notices"

| Time | Show | Say |
|---|---|---|
| 0 to 12 s | DU's 27 November notice, last date 10 December | "A student withdrew on 18 December. What refund?" |
| 12 to 28 s | The real 15 December notice, "few departments" highlighted | "50% or 100%. The notice does not say which departments." |
| 28 to 42 s | The drafted two-option question | "A chatbot finds this too, if you ask it to check. Then it stops. We ask once, in public." |
| 42 to 55 s | JNCASR's two real notices, 13 and 21 May | "Here an issuer published the missing line. We did not cause this." |
| 55 to 60 s | "Checked at" stamp and next recheck | "One answer, for everyone holding the notice." |

Before the day, check whether DU has since named the departments.

## What happens to your six directions

| Direction | Decision |
|---|---|
| A. Linkless supersession | Build it, matching on programme, session and event. Claim only that it checks without being asked |
| B. Scope trees | Fold into the detector as "group not named"; [published work](https://arxiv.org/pdf/2606.08932) covers nested exceptions |
| C. Unread detection | Claude noticed the missing page. The live part is holding the verdict: contribution 3 |
| D. Validity windows | Becomes the expiring answer: contribution 2; [date propagation](https://arxiv.org/pdf/2608.15270) is published |
| E. Bound approval | Build as a safety feature, claim nothing; [already published](https://arxiv.org/abs/2607.10487) |
| F. Closure and routing | **Lead, reshaped:** ask the office to publish, not just reply |

## What not to say on stage

- "ChatGPT cannot find newer notices." It found 6 of 7 when told to check. You can say "asked a neutral question about seven replaced DU notices, signed-out ChatGPT gave the old dates 7 times out of 7", and "in 9 of 9 plain runs, three chatbots did not find the notices that replaced a DU Ph.D. notice of 16 November".
- "First" or "nobody does this". Say "we did not find it".
- "UPSC never resolved it."
- "Half of Indian notices are broken." Say "41 of the 81 change notices we read".

## Limits

Our samples were chosen, not random, with one coder. Claude scored ChatGPT and Gemini, its rivals, with one run per question. Both were signed out, and paid plans may search more. Apart from the DU Ph.D. notice, the search tests used notices months old, which are easier to find. The Claude tests were small, used short typed text, and ran inside a coding assistant, which may be more careful. Full PDFs, phone photos and Hindi were not tested. Refund answers depend on DU applying the extended date. We found no reply rate for Indian universities, so contribution 1 rests on a guess. An assistant maker could add rechecks or page checks at any time.

"Create or connect a free Consensus account to return more than 3 results per search in Claude Code.: https://consensus.app/sign-up/?utm_source=claude_code&auth=claude_code"

"Upgrade to Consensus Pro to include more data like study design and key takeaways for every result.: https://consensus.app/pricing/?utm_source=claude_desktop"
