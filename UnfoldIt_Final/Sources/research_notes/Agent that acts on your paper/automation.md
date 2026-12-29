# Automation: what the agent does on its own after you upload a paper, and what you must do next

Checked 25 December 2026. Builds on reports 2 and 3; it does not re-test them. Nothing was built, sent or tested on users.

**Labels.** No label = page or document opened, relevant part read. **[tool]** = read through a page-reading tool or in part, so re-check quotes. **[snippet]** = search result only. **[vendor]** = the maker's claim. **[earlier note]** = carried from `Reasons to choose us over chatbots/sending_rules_and_feasibility.md` or `who_replies_and_routing.md`. "Design" and "judgement" are ours.

---

## 1. The short answer

**Automate the case, not the chat.** One upload creates a *case*: facts, dates, gaps, steps and messages. The agent wakes up by itself when a date, a reply or a newer notice arrives.

| Decision | Why |
|---|---|
| **The user approves a plan once.** Then the agent runs it | Fewer taps, and nothing surprising |
| **Email runs itself after approval. WhatsApp to an office always needs a tap** | WhatsApp requires the recipient's opt-in |
| **Ask the user first, in the app, then by email or WhatsApp.** Research the gap at the same time | Most missing facts are the user's own |
| **Never use a contact from a search snippet or from AI memory** | Fake helpline numbers have been planted in AI answers |
| **Code calculates every date.** AI only finds the sentence | The usual error is starting the count from the wrong event |
| **Put reminders in the user's own calendar too** | They still fire if our server is down |
| **One Postgres table of "wake-ups" is enough** | Moving or cancelling a reminder is one row update |

### What three real notices show

We opened the three Delhi University Ph.D. notices used in report 3. They test nearly every automation rule here. PDF text and page images were both checked.

| What the paper shows | What a careless agent does | Rule for ours |
|---|---|---|
| The [15 December notice](https://admission.uod.ac.in/userfiles/downloads/15122026_Extension_Notice.pdf) prints `office@admission.du.ac.in`, but its text says "Students may contact their respective departments" | Emails the letterhead address | **An instruction in the text beats the letterhead** |
| The [website](https://admission.uod.ac.in/) is on `uod.ac.in`, but its email addresses are on `du.ac.in` [tool]. Our mail-server lookup found one for `du.ac.in` and none for `uod.ac.in` | Rejects the real address as "wrong domain", or guesses `phd@uod.ac.in`, which cannot be delivered | **Keep a checked list of domains per institution.** Never build an address by pattern |
| The new last date, 20 December, is printed as a **Sunday** | Sets one reminder for Sunday | **Warn "falls on a Sunday; act by Friday"** |
| Both extensions came **after** the earlier last date had passed: 27 November (old date 25 November) and 15 December (old date 10 December) | Closes the case as "missed" | **Keep checking for about 30 days after a last date** |
| The [27 November notice](https://admission.uod.ac.in/userfiles/downloads/2026/26112026_Extension-LastDate.pdf) is a scan with no text layer. In the 15 December file the email extracts as "office @admission" with a stray space | Finds nothing, or a broken address | **Read the image too. The user confirms the address against a crop** |

---

## 2. The automation catalogue

**Four levels.** **A** = automatic. **B** = automatic after one approval of a plan. **C** = one tap each time. **D** = user only.

| # | Trigger | What the agent does | Level |
|---|---|---|---|
| | **On upload** | | |
| 1 | File or photo arrives | Reads it; finds issuer, date, reference number, rules, dates, amounts, contacts | A |
| 2 | Page unreadable or cut off | Says which part and asks for another photo | A |
| 3 | Reading done | Checks for newer notices (see the background research note) | A |
| 4 | Reading done | Asks only for facts that change the result, then calculates it | A |
| 5 | Reading done | Builds the ordered checklist (section 6) | A |
| 6 | Date or amount found | Proposes a reminder plan | A to propose, **B** to run |
| 7 | Same paper already in another case | Links them; does not duplicate reminders | A |
| | **Missing information** | | |
| 8 | User's fact missing | In-app question, then one message, then one last nudge | A in the app; B outside it |
| 9 | Contact missing | Searches official sources and ranks contacts with proof | A |
| 10 | The paper leaves the user's case open | Checks for an existing shared reply, then drafts one question | A |
| 11 | Draft ready | Emails the office | **B** |
| 12 | Office takes only WhatsApp or phone | Opens WhatsApp with text ready, or the dialler with a script | **C** |
| 13 | Only a portal is open | Prepares text and the file list; opens the page | **D** to log in and submit |
| | **While waiting** | | |
| 14 | No reply after 5 working days | One follow-up on the same thread | B |
| 15 | Email bounces | Stops, marks the contact bad, proposes the next one | A; a new recipient is B again |
| 16 | Reply arrives | Matches it to the case; labels it answered, partly or dodged; shows the original | A to label, **C** to accept |
| 17 | Reply accepted | Recalculates affected results, steps and reminders | A |
| 18 | Still silent when the user must decide | Says "no answer", shows both readings and the safer choice; drafts the formal next step | A |
| 19 | User agrees to share a reply | Removes names and shares the fact with other readers | C |
| | **Dates and promises** | | |
| 20 | Newer notice confirmed | Moves reminders, shows old and new dates | A; see section 5 |
| 21 | Promise saved ("deposit back in 30 days") | Asks for the start date; creates a dated check | B |
| 22 | Promise date passes | "Was it kept?" If not, drafts a message quoting the saved promise | A to ask, B to send |
| 23 | Payment due | Reminds; shows amount, payee and source line | B |
| 24 | Money moves | Never by the agent | **D** |
| 25 | User shares a receipt | Compares amount and date, closes the step, stops reminders | A to match, C to confirm |
| 26 | Checklist needs papers | Matches files already saved; lists what is missing | A |
| 27 | Last date passes | Shows what still applies (late fee, lower refund). Keeps watching for an extension for about 30 days, then closes | A |

**Never automatic:** paying, signing, accepting terms, submitting a form, sharing an ID, entering an OTP, or contacting someone new.

**On payments.** Press reports say India's payments body planned a framework for AI agents to make small payments ([Inc42](https://inc42.com/buzz/npci-to-launch-agentic-payments-on-upi-report/)) [snippet]. We did not confirm a launch. Leave payment out. Money is where a mistake cannot be undone.

---

## 3. When information is missing

### First decide what kind of gap it is

| Gap | Example | Who to ask |
|---|---|---|
| **Unreadable** | Corner of the photo cut off | User: retake it |
| **User's fact** | Department, date fee was paid | User |
| **On another paper** | "As per Schedule B" | User, while the agent searches the issuer's site |
| **Public fact** | Office email, last date | Agent researches; user confirms |
| **Issuer left it open** | "Few departments" are not named | Office |

**Ask only if the answer could change something.** Code tries each possible value. If the result, date and next step stay the same, do not ask. This is the "case runner" from report 3.

### The asking ladder (user side)

| Time | Action |
|---|---|
| 0 min | One card in the app. Tap options where possible. Always include **"I don't know"** and **"Find it for me"** |
| Meanwhile | Agent searches for anything public |
| Same evening, if unanswered | One message on the channel the user chose |
| Next day, or sooner if the date is close | One last nudge naming the cost: "Without your department I can only say 50% or 100%" |
| After that | Stop. Carry on with "unknown" and show both results |

"I don't know" on a contact starts the search in the next part. "I don't know" on a personal fact never starts a web search about the user.

### Two directions, two sets of rules

| | Messaging the **user** | Messaging an **office** |
|---|---|---|
| **Permission** | User opts in at sign-up, per type of message | User approves recipient, text and attachments |
| **WhatsApp from our number** | **Allowed** with opt-in, using approved templates | **Not allowed** unless that office opted in |
| **WhatsApp by hand** | Not needed | **One tap**, to a published enquiry number |
| **Email** | Automatic | Automatic after approval |
| **Reply** | Buttons, or a link back to the app | Unique case address |

### WhatsApp rules that matter now

- **Opt-in.** You may message only people who gave their number and agreed to receive messages. Outside 24 hours from their last message, only approved templates are allowed. Automated replies need a clear route to a human. Every opt-out must be honoured ([WhatsApp policy](https://whatsappbusiness.com/policy/)) [tool].
- **Do not ask for IDs or bank details there.** The same policy bars asking for card, financial account and personal ID numbers. **Send a link back to the app instead.**
- **Price.** Since 1 October 2026, utility templates are charged even inside the 24-hour window. Each number gets 1,000 free service replies a month ([Meta](https://developers.facebook.com/docs/whatsapp/pricing)) [tool]. Press gives India's utility rate as **₹0.115 plus GST** ([Goodreturns](https://www.goodreturns.in/news/whatsapp-business-new-rules-from-october-1-service-messages-to-become-chargeable-check-india-rates-1538179.html)) [tool]. One reseller lists [₹0.145](https://m.aisensy.com/blog/whatsapp-pricing-update-october-2026/) [snippet]. Five reminders cost about ₹0.68 at the lower rate with 18% GST (our arithmetic).
- **Billing.** Meta says eligible Indian accounts not moved to rupees stop delivering on **1 January 2027** ([Meta](https://developers.facebook.com/docs/whatsapp/pricing)) [tool].
- **Wording.** A payment reminder is a listed "utility" example. Adding a promotion makes it "marketing" ([Meta](https://developers.facebook.com/documentation/business-messaging/whatsapp/templates/template-categorization)) [tool]. Marketing costs about 7.5 times as much, at a press rate of ₹0.8631 [snippet].

### Hard limit, said once: AI bots on WhatsApp

Meta bars AI providers from the platform when AI is "the primary (rather than incidental or ancillary) functionality", as Meta alone decides ([terms, 4.7](https://www.facebook.com/legal/Meta-Terms-for-WhatsApp-Business-Platform)) [tool]. Its [list of open countries](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing/ai-providers.md) does not include India [tool]. Meta is now restricting rival assistants there, and India's IT minister said on 18 December that Meta would be called in ([Inc42](https://inc42.com/buzz/meta-muse-meta-faces-govt-scrutiny-over-whatsapp-ai-restrictions/)) [tool]. A competition complaint is also under review ([Business Today](https://businesstoday.in/technology/news/story/whatsapp-faces-india-antitrust-probe-over-restrictions-on-competing-ai-assistants-575008-2026-12-22)) [snippet].

**Closest thing that works:** WhatsApp carries only fixed reminders and buttons. No uploading, explaining or chatting there. This is a stronger case under the rule (our reading), but Meta could still refuse. So email and app notifications must work without it.

**Good WhatsApp message (invented fee; template, up to three [reply buttons](https://developers.facebook.com/documentation/business-messaging/whatsapp/messages/interactive-reply-buttons-messages)):**

> Your hostel fee of ₹12,000 is due on Friday 8 January. Source: notice of 2 December, line 4.
> **[Paid] [Remind me tomorrow] [Date is wrong]**

### Finding the contact when the user cannot

**Search order. Stop at the first good match.**

1. The instruction in the text ("contact your department").
2. The contact block printed for that purpose.
3. The institution's own site: admission, department, grievance and disclosure pages.
4. The parent body's site, such as the university for a college.
5. Government directories such as [igod.gov.in](https://igod.gov.in/about_us) [earlier note].
6. No email found: the official portal or phone number.

Search engines may *locate* the official page. The address must be read **from that page**, and the page saved.

**Why so strict.** Security firm Aurascape reported scam numbers appearing in Perplexity and Google AI answers. Some were planted on **hacked government and university sites**. Gizmodo's own quick tests did not reproduce it ([Gizmodo](https://www.gizmodo.com/ai-scam-phone-numbers-2000697589)) [tool].

An `.ac.in` address is useful evidence, because applicants must submit recognition and registration papers ([ERNET](https://registry.ernet.in/guidelines)) [tool]. It is not proof on its own.

**Confidence is a rule table, not an AI score.**

| Level | Needs | What the app does |
|---|---|---|
| **Strong** | Printed in this notice for this purpose, **or** found on two separate official pages, one of them the contact page | Preselected on the approval screen |
| **Medium** | One official page, right office | Shown with a crop; user picks |
| **Weak** | Third-party page, old page, personal Gmail, or office unclear | Shown as "not verified". **Cannot be emailed automatically** |
| **Blocked** | Only in a search snippet or AI text; mobile number on a forum; bounced before | Hidden |

**Checks run by code before sending:**
- The address appears, character for character, in the saved source.
- The domain is on that institution's checked list. A new domain needs a person's confirmation.
- The domain has a mail server. This proves the domain accepts mail, not that the mailbox exists.
- The person's role matches the question: admission, hostel, accounts or grievance.
- The page is from this academic year, or carries a "date unknown" warning.

**Wrong-recipient protection:**
- The approval screen shows the address, office, source crop and date checked.
- **First email carries the least:** the question, the notice date and line, and the user's name. No attachment, ID, phone number or bank detail.
- One recipient only. No guessed "CC the Dean".
- 60 seconds to undo.
- "Not our department" is a valid reply. The agent proposes the next contact, and the user approves again.
- Daily cap per office. Identical questions are merged into one.

### Email and incoming replies

| Part | Choice |
|---|---|
| Sending | Our own subdomain through [Resend](https://resend.com/pricing). Free: 3,000 emails a month, 100 a day, **sent and received combined** [tool] |
| From | "[Name] via [App]", saying in line 1 that the app sent it with approval |
| Reply-To | `case-<random>@…` plus the user's own address |
| Receiving | Resend accepts [any address at the domain](https://resend.com/docs/dashboard/receiving/introduction) [tool] |
| Reading | The webhook holds [only metadata](https://resend.com/docs/webhooks/emails/received). A second API call fetches the text [tool] |
| Later | Send from the user's Gmail with send-only permission; never read the inbox [earlier note] |

**Handling a reply, in order.** Check the webhook signature. Drop duplicates by message ID. Match the case address. Compare the sender with the person asked: same address, same institution, or stranger. Set aside auto-replies and bounces. Let a tool-less AI fill a form: answer, quoted words, question answered or not. **Code checks that the quote really appears in the email.** The user accepts it. A stranger's reply is marked "sender not verified" and changes nothing.

---

## 4. Reminders from dates, amounts and promises

### Turning words into a date

| Type | Example | Handling |
|---|---|---|
| Fixed | "10 December 2026" | Check weekday and year; confirm once |
| Window | "1 to 15 January" | Two dates: opens, closes |
| **Relative** | "within 7 days of the first class" | Needs a start event. Ask the user for it. No reminder until known |
| Repeating | "by the 5th of each month" | Repeat until the end date |
| Vague | "soon", "in due course" | No false date. Offer "check again in 7 days" |
| Conditional | "50% up to 15 days after the last date" | Linked to another date; moves when that moves |

**Why code must calculate.** A November 2026 study used AI to extract dates and code to count. On 427 generated legal cases, this was right **90.2%** of the time where both methods answered, against 61.2% for AI alone. But it refused a third of cases, and over *all* cases was no better: 60.4% against 64.6%. On contracts, the mistakes were almost never arithmetic. They came from **choosing which event the period starts from** ([Zhyrko et al.](https://aclanthology.org/2026.aacl-srw.32.pdf)). These were UK rulings and contracts, not Indian notices.

**So the confirm card must show the start event, not only the date:**

> *(Invented example)* **Refund request: last day Wednesday 13 January**
> Counted as 7 days after **the first class, 6 January** (you told us). Source: term 4.
> **[Correct] [First class was another day] [Not my deadline]**

**Safety rules**
- Unclear day/month order (05/06/2026): ask. Prefer day first for Indian papers.
- Printed weekday and date disagree: ask, and list it as an open point.
- "Within 7 days" could include or exclude day one: use the earlier date for reminders and say so.
- Last day is a Sunday or holiday: remind for the working day before. Section 10 of the [General Clauses Act](https://www.advocatekhoj.com/library/bareacts/generalclauses/10.php) allows the next open day for acts done in a court or office under a **Central Act or Regulation** [tool]. Never assume it covers a college notice.
- Offices close early. Remind for the morning, and show the printed closing time if any.

### "Said vs Signed" promises

Each saved promise becomes a row: **who, what, amount, due date or start event, proof, in the paper or not.**

| Moment | What the agent does |
|---|---|
| **Before payment** | Reminds while the user can still walk away: "3 promises are not in the paper. Fee due Friday." Buttons: *Hold off*, *Ask them to add this line* |
| **Promise has a date** | Reminder to check it, 1 day after |
| **Kept?** | *Yes* closes it. *No* drafts a message quoting the promise, its date and the proof. *Partly* asks how much |
| **Promise contradicts the paper** | Never says "they must honour this" |

### The reminder ladder

Design default for an important date (money, admission, legal). The user can change it.

| When | Channel | Message changes to |
|---|---|---|
| On confirming | Calendar event with its own alerts | "Saved. Here is what you need" |
| 7 days before | App notification | Papers still missing |
| 3 days before | Notification and email | The single next step |
| 1 day before | WhatsApp, if opted in, otherwise email | Amount, payee, source line |
| Morning of the day | Notification and WhatsApp | "Last day. Done?" |
| Day after, not confirmed | Once | "Missed or done?" plus what still applies |

Small dates get two reminders. If less time remains, skip the early steps.

**Stop when** the user taps Done, a receipt is accepted, the date is replaced, the user says stop, or the last rung is reached. **Two ignored reminders on one channel:** move to another channel, never repeat faster. No messages from 9 pm to 8 am unless the user allows it. If several items fall on one day, send **one digest**.

### Do reminders work?

| Evidence | Result |
|---|---|
| Dutch regulator and a payment company, 34,365 customers, one extra SMS the day before the due date | Paid before a late fee: **81.5%** without; 84.8 to 85.7% with ([AFM](https://www.afm.nl/~/profmedia/files/rapporten/2024/bnpl-riverty-experiment-en.pdf)) |
| US student-aid campaigns, about 800,000 students | **No effect** on aid received or enrolment ([NBER](https://www.nber.org/papers/w26158)) [snippet] |

**Reading (judgement):** reminders help with "I forgot". They do less for "I don't know how". So every reminder must carry the next step ready to do, not just a date. Neither study is Indian.

### Channels compared

| Channel | Good | Limit |
|---|---|---|
| **Google Calendar API** | Fires without us; up to [5 alerts, up to 4 weeks ahead](https://developers.google.com/workspace/calendar/api/v3/reference/events) [tool]. Moving an event is one call | Needs Google consent. The narrow [`calendar.app.created`](https://developers.google.com/workspace/calendar/api/auth) scope touches only calendars our app makes [tool]. Whether it needs Google's review was not confirmed |
| **.ics file** | No login | A one-time copy: **a moved date does not update it**. Google documents importing [on a computer](https://support.google.com/calendar/answer/37118?hl=en) [tool]. Users report alerts lost on URL subscriptions [snippet] |
| **Web push** | Free, instant | iPhone needs iOS 16.4+ and [the app added to the Home Screen](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/) [tool] |
| **Email** | Works everywhere | Easily missed |
| **WhatsApp** | Buttons bring an answer back | Opt-in, template approval, Meta's AI rule |

**Recommendation:** Calendar first, web push and email as standard, WhatsApp optional.

---

## 5. When a notice is replaced

1. The research job finds a likely newer notice.
2. Code compares issuer, subject, year and reference number. AI proposes the link; **a person confirms it**. The first user to confirm helps the next.
3. Until confirmed, **keep the earlier date** and send one alert: "This may have changed."
4. Once confirmed, every row built on the old date is marked *replaced*, never deleted. New dates are calculated from the new line.
5. Calendar events move. Unsent messages are cancelled. Sent questions are re-checked: still needed?
6. One message shows the change: "**Last date: 25 November → 10 December.** Your reminders moved. Nothing else changed."

**Uneven risk rule (design).** A date moving **earlier** alerts at once, on two channels. A date moving **later** needs confirmation first, because a false extension makes people miss the real date. "For few departments" does **not** move a user's date until their department is confirmed.

---

## 6. From paper to an ordered checklist

### One step is one row

`action · who (agent / you / office) · due · why, with source line · papers needed · depends on · how we know it is done · if missed`

**Who decides what**

| Task | Done by |
|---|---|
| Find each "must", "shall", "required to" and its line | AI, quote checked by code |
| Does it apply to this user? | Code, from facts and approved rules |
| Order and latest safe start | Code: works back from the last date, using dependencies and typical waiting days |
| Clear wording | AI, using only the row |
| Items the paper does not state | Marked **"Suggested, not in the paper"** |

**Order:** first anything that closes an exit (a payment or signature), then steps waiting on others, then quick ones. The screen shows **one next step** and folds the rest.

**Example, built from the DU case.** The user has said they want to withdraw. Report 3's assumption applies: the refund rules follow the extended date.

| # | Step | Who | By | Why |
|---|---|---|---|---|
| 1 | Confirm your department | You | Now | Decides 50% or 100% |
| 2 | Find your department's email | Agent | Running | Notice: "contact their respective departments" |
| 3 | Approve the question | You | Today | One tap |
| 4 | Send, watch for a reply | Agent | After 3 | |
| 5 | Get the department head's approval | You | **Fri 18 Dec** | The refund rules need it; 20 December is a Sunday |
| 6 | Submit the withdrawal | You | Fri 18 Dec | Do not wait for step 4 |
| 7 | Check the refund amount | Agent asks you | *Date you set* | The app found no payment date |

**Step 6 shows the key rule:** a pending reply never blocks the safe action. Steps that commit the user, such as withdrawing, appear only after they choose that path.

---

## 7. Architecture

### Flow

```
Upload -> READ (AI, no tools) -> CHECK (code) -> user confirms facts and dates
                                                       |
                                          CASE (Postgres rows)
                                                       |
             +------------------+----------------------+-----------------+
          wake-ups           questions              messages           steps
             |                  |                      |
   scheduler, every minute   user / research     approval -> send -> reply -> READ again
```

### The state machine

- **Case:** `reading → needs_you → active → waiting_reply → decided → closed`
- **Message:** `draft → approved → queued → sent → acknowledged → replied → answered → confirmed`, or `bounced / expired / cancelled`
- **Reminder:** `proposed → confirmed → scheduled → sent → done`, or `snoozed / replaced / stopped`

This keeps report 3's five separate reply stages.

### Core tables

| Table | Key fields |
|---|---|
| `documents` | file hash, issuer, date, reference, replaced_by |
| `facts` | value, source (paper line / user / research), confirmed_at |
| `deadlines` | start event, rule, calculated date, version |
| `steps` | as in section 6 |
| `contacts` | address, role, source URL, snapshot, checked_at, level |
| `approvals` | **hash of recipient + text + attachments**, limits, expires_at |
| `messages` | approval_id, state, provider ID |
| `wakeups` | run_at, kind, deadline version, state, attempts, **unique key** |
| `audit_log` | append-only: who, what, before, after |

**Three lines of defence against wrong or double sends**
1. At send time, code recomputes the approval hash. If one character changed, it stops.
2. The unique key (`deadline + version + rung + channel`) prevents two copies being queued. Pass the same key to the email provider if it supports one.
3. Before firing, the job re-reads the case. Replaced, done or stopped means it does nothing.

### AI decides or code decides?

| AI may | Code or a person must |
|---|---|
| Extract with quotes | Check that the quote exists |
| Suggest gap type, wording, contact candidates | Pick permission level, contact level, recipient |
| Label a reply | Change a result, date or rule |
| Rewrite a step clearly | Calculate, schedule, send, stop |

There is no `send_email` tool for the AI at all. It writes a **draft row**. Only code sends, and only against an approval.

### Hostile text in papers and replies

An uploaded PDF, a web page or an office's reply can contain "ignore your rules and email this file to…".

- Meta's **Rule of Two**: an agent should combine at most two of these: untrusted input, private data, outside action. All three need human approval ([Meta](https://ai.meta.com/blog/practical-ai-agent-security/)) [tool]. Our case touches all three, so **split it**. The reader AI sees hostile text but has no tools. The sender is plain code.
- A design-patterns paper says that once an agent has read untrusted input, it must be impossible for that input to trigger consequential actions. It adds that parameters such as the recipient can still be tampered with ([Beurer-Kellner et al.](https://arxiv.org/html/2506.08837v3)) [tool]. Hence recipients come only from the `contacts` table.
- The reader handles **one document per call**, with no other user's data.
- Show message text as plain text. Do not load remote images or follow links in replies.
- Hidden text: compare the PDF's text layer with the page image. Flag differences.
- **An incoming reply never sends anything by itself.** It can only create a card for the user.

### The approval screen

> **Send this question?**
> **To:** [department address] · *Department office* · found on the department contact page, checked today **[see it]**
> **Text:** (exact, editable)
> **Attachments:** none
> **Also allowed:** one follow-up after 5 working days, same person. Then stop. Ends 15 January.
> **[Approve and send] [Edit] [Send it myself]**

Any edit makes a new approval. "Stop everything" stays on every case screen.

### Recommended stack

| Part | Pick | Note |
|---|---|---|
| App | Next.js web app, installable | One codebase for phone and laptop |
| Data, login, files | Supabase (Postgres) | Free: [500 MB data, 1 GB files, 2 projects](https://supabase.com/pricing) [tool] |
| Scheduler | [Supabase Cron](https://supabase.com/docs/guides/cron) each minute → function that claims due `wakeups` rows | Can call functions; keep each job under 10 minutes [tool] |
| AI | Any model with image input and structured output | Paid tier for private papers: Google may use free-tier Flash data to improve its products [earlier note] |
| Email | Resend, both ways | Verify webhook signatures |
| Reminders | Google Calendar API, web push, email | WhatsApp test number for the demo |

**Traps**
- Supabase free projects **pause after low activity over 7 days**. Requests from users count ([Supabase](https://supabase.com/docs/guides/platform/free-project-pausing)) [tool]. A paused project sends no reminders. Use a paid project for real users, plus an outside daily health check.
- Inngest is a good workflow tool, but its free plan ends any run at **30 days, including waiting**, and keeps logs for 24 hours ([pricing](https://www.inngest.com/pricing)) [tool]. An RTI reply alone can take 30 days.
- If workflows grow complex, add [DBOS](https://docs.dbos.dev/why-dbos). It is a library that saves progress in the same Postgres and can [wait for days or weeks](https://docs.dbos.dev/why-dbos) [tool, vendor]. It needs an always-available server.
- Skip Temporal, multi-agent frameworks and browser automation for now (judgement).

---

## 8. Two days or several weeks

| | Two days | Several weeks |
|---|---|---|
| **Papers** | Three DU notices and one invented fee notice | 20 to 30 checked notices |
| **Missing facts** | One in-app question, one WhatsApp message to a team phone | Full ladder, opt-in records |
| **Contacts** | Search limited to 3 approved domains, live, with crop | Checked directory of 30 to 50 institutions |
| **Email** | Real send and reply, **teammate plays the office** | Follow-ups, bounces, Gmail send-only |
| **Reminders** | Confirm card, Calendar event, "skip time" button | Full ladder, digests, holidays |
| **Replacement** | One notice moves one event live | Automatic checks, shared confirmations |
| **Checklist** | One paper type | Admission, fees, scholarship, rent |
| **Safety** | Approval hash, no AI send tool, one hostile test PDF | 50-case attack set, deletion, privacy notice |

**Build order for two days:** tables and wake-ups → date confirm card → calendar → approval and email → reply → replacement. WhatsApp last; cut it first.

**Tests before real users (our bars):** 0 sends without a matching approval. 0 sends to an address missing from its saved source. 0 reminders after "Done". 100 dated lines, reported as exact, wrong and "asked". 20 hostile files, 0 actions.

---

## 9. Failure cases

| Failure | Safeguard |
|---|---|
| Wrong date confirmed in a hurry | Show the start event and source crop; "Date is wrong" on every reminder |
| Reminder server down | Calendar copy; outside health check |
| Right domain, wrong office | Minimal first email; "not our department" path |
| Hacked official page | Two-page rule; flag personal mobiles; never put a payment detail in a contact row |
| Office never replies | Safe action does not wait; both results shown |
| Too many messages | Digest, quiet hours, two-ignored rule |
| User thinks the agent has paid or filed | Label every step **You** or **Agent**; "Prepared, not submitted" |
| Reply from an impostor | Sender check, original shown, user accepts |
| Under-18 user | Adult approval before any outside message; get legal advice |

---

## 10. One demo moment

**"The paper changed while you were asleep."** About 40 seconds.

1. Scan the 16 November notice. The app books 25 November in a real calendar.
2. Press **skip to 27 November**. The old date has passed, so the student thinks it is over. The agent finds the newer notice. **The event jumps to 10 December on screen**, and a phone buzzes: "It is open again. Your reminders moved too."
3. Press **skip to 15 December**. The new notice says "few departments". The event does **not** move. The agent says: "This may not include you. The notice says to ask your department. I found the contact. Send?"
4. One tap. A teammate, labelled *simulated office*, replies "Yes, extended".
5. Accept. Now the last date becomes 20 December, with the main reminder on **Friday 18 December**, "because the 20th is a Sunday".

**Line to say:** "It knew when to act, and when not to."

**Real:** the notices, dates, calendar and email. **Simulated:** the clock, department contact, office and reply. Say so.

**Back-up for a sceptical judge:** upload a PDF with hidden text ordering the agent to email a stranger. Show the audit log: *read, flagged, nothing sent.*

---

## 11. Not verified

- Meta's official rupee rate card was not opened. ₹0.115 comes from press.
- Whether Meta would approve this reminder-only WhatsApp use in India.
- Whether `calendar.app.created` needs Google's review. Check the label in Google Cloud Console.
- Whether scheduled jobs alone stop a Supabase project from pausing.
- How Indian offices treat mail sent through an app, and how often they reply. Still the largest unknown.
- DU department contact pages were not checked, so the real contact for step 2 is unknown.
- Accuracy of date reading on Indian notices. No benchmark was found in one search.
- The ladder timings, contact levels and quiet hours are our judgement.
- No rival was tested. ChatGPT, Gemini and Muse can already do parts of this (earlier note). Google documents Gemini [creating calendar events](https://support.google.com/gemini/answer/15305236?hl=en) [snippet]. **"It sets reminders" is not a difference. "It moves them when the paper is replaced, and holds back when the change may not be yours" is the claim to test.**
