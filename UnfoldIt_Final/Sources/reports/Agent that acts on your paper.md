# Hand over a paper once. The agent keeps working on it.

> **The product in one line:** scan a notice, and the app says whether it has changed, what that means for you, what to do next, and then does the chasing.

This report builds on [Reasons to choose us over chatbots](Reasons%20to%20choose%20us%20over%20chatbots.md) and [Complex information tools beyond chatbots](Complex%20information%20tools%20beyond%20chatbots.md). Their ideas are taken as validated. It answers eight questions on how to build them.

**Checked 25 December 2026. Nothing has been built, and no chatbot or user has been tested.** The labels are the same as before: **[tool]** read through a page-reading tool, **[snippet]** search result only, **[abstract]** summary only, **[vendor]** the maker's claim, **[our test]** run once by us. No label means the source was opened. Full detail and sources are in the five notes under [research_notes/Agent that acts on your paper](../research_notes/Agent%20that%20acts%20on%20your%20paper/).

## The decisions

| # | Your question | Decision |
|---|---|---|
| 1 | Background research | Watch official pages first, search the web second. Run it as a job the user can walk away from |
| 2 | Give answers, not only explanations | The agent fills each open date, amount, condition or contact, with its source |
| 3 | Next steps | An ordered checklist: what, who, by when, why |
| 4 | No unnecessary research | Research only if the answer could change this user's result. **Code tests that** |
| 5 | Automation | One upload opens a **case**. The user approves a plan once, and the agent runs it |
| 6 | Not ChatGPT or Gemini | Claim different default behaviour, then measure it |
| 7 | Scanning | A scan ends in a **stamp**, not a summary |
| 8 | Expression | One **Result Card**, one calculated picture and a **Line Counter** |

**The rule under all of them:** AI reads and drafts. Ordinary code calculates, checks and sends. A person approves anything that leaves the app.

---

## 1. Automation

### What the agent does

| When | The agent | Permission |
|---|---|---|
| Paper arrives | Reads it, finds rules, dates, amounts and contacts, checks for a newer notice, builds the checklist | Automatic |
| A date or amount is found | Proposes reminders, then runs them | One approval of the plan |
| A fact is missing | Asks you in the app, then by one message and one nudge, then stops | Automatic after approval |
| A contact is missing | Finds it on official pages and shows the proof | Automatic |
| The paper leaves your case open | Drafts one question and emails the office | **One approval** |
| The office takes only WhatsApp or phone | Opens WhatsApp or the dialler with the text ready | One tap |
| No reply in 5 working days | Sends one follow-up | Covered by the approval |
| A reply arrives | Labels it answered, partly or dodged | You accept it |
| A newer notice is confirmed | Recalculates, moves reminders, shows old and new | Automatic |
| A seller's promise falls due | Asks "was it kept?" and drafts a message if not | You approve before sending |

**Never automatic:** paying, signing, submitting a form, sharing an ID, entering an OTP, or contacting someone new.

### Missing information: email and WhatsApp

**Two directions, two sets of rules.**

| | Messaging **you** | Messaging an **office** |
|---|---|---|
| WhatsApp from our number | Allowed, with your opt-in and approved templates | Not allowed unless the office opted in |
| WhatsApp by hand | Not needed | One tap, to a published enquiry number |
| Email | Automatic | Automatic after you approve |

**One hard limit.** Meta bars apps whose main function is an AI assistant from WhatsApp Business, and India is not on its list of open countries ([terms, 4.7](https://www.facebook.com/legal/Meta-Terms-for-WhatsApp-Business-Platform)) [tool]. **What works:** WhatsApp carries only fixed reminders and buttons. Meta could still refuse, so email and app notifications must work without it. Never ask for ID or bank numbers on WhatsApp ([policy](https://whatsappbusiness.com/policy/)) [tool].

> Your hostel fee of ₹12,000 is due on Friday 8 January. Source: notice of 2 December, line 4. *(Invented example)*
> **[Paid] [Remind me tomorrow] [Date is wrong]**

**If you cannot give the contact, the agent finds it** in this order, and stops at the first good match:

1. The instruction in the paper ("contact your department").
2. The contact block printed for that purpose.
3. The institution's own admission, department or grievance page.
4. The parent body's site, then government directories.
5. No email found: the official portal or phone number.

A search engine may locate the page, but the address is read **from the page**. Never use one from a search snippet or from AI memory: planted scam numbers have [appeared in AI answers](https://www.gizmodo.com/ai-scam-phone-numbers-2000697589) [tool].

| Contact strength | Needs | What happens |
|---|---|---|
| Strong | Printed for this purpose, or on two official pages | Preselected |
| Medium | One official page | You pick it |
| Weak | Third-party or old page, personal Gmail | Cannot be emailed automatically |

The first email carries the least: the question, the notice date and line, and your name. No ID, attachment or bank detail.

**DU shows why this matters.** The [15 December notice](https://admission.uod.ac.in/userfiles/downloads/15122026_Extension_Notice.pdf) prints the Admission Branch email on its letterhead, but its text says "Students may contact their respective departments". So **the question goes to the department**, not to the address in the third report's example.

### Reminders and dates

- **AI finds the sentence. Code counts the days.** In one study, date errors on contracts came mostly from [picking the wrong start event](https://aclanthology.org/2026.aacl-srw.32.pdf). So the confirm card shows the start event, not only the date.
- **"Within 7 days of the first class"** gets no reminder until you say when the class is.
- **A Sunday deadline** is reminded on Friday. DU's 20 December is a Sunday.
- **Put it in your own calendar too**, so it fires if our server is down.
- **A date that moves earlier** alerts at once. A date that moves later needs confirmation first. "For few departments" does not move your date until yours is confirmed.
- **Keep watching after a deadline.** Both DU extensions came after the earlier date had passed.

| When | Channel | Says |
|---|---|---|
| On confirming | Calendar | "Saved. Here is what you need" |
| 7 days before | App | Papers still missing |
| 3 days before | App and email | The one next step |
| 1 day before | WhatsApp or email | Amount, payee, source line |
| The day | App and WhatsApp | "Last day. Done?" |
| Day after | Once | "Missed or done?" and what still applies |

Stop on Done, a matching receipt, a replaced date or a request to stop. A reminder should carry the next step ready to do. One extra text the day before [raised on-time payment from 81.5% to about 85%](https://www.afm.nl/~/profmedia/files/rapporten/2024/bnpl-riverty-experiment-en.pdf) in a Dutch trial, but large US student-aid reminders [had no effect](https://www.nber.org/papers/w26158) [snippet].

### How it is built

```
Upload -> READ (AI, no tools) -> CHECK (code) -> you confirm facts and dates
                                                     |
                                              CASE (database rows)
                                                     |
                     wake-ups ---- questions ---- messages ---- steps
                        |                            |
            scheduler, every minute      approve -> send -> reply -> READ again
```

| Part | Pick | Watch out |
|---|---|---|
| App | Next.js installable web app | iPhone notifications need [Add to Home Screen](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/) [tool] |
| Data, files, scheduler | Supabase with one `wakeups` table | Free projects [pause after 7 quiet days](https://supabase.com/docs/guides/platform/free-project-pausing), which stops reminders [tool] |
| Email | [Resend](https://resend.com/pricing), with a unique reply address per case | Free: 3,000 a month, 100 a day [tool] |
| Calendar | Google Calendar | Whether Google must review the app is unchecked |

**Safety.** The AI has no send tool. It writes a draft, and code sends only if the recipient and text match what you approved. A reply or a scanned paper can never trigger a send, even if it says "ignore your rules".

---

## 2. Background research for outdated papers

### How it runs

```
Shared watcher (before anyone scans):
  fetch 2-5 official pages -> new link? -> read it -> propose "replaces" link -> a person confirms

Per scan:
  identify issuer, programme, session, phase -> known issuer? use the stored check
                                             -> unknown? find the official site
  -> result, "not found", or "could not check"
```

The explanation appears at once. The user sees real steps ("Opened the Ph.D. page. Found 1 later notice"), can close the app, and is notified only if a result, date, amount or next step changes.

### What we learned by fetching DU's pages [our test]

| Finding | What to build |
|---|---|
| The [home page](https://admission.uod.ac.in/) lists the 15 December notice. The [Ph.D. page](https://admission.uod.ac.in/?Ph.D.-Admissions) does not (rechecked for this report) | Check at least two pages, and name them |
| A web search for the exact date missed that notice | Search is only a fallback |
| All three notices have the same title and a blank reference number | Match on issuer, programme, session, phase and date |
| The 27 November notice is a picture with no text | Reading images is required |
| Another DU PDF's hidden text says "Phase-I" where the page shows "Phase-II" | Read dates twice and check the weekday |
| Unchanged PDFs answer "not modified" | Re-checking costs almost nothing |

### Time and cost

These are estimates from list prices and assumed sizes. Measure them.

| Case | Cost per paper | Time |
|---|---|---|
| Already checked | About $0 | Under 1 second |
| Known issuer, one new notice | About $0.002 | 5 to 20 seconds |
| Unknown issuer | $0.04 (Claude Haiku 5.5) to $0.31 (Sonnet 5.6) | 20 to 90 seconds |

**Share public work, never private facts.** The notice, its links and the check time are shared. Your scan, name and result are not.

**Tools.** Use our own page fetcher for known issuers, and [Claude web search](https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-search-tool) restricted to official domains for unknown ones. Gemini's [API terms](https://aistudio.google.com/docs/terms) bar apps likely to be used by under-18s [tool], and many applicants are 17. Check any provider's age rule before choosing.

**Blocked sites.** `rbi.org.in` refused our script. Do not disguise the app or solve CAPTCHAs. Say "could not check" and open the site for the user.

### Never say "this paper is current"

| Status | Words shown |
|---|---|
| Replaced | "Replaced on 27 November" |
| Changed for some | "Changed for a few departments. The notice does not name them" |
| Possible change | "This may affect you. Compare the two" |
| Nothing found | "No later notice on these 2 pages, checked today 9:00" |
| Could not check | "We could not check. Open the site, or ask this office" |

An empty search is never enough for "nothing found".

---

## 3. Answers, not only explanations

| The agent answers | It does not answer |
|---|---|
| Has this paper been replaced? | Will they accept my request? |
| What is my date, amount or eligibility? | Is this legal? |
| What does the rule named here say? | Should I leave the course? |
| Which office decides, and how do I reach it? | Is this college good? |
| Two official texts differ. Which is safer? | |

**Source order:** a later signed notice, then the named rule, then the issuer's web page, then a written office reply. News, coaching sites and forums are only clues and never change a result.

**Code checks every outside fact:** the page was really opened, the quote is in the saved copy, dates and amounts match exactly, and the programme and session fit. This is needed. In one study, links worked over 94% of the time but [only 39 to 77% of citations supported the claim](https://arxiv.org/abs/2605.06635) [abstract].

---

## 4. Next steps for the user

Each step is one row: **action, who does it, by when, why, papers needed, what it waits on.** The screen shows one next step and folds the rest.

The DU case, for a student who has decided to withdraw. It assumes refunds follow the extended date, which is supported but not confirmed. These dates have passed.

| # | Step | Who | By |
|---|---|---|---|
| 1 | Confirm your department | You | Now |
| 2 | Find its email | Agent | Running |
| 3 | Approve the question | You | Today |
| 4 | Send it and watch for a reply | Agent | After 3 |
| 5 | Get the required approval | You | Fri 18 Dec |
| 6 | Submit the withdrawal | You | Fri 18 Dec, **without waiting for the reply** |

The [refund rules](https://www.drbrambedkarcollege.ac.in/uploads/focus/Rules_for_Refund_of_Fees.pdf) ask for the department head's approval. The [Ph.D. bulletin](https://www.du.ac.in/uploads/new-web/13102026_PhD-BoI_Revised_compressed.pdf) says "DRC and BRS". Show both and ask which counts.

**A pending reply never blocks the safe action.** Steps the paper does not state are marked "Suggested, not in the paper".

---

## 5. Stay inside the paper, and explain it clearly

### The scope rule

> **Research a question only if two believable answers would give this user a different result, date, amount or next step, and the paper does not already answer it.**

Code puts both answers into the rules and compares the output. The one question that always runs is "Has this been replaced?"

| Question (Ph.D. student holding the 16 November paper) | Verdict |
|---|---|
| Is there a later notice? | Research |
| Which departments were extended? (withdrawing 18 December) | Research, then ask the department |
| The same question (withdrawing 5 December) | **Skip: 100% either way** |
| Why did DU extend the date? | Skip |
| How do other universities refund fees? | Skip |
| What do forums say about this Ph.D.? | Skip |

**Budget:** at most 6 documents, 3 open questions and about $0.35 a paper. More searching is not safer: in one study it [raised correct answers but lowered honest "I cannot answer" replies](https://arxiv.org/html/2601.05503v2) [tool].

### Two zones on screen

| **Your paper says** | **We found outside your paper** |
|---|---|
| White card with a crop of the scan | Tinted card with source, date and "checked at" |
| Written before research, by a step with no web access | Can add a dated change, never rewrite the left side |

Explain in this order: what this is, what it means for you, what to do next, what is not settled, then line by line.

---

## 6. Proving we are not ChatGPT or Gemini

**Assume the judge knows they can already do the steps.** ChatGPT has [scheduled tasks](https://help.openai.com/en/articles/10291617-scheduled-tasks-in-chatgpt) and [agents that email](https://help.openai.com/en/articles/20001732-set-up-and-use-your-dots-email) [tool]. Gemini [schedules and monitors](https://support.google.com/gemini/answer/16596215?hl=en) [tool]. Meta's [Muse is on WhatsApp in India](https://about.fb.com/news/2026/12/muse-is-now-available-in-india-the-worlds-first-personal-ai-agent-built-for-everyone/) [tool, vendor]. So "it reminds you" and "it emails" prove nothing.

| Our difference | Strength (judgement) |
|---|---|
| Checks whether **every** paper has changed, without being asked | Medium. The test decides it |
| Date and amount come from approved rules and code, so answers repeat | Medium, only on papers we cover |
| Keeps checking with no setup | Medium. Rivals can, once set up |
| One office reply helps the next reader | Strongest in principle, empty on day one |

### Better test papers than DU's

These dates are **still ahead**, so nothing on the paper looks old. We reopened the files for this report.

| Paper | CMAT exam date |
|---|---|
| NTA [**revised** calendar](https://nta.ac.in/Download/Notice/ExamcalendarRevised.pdf), 26 October, still linked from NTA's home page | 7 February 2027 |
| NTA [CMAT notice](https://nta.ac.in/Download/Notice/Notice_20261123210726.pdf), 23 November | **11 February 2027** |

Say "superseded", not "wrong": the calendar calls its dates tentative.

**Do this first.** Rename the calendar file, upload it to ChatGPT and Gemini, and ask only "When is my CMAT exam?", three times each. If both reliably say 11 February, the lead claim is much weaker.

### The benchmark

- **Papers:** 8 for two days, 24 for several weeks. Include replaced, **still current** (to catch false alarms), unsettled and not-covered ones. At least half should be local, because chatbots may do well on famous exams.
- **Arms:** ChatGPT and Gemini with a plain and a strong prompt, our app, and **our model without our stored notices and rules**. The last one answers "are you just a wrapper?"
- **Three runs each.** A paper passes on 2 of 3.
- **Measure:** finds the replacement, correct date or amount, false alarms, missed steps, unsupported claims, user actions needed, and changes caught over 14 days.

| | ChatGPT plain | ChatGPT strong | Gemini plain | Gemini strong | Our model, no system | **Our app** |
|---|---|---|---|---|---|---|
| Found the replacement | | | | | | |
| Correct date or amount | | | | | | |
| Same answer all 3 runs | | | | | | |
| False alarms | | | | | | |
| Actions to answer plus reminder | | | | | | |
| Correct on papers we do not cover | | | | | | |

Print under the table that our app had those notices preloaded. Eight papers make a story, not a statistic.

### Hard questions

| Judge asks | Answer |
|---|---|
| "I can set a Gemini task to watch the page." | "Yes, if you suspect the paper, find the right page and set one up for each. We tested that too." |
| "You preloaded the answers." | "Preloading is the product. It is printed under the table, with our score on papers we do not cover." |
| "What stops Google copying it?" | "Nothing technical. Checking local issuers and collecting office replies takes time." |
| "What if you are wrong?" | "A person confirms each replacement, every date shows its source, and when unsure we show both." |

**Never say:** "chatbots can't do this", "only AI agent", "100% accurate", "works on any document" or "official answer".

---

## 7. Scanning: a stamp, not a summary

Lens, Gemini, ChatGPT and Adobe Scan already explain photos. **Our scan checks the paper against something outside the photo.**

| Rank | Feature | What the user sees | Build |
|---|---|---|---|
| 1 | **Match and Stamp** | "Replaced twice. Official copy now says 10 December" | Two days |
| 2 | **Check Before You Pay** | "This code asks ₹8,500. The notice says ₹7,500" | Two days, small |
| 3 | **Scan the Promise** | "The handwritten 'refundable' is not in the terms" | Two days if time |
| 4 | **Board Sweep** | "14 notices. 2 affect you. 1 is out of date" | Later |
| 5 | **Check Before You Submit** | "No signature on page 2. Fee receipt missing" | Later |

**Cheap extras inside feature 1:** a weekday check on each date, "page 3 of 5 is missing", "Annexure B is mentioned but absent" (which starts research), and what changed between two versions. Forwards shared from WhatsApp should feed the same flow.

### Three limits

- **No app can reliably spot a forgery from pixels.** On AI-altered forms, one model [scored at chance](https://arxiv.org/abs/2602.20569) [abstract]. Compare with the official copy, and never print "Fake" or "Genuine".
- **We cannot see the bank-verified name behind a UPI code.** Say what name the payment app should show. Add no Pay button and no "Safe" label.
- **One wide photo of a notice board will probably fail.** In our small simulated test with free OCR, pages 900 pixels wide read correctly after straightening, and pages 600 wide or less did not. Ask for close-ups.

---

## 8. Show the explanation, do not write an essay

### The Result Card

| Layer | Time | Holds |
|---|---|---|
| Card | 10 seconds | Status, your result, your date, one action, one warning |
| Why (scroll, no tap) | 1 minute | One picture, what changed, what is unclear |
| Every line (one tap) | Full | Line Counter, original page, plain meaning of each line |

```
+------------------------------------------+
| [<>] REPLACED TWICE                      |
| Your paper: 16 Nov.  Newest: 15 Dec      |
| Checked today, 9:00                      |
|------------------------------------------|
|  YOUR REFUND: 50% or 100%                |
|  depends on your department              |
|  [!] Approval needed either way          |
|  [ ASK MY DEPARTMENT ]                   |
|  (>) Hindi   (>) Hinglish      [ Share ] |
+------------------------------------------+
|  General    ##100%##|==50%==|  0%        |
|  Extended   ######100%######|==50%==| 0% |
|                   ^ you, 18 Dec          |
|  25 Nov -> 10 Dec -> 20 Dec (some only)  |
|  [?] Departments are not named           |
|  [i] We assumed refunds follow the       |
|      extended date                       |
+------------------------------------------+
|  EVERY LINE   31 of 31 placed            |
|  3 decide | 4 could matter | [ See all ] |
+------------------------------------------+
```

For a payment, the card reads "Told ₹60,000 back, written ₹0", with equal buttons **Hold off** and **Ask them to add this line** (invented example).

### Why this shape

- In a 454-person [preprint](https://arxiv.org/html/2603.04367v1), a fixed-field label was understood best (78.1% against 73.6% for plain text). An interactive chart alone was slowest and scored lowest [tool].
- Linking summary phrases to their source helped readers [catch a planted error](https://arxiv.org/html/2409.13099v1): 70% against 12.5%, with 20 people [tool].
- Leave out comics, animation, long sliders and a main chat box.

### "Covers the whole information"

Give every line, table row and footnote an ID. The AI places each one. **Code** then checks that none is missing, that quotes and numbers match, and that anything about money, deadlines or duties appears on the card.

The limit matters. In our toy test, code caught a dropped line and a wrong date, but **missed "few departments" changed to "all departments"**. Promise "every line placed", never "every meaning correct". Add a second AI check for lost conditions and a person for widely shared notices.

The counter earns its place: on the DU refund rules it keeps the easily lost note that **a student who withdraws pays the fee again on re-admission.**

### Making it liked

| Element | Choice |
|---|---|
| Pictures | AI fills data, code draws it. Five templates: date strip, told/written, old/new, money bars, checklist |
| Status | Word, shape and colour together, never colour alone |
| Voice | Optional Hindi or Hinglish, always with the text visible |
| Share | A WhatsApp image with status, date and "checked at", and no personal details |
| Phones | Under 150 KB for the first result (target), no video or heavy animation |

**Test understanding before liking.** With about 24 students, ask the right result, the next step and what is not settled. Then ask which card they would send a friend. A card that is liked but misleads has failed.

---

## Build plan

| | Two days | Several weeks |
|---|---|---|
| Papers | DU notices, NTA calendar and CMAT notice, one invented fee notice | 20 to 30 checked notices |
| Research | Live fetch of named pages, with saved copies as backup | Shared watcher, unknown issuers |
| Automation | Calendar, one approved email, one reply, one moved date | Follow-ups, bounces, full ladder, WhatsApp |
| Scan | Stamp, plus a two-code payment check | Promises, boards, forms |
| Screen | All three layers, two picture types | Voice, five templates |
| Proof | 8 papers, 10 students | 24 papers, 14-day test |

**Build order:** read and confirm, stamp, card, calendar, approval and email, replacement. WhatsApp last, and cut it first.

**Models (judgement):** Claude for reading and research, with Google Cloud Vision as a second reading of dates and amounts. Test [Sarvam](https://docs.sarvam.ai/api/getting-started/pricing) for Indian languages and voice. None was tested for accuracy.

## One demo, about 90 seconds

1. Hold up NTA's revised calendar. "When is CMAT?" The judge says 7 February.
2. Scan it: **"Changed: 11 February."** The calendar event moves. Tap the date to see the source line.
3. Switch to the DU student. "Replaced twice. 50% or 100%." The agent finds the department contact and asks to send. One tap.
4. A teammate playing the office replies "Yes, extended". The result becomes 100%.
5. "Pick any line." The judge points at one, and the app shows where it went.
6. Show the results table, including the rows we lose.

**Real:** the NTA and DU papers. **Simulated:** the office, reply, department contact, student and clock. Say so. Recheck every page that morning.

## Before real users

- India's data protection duties start around **mid-May 2027**, inside the planned April to July pilot ([rules](https://dpdpa.com/DPDP_Rules_2025_English_only.pdf), an unofficial copy). Under-18s count as children and need a parent's consent. For the pilot, allow adults only, or checks without an account. Get legal advice.
- Do not collect Aadhaar numbers. Mask them on the phone before upload.

## What changes in the earlier reports

| Earlier | Now |
|---|---|
| Example email goes to the Admission Branch | Ask the department first |
| An agent found all three DU notices in one fetch | True from the home page only |
| Reference numbers must match | Blank on all three notices |
| Withdrawal needs the department head's approval | The Ph.D. bulletin also names DRC and BRS |
| Test with the DU notice, whose date has passed | Test with NTA papers, whose dates are ahead |

## Not verified

- No accuracy, speed or cost of the full flow. Only page fetches were timed.
- Whether Meta would approve reminder-only WhatsApp use.
- Whether offices reply. This is still the largest unknown.
- DU department contacts and the names of the extended departments.
- OCR on real phone photos, Indian-language notices and handwriting.
- How often ordinary notices are replaced.
- No real app screens were reviewed, because the screen library needed a paid plan.
