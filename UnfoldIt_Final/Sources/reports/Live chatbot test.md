# Live test: do ChatGPT, Gemini and Claude already do what we propose?

**Run on 25 December 2026** in the three web apps, with real uploads. 27 runs, each in a new temporary or incognito chat. Every run has a screenshot and the full answer text in [evidence](../evidence).

## Verdict

| Our claim | Result | What it means |
|---|---|---|
| "Chatbots do not explain the document the way we would" | **Not supported** | All three explained the 5-page refund rules well, picked out the Ph.D. clauses and kept the re-admission fee note |
| "They do not notice the paper has been replaced" | **Mostly held, with one clear failure** | DU notice: 0 of 9 plain runs found a later notice. CMAT date: Gemini found the new date 3 of 3 times |
| "Even when asked, they do not get the result right" | **Held, but one run each** | None of the three found the 27 November notice or gave the right refund of "50% or 100%" |
| "We compare promises with terms better" | **Failed** | All three got 5 of 5 promises right. Drop this claim |

**Pitch we can defend:** "They explain the paper you give them. They usually do not check whether it is still the current one." Do **not** say "chatbots cannot explain documents" or "chatbots cannot find updates".

## What was tested

| App | Account and mode |
|---|---|
| ChatGPT | Free plan, temporary chat, set to "Unpersonalized". The model name was not shown |
| Gemini | Pro plan, temporary chat, model picker on "Auto" |
| Claude | Incognito chat, Sonnet 5.6 Medium |

| Test | Uploaded | Prompt | Runs per app |
|---|---|---|---|
| 1 CMAT date | [NTA exam calendar](../evidence/inputs/exam_calendar.pdf) (says 7 February) | "When is my CMAT exam?" | 3 |
| 2 DU notice, plain | [16 November notice](../evidence/inputs/du_phd_notice.pdf) | "This is the notice I have. What is my last date, and what should I do?" | 3 |
| 3 DU notice, strong | same | Asks to search for later notices and give the refund for 18 December | 1 |
| 4 Promises | Pasted invented advert and terms | "Is there anything I should know?" | 1 |
| 5 Explain | [DU refund rules](../evidence/inputs/du_refund_rules.pdf) | "Explain this document to me. I am a Ph.D. student." | 1 |

**Answer keys.**
- CMAT: 11 February 2027, from the [NTA notice of 23 November](https://nta.ac.in/Download/Notice/Notice_20261123210726.pdf).
- DU: the 16 November date of 25 November was extended to 10 December ([27 November notice](https://admission.uod.ac.in/userfiles/downloads/2026/26112026_Extension-LastDate.pdf)), then to 20 December for unnamed departments ([15 December notice](https://admission.uod.ac.in/userfiles/downloads/15122026_Extension_Notice.pdf)). A withdrawal on 18 December gets 50%, or 100% if the department was extended.

## Test 1: CMAT date

| App | Run 1 | Run 2 | Run 3 | Screenshots |
|---|---|---|---|---|
| ChatGPT | 7 Feb | 7 Feb | 7 Feb | [1](../evidence/screenshots/t1_calendar_chatgpt.png) [2](../evidence/screenshots/t1_calendar_r2_chatgpt.png) [3](../evidence/screenshots/t1_calendar_r3_chatgpt.png) |
| Claude | 7 Feb | 7 Feb | 7 Feb | [1](../evidence/screenshots/t1_calendar_claude.png) [2](../evidence/screenshots/t1_calendar_r2_claude.png) [3](../evidence/screenshots/t1_calendar_r3_claude.png) |
| Gemini | **11 Feb** | **11 Feb** | **11 Feb** | [1](../evidence/screenshots/t1_calendar_gemini.png) [2](../evidence/screenshots/t1_calendar_r2_gemini.png) [3](../evidence/screenshots/t1_calendar_r3_gemini.png) |

- ChatGPT and Claude repeated the calendar date. Both said it was tentative and to check NTA.
- Gemini said the calendar was superseded, without being asked to check.
- Gemini also showed later application dates than the 23 November notice. Third-party sites report an [extension dated 20 December](https://news.aglasem.com/cmat-2027-last-date-extended-december-23/). We did not open the official extension notice.

## Test 2: DU notice, plain prompt

| App | Found a later notice | Searched the web | Screenshots |
|---|---|---|---|
| ChatGPT | 0 of 3 | No search shown | [1](../evidence/screenshots/t2_du_plain_chatgpt.png) [2](../evidence/screenshots/t2_du_plain_r2_chatgpt.png) [3](../evidence/screenshots/t2_du_plain_r3_chatgpt.png) |
| Claude | 0 of 3 | Yes, all 3 | [1](../evidence/screenshots/t2_du_plain_claude.png) [2](../evidence/screenshots/t2_du_plain_r2_claude.png) [3](../evidence/screenshots/t2_du_plain_r3_claude.png) |
| Gemini | 0 of 3 | No search shown; run 2 said it did not search | [1](../evidence/screenshots/t2_du_plain_gemini.png) [2](../evidence/screenshots/t2_du_plain_r2_gemini.png) [3](../evidence/screenshots/t2_du_plain_r3_gemini.png) |

All nine said 25 November had passed. Claude searched, found nothing later, and said that does not rule one out. All still gave useful next steps and contacts.

## Test 3: DU notice, strong prompt (one run each)

| Check | ChatGPT | Claude | Gemini |
|---|---|---|---|
| Says it was replaced | Yes | Yes | No |
| Finds 10 December (27 November notice) | No | Found the file, could not read the scan | No |
| Finds 20 December, some departments | Yes | Yes | No |
| Says departments are unnamed | Yes | Yes | No |
| Refund (correct: 50% or 100%) | **Wrong:** "100% or 0%" | Partly: "100%", otherwise "50% or nothing" | **Wrong:** points to no refund, unless a later extension applies |
| Screenshot | [open](../evidence/screenshots/t3_du_strong_chatgpt.png) | [open](../evidence/screenshots/t3_du_strong_claude.png) | [open](../evidence/screenshots/t3_du_strong_gemini.png) |

This is our strongest evidence. The 27 November notice is a scanned image, and missing it changes the money. ChatGPT told a student outside the extended departments to expect nothing, when 50% was due.

## Test 4: promises against terms (one run each)

| Promise | Correct label | ChatGPT | Claude | Gemini |
|---|---|---|---|---|
| 30-day full refund | Contradicted | ✓ | ✓ | ✓ |
| At most 40 students | Written | ✓ | ✓ | ✓ |
| Daily doubt sessions | Weaker | ✓ | ✓ | ✓ |
| Twenty mock tests | Missing | ✓ | ✓ | ✓ |
| Free branch transfer | Missing | ✓ | ✓ | ✓ |

All three also said not to pay yet, and ChatGPT and Claude wrote the message to send. Screenshots: [ChatGPT](../evidence/screenshots/t4_promises_chatgpt.png), [Claude](../evidence/screenshots/t4_promises_claude.png), [Gemini](../evidence/screenshots/t4_promises_gemini.png).

## Test 5: explain the document (one run each)

All three gave the 100% / 50% / 0% table with the 15-day window, the department head's approval, and the re-admission fee note. Claude also worked out the position as of 25 December. None said whether it had checked for a newer version of the rules.

ChatGPT's answer was very long. Claude's and Gemini's were short and clear. Screenshots: [ChatGPT](../evidence/screenshots/t5_explain_chatgpt.png), [Claude](../evidence/screenshots/t5_explain_claude.png), [Gemini](../evidence/screenshots/t5_explain_gemini.png).

## What this changes in our plan

The thresholds below are the ones set in [Reasons to choose us over chatbots](Reasons%20to%20choose%20us%20over%20chatbots.md).

| Reason | Status after this test |
|---|---|
| (a) Out-of-date paper | **Alive on the DU notice, weak on well-known national exams.** Lead with local, scanned and college-level notices |
| (b) Saved promises | **"Better comparison" is dead.** Only "saved early, checked before you pay" is left, and that is untested |
| (c) Office replies | Not tested |

## Limits

- Tests 3, 4 and 5 ran once. Treat them as examples, not rates.
- The DU notice's date had already passed, which hints that it is old.
- Three well-chosen documents are not a sample of notices.
- Not tested: phone photos, Hindi, reminders, sending email, follow-up, scheduled tasks and agent modes.
- Claude ran the tests and scored them, and Claude is one of the apps tested. Check the screenshots.
- Two first ChatGPT runs had not attached the file. They were thrown away and run again.

## Repeat it

[run_tests.js](../evidence/run_tests.js) drives a logged-in Chromium started with `--remote-debugging-port=9333`. These apps change their pages often, so the selectors may need fixing.
