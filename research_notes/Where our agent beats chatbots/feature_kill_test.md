# Feature kill test: what survives better models and stronger assistants?

**Checked 25 December 2026.** Builds on `proof_of_difference.md` and `agent_ceiling.md` (rival capabilities), `kill_test_reasons.md` (reasons to choose us) and `scanning_features.md` (Match and Stamp). Those findings are pointed to, not repeated.

**Tags.** `[READ]` = page read through an extraction tool, so re-check quotes. `[TEXT]` = document text opened and the relevant part read. `[SNIPPET]` = search summary only. `(vendor)` = the seller's own claim. Verdicts are judgement. No product was tried for this file, and nobody was contacted.

**The test for every feature:** *if ChatGPT were perfect, always on and free, but still served one person's account, would this still be missing?*
- **Structural** = yes, still missing.
- **Temporary** = missing or unreliable today, but a better assistant closes it.
- **Not a difference** = already available.

"Structural" only means a private chat cannot copy it. It does not mean the feature is new, useful on day one, or worth building.

## 1. What is the verdict on each of the seven features?

### Takeaway
Most of the current list is weaker than it looks. Reminders, a persistent case and coded rules are not lasting differences. **Recall is the best demo but only a temporary lead**, because a perfect assistant that saw your paper would also keep checking it. What lasts is information one account cannot see: papers other people hold, office replies never published, and notices that are not on the web.

### Cited Findings

**Our own test sets the floor**
- With a plain prompt, 0 of 9 runs found the later Delhi University (DU) notice. With a strong prompt, ChatGPT and Claude found the 15 December notice but none reported the scanned 27 November one correctly. Gemini found the new CMAT exam date 3 of 3 times — `reports/Live chatbot test.md`.
- That failure is default behaviour plus weak reading of scans, not a hard limit. In an earlier session one agent fetch of the [DU admission page](https://admission.uod.ac.in/) listed the whole chain — `kill_test_reasons.md`.

**New rival facts that change verdicts**
- **Google Search can watch topics.** Google announced information monitoring in AI Mode for all users globally, reported 28 September 2026 `[READ]` — [Search Engine Journal](https://www.searchenginejournal.com/google-ai-mode-info-monitoring/). A prompt with "keep me updated on" or "alert me when" triggers it `[SNIPPET]` — [9to5Google](https://9to5google.com/2026/06/12/google-information-agents/). **The earlier notes missed this rival.**
- **ChatGPT tasks can be shared by link.** The recipient schedules a separate copy that uses their own task limit. Later changes to the original do not update the shared link `[READ]` (vendor) — [OpenAI Help](https://help.openai.com/en/articles/10291617-scheduled-tasks-in-chatgpt). So one class representative can remove most of the set-up work.

**Recall is an existing pattern**
- Zotero flags a paper already in your library if it is later retracted. It matches with partial identifiers, so the server does not learn what you hold `[READ]` (vendor) — [Zotero](https://www.zotero.org/blog/retracted-item-notifications/)
- Meedan's Check, used on WhatsApp fact-check lines, can notify everyone who asked about an item when its result is corrected `[READ]` — [Journalism.co.uk](https://journalism.co.uk/news/check-uses-automated-responses-on-private-message-platforms/s2/a742877)
- X notifies people who liked, replied to or reposted a post that later gets a Community Note `[SNIPPET]` — [TechCrunch](https://techcrunch.com/2023/10/12/after-delays-x-updates-community-notes-fact-checks-to-improve-speed-and-distribution/)

**A QR code that says "outdated" is an existing pattern**
- PlanRadar: scanning the QR on an old construction plan shows it as expired. No app is needed; the page does not say whether an account is `[READ]` (vendor) — [PlanRadar](https://help.planradar.com/hc/articles/19233925879325-Check-the-Latest-Plan-Version-with-a-QR-Code)
- Dalux marks the first version's QR as outdated once a second is added `[SNIPPET; page refused access]` (vendor) — [Dalux](https://support.dalux.com/hc/en-us/articles/4408492486162-QR-codes-on-drawings)
- Crossmark is a button on research papers, including PDFs, that shows corrections and retractions `[SNIPPET]` (vendor) — [Crossref](https://www.crossref.org/services/crossmark/)
- India already uses QR codes to prove a notice is *genuine* (CBI, since May 2026; see `chatbot_ceiling.md`). That is a different question from whether it is *current*.

### Inferences

**Verdict table**

| # | Feature | Verdict | Strongest rival today | What is left after the attack | First user gets |
|---|---|---|---|---|---|
| 1 | Shared registry with confirmed links | **Temporary** for notices on public pages. **Structural** for notices not on the web, or no longer there | An agent that opens the issuer's page; Google monitoring | Links a person has checked, scans already read, and a stored history. A better model can redo the first two | Full value, on covered issuers only |
| 2 | Recall when version 2 appears | **Temporary.** Our best demo | A ChatGPT task or Google "alert me when" | One habit (scan) instead of one watch request per paper; checked once for everyone. Lasts only when version 2 came from *another person* | Value only if the paper changes |
| 3 | Public "replaced" status or QR | **Structural against a chat. Not new** | The issuer's own QR; a ChatGPT Site; a pinned message | Speaks to people who never thought to ask. Needs somebody to attach the code | One link to share |
| 4 | Approved rule table, both branches, coverage receipt | **Mostly not a difference; the rest temporary** | Any strong model that runs code | A named person checked these rules, and everyone gets the same answer | Trust, on covered papers |
| 5 | Case that persists, reminders that move | **Not a difference** | ChatGPT dots, Claude Duet, Gemini tasks | Nothing lasting. "No set-up" is a default anyone can copy | Convenience |
| 6 | One office reply reused by all | **Structural, but empty at launch** | A pinned WhatsApp message | An unpublished reply, tied to one line, that reaches strangers holding the same paper | Nothing, unless we asked beforehand |
| 7 | Office publishes a change once | **Structural, but a different business** | College ERP apps; document control tools | Reaching people outside the college's own app | Nothing without a signed-up office |

**The attacks, one by one**

1. **Registry.** "It is a cached web search." For public pages, mostly true. Do not call it a moat. It is faster, already checked and cheaper per reader. The part to grow is what the web does not hold (section 4, ideas A and C).
2. **Recall.** "Installing your app and scanning is set-up too." True. The fair claim is narrow: *you scan because you want an explanation, and the watching comes free*. It covers the person who does not suspect a change. A perfect assistant that remembers the upload would do this as well.
3. **Reverse check.** "Who puts the sticker on?" An old forward or poster without a code cannot change itself.
   - Office adds it: that is feature 7.
   - Student adds it: needs permission, and people distrust unknown codes (`kill_test_reasons.md`, section 7).
   - Reader sends the image: works without a sticker, but then the reader must already have a doubt.
   - **Best first form:** a live link posted under the forward in the same group.
4. **Rule table.** A good model can write the code, show both branches and list unread pages if told to. A judge can prompt this live. Keep it because a wrong date is our worst failure, and do not pitch it as unique.
5. **Case.** Every large assistant is building this. Keep it small.
6. **Shared reply.** If the office publishes the reply, any agent can find it. If the office is silent, there is nothing. Inside one class group, a pinned message wins.
7. **Issuer tool.** Only copies carrying our code, or already scanned, can be marked. It also needs an office to change its routine. Mention it as "later" in one line.

**Build order from this evidence:** registry (small) → recall → live link → community scan (idea A, section 4). Treat 4 and 5 as plumbing. Leave 6 and 7 for later.

### Gaps
- How often Indian notices are replaced, and how often the replacement is missing from the web, is unknown. The whole case depends on it.
- Whether Google monitoring would catch a scanned DU notice was not tested. **Run this before the pitch.**

## 2. What can the assistants do on each feature today, with what set-up and limits?

### Takeaway
All five vendors document some kind of watching or scheduled checking. No page read describes one user's paper triggering an alert to an unrelated user. The real gap today is that the user must suspect a change and ask.

### Cited Findings

| Assistant | Watching a notice | Set-up needed | Documented limits |
|---|---|---|---|
| **ChatGPT tasks** | Checks for changes, notifies, can use earlier results | One request; can be shared as a link | Active tasks: 3 Free and Go, 5 Plus, 15 Pro. Free runs at most daily. Inactive tasks may pause. Tasks in a project cannot use that project's files `[READ]` (vendor) — [OpenAI](https://help.openai.com/en/articles/10291617-scheduled-tasks-in-chatgpt) |
| **ChatGPT dots** | Recurring checks, email, follow-up | Paid plan, one request | See `agent_ceiling.md` |
| **Gemini tasks** | Schedules and proactive checks | One request, task mode on | 15 running. Unattended proactive checks are read-only and cannot "browse websites". Schedules do not run if your device is off `[READ]` (vendor) — [Google](https://support.google.com/gemini/answer/16596215?hl=en) |
| **Google AI Mode monitoring** | Watches a topic on the web | One request | Limits and India access not stated in the pages read — [Search Engine Journal](https://www.searchenginejournal.com/google-ai-mode-info-monitoring/) |
| **Meta Muse, WhatsApp** | "Coming back when something changes" | A chat request | In WhatsApp it sees only what you share in that chat. Android "coming soon" `[READ]` (vendor) — [Meta](https://about.fb.com/news/2026/12/muse-is-now-available-in-india-the-worlds-first-personal-ai-agent-built-for-everyone/) |
| **Claude** | Scheduled tasks; Duet checks connected apps | Paid plan | See `proof_of_difference.md`. Not re-checked |
| **Perplexity** | Runs as often as every 15 minutes, stays quiet if nothing is new | Computer credits | Skipped when credits run out, then paused after repeated skips `[READ]` (vendor) — [Perplexity](https://perplexity.ai/help-center/en/articles/11521526-perplexity-tasks) |

### Inferences

| Feature | Closest assistant answer | Works without being asked? |
|---|---|---|
| 1 Registry | Opens the issuer's page each time | Gemini did for CMAT; none did for DU |
| 2 Recall | ChatGPT task, Google monitoring, Perplexity | Not documented. The user must request it |
| 3 Public status | A ChatGPT Site (paid plans; see `kill_test_reasons.md`) | No |
| 4 Rules and receipt | Any of them, with a good prompt | Partly |
| 5 Case and reminders | Dots, Duet, Muse, Gemini | Partly |
| 6 Shared reply | None found across unrelated accounts | No |
| 7 Issuer tool | Meta Business Agent answers customers for a business (`agent_ceiling.md`) | No |

- **Do not claim "free users can watch only three papers".** One task can probably be told to check several pages. The page does not rule it out.
- **Do not use the Gemini browsing limit in the pitch.** The page does not say whether unattended checks can still search, and it could change next month.
- A shared ChatGPT task is the best attack on feature 2. What it lacks: someone must build it, each person must accept it, and a fix to the original does not update the link.

### Gaps
- Muse: reminders, file limits, group chats and languages were not addressed on Meta's launch page. Write "not established", never "it cannot".
- Google monitoring: no help page giving India access, free limits or handling of PDFs was found in two searches.

## 3. Which existing products already do each feature?

### Takeaway
Exam alerts and page monitoring are crowded. We found no product that starts from the paper in your hand and later tells its holders it was replaced, but this search was limited. Every mechanism has a precedent somewhere, so never say "first".

### Cited Findings

| Product type | What it already does | What was not found |
|---|---|---|
| **Exam apps** | Careers360 users follow chosen exams and get notifications `[SNIPPET, forum answers]` — [Careers360](https://careers360.com/question-how-to-turn-on-realtime-exam-alerts-in-this-app). Collegedunia lists admission alerts `[SNIPPET]` — [App Store](https://apps.apple.com/in/app/collegedunia/id1366265528) | Date-change alerts: not established |
| **Sarkari job sites** | Report corrected dates and run WhatsApp or Telegram channels `[SNIPPET]` — [Global Drishti](https://globaldrishti.in/?p=6160) | Matching to the user's own paper |
| **Official apps** | SSC put news, notices, results and an exam calendar on UMANG `[SNIPPET]` — [SSC, 2020](https://doc.ssc.nic.in/SecAudit/SSCFileServer/PortalManagement/UploadedFiles/Launch_of_SSC_Services_UMANG_Platform_30.04.2020.pdf) | Whether it is still active, or marks notices replaced |
| **DigiLocker** | Holds and verifies issued certificates (see `scanning_features.md`) | Anything on ordinary circulars or replaced versions, in one search |
| **College and school apps** | Push notices to phones `[SNIPPET]` (vendor) — [Teachmint](https://www.teachmint.com/features/communication-module). SpaceBasic is a similar campus tool `[SNIPPET]` — [SpaceBasic](https://www.spacebasic.com/campus-management-system/communication-software) | Recall or replacement marking: not established |
| **Page monitors** | Visualping's free plan covers 5 pages and 150 checks a month `[SNIPPET]` (vendor) — [Visualping](https://visualping.io/pricing?scroll=support) | Working out what a change means for this reader |
| **WhatsApp itself** | The sender can edit a message for only 15 minutes `[SNIPPET]` (vendor) — [WhatsApp](https://faq.whatsapp.com/1370476507114859/?cms_platform=android) | A way for an old forward to show that it was replaced |

**Does this problem have evidence?**
- **Closest Indian evidence that dead information keeps moving.** In sampled public WhatsApp groups around the 2019 election, 82.2% of shares of fact-checked false images came *after* the fact-check. Without one outlier image it is 71.7% `[TEXT]` — [Reis and others](https://arxiv.org/pdf/2006.02471). *These are political images, not replaced notices. Use it as an analogy only.*
- The same authors proposed matching images on the phone against known items `[TEXT]`. So on-device matching is not our invention — [same paper](https://arxiv.org/pdf/2006.02471)
- **Direct contact may help recalls.** One home-shopping retailer that had customers' contact details reported a 60% response `[TEXT]` — [US CPSC report](https://cpsc.gov/s3fs-public/blk_pdf_ReporttoCongressPursuantSection104%28e%29RecallNotificationEffectiveness.pdf). *One firm's statement at a 2003 meeting, about US products.*
- **Registration is the weak link.** In the same report, about 9% of buyers of one furniture maker's products returned the registration card. Our scan must therefore give value at once, and register the holder as a side effect.
- **Speed matters.** Community Notes cut reposting by 49.6% when added within 12 hours, but 6.2% after 47 hours (`kill_test_reasons.md`, section 7).

### Inferences
- Page monitors and exam apps start from a *page* or an *exam*. We start from *a paper*. That is a real difference in entry point, and easy to copy.
- The strongest rival for famous exams is the exam app, not ChatGPT. **Stay with local and college notices.**

### Gaps
- Play Store pages did not load, so app features rest on search summaries. Install two apps and check before naming them on a slide.
- No evidence was found on harm from old copies of Indian notices.

## 4. Which new ideas rely on something a private chat cannot have?

### Takeaway
**Idea A is the strongest thing found: a notice that exists only on a board or in a WhatsApp group cannot be found by any web agent, however good.** One student's photo makes it available to everyone holding the older paper. It turns recall from a temporary lead into a structural one. Its size is unproven, and one afternoon of counting would test it.

### Cited Findings
- These ideas are ours. "No match found" was not searched separately for each.
- **Not new, already in the notes:** tracking changes in documents (Open Terms Archive), pooled outcomes, simulated readers (`value_beyond_one_chat.md`), Match and Stamp (`scanning_features.md`).
- Fake notices are a real risk for idea A. UGC denied a forged exam-cancellation notice in May 2025 `[SNIPPET]` — [Careers360](https://news.careers360.com/fake-notice-circulating-on-exam-cancellation-students-asked-return-homes-india-pakistan-war-operation-sindoor-ugc)
- Precedents for D and E: Zotero's private matching and Check's correction to earlier askers (section 1).

### Inferences

| New idea | How it works | Best attack | What is left | Verdict |
|---|---|---|---|---|
| **A. The board is not on the web** | A student photographs a new notice on a department board. Everyone holding the older version is told, with the photo as source | Colleges may post everything online. A class group spreads it anyway. A forged notice could reach many people at once | Notices with no web copy, and people outside that group | **Structural. Build** |
| **B. Two versions, one class** | If two people in the same course scan papers that disagree, both are told "your classmates hold a different date", even before anyone knows which is right | Needs several users per course. Two notices may differ for good reasons | A warning no single account could raise. It also shows our team what to check | **Structural, needs a crowd. Demo it, build later** |
| **C. What it said that day** | Each scan stores a dated copy of the official page. If the file is quietly changed at the same address, we can show what it said when you relied on it | Internet Archive may hold a copy. The office may not accept ours as proof | **A better model cannot recreate a page nobody saved** | **Structural for the past. Cheap, so build** |
| **D. One scan corrects the group** | Result becomes a small card with a live link for the group where the old paper arrived. If the notice changes again, the link shows it | A pinned message, or a ChatGPT Site | The card keeps itself current. Opens without an account | **Structural against a chat, easy for others to copy. Build; this is how the app spreads** |
| **E. Check papers I already have** | The phone matches saved notices against our replaced list. Papers need not leave the phone | Google or Meta could do it better inside Photos or WhatsApp. Reading a whole gallery needs broad permission | Privacy by design. The user picks files or shares them to the app | **Temporary. Later** |
| **F. How many still hold the old one** | The office sees "about 40 people scanned the version you replaced", with no names | Offices may not care. A college app may already show who opened a notice | A count across people outside the college's app | **Structural, no value without an office. Later** |

**Rules that idea A needs**
1. Label the source: "photo from a student, not on the official site".
2. Send "a newer notice may exist, check with the office" until a person confirms it. Only a confirmed notice may move a date.
3. Show the photo with names, phone numbers and roll numbers hidden. A board list with student data must not be stored.
4. Never call an unconfirmed notice genuine or fake.
5. Limit who can trigger an alert, and allow it to be withdrawn. **Recall must work on our own mistakes too.**

**Two ideas we killed**
- *"Tell me when a promised notice finally appears."* A ChatGPT task does this today.
- *"AI judges whether the paper is forged."* See `scanning_features.md`; do not build.

**The line this supports**
> "ChatGPT can read your paper. It cannot know that someone else photographed the notice that replaced it."

Use it only after the count below shows such notices exist. Until then say: "Scan it once. If it is replaced, you hear from us."

**One-afternoon test that decides idea A**
1. Pick three department boards. List every notice (aim for 50), including those that only came through class groups.
2. Search the official site for each one, then ask ChatGPT and Gemini to find it.
3. Count: *on the web and found*, *on the web but missed*, *not on the web*.
4. **Suggested rule (judgement):** if 10 or more of 50 are not on the web, lead with A. If 2 or fewer, drop A and accept that our lead is temporary.

### Gaps
- No figure was found for notices that never reach a website. It was not searched deeply; a local count is better evidence.
- Whether offices swap PDFs at the same address, and how often, is unknown. Internet Archive coverage of college sites was not checked.
- Legal weight of a stored copy was not researched. Say "record", not "proof".

## 5. How would each feature be shown in 60 seconds?

### Takeaway
Show one story on two or three phones: scan the old paper, someone else photographs the new one, the first phone changes by itself. **Do not use CMAT to contrast with chatbots**, because Gemini found the new date every time. This replaces the CMAT opening suggested in `proof_of_difference.md`.

### Cited Findings
- Real specimen: the DU Ph.D. chain, [16 November](https://www.du.ac.in/uploads/new-web/17112026_Extension-of-lastdate-of-admission-to-PhD-Programme.pdf), [27 November](https://admission.uod.ac.in/userfiles/downloads/2026/26112026_Extension-LastDate.pdf) and [15 December](https://admission.uod.ac.in/userfiles/downloads/15122026_Extension_Notice.pdf). All its dates have passed. Say so on stage.

### Inferences

**The main 60-second demo (features 1, 2 and idea A)**

| Time | Do | Say | Real or staged |
|---|---|---|---|
| 0-15 s | Phone 1 scans the DU 16 November notice. Screen: "Replaced twice" with both later notices | "In our test, nine plain chatbot runs did not find this. We loaded these notices in advance; that is our service" | Real notices, dates passed |
| 15-25 s | Phone 1 scans our test notice: "Current. We will tell you if it changes" | "Now a notice we made for this demo" | Staged |
| 25-40 s | A teammate pins a new test notice to a board and phone 2 photographs it. A team member taps "confirm" | "This one is not on any website" | Staged |
| 40-52 s | Phone 1 gets the alert untouched. Old and new date side by side; the reminder moves | "Nobody asked. Nobody searched" | Staged change, working software |
| 52-60 s | Open the link first sent to the class group. It now says "Replaced" | "The old forward now has an answer under it" | Staged |

**The rest, 60 seconds each**

| Feature | Demo |
|---|---|
| 3 Public status | A judge scans a code on a printed test poster with their own camera. It says "current". We confirm a new version. They reload: "replaced" |
| 4 Rules and receipt | DU refund for 18 December. Show "100% if your department was extended, 50% if not", then "Not published: which departments". Tap each figure for its source line |
| 5 Case | Do not demo alone. Show only the reminder moving |
| 6 Shared reply | Phone 1's question has a staged reply. Phone 2, never used before, scans the same notice and sees it with office and date. Label it staged unless an office really answered |
| 7 Issuer tool | Office screen: replace the file, press publish, and the poster link and phone 1 both change. One line only |
| B Two versions | Two phones scan two test notices with different dates. Both show "a classmate's copy differs" |
| C What it said that day | Swap the file at our test address. Open the case: "On this date it said 25. Now it says 20" |
| D Group card | Share the card to a test group, then open it on a phone without our app |
| E Papers I already have | Pick five saved test files. The phone compares them with a downloaded list, in flight mode, and marks one as replaced |
| F Count for the office | Show the count rise from 2 to 3 as a judge scans |

**If a judge says "I will just ask ChatGPT to watch it":** "That can work for a notice on the web. You need to suspect it first. Here you only scanned it, and the replacement came from someone else's photo."

**What to change in the plan**

| Keep and lead | Keep, but do not sell as unique | Later | Drop as a claim |
|---|---|---|---|
| Recall; notices added by students (if the count supports it); live group link; dated copies | Reading, explaining, rule code, both branches, coverage receipt, reminders, message drafts | Office replies, issuer tool, two-version warning, counts, private matching | "Chatbots cannot monitor", "first", "only we find updates", anything about promises against terms |

### Gaps
- No demo was built or timed.
- Alerts depend on phone notification settings and venue internet. Keep a recording.
- Whether students will photograph a board notice for others is untested. Give them something first: their own result from that same scan.
