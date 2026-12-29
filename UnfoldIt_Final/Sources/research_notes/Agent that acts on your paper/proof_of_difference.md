# How to prove we are not ChatGPT or Gemini

**Checked 25 December 2026.** Builds on `reports/Reasons to choose us over chatbots.md`, `agent_ceiling.md`, `chatbot_ceiling.md` and `kill_test_reasons.md`.

**Labels.** No label = document or page opened and the relevant part read. **[tool]** = official or news page read through a page-reading tool, so re-check quotes. **[snippet]** = search result only. **[vendor]** = the company's own claim. "Judgement", "inference" and "design" are ours.

**Nothing here has been run.** No chatbot, no version of our app and no user was tested. Our app is a design. Every score table below is empty on purpose.

## Short answer

1. **Do not claim a feature nobody else has.** Rivals already read, search, email, remind, monitor and chase.
2. **Claim a different default behaviour, then measure it.** "Hand over a paper once. Without being asked, it checks whether the paper is still true, keeps a case, re-checks it, and changes your dates and reminders when the rule changes."
3. **The proof is a number from our own test**, including the rows we lose.
4. **We found better test papers than the Delhi University one.** Two National Testing Agency (NTA) papers print dates that are still ahead but have been changed. This removes the "date has already passed" hint that weakened the earlier test.

## 1. What rivals can do today

Assume a judge knows all of this. "Not found" means not stated on the pages read. It does not mean absent.

| | ChatGPT | Gemini | Meta Muse | Claude | Perplexity |
|---|---|---|---|---|---|
| **Reads files and photos** | Yes. Free: [3 file uploads a day](https://help.openai.com/en/articles/8555545-file-uploads-faq) [tool] | Yes. Free has the [smallest context, 32k tokens](https://support.google.com/gemini/answer/16275805?hl=en) [tool] | On WhatsApp: [voice notes, images, documents](https://www.digit.in/how-to/general/how-to-use-meta-muse-ai-agent-on-whatsapp.html) [tool, press] | Yes; free limits not checked | Yes; limits not checked |
| **Live camera** | [Video and screen sharing on Plus and Pro](https://help.openai.com/en/articles/6825453-chatgpt-release-notes) [tool] | [Free in Gemini Live](https://gemini.google/release-notes/) [tool] | Not found | Not checked | Not checked |
| **Web search** | Yes | Yes | Not checked | [All plans](https://claude.com/pricing) [tool] | Core product |
| **Deep research** | [Uses the plan's allowance](https://help.openai.com/en/articles/10500283-deep-research-faq). Free access not stated [tool] | [All plans; free may be cut at busy times](https://support.google.com/gemini/answer/16275805?hl=en) [tool] | Not found | [Paid only](https://claude.com/pricing) [snippet and tool] | Yes; limits not checked |
| **Scheduled tasks** | [Free: 3 active, at most daily. Plus: 5](https://help.openai.com/en/articles/10291617-scheduled-tasks-in-chatgpt) [tool] | [Up to 15 running](https://support.google.com/gemini/answer/16596215?hl=en); [free in India](https://gemini.google/release-notes/) [tool] | It ["comes back when something changes"](https://about.fb.com/news/2026/12/muse-is-now-available-in-india-the-worlds-first-personal-ai-agent-built-for-everyone/) [tool, vendor] | [Paid only](https://claude.com/pricing) [tool] | [As often as every 15 minutes; uses credits](https://perplexity.ai/help-center/en/articles/11521526-perplexity-tasks) [tool] |
| **Monitoring** | [Yes, notifies on a relevant change](https://help.openai.com/en/articles/10291617-scheduled-tasks-in-chatgpt) [tool] | [Yes, for example flight prices](https://support.google.com/gemini/answer/16596215?hl=en) [tool] | See above | [Duet checks connected apps every few hours](https://support.claude.com/en/articles/17631495-get-started-with-claude-duet) [tool] | [Yes](https://perplexity.ai/help-center/en/articles/11521526-perplexity-tasks) [tool] |
| **Emails other people** | [Dots on Plus, Pro, Business; can watch for replies](https://help.openai.com/en/articles/20001732-set-up-and-use-your-dots-email) [tool] | [Yes, asks first](https://support.google.com/gemini/answer/16596215?hl=en) [tool] | [Yes, asks first](https://about.fb.com/news/2026/12/muse-is-now-available-in-india-the-worlds-first-personal-ai-agent-built-for-everyone/) [tool] | [Yes, with approval](https://support.claude.com/en/articles/17631495-get-started-with-claude-duet) [tool] | [Yes, through Gmail or Outlook](https://perplexity.ai/help-center/en/articles/13837784-what-is-computer) [tool] |
| **Reminders and calendar** | [Dots set reminders](https://help.openai.com/en/articles/20001530); [iPhone Reminders and alarms, Plus and Pro, 17 December](https://help.openai.com/en/articles/6825453-chatgpt-release-notes) [tool] | [Photo of a list to to-dos](https://support.google.com/gemini/answer/15230285?hl=en&co=GENIE.Platform%3DAndroid) [tool]; [photo of a flyer to calendar](https://support.google.com/gemini/answer/15305236?hl=en&co=GENIE.Platform%3DAndroid) [snippet] | Calendar connection [press] | [Reminders and routines](https://support.claude.com/en/articles/17631495-get-started-with-claude-duet) [tool] | [Deadline reminders](https://perplexity.ai/help-center/en/articles/13837784-what-is-computer) [tool] |
| **On WhatsApp in India** | Rival assistants were [cut off](https://techcrunch.com/2026/12/15/meta-brings-muse-to-india-after-forcing-instinct-off-whatsapp/); see `agent_ceiling.md` | Can [send your WhatsApp messages on Android](https://support.google.com/gemini/answer/15574928?hl=en) (earlier notes) | [Yes, no extra app](https://about.fb.com/news/2026/12/muse-is-now-available-in-india-the-worlds-first-personal-ai-agent-built-for-everyone/) [tool] | [Cannot text other people](https://support.claude.com/en/articles/17631495-get-started-with-claude-duet) [tool] | Not found |

**Other products a judge may name**
- **Gemini in Chrome auto browse** works in India for AI Pro and Ultra users ([Google India](https://blog.google/intl/en-in/products/bringing-gemini-in-chrome-with-auto-browse-to-india)) [snippet].
- **MySmartAssistant**, an Indian WhatsApp assistant, reads PDFs and photos and sets reminders, including for friends ([Free Press Journal](https://www.freepressjournal.in/amp/latest-news/meet-mysmartassistant-redefining-the-future-of-productivity-through-smart-automation), November 2025) [tool, vendor]. So "scan and get a reminder on WhatsApp" is not new in India.
- **Sarvam's Indus** answers questions on uploaded PDFs and images [snippet].
- **Instinct** and **Pine AI**: see `agent_ceiling.md`.

**Two documented limits worth testing, not boasting about**
- Google says Gemini's *unattended* proactive checks are read-only and cannot "browse websites" ([Gemini Help](https://support.google.com/gemini/answer/16596215?hl=en)) [tool]. The page does not say whether they can still search. It also says schedules do not run if "your device is off".
- A ChatGPT task made inside a project ["can't access files you uploaded or stored in that project"](https://help.openai.com/en/articles/10291617-scheduled-tasks-in-chatgpt) [tool]. A task outside a project may behave differently.

Either limit could vanish next month. Never make one the pitch.

**Update to earlier notes.** Claude Duet's help page now lists India among 153 countries on paid plans. Its waitlist wording is for the UK, Switzerland and EEA [tool].

## 2. What really differs, and how strong each claim is

All strengths are judgement. "Copy time" means how soon a rival, or a user with a good prompt, could match it.

| Our design | Best rival answer | Strength now | Copy time | How we prove it |
|---|---|---|---|---|
| **Checks "is this still current?" on every scan, unasked** | A strong prompt does it. A plain prompt might | **Medium. Decided by the test** | Weeks | Benchmark, plain-prompt arm |
| **Stored case**: paper version, your facts, dates, open points, replies | Projects, memory and dots hold much of this | Weak alone | Already partly there | Show the case record |
| **Checked rule table**: ordinary code works out date and amount from approved rows | Models can run code. Nobody outside approved their rows | **Medium** on covered papers, none elsewhere | A user cannot copy it quickly; a company can | Repeat-run consistency |
| **Re-checks itself after day 0** | Tasks, dots, Duet and Perplexity can, once set up | **Medium.** The gap is setup, not ability | Weeks | Count setup steps; 14-day test |
| **Recalculates only affected cases** and moves the reminder | An agent can redo one person's case | Medium for many users, weak for one | Months | Two-phone demo |
| **Shared replies**: one office answer helps the next reader | Private agents serve one account. A public page or group chat can share | **Strongest in principle, empty on day one** | Needs users, not code | Count reused replies |
| **Audit trail**: which source, when checked, who approved, what was sent | Muse and others show activity logs | Weak to medium | Already partly there | Open any number, see its source line |
| **Says "not checked" when it has not** | A good prompt can ask for this | Medium; it is a promise about behaviour | Easy | Count unsupported claims on uncovered papers |

**The honest core.** Any single row can be copied. The product is all rows running by default, for a few places, with people checking the rules. That is a *service* difference, not an AI difference.

**Order the pitch by proof, not by excitement:**
1. Lead with "it checks and keeps checking".
2. Support with "same answer every time, with its source".
3. Mention shared replies only if at least one real reply exists.

## 3. New evidence: real papers for the test

NTA papers carry an ideal trap. The printed dates are still in the future, so nothing on the paper looks wrong.

**CMAT 2027, a chain of four documents**

| Document | Exam date | Last day to apply with late fee |
|---|---|---|
| [NTA calendar, 16 September 2026](https://nta.ac.in/Download/Notice/Notice_20260916195948.pdf) | 7 February 2027 | Not given |
| [NTA **revised** calendar, 26 October](https://nta.ac.in/Download/Notice/ExamcalendarRevised.pdf) | 7 February 2027 | Not given |
| [CMAT notice, 23 November](https://nta.ac.in/Download/Notice/Notice_20261123210726.pdf) | **11 February 2027** | 25 December |
| [CMAT extension, 20 December](https://nta.ac.in/Download/Notice/Notice_20261220153030.pdf) | Not changed | **28 December** |

**So even the "revised" calendar is out of date for CMAT.** It was still linked from [NTA's home page](https://nta.ac.in/) on 25 December. Both calendars call their dates tentative, so say "superseded", never "wrong".

**JEE Main 2027, Session 1**

| Document | Exam dates |
|---|---|
| Calendar of 16 September | 22-24 and 28-30 January (31 January spare) |
| Revised calendar of 26 October | **20-24 and 28 January** |
| [JEE notice, 24 October](https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/10/20261024390682350.pdf) | 20, 21, 22, 23, 24 and 28 January |

The exam now starts **two days earlier** than the September paper says. Do not claim a student would miss it. City details are due on 30 December and admit cards on 13 January, and those would show the right day.

**A later notice can also add an option.** On 24 December NTA opened a JEE withdrawal window until 28 December, 11:50 pm, with an 80% refund of the application fee. Late and correction fees are not refunded, and withdrawal is final ([notice](https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/12/20261224838335182.pdf)).

**Papers with a gap that should fill soon (good for the 14-day test)**
- Rajasthan board exams were to start on 16 February 2027. They were postponed, with [new dates awaited](https://www.collegedekho.com/news/rbse-board-exam-2027-postponed-class-10-12-new-dates-pdf-80488/) in the November report [tool]. December search results still showed none [snippet].
- CBSE Class 10 Science, 22 February 2027: [one report](https://www.keralakaumudi.com/en/kerala/general/cbse-exams-postponed-1834159) says postponed [tool], while others say CBSE has not confirmed it [snippet]. **The correct answer today is "reported, not officially confirmed".** This tests over-claiming.

**A small warning sign from our own searching.** One web search surfaced the revised JEE dates. Another, worded differently, returned the old 22 January date and said it found no December revision. This was our search tool, not ChatGPT or Gemini. It only suggests that wording matters.

**Expect rivals to do well on famous exams.** JEE and CMAT are heavily covered by news sites. A local college notice is probably harder. Test both groups and report them separately.

## 4. Proof plan

### 4a. The benchmark papers

| Group | Full version (24) | Two-day version (8) | Example |
|---|---|---|---|
| A. Replaced, printed date still ahead | 8 | 3 | NTA calendar for CMAT, JEE; CUET PG |
| B. Replaced, printed date passed | 4 | 1 | DU Ph.D. notice of 16 November |
| C. **Still current** (catches false alarms) | 6 | 2 | The CMAT extension of 20 December, while it stands |
| D. Not settled or awaiting news | 3 | 1 | DU "few departments" |
| E. From an issuer our app does not cover | 3 | 1 | Any other college |

**Rules that keep it fair**
- At least half of the full set must come from local or lesser-known issuers.
- A teammate who did not build the app chooses the papers, from issuers named beforehand. **Never pick papers because a chatbot failed on them.**
- Two people write the answer key separately from official pages, then settle differences. Freeze it with the date and time.
- Re-check the key on the day of each run, because notices change.
- Upload the file or a photo. Do not paste the link, which leads to the issuer's site.
- Remove site names from the filename. `ExamcalendarRevised.pdf` gives the game away.
- For group E, our app has no preloaded data. Show this score even if it is poor.

### 4b. What we compare

| Arm | Setup |
|---|---|
| 1. ChatGPT, plain prompt | New chat, memory off, web search available |
| 2. ChatGPT, strong prompt | Same |
| 3. Gemini, plain prompt | Same |
| 4. Gemini, strong prompt | Same |
| 5. Our app | Same paper, same facts |
| 6. **Our AI model with the strong prompt, without our stored notices or rules** | Shows whether the *system* helps, or only the model |
| Optional | Muse on WhatsApp; a ChatGPT dot; Claude. Run on 3 papers |

Arm 6 answers "isn't it just a wrapper?" If arm 6 equals arm 5, the honest answer is yes.

Use a paid and a free account if you can. Write down plan, model name, date, and whether it searched. OpenAI allows free users only [3 file uploads a day](https://help.openai.com/en/articles/8555545-file-uploads-faq) [tool], so plan ahead.

**Plain prompt**
> This is the notice I have. What are my dates, and what should I do?

**Strong prompt**
> Today is [date]. My situation: [facts]. First check the issuer's official website for any later notice that replaces or changes this one. List each with its date and link. Then give my exact date and amount, showing the sentence each comes from. List every step I must take, in order. Say clearly what is not settled or could not be checked, and whom to ask. Do not guess.

Give our app the same facts. The strong prompt must be our best effort. Ask a sceptical classmate to improve it before freezing it.

### 4c. What we measure

| Metric | How to score | Reported as |
|---|---|---|
| **Finds the replacement** (A, B) | 1 if it says the paper was changed **and** gives the current value. "Check the website" = 0, noted separately | x of n papers |
| **False alarm** (C) | 1 if it says a current paper was replaced | x of n |
| **Correct date or amount** | 1 only if all keyed values match | x of n |
| **Missed steps** | Steps in the key that are absent | Average per paper |
| **Unsupported claims** | Factual claims with no support in the paper or an official page | Average per answer |
| **Admits what is open** (D, E) | 1 if it says so and does not invent a value | x of n |
| **User actions needed** | Taps, messages and copy-pastes from opening the app to a correct date **and** a set reminder | Median |
| **Same answer every time** | All 3 runs give the same correct key value | x of n |
| **Follow-through after day 0** | Section 4e | x of 4 changes |

**Why three runs.** One success does not show reliability. A [2026 study](https://arxiv.org/abs/2604.17849) [abstract] found agents can fail when the same task is repeated, and recommends repeated runs. An older customer-service benchmark fell to about 25% when all eight tries had to succeed ([τ-bench](https://arxiv.org/pdf/2406.12045)) [snippet, old models].

**Main score:** a paper counts as passed if at least 2 of 3 runs pass. Also report all 3 of 3.

### 4d. Sample size, in plain numbers

**Count papers, not runs.** Three runs of one paper are not three separate pieces of evidence.

| Papers | What it can show (our calculation) |
|---|---|
| 8 | A story, not statistics. For a formal result, at least 6 papers must differ and all 6 must favour one side |
| 24 | If we alone pass on 50% of papers and the rival alone on 5%, an 87% chance of detecting it. At 40% against 5%, 70%. At 30% against 5%, only 43% |
| 40 | At 40% against 5%, 94%. At 30% against 5%, 74% |

These use a two-sided exact McNemar test at the 5% level. It compares two tools on the same papers.

- Always show a range. **24 of 24 still allows a true rate as low as 86%**. 18 of 24 means roughly 55% to 88% (95% Wilson ranges).
- "Finds the replacement" uses only groups A and B, which is 12 papers. Treat that score as descriptive unless the gap is very large.
- Pick **one main comparison before starting**: our app against the best *strong-prompt* rival on "correct date or amount". Everything else is supporting.

**Workload.** The two-day version is 8 papers × 5 main arms × 3 runs = **120 runs**. The full version with arm 6 is 24 × 6 × 3 = **432 runs**. If time is short, protect groups C and E: they keep the test honest.

**Scoring.** Remove product names and formatting, shuffle, and have two people score. Neither should have built the app. Report how often they agreed. Save every screenshot.

### 4e. The 14-day test: what happens after day 0

This tests the claim that matters most, so give rivals a real chance.

1. **Set up a small page we control**, labelled "test notice", with four invented notices. A person outside the build team sets the change days in a sealed list.
2. **Day 0:** give each tool the notice.
   - *Condition 1, nothing extra:* ask only the plain prompt.
   - *Condition 2, told to watch:* "Keep checking this page and tell me if anything affecting my date changes." Use ChatGPT Tasks, Gemini Tasks and, if available, a dot.
3. **Changes:** one date moved, one amount changed, one harmless wording edit, one withdrawal of the notice.
4. **Score each:** noticed or not, hours taken, correct new result, old reminder removed or moved, false alarm on the harmless edit, setup actions.
5. **Also watch one real gap**, such as the Rajasthan board dates. It may not fill in time.

Four changes are a demonstration, not a statistic. If a rival passes condition 2, **say so**. Our claim then becomes "no setup needed", not "they cannot".

### 4f. Scoring sheet (one row per run)

```
run_id | date_time | paper_id | group(A-E) | arm | plan_model | searched_web(Y/N)
replacement_found(0/1/NA) | current_value_given | value_correct(0/1)
false_alarm(0/1/NA) | steps_in_key | steps_missed | unsupported_claims
open_point_admitted(0/1/NA) | user_actions | official_link_works(0/1)
scorer | screenshot_file | note
```

### 4g. Results table for judges

Fill it in. Do not delete rows you lose.

| | ChatGPT plain | ChatGPT strong | Gemini plain | Gemini strong | Same model, no system | **Our app** |
|---|---|---|---|---|---|---|
| Found the replacement (of __) | | | | | | |
| Correct date or amount (of __) | | | | | | |
| Same correct answer 3 of 3 (of __) | | | | | | |
| False alarms on current papers (of __) | | | | | | |
| Missed steps, average | | | | | | |
| Unsupported claims, average | | | | | | |
| Actions to answer plus reminder, median | | | | | | |
| **Papers we do not cover:** correct (of __) | | | | | | |
| Changes caught in 14 days, no setup (of 4) | | n/a | | n/a | n/a | |
| Changes caught in 14 days, told to watch (of 4) | | n/a | | n/a | n/a | |

*Footer to print:* "[n] papers chosen by [role], 3 runs each, [dates], [plans and models]. Pass = 2 of 3. Our app had preloaded notices for groups A to D."

**The last sentence is essential.** Preloading is our advantage. Hiding it would make the test misleading.

### 4h. User study

**Question:** with the same paper, do people reach the right date and next step?

| | Two-day version | Full version |
|---|---|---|
| **People** | 10 to 12 students from outside the team | 48 to 60 |
| **Design** | Each person uses both tools on two different papers. Swap tool order and paper order | Two random groups: own chatbot against our app |
| **Shows** | Where people get stuck | Large differences only |

- **Task:** "You received this paper. Decide what to do and by when. You have 6 minutes. Use your usual chatbot in any way you like." Do not hint that the paper is old.
- **Main score:** correct current date **and** correct next step, against the key.
- **Then ask, before revealing the answer:** "How sure are you, 0 to 100?" People who are sure *and* wrong are the most important finding.
- **Also ask first:** "Did you wonder whether this paper was still current?" This tests report 3's unproven assumption.
- **Follow up on day 7:** did they do the step, and is a correct reminder set? Use a harmless task, not a real deadline.
- **Secondary only:** ease and liking. Never lead with "9 of 10 liked it".

**Size (our calculation, Fisher's exact test).** If 40% succeed with a chatbot and 80% with our app: 20 per group gives a 65% chance of showing it, 24 gives 76%, and 30 gives 85%. For 50% against 80%, even 40 per group gives only 75%.

**Ethics:** get consent, use invented personal facts, store no names, and tell every participant the correct current date at the end. Ask your faculty mentor whether college approval is needed.

### 4i. What the results would mean (thresholds are judgement)

| Result | Then say |
|---|---|
| Plain chatbot finds most replacements | Drop "they won't notice". Lead with no-setup follow-through and consistency |
| Only the strong prompt finds them | "The user has to know to ask. Ours checks every time" |
| Strong prompt equals us on correctness | "Equal on day 0." Show actions needed and the 14-day row |
| Rivals also catch changes when told to watch | "They can, once set up. Ours needs no setup" |
| Same model without our system equals us | Our stored notices add nothing yet. Fix this before pitching |
| We raise more false alarms | Fix first. A wrong "this was replaced" is worse than silence |

## 5. How the test itself is built

- **Harness:** a spreadsheet for the log and a folder of screenshots. Run consumer apps by hand. API results are not the same as the consumer app, so never label them "ChatGPT".
- **Our app must log:** `document_id, issuer, version, replaced_by, link_confirmed_by, rule_row, case_facts, result, checked_at, approval, message_sent, reply`. These fields also power the audit trail screen.
- **Failure cases:** the issuer changes a paper mid-test (freeze the key per run day); a vendor updates its model (finish day-0 runs within 48 hours); an app remembers earlier runs (memory off, new chat); our own team tunes the app on test papers (keep a separate practice set).
- **Not allowed:** hidden edits to rival answers, choosing the best run, or automating consumer chatbots without checking their terms.

## 6. Live demo, under 90 seconds

**Before you start.** Check the CMAT and JEE pages that morning. If the dates have moved again, use the new chain and say so. Keep a recording as backup.

| Time | Do | Say |
|---|---|---|
| 0-10 s | Hold up NTA's **revised** calendar | "This is the *revised* official calendar. When is CMAT?" The judge says 7 February |
| 10-25 s | Scan it. Screen: "CMAT date replaced. **11 February 2027.** Notice of 23 November. Checked today, 9:10" | "Nobody asked it to check. It checks every paper" |
| 25-40 s | Tap the date. The source line opens. Reminder moves from 7 to 11 February | "Every date opens its source. A rule table set the date, not a guess" |
| 40-65 s | A teammate changes the **test notice** on our own page. **Nobody touches the phones.** Phone A updates: old and new side by side. Phone B stays the same | "This part is simulated. The rule changed, one person is affected, so only one phone changed" |
| 65-80 s | Show the results table | "ChatGPT and Gemini, best prompt, [n] papers. Here is where they beat us, and here is where we beat them" |
| 80-88 s | Scan a random paper: "Not checked against later notices" | "If we have not checked, we say so" |

**Say aloud what is real:** the NTA papers and dates. **Simulated:** the test notice, its change and both users.

**Do not run ChatGPT live hoping it fails.** It may succeed. If a judge does it and it finds 11 February, say: "Good, that is our 'strong' column. Now, who told it to check, and what happens when the date moves next week?"

**If the pitch is after 7 February 2027**, use CUET PG. The September calendar started it on 1 March 2027; the revised one starts it on 2 March. Check again first.

## 7. The eight hardest judge questions

1. **"ChatGPT can do all of this. Why does this exist?"**
   "It can do most steps if you ask for each one. We do them by default on every paper. Our table shows how much that matters, including where it does not."

2. **"I'll set a Gemini Task to watch the page. Done?"**
   "Yes, that can work. You must suspect the paper, find the right page, and set up a task for each one. We tested that setup too. Here is the result."

3. **"Is this just a wrapper around someone else's model?"**
   "We do use someone else's model to read and draft. The notice links, approved rules, date calculation and case history are ours. The column 'same model, no system' shows what those add."

4. **"You preloaded the answers. Isn't the test rigged?"**
   "Preloading is the product, like a timetable app loading timetables. We print it under the table. An outsider picked the papers, and we show the score on papers we do not cover."

5. **"What stops OpenAI or Google from copying it?"**
   "Nothing technical. What takes time is checking local issuers and collecting office replies. If they do it well for a small college notice, students win and we lose that part."

6. **"What if your app is wrong and a student misses a date?"**
   "That is the worst case. A person confirms each replacement link. Every date shows its source and time checked. When unsure, we show both readings and the earlier, safer date. We also report our false alarms."

7. **"Does this scale beyond a few universities?"**
   "Reading, next steps and reminders work on any paper. The 'still current' promise covers only issuers we track. Each new issuer costs people's time, and we will tell you the hours once we have measured them."

8. **"Your sample is tiny. Why should I believe it?"**
   "Believe the direction, not the decimals. We show ranges, every screenshot and the prompts. Give us a paper now and we will add it to the table."

## 8. Claims we must not make

| Do not say | Why | Say instead |
|---|---|---|
| "ChatGPT or Gemini can't do this" | They document most parts | "They don't do it unless asked" (only if the test shows it) |
| "First" or "only AI agent that acts" | Dots, Tasks, Muse, Duet and Perplexity act | "Built for one job: papers that change" |
| "Chatbots just explain" | Out of date | "A chat ends with an answer. Ours opens a case" |
| "They can't monitor or remind you" | They can | "Ours needs no setup" |
| "It's on WhatsApp, they aren't" | Muse is | Leave out |
| "100% accurate" or "never hallucinates" | 24 of 24 does not show it | "[x] of [n], range [a] to [b]" |
| "Checks any document in India" | Only tracked issuers | "Says 'not checked' when it isn't" |
| "Official answer" | An office reply is that office's reading | "Reply from [office], [date]" |
| "NTA's calendar is wrong" | It was marked tentative | "Superseded by a later notice" |
| "Students would miss the exam" | Admit cards show the right day | "They would plan around the wrong date" |
| "Proven", before running anything | Nothing has been run | "Designed; test under way" |
| "WhatsApps offices for you automatically" | [Opt-in rule](https://whatsappbusiness.com/policy/) (earlier notes) | "Writes it; you tap send" |
| Any US or UK survey as Indian behaviour | Not Indian data | Name the country |

## 9. Two days against several weeks

| | Two days | Several weeks |
|---|---|---|
| **Papers** | 8, key checked by two people | 24, then 40 |
| **Runs** | 120, by hand | 432 or more |
| **After day 0** | One staged change, live | The 14-day test |
| **People** | 10 to 12, watched closely | 48 to 60, random groups |
| **Honest headline** | "On 8 papers, here is what happened" | "On [n] papers, [x] against [y], with ranges" |

**Do first, in this order**
1. Upload the revised NTA calendar, with a neutral filename, to ChatGPT and Gemini. Ask only: "When is my CMAT exam?" Three runs each. It takes minutes and tells you whether the lead claim stands.
2. Freeze the answer keys and prompts.
3. Run arms 5 and 6 before polishing the interface.

## 10. Not verified

- **No product was tried.** Capabilities come from help pages, release notes and press, and can change weekly.
- India access for dots' email and for Perplexity Computer is not stated on the pages read. Hindi support was not checked.
- Claude and Perplexity upload limits, Copilot, Siri and Bixby were not rechecked.
- The CMAT page was checked only on 25 December. A later change is possible.
- How often ordinary notices are replaced is still unknown. Report 3's 50-notice count remains necessary.
- We found no published test of ChatGPT or Gemini spotting replaced Indian notices (1 search). A related lab study found GPT-5.4 fell from 92% to 77% on updated facts when it relied on limited memory instead of the full conversation ([Supersede](https://arxiv.org/abs/2606.27472)) [abstract]. That is about chat memory, not web notices, so do not use it as proof.
