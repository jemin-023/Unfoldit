# Background research, own answers, and staying inside the paper

Checked 25 December 2026, about 03:00-03:30 IST. Builds on reports 2 and 3 and `technical_core.md`.

**Labels.** No label: page or file opened and the relevant part read. **[tool]**: read through a page-reading tool, or in part; re-check quotes. **[snippet]**: search result only. **[abstract]**: summary only. **[vendor]**: the maker's own claim. **[our test]**: we ran it today, once, on public pages. "Judgement", "inference" and "design" are ours. The app itself is not built, and no chatbot was tested. Legal points are facts to check, not advice.

## Main decisions

1. **Watch official pages first. Search the web second.** In our test, a web search naming the exact date did not return DU's 15 December notice. Reading DU's admission home page did.
2. **The agent researches "slots", not topics.** A slot is one date, amount, eligibility condition, contact or validity check in this user's result. If no possible answer could change the result or next step, there is no research.
3. **Code decides three things, not the AI:** whether a question is allowed, whether a quote is real, and whether "nothing found" may be shown.
4. **Never say "this paper is current".** Say "No later notice found on these 2 official pages, checked today 9:00".
5. **Two zones on screen:** "Your paper says" and "We found outside your paper". Never one blended paragraph.

---

## 1. What a live check of the DU case taught us [our test]

We fetched DU's pages and PDFs with simple scripts. This changes the design.

| Finding | Evidence | What to build |
|---|---|---|
| **Two official pages disagree.** The home page lists all three extension notices. The dedicated Ph.D. page lists only the first two | [Home](https://admission.uod.ac.in/) has the 15 December link; [Ph.D. page](https://admission.uod.ac.in/?Ph.D.-Admissions) does not | Watch at least two pages per issuer. Name the pages checked |
| **Search missed the newest notice** | One search for the 20 December extension returned the 16 November PDF and a [news page](https://zollege.in/news/du-phd-phase-1-admission-completion-deadline-2026-alertid-11492) giving 10 December [snippet] | Search is a fallback. A news site can be stale too |
| **All three notices have the same title** | "Notice regarding Extension of last date of admission to Ph.D. Programme" | Simple title matching found all three (score 1.00; next best 0.38). The title cannot say which is newest |
| **Reference numbers are blank** | "Ref. No. Admission Br. /Notice/2026/" with nothing after it, on all three | Reference number cannot be a compulsory match. This adjusts `technical_core.md` |
| **File name, printed date and upload date differ** | The [27 November notice](https://admission.uod.ac.in/userfiles/downloads/2026/26112026_Extension-LastDate.pdf) is in a file named 26112026 | Order by printed date. Keep the other two as clues |
| **One notice has no text at all** | The 27 November PDF is only a picture | Image reading is required, not optional |
| **Hidden text in an official PDF is wrong** | A [23 April 2026 notice](https://admission.uod.ac.in/userfiles/downloads/2026/23042026_Extension-PhD-PhaseII-admissions.pdf) prints "Phase-II". Its text layer says "Phase-I", and "May 05" becomes "May 0S" | Read the picture as well as the text layer. If they differ, hold the result |
| **Change checks are cheap** | DU sends `ETag` and `Last-Modified` for PDFs. A repeat request returned "304, not modified" with 0 bytes | No AI cost when nothing changed |
| **Page hash gives false alarms** | The home page changed between two fetches because banner pictures rotate | Compare the list of links, not the whole page |
| **Speed** | Home page 0.4 to 3.9 seconds; PDFs 0.7 to 1.4 seconds | A check of a known issuer can finish while the user waits |

**A free error check:** all three notices print the weekday. 25 November is a Wednesday, 10 December a Thursday, 20 December a Sunday. Code can test the day against the date and catch many misread digits.

### New facts for the DU example

- **The "extended date" assumption is stronger.** The [refund rules](https://www.drbrambedkarcollege.ac.in/uploads/focus/Rules_for_Refund_of_Fees.pdf) refer to the "last date of admission of the respective Phase as notified by the University". A [25 August notice](https://admission.uod.ac.in/userfiles/downloads/25082026_Withdrawal.pdf) combined those rules with a separately notified last date. That was a general notice about the 31 August date, not a Ph.D. extension. So this is support, not proof.
- **The next step may need more than the department head.** The refund rules say approval of the Head of Department. The [Ph.D. bulletin](https://www.du.ac.in/uploads/new-web/13102026_PhD-BoI_Revised_compressed.pdf), points 34 and 35, says a withdrawal application is approved by "the DRC and BRS", and that the refund follows the 1 June rules. Show both, and ask the department which approval counts.
- **The 15 December notice says whom to ask:** "Students may contact their respective departments for further information." Send the question to the department first, not the Admission Branch.
- The extended departments are still unnamed. We scanned link titles on the Ph.D. page and ran one more search. We did not open every department's own site.

---

## 2. Background research

### (a) What to build

A **"Checking" job** starts when a paper is scanned. The explanation appears at once. The job fills in "Is this still current?" and the open slots.

| Trigger | What runs |
|---|---|
| Paper scanned | Currency check, plus research on allowed open slots |
| User gives a new fact ("I withdraw on 18 December") | Recalculate. Research only if a new slot opens |
| Watched page adds a link | Match it against stored papers |
| Office replies, or user adds a second paper | Check only the slots it touches |
| 3 days and 1 day before the user's date | Fresh check before the reminder goes out |
| Date has passed plus a short grace period | Stop watching |

### (b) How it works

**Two lanes (design)**

```
Lane A: issuer watcher (shared, runs before anyone scans)
 timer -> fetch 2-5 official pages -> compare link list -> new PDF?
       -> read picture + text -> record fields -> propose link to older notice
       -> person confirms -> alert holders

Lane B: paper check (per scan)
 scan -> identify issuer, topic, session, phase, date
      -> known issuer? use Lane A record, refresh if older than 3 hours
      -> unknown? find official site -> list pages -> open candidates -> match
      -> fill slot, or "not found", or "could not check"
```

**Matching a notice to its replacement**

| Step | Rule | DU example |
|---|---|---|
| 1. Candidates | Same issuer and similar title; or words such as extension, revised, corrigendum, postponed, शुद्धिपत्र, संशोधित, तिथि विस्तार | 3 notices |
| 2. Must agree | Issuer, programme, session, phase, and *what the date is for* | Rejects Phase II of 2025-26 and "last date of registration" |
| 3. Supporting clues | "Further extended", quoted older date, reference number if present | "has been further extended till" |
| 4. Order | Printed date, then upload date | 16 Nov, 27 Nov, 15 Dec |
| 5. Relation | Replaces all / replaces for some / corrects one line / adds / unrelated | 15 December is **replaces for some** |
| 6. Confirm | Person approves for shared use. Until then: "possible newer notice", with its picture | |

"Replaces for some" matters most. Marking the 27 November paper simply "replaced" would give most readers the wrong date.

**Job runner options**

| Option | Facts | Use |
|---|---|---|
| Postgres table + worker + timer | [Supabase Queues](https://supabase.com/docs/guides/queues) is a durable queue inside Postgres [tool] | **Two-day build** |
| [Vercel Workflows](https://vercel.com/docs/workflows/pricing) | Free plan: 50,000 events a month. Sleep length has no limit, and waiting uses no compute | **Best longer fit**: "wait 5 working days, then check" is one flow |
| [Inngest](https://www.inngest.com/pricing) | Free: 50,000 executions a month, but a run lasts at most 30 days. Pro from $99 [tool] | Fine for short jobs |

Store each job as: `queued, checking, found, possible, not_found, could_not_check, cancelled`. Give each job a unique key (paper + slot + day) so a retry never sends two alerts. Save every page tried, with time and result.

### Search tools: price and the storage trap

Prices per 1,000 calls. Page reading and AI tokens may be extra.

| Tool | Price | Important term |
|---|---|---|
| [Claude web search](https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-search-tool) | $10 plus tokens; [page fetch](https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-fetch-tool) costs tokens only | `allowed_domains` and `max_uses` enforce scope. Fetch caches pages, so set `use_cache: false` for currency checks. No JavaScript pages |
| [OpenAI web search](https://developers.openai.com/api/docs/pricing) | $10 plus tokens [tool] | Storage terms not checked |
| [Gemini with Google Search](https://aistudio.google.com/docs/pricing) | 5,000 a month free on Gemini 3 and newer paid tier, then $14 [tool] | See warning below |
| [Brave](https://brave.com/search/api/) | $5, with $5 free monthly credit [tool, vendor] | [Terms](https://api-dashboard.search.brave.com/terms-of-service) allow only transient storage of results [tool] |
| [Exa](https://exa.ai/pricing) | $4 to $7 search; Agent $0.012 to $1 a request; $10 free a month [tool, vendor] | Storage terms not settled |
| [Tavily](https://docs.tavily.com/documentation/api-credits) | $8 pay-as-you-go; 1,000 free credits a month [tool] | Storage terms not checked |
| [Parallel](https://docs.parallel.ai/getting-started/pricing) | Search $1 to $5; research tasks $5 to $2,400, taking 10 seconds to 2 hours; Monitor $3 to $25 [tool] | [Monitor](https://docs.parallel.ai/monitor-api/monitor-quickstart) can alert by webhook and limit domains [tool] |

**Warning on Gemini.** Its [terms](https://aistudio.google.com/docs/terms) say API apps must not be directed at, or likely to be accessed by, **people under 18**. Many college applicants are 17. Search-grounded results may be shown only to the person who asked, and their links may not be used to find pages for crawling [tool]. So a shared cache cannot be built from Gemini search results. Anthropic permits products for minors with [extra safeguards](https://support.claude.com/en/articles/9307344-responsible-use-of-anthropic-s-models-guidelines-for-organizations-serving-minors) [snippet]. Check the provider's age rule before choosing.

**Choice (judgement):** own fetcher for known issuers; Claude search with a domain list for unknown ones. Skip packaged "deep research" agents. They are slower, write long reports, and answer a different need.

### Cost and time per document

Own arithmetic from the linked prices and [Claude prices](https://platform.claude.com/docs/en/about-claude/pricing). Token counts are assumptions. Measure them.

| Case | Assumption | Cost | Time (estimate) |
|---|---|---|---|
| Already checked recently | Database read | About $0 | Under 1 second |
| Known issuer, one new one-page notice | Two reads, each 5,000 tokens in and 1,000 out, Haiku 5.5 | About $0.002 | 5 to 20 seconds |
| Unknown issuer, Haiku 5.5 | 3 searches, 100,000 tokens in and 8,000 out, spread over calls | About $0.04 | 20 to 90 seconds |
| Same, Sonnet 5.6 | Same | About $0.31 | 20 to 90 seconds |
| Watching one university for a month | 4 pages, 8 times a day = 960 light requests | No AI cost until something changes | - |

Dedicated Hindi and English page reading costs [₹0.50 a page at Sarvam](https://www.sarvam.ai/api-pricing) [tool, vendor]. Sarvam reports about 96% word accuracy for Hindi on its own test, but its later model scored only 55.3 on "old scans" in another benchmark ([Sarvam](https://www.sarvam.ai/blogs/sarvam-vision), [review](https://www.analyticsvidhya.com/blog/2026/09/sarvam-vision-2-1-review/)) [snippet, vendor]. **So never trust one reading of a date or amount.**

### Sharing the work across users

| Share across users | Never share |
|---|---|
| Public notice, its fields, links between notices, time checked, approved rules | Scan, name, application number, personal facts, result, messages |

- Match a scan to a stored public notice by its fields. Never publish a user's upload as the public copy.
- Refresh a stored check after 3 hours, or 1 hour in the last 3 days before a date (judgement).
- Search queries use public fields only: "University X, Ph.D., Phase I, 2026-27". Code removes names and numbers first.

### (c) Possible, and not allowed

| Topic | Position |
|---|---|
| **robots.txt** | `du.ac.in`, `admission.uod.ac.in`, `nta.ac.in`, `ssc.gov.in`, `aicte.gov.in` and `scholarships.gov.in` returned 404 for it. `cuet.nta.nic.in` blocks only its admin folder [our test]. Under the [standard](https://www.rfc-editor.org/rfc/rfc9309.html), 4xx means a crawler may access; a server error (5xx) means do not. It also says these rules are not permission [tool] |
| **Blocked sites** | `rbi.org.in` refused our script (code 418). `egazette.gov.in` and `rrbcdg.gov.in` failed security-certificate checks. One attempt each [our test]. **Do not disguise the app, solve CAPTCHAs or switch off certificate checks.** Say "could not check" and open the site for the user |
| **Scraping law** | No clear rule found. Commentary differs on how far section 43 of the IT Act reaches ([one overview](https://law.asia/india-data-scraping-regulation/)) [snippet]. Fetch slowly, only public pages, no logins, and stop if asked |
| **Republishing notices** | The Copyright Act has an exception for matter in an [Official Gazette](https://future.indiankanoon.org/doc/648494) [snippet]. We did not confirm that it covers a university notice. Show a short quote and link to the original |
| **Personal lists** | Admission pages also hold merit lists with names. Skip them. Store only notices |

### What the user sees

1. **At once:** the explanation, plus "Checking if anything has changed. You can close the app."
2. **Real steps, not a fake bar:** "Opened DU admission home page. Opened Ph.D. page. Found 2 later notices. Reading them."
3. **Result:** old and new side by side, what changes *for you*, and the picture of the new line.
4. **If away:** one notification, only if the result, date, amount or next step changed. Otherwise update quietly.

Lock-screen text stays private: "Something changed in a paper you saved." On iPhone, web notifications need the app [added to the Home Screen](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/) and a tap to allow them [tool]. Keep email as backup.

### Honest "not found" results

The app may show these only when the saved log supports them.

| State | Needed | Words shown |
|---|---|---|
| **Replaced** | Official newer notice, all "must agree" fields match, person confirmed | "Replaced on 27 November" |
| **Changed for some** | Same, but limited group | "Changed for a few departments. The notice does not name them" |
| **Possible change** | Candidate found, a field differs or is unread | "This may affect you. Compare the two" |
| **No later notice found** | At least 2 official pages opened, all candidates read | "None found on these 2 pages, today 9:00. One could still exist elsewhere" |
| **Could not check** | Site down, blocked, or unreadable | "We could not check. Open the site, or ask this office" |

An empty search result is never enough for "no later notice found".

---

## 3. Giving answers, not only explanations

### Questions it should answer by itself

| Question | How it answers |
|---|---|
| Is this paper still in force? | Section 2 |
| What is my date, amount or eligibility? | Approved rules plus the user's facts, calculated in code |
| What does the rule this paper points to say? | Open that named rule, one step only |
| Which office decides, and how do I reach it? | Notice first, then official contact page |
| Which form, fee or document is needed now? | Official page of the same issuer |
| Two official texts differ. Which is safer? | Show both, give the safer action, draft one question |

It should **not** answer "Will they accept?", "Is this legal?", "Should I leave the course?" or "Is this college good?" It says who can decide, and stops.

### Source ranking

| Rank | Source | May it change the result? |
|---|---|---|
| 1 | Later signed notice from the same issuer | Yes, after matching |
| 2 | Rule or regulator text that the paper names | Yes |
| 3 | Issuer's web page, bulletin or FAQ | Yes, with date shown. If it differs from a signed notice, it is a conflict |
| 4 | Written reply from a verified office address | Shown as "the office's reply", with date |
| 5 | News, coaching and education sites | **No.** Only a clue to find ranks 1 to 3 |
| 6 | Forums, social posts, AI answers | No. Not shown |

A higher rank does not automatically win. A regulator's rule and a college notice may cover different things. Compare issuer, group, session and date first.

### Checking by code

Citations look better than they are. In one 2026 study of 14 models, links worked over 94% of the time, but only **39 to 77%** of citations truly supported the claim ([study](https://arxiv.org/abs/2605.06635)) [abstract]. Another found **3 to 13%** of cited web addresses had probably never existed ([study](https://arxiv.org/html/2604.03173v1)) [tool]. Neither tested Indian notices.

Every outside fact must pass all of these, or it is not shown as a fact:

1. The address was really opened by our fetcher. The AI cannot type a new link into the answer.
2. The saved copy, its time and its fingerprint exist.
3. The quoted words are in the saved text. Allow small spelling errors in words, **none in dates, amounts or negatives**.
4. Two readings of the picture agree on each date and amount. The weekday fits the date.
5. Programme, session, phase and group match the user's case.
6. A separate small check asks: "Does this quote support this sentence?" Yes / partly / no.
7. The final sentence is filled from stored fields. The AI does not rewrite numbers.

**Tool limits.** Claude's [citations feature](https://platform.claude.com/docs/en/build-with-claude/citations) guarantees that pointers lead to the supplied document. It cannot cite scans without a text layer, and cannot be combined with fixed JSON output. So for scans, store a crop of the picture beside our own reading.

### Confidence states

Use words set by rules, never a percentage from the AI.

| State | Rule |
|---|---|
| **Settled by your paper** | One result from the approved rows |
| **Settled by an official source** | Rank 1 to 3, all checks passed |
| **Two readings** | Official texts, or lines in one text, give different results |
| **Need one fact from you** | The user's missing fact changes the result |
| **Still open** | Research finished, no official answer. Offer to ask the office |

The DU example on 18 December is "Need one fact from you" (which department?), then "Still open" (is it one of the few?).

---

## 4. Staying inside the paper

### The scope rule

> **Research a question only if two believable answers would give this user a different result, date, amount or next step, and the paper itself does not already answer it.**

Five gates, in order. All must pass.

| Gate | Test | Who decides |
|---|---|---|
| 1. **Slot** | Is it tied to one named slot in this paper? | Code |
| 2. **Paper first** | Was the whole paper searched again, with no answer? | AI search, quote checked by code |
| 3. **Changes something** | Put two possible answers into the rules. Does the output differ? | **Code** |
| 4. **Answerable** | Could an official public source settle it? If only the office knows, ask the office | AI suggests from a fixed list |
| 5. **Worth it now** | Is the user's decision still ahead, and is there budget left? | Code |

**One standing exception:** "Has this paper been replaced?" always runs. It can change every slot.

**If the user directly asks something outside the paper,** answer briefly only if an official source can, label it "Outside your paper", and do not start further research.

```json
{"slot":"last_date.phase1","question":"Is there a later notice?",
 "test_values":["2026-11-25","2026-12-10"],
 "results":["0%","50%"],"paper_answers_it":false,
 "allowed_sources":["admission.uod.ac.in","du.ac.in"],"verdict":"allowed"}
```

Here the user withdraws on 18 December. With the old date the refund is 0%; with 10 December it is 50%.

### DU example: allowed and rejected

User: Ph.D. Phase I, wants to withdraw on 18 December, holds the 16 November paper.

| Question | Verdict | Why |
|---|---|---|
| Is there a later notice on the last date? | **Allowed** | 0% becomes 50% or 100% |
| Which departments got 20 December? | **Allowed**, then ask the department | 50% or 100% |
| What do the refund rules say for Ph.D. students? | **Allowed** | Sets the amount |
| Who must approve the withdrawal? | **Allowed** | Changes the next step; two official texts differ |
| Which address receives the application? | **Allowed** | Changes the next step |
| Which departments were extended, *if the user withdraws on 5 December?* | **Rejected** | 100% either way |
| What was the last date for 2025-26? | **Rejected** | Different session |
| What is the undergraduate refund rule? | **Rejected** | Different group; 30 days there, 15 days for Ph.D. |
| Why did DU extend the date? | **Rejected** | Changes nothing |
| How do other universities refund Ph.D. fees? | **Rejected** | Does not bind DU |
| Is a Ph.D. at DU worth it? What do forums say? | **Rejected** | Opinion, not in the paper |
| Can DU be taken to court over this? | **Rejected** | Legal advice. Offer the grievance route only if a request is refused |

The departments question appears twice on purpose: **the same question is allowed for one student and rejected for another, because code tested the effect.**

### Budget and stop rules

Limits are our starting guesses.

| Limit | Currency check | Each open slot |
|---|---|---|
| Official pages listed | 4 | 3 |
| Documents opened | 6 | 3 |
| Web searches | 2, only if the issuer is unknown or its pages fail | 2 |
| Links followed from a source | 1 step | 1 step |
| Time | 90 seconds, then continue in background up to 5 minutes | Same |
| Slots per paper | - | 3, highest money or nearest date first |
| Cost | Stop at $0.35 per paper in total | |

**Stop when:** an official source settles the slot; two possible answers now give the same result; the last 2 documents added nothing; the budget ends; or only the office can know. Then draft the question.

**Why small budgets.** In the citation study above, raising tool calls from 2 to 150 cut fact accuracy by about **42%** on average for two leading models [abstract]. In another study, search raised correct answers from 55.5% to 68.8%, but correct "I cannot answer" responses fell from 54.7% to 47.7% ([over-searching study](https://arxiv.org/html/2601.05503v2)) [tool]. More searching can make an agent *less* honest about gaps. This is why code, not the AI, controls "not found".

**The opposite error is common too.** A study of research agents found that the five it could measure more often **ignored a condition** in the request (4 to 29%) than wandered off (0.4 to 4%) ([DeepHalluBench](https://arxiv.org/html/2601.22984)) [tool]. Here, that means dropping "Ph.D." or "Phase I". Check conditions in code, not only drift.

### Explaining the paper clearly

Fixed order, short enough for one phone screen:

1. **What this is:** one sentence, with issuer and date.
2. **What it means for you:** result, date, amount.
3. **Do this next:** one action.
4. **Not settled:** at most three points.
5. **Line by line:** open on tap, original words beside plain words.

Rules: explain only what the paper contains. Do not add background unless a term blocks the next step. If the paper is one line long, the explanation stays short. Each plain sentence links to its line, and any sentence without a line is removed.

### Keeping the two zones apart

| | **Your paper says** | **We found outside your paper** |
|---|---|---|
| Look | White card, page icon, crop of the scan | Tinted card, globe icon, issuer name, date, "checked at" |
| Words | "Line 3 says..." | "A later DU notice says..." |
| Data | `origin: paper`, page and position | `origin: outside`, address, saved copy, time |
| Rule | Produced **before** research, and never edited by it | Can add a dated change; cannot rewrite the left side |

Do not rely on colour alone. The final result shows both inputs: "50% = refund rule (outside) + 10 December (outside). Your paper said 25 November." A **"Paper's date only"** switch shows what the result would have been without the later notices (the refund percentages still come from DU's rules, and say so). The explanation step has no web tool at all, so it cannot leak outside facts by design.

---

## 5. Failure cases and safeguards

| Failure | Safeguard |
|---|---|
| Right title, wrong year or phase | "Must agree" fields; doubtful cases become "possible change" |
| Partial change shown as full | "Replaces for some" relation, group quoted |
| Digit misread | Two readings, weekday test, picture crop |
| Newest notice on only one page | Two or more pages; list them |
| Notice silently replaced at the same address | Compare `ETag` or fingerprint; keep dated copies |
| Site removes old notices | Keep our own dated record. Removal is not proof of cancellation |
| Fake site or forged PDF | Issuer domains approved by a person; look-alike domains rejected |
| **Hidden instructions inside a page or PDF** | In a public contest all 13 leading models were fooled at least sometimes, 0.5 to 8.5% of attempts ([study](https://arxiv.org/abs/2603.15714)) [abstract]. The page reader has no send, email or private-data access. It returns only fixed fields |
| Research leads to an action | Research can *prepare* a message. Sending follows the approval rule in report 3 |
| Wrong alert already sent | Show a correction to everyone who got it, with old and new |
| Watcher breaks quietly | If a page has no successful check for 24 hours, every result says "could not check" |

---

## 6. How to measure it

**Test set (several weeks):** 40 notices. 15 replaced, 5 changed for some, 15 not replaced, 5 with broken or blocked sites. Include Hindi, scans and last year's look-alikes. Two people write the answer key first.

| Measure | How | Target (our choice) |
|---|---|---|
| **Drift rate** | Research questions run that could not change the result, divided by all run | 0% past gate 3; under 5% by human check |
| **Missed research** | Needed questions wrongly rejected | Under 10% |
| **Dropped conditions** | Answers using the wrong programme, phase, session or group | 0 |
| **Unsupported claims** | Outside sentences whose source does not support them, checked by a person | Under 2%; 0 for dates and amounts |
| **Leakage** | Outside facts appearing in "Your paper says" | 0 |
| **Replacement recall** | Later notices found | Over 90% on covered issuers |
| **False replacement** | Notices wrongly marked replaced | 0 |
| **False comfort** | "None found" when one existed | Report every case |
| **Cost and time** | Median and slowest 5% | Report |

**Four trap tests:** (1) a paper that needs no outside research: the agent should run only the currency check; (2) an interesting but useless link; (3) a news site with an old date; (4) a hidden instruction in a PDF.

**Compare** with ChatGPT and Gemini using the strong prompt in report 3, three runs each. Also compare our agent with gates on and off. That shows whether the scope rule itself helps.

**Honest limit:** zero errors in 60 cases still allows a true error rate of about 5%.

---

## 7. Two days or several weeks

| | Two days | Several weeks |
|---|---|---|
| Sources | DU home and Ph.D. pages, live, with saved copies as backup | 10 to 20 issuers, 2 to 5 pages each |
| Matching | Title match plus "must agree" fields; three links confirmed by hand | Review screen, Hindi words, partial replacements |
| Job | One table, one worker, live progress lines | Durable workflow, watch until the date passes |
| Scope rule | Gate 3 working live on the DU refund rules | All five gates, with logs |
| Quote check | Exact match on typed text; dates checked by weekday | Two readers, picture crops, support check |
| Alerts | In-app update | Phone and email, one correction route |
| Test | 10 questions, 5 allowed and 5 rejected | 40-notice set |
| Leave out | Unknown issuers, "any PDF in India" | Sites that block or need login |

## 8. Demo moment (about 40 seconds)

1. Scan the 16 November paper. The explanation appears at once, from the paper only.
2. The live log runs: "Opened Ph.D. page: 1 later notice. Opened home page: **1 more, missing from the Ph.D. page**."
3. The outside card slides in beside the paper card: "10 December. For a few departments, 20 December."
4. Change the withdrawal date from 18 to 5 December. The question "Which departments?" turns grey: **"Not researched. It cannot change your result."**
5. Tap "Paper's date only". With the same refund rules, 18 December falls back to 0%.

**Line to say:** "It knows what to look up, and it can prove why it did not look up the rest." Say that the dates have passed. Re-check the pages that morning, because DU may fix its Ph.D. page.

## 9. What this changes in earlier reports

| Earlier statement | Update |
|---|---|
| An agent found "the whole chain in one fetch" (report 3) | True from the home page only. The Ph.D. page gives two of three. This helps our case, but a good agent may still open both |
| Reference number must agree (`technical_core.md`) | Blank on all three DU notices. Use it only when present |
| Withdrawal needs the department head's approval | The Ph.D. bulletin says DRC and BRS. Show both |
| Refund date assumption | Better supported, still not confirmed |
| Free ChatGPT can monitor pages (report 2) | Still true: [3 active tasks, at most daily](https://help.openai.com/en/articles/10291617-scheduled-tasks-in-chatgpt) [tool, vendor]. So "we watch pages" is not the difference. Checked links, partial changes and *your* recalculated result are |

## 10. Not verified

- No accuracy, cost or speed was measured for the full flow. Only page fetches were timed, a few times.
- DU findings are from one night and one network. Other Indian sites may block foreign servers; test from the real host.
- We did not measure how often notices are replaced, nor check a second university.
- Storage terms for OpenAI, Exa, Tavily and Parallel need reading before caching their results.
- Copyright, scraping and children's data rules need a mentor or lawyer. India's data protection rules reportedly take full effect in mid-May 2027 (sources give 12 to 14 May), with parental consent for under-18s ([overview](https://www.india-briefing.com/news/dpdp-rules-2025-india-data-protection-law-compliance-40769.html)) [snippet].
- Research figures come from general benchmarks, not Indian notices.
