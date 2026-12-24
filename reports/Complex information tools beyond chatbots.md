# Get one answer for every reader

**Build "One Notice, One Answer".** A person scans a code on a notice, enters two or three facts, and sees their own result, date and next step. If the notice does not settle their case, the tool says so and shows both readings. It then sends one exact question to the office that issued the notice. The office answers once, and every affected reader gets that answer. A private chatbot can explain a notice, but it cannot speak for the office that wrote it. **The biggest risk is silence: we found no evidence on whether offices or sellers reply.** The runner-up, "Said vs Signed", copes better with silence but is easier to copy with a prompt. No chatbot, product or user was tested for this report, so the choice is our judgement.

**How it fits the challenge.** *Simplified:* one result, not a whole notice. *Personalised:* worked out from the reader's own date and category. *Actionable:* a next step, or one precise question to the person who can settle it.

**Source labels.** No label means the source was opened with a page-reading tool and the relevant parts were read, not the whole document. **[abstract]** means only the summary was read. **[snippet]** means it was seen only in search results, so check it before using it. **[vendor claim]** means the maker says so. Legal points here are facts for your team, not legal advice.

## Your five points, answered first

| Your feedback | Our answer |
|---|---|
| **1. Not built for one case** | We read this as: *the difference must be a mechanism that works across many document types.* This one works on circulars, job notices and rulebooks. The first trial can still be one college office. |
| **2. Why not just use ChatGPT or Gemini?** | To understand a document alone, people should. This tool adds two things a private chat is not in a position to give: an answer from the issuer, and that answer sent to everyone affected. |
| **3. Can infographics carry the information and attract users?** | Yes, if the picture is calculated from the document and the person's facts. People like infographics, but liking one is not understanding it. |
| **4. An AI agent for PDFs on phone and laptop** | Good way to deliver the tool, weak as the main idea. Existing products already advertise most of it. |
| **5. ChatGPT and Gemini can already ask questions** | Correct, so that is not our claim. They ask *the reader*. This also asks *the issuer*. |

## The lead: One Notice, One Answer

### How it works

1. **Load.** The office, or a student volunteer, uploads a public notice. AI drafts a table of its rules, and a person approves every row.
2. **Ask.** A reader scans the code. The tool asks only for facts the rules still need.
3. **Calculate.** Ordinary code, not AI, works out the result, the date and the amount, with the source line beside each.
4. **Admit doubt.** If the rules give two answers, or none, the tool says "this notice does not settle your case". It shows both readings and the safer action. Readers can also tap what they think a line means, which reveals where people split.
5. **Send one question.** The office sees the line, both readings and the number of people waiting. It does not get 40 separate emails.
6. **Carry the answer.** The office rules once. The live notice is stamped with the date, and every affected reader's result updates.

### One mechanism, three document types

| Document | What it settles | What it leaves open | Question to send | Who can settle it |
|---|---|---|---|---|
| **Hostel notice** (invented, used in the demo) | A refund exists, and it depends on the date | Which amount applies on 20 October | "Does the paragraph or the table apply on 20 October?" | The hostel office, which sets the charge |
| **Job advertisement** (based on a real case) | Three years' experience is needed | Which posts count as experience | "Does this post count towards the three years?" | The recruiting body, before the closing date |
| **HR rulebook** (invented) | Health cover ends when you leave | Last working day, or end of the month? | "On which date does cover stop?" | The employer |

**Two real cases show the problem, not our fix.** They show that official wording can be unclear. They do not show that a reply from an office would settle it.

**The circular.** A Mumbai university's circular of 18 June 2024 promises a full refund less ₹1,000 up to 31 October 2024. The table below it gives 90% for 16 to 31 October ([HSNC circular](https://kccollege.edu.in/wp-content/uploads/2024/06/CIRCULAR-Fee-Refund-Policy-2024-25.pdf)). On an ₹80,000 fee, that is ₹79,000 or ₹72,000 (our arithmetic). **Call this unclear, not wrong.** A careful reader sees that the table is meant for admission schedules running past 31 October, although it prints 31 October as its own last date. A college office could not settle this alone, because the policy comes from the regulator. The question would have to go to the university or the regulator.

**The job advertisement.** A 2014 advertisement asked for "3 years' experience" without saying which posts counted. A tribunal and the High Court disagreed. The Supreme Court found the wording vague and ruled for the candidate, in a decision reported about 12 years after the advertisement ([LiveLaw](https://www.livelaw.in/supreme-court/ambiguity-in-recruitment-criteria-to-be-construed-in-candidates-favour-supreme-court-554768)).

We found no count of how often unclear notices cause queries in India. You could collect one: ask a college office for one week of questions about one notice.

### The science behind it

**People misread together without knowing it.** Researchers asked 1,380 US English speakers whether insurance passages covered a claim. On disputed cases, people overestimated how many others agreed with them by **15.3 points** ([Waldon et al.](https://escholarship.org/uc/item/8rq5012j)). That supports the problem, not our fix.

**Testing on real readers improves documents.** One medicine summary was tested on 40 people in four rounds of ten. It met its target on 6 of 19 points at first, and on 14 (paper) and 16 (screen) after revision ([Raynor and Bryant](https://pmc.ncbi.nlm.nih.gov/articles/PMC3780304)) [abstract].

**A result worked out for you can change choices.** In a US trial, 28% of people switched drug plan after a letter showed their own costs. Among people given only the website with the same figures, 17% switched ([J-PAL summary](https://www.povertyactionlab.org/print/pdf/node/1577?lang=en)).

**Evidence that should keep you modest:**

- **Clearer text alone may change nothing.** Adding a simplified leaflet to the standard booklet did not raise cancer-screening uptake in a trial of **163,525 people** (57.3% against 57.6%) ([BMC Cancer](https://doi.org/10.1186/s12885-017-3512-1)) [abstract]. So always show the next step.
- **Personal figures can fail too.** Required personal messages had no effect on debt among 167,190 credit-card clients in Mexico ([J-PAL](https://www.povertyactionlab.org/evaluation/are-information-disclosures-effective-credit-card-market-evidence-mexico)) [snippet].
- **Simulated readers are only a first guess.** Their disagreement tracked human disagreement at a rank correlation of **0.48**, where 1 is a perfect match. That was across 20 US university speech policies ([DELTA](https://arxiv.org/pdf/2610.35461)). They also match less educated readers less well ([JMIR 2026](https://www.jmir.org/2026/1/e89003)) [abstract]. Put real readers first.

### What ChatGPT and Gemini can and cannot do

These points come from documented features and reasoning, not from testing the apps.

| Step | Private chatbot with a strong prompt | Strength of our difference |
|---|---|---|
| Explain the notice, calculate a refund | Can | None |
| Ask the reader for missing facts | Can, with uneven judgement | Weak |
| Spot the unclear line | Can try; must be tested | Weak |
| Draft a question to the office | Can | None |
| Give the same approved rules to every reader | Not by default | Weak: "doesn't do this today" |
| Count how many readers are stuck on a line | Sees one private reader at a time | Stronger: "not in a position to" |
| Give an answer the office stands behind | Cannot speak for the office | Stronger |
| Send that answer to everyone affected | Has no link to those readers | Stronger |

**On asking questions.** Ten leading models were given legal questions with a fact removed. The median model spotted **44%** of the missing facts. GPT-5.2 also claimed something was missing in 72.4% of complete questions ([InsufficiencyBench](https://proceedings.mlr.press/v356/vincent26a.html)). These were US law questions with planted gaps, not Indian notices or the consumer apps. Models improve, so do not build on this.

**No advantage here is permanent.** Google could add a question report to Docs or Forms (our inference). What might last longer is a working relationship with local offices, and habit.

### Nearest rivals

- **Document question bots.** [AnswerBox](https://www.producthunt.com/posts/793062) and [CaoLiao](https://cli.im/en/article/2371.html) put a question bot behind a QR code [vendor claims].
- **Feedback to authors.** Adobe's company tool reports [unanswered questions](https://guides.adobe.com/knowledge-ai/analytics/unanswered-questions.html) [snippet, vendor claim]. So "we show authors where readers get stuck" is not new on its own.
- **Testing before publishing.** Singapore's [Echo](https://www.tech.gov.sg/technews/using-ai-to-test-government-messages/) lets public officers try drafts on AI readers.
- **Everyday rivals.** A WhatsApp group, a FAQ page, or a Google Form plus Gemini could cover part of this.

The combination looks new: a personal result, a counted split, one ruling, and delivery to everyone affected. No exact copy was found in 6 rival searches. Those searches were mostly in English and from the US, so this is a weak negative.

### If the office never replies

| The reader still gets | Could a chatbot give this? |
|---|---|
| Their result on every line that *is* settled | Mostly |
| Both readings, the money at stake and the safer action | Mostly |
| "Asked on this date, unanswered", on a page all readers share | Not from a private chat |
| The number of others stuck on the same line | Not from a private chat |

**So the lead still has value without a reply, but it loses its best part.** As a fallback, a student body can publish "unclear, asked on this date". It must not invent an answer. Test replies *before* building much. This is the assumption most likely to sink the idea.

### The 30-second demo

Use an invented hostel notice with the same kind of unclear refund line. The hostel sets this charge itself, so its office can settle it. A college could not overrule the regulator's refund policy in the same way. Say clearly that the office reply is acted out.

1. Two judges get different facts: one leaves on **10 October**, the other on **20 October**. Each taps the refund they expect.
2. The first phone shows: "Settled: ₹79,000. Next step: submit the form by 10 October." The second shows: "This notice does not settle your case. ₹79,000 or ₹72,000."
3. A teammate playing the office sees one question and taps one ruling.
4. **Only the second phone changes**, with the ruling, its date and the next step. The first was never affected, so it stays as it was.

Then say: "Same notice, two people, two results. And when the notice itself is unclear, we get the issuer to answer once for everyone affected."

### What the calculated picture looks like

```
YOUR REFUND IF YOU LEAVE ON 20 OCTOBER    Hostel fee: ₹80,000

 16 Oct ----------- [20 Oct: YOU] ----------- 31 Oct
                         |
        Paragraph: ₹79,000      Table: ₹72,000
                         |
          NOT SETTLED: ₹7,000 depends on this line

 Safer: act before 16 October, when the 90% row starts
 Asked the office: 12 October   |   Waiting: 14 readers
```

Everything in this picture is invented. Move the date and the picture changes. Once the office rules, the losing reading disappears.

### Hardest parts, and what to leave out

- **Correct rules.** AI drafts of rules contain mistakes, so a person must approve them. Support a few checked notices, not "any PDF".
- **Limits of the office's word.** An office cannot overrule a binding regulation. The refund policy printed in the circular says it applies despite anything in a college's own notices ([HSNC circular](https://kccollege.edu.in/wp-content/uploads/2024/06/CIRCULAR-Fee-Refund-Policy-2024-25.pdf)). Label each answer "the office's reading".
- **Leave out:** predictions of who will win, legal verdicts, a general chat box, public ratings of offices, and points or badges.

## The runner-up: Said vs Signed

**What it does.** It checks what a seller promised against the paper, before the buyer loses the last cheap way out.

1. Save promises on the day: a photo of the advert, a forwarded chat, or your own dated memory note.
2. When the paper arrives, mark each promise as written, contradicted, weaker or missing.
3. Send the seller one link. They answer each line: yes, yes with a condition, or no.
4. Count down to the last cheap exit, such as before payment.
5. **Group mode:** people in one batch each record what they were told *before* seeing other answers. For example: "11 of 14 were told fees are refundable; clause 8 says they are not." (Invented numbers.)

**Where it works.** Coaching advert and enrolment terms; flat brochure and sale agreement; insurance pitch and policy.

**Evidence of need.** Complaints about unfair practices by life insurers rose from 23,335 to **26,667** in 2024-25. Of those closed, more than 15,000 went against policyholders and about 11,400 were resolved fully or partly for them ([Insurance Business](https://www.insurancebusinessmag.com/asia/news/breaking-news/irdai-sees-misselling-complaints-rise-amid-stable-grievances-561149.aspx), a trade report). This does **not** show that missing proof caused the losses. No figure was found that isolates promise-versus-paper mismatches.

**Why act before signing.** Once terms are written down, an oral promise that contradicts them is generally shut out, with exceptions such as fraud ([2023 evidence law, s. 94-95](https://bongaonpolice.wb.gov.in/tenancy/assets/uploads/BSA2023.pdf)). So ask the seller to add the sentence to the document. Never tell users "they must honour this".

**The science.** Matching clauses into pairs, then judging each pair, scored 0.64 to 0.81 out of 1 for finding conflicts. Pasting in the whole document scored 0.20 to 0.23 ([CLASH](https://arxiv.org/pdf/2611.36774)). The score, F1, counts both missed problems and false alarms. Most conflicts were planted in organisational policies, and the whole-document version ran on Mistral Large and Llama 4, not ChatGPT or Gemini.

**What a chatbot can do.** Most of the comparison. A blog already offers [a prompt](https://revdoku.com/blog/offer-letter-review.md) comparing a recruiter's promises with the offer letter. Free Gemini accepts [files and up to 10 minutes of audio](https://support.google.com/gemini/answer/14903178) [vendor claim]. What a private chat lacks is the seller's line-by-line answer and other buyers' separate memories.

**Nearest rivals.** [SmartBuyerAI](https://www.webull.com/news/15944219727217664) checks US car offers against the quoted price, and [Sentra](https://www.sentra.app/use-cases/finance-verbal-vs-written-commitment-diff) compares spoken commitments with contracts for companies [vendor claims]. No tool letting an Indian consumer do this across adverts, chats and voice notes was found in 11 searches.

**If the seller never replies.** It still works: the buyer has a gap list and can walk away in time. That beats the lead on this test.

**Demo.** A judge reads an invented coaching advert promising a "full refund". The tool places clause 8 beside it and asks: "If you leave in month 2, how much comes back?" A teammate playing the seller answers "no", with the payment deadline still ahead.

**The picture.** A "Told / Written" card drawn by code: each promise beside its clause, both sources, the seller's answer, and the days left to the last cheap exit.

**Hardest parts.** People must remember to save promises early, and sellers have reasons to avoid a written answer. Leave out call recording.

**Why it is second (our judgement).** Its core comparison is already a public prompt, so it is easier to copy.

## Do these ideas share one mechanism?

**Mostly.** The shared idea is: find what the paper does *not* settle for this person, put that exact question to whoever can answer, and carry the answer to everyone affected.

- **One Notice, One Answer** fits fully.
- **Said vs Signed** fits the first two parts. The third applies only in group mode.
- **Which Paper Wins?** does not fit. A published rule has already answered, so nobody needs to be asked.

**Build only the first.**

## Six other concepts, including the ones we killed

| Concept | Verdict | Why | If the other side is silent? |
|---|---|---|---|
| **Which Paper Wins?** Checks a college's terms against the official rule above them | **Alive, later** | Good evidence: the regulator says several universities and colleges ["continue to ignore"](https://www.uniindia.com/national/education-ugc-fee-refund-policy/219102) its directives on refunds [opening part only]. But a chatbot with web search may manage a single check | You still know the rule, but the college may refuse to pay |
| **One Event, All My Papers** Shows what quitting a job triggers across your lease, loan and insurance | **Parked** | No figure found for how often papers clash. A first run in Gemini Notebook may look similar | Works; nobody else is needed |
| **Same Page** Both sides privately answer "what happens if" questions, then compare | **Killed as a product** | [HelloPrenup](https://helloprenup.com/how-it-works/) does something close [vendor claim]. A landlord gains little by joining | No value |
| **Odd Clause Out** "Only 3 of 50 leases have this" | **Killed as a lead** | Common does not mean fair. No evidence found that such counts help people | Works, but the value is doubtful |
| **Does This Change Affect Me?** Watches a notice for changes | **Killed** | Free ChatGPT can already run [monitoring tasks](https://help.openai.com/en/articles/10291617-scheduled-tasks-in-chatgpt) [vendor claim] | Works |
| **What Happened Next** Users share real outcomes | **Killed for launch** | Empty on day one, with heavy legal and moderation work. The student-built [bribes.fyi](https://theprint.in/feature/bribes-fyi-anti-corruption-site-aryan-nishad/3018441/) shut down soon after going viral | Works only with many users |

## Infographics: calculate them, don't decorate

**A useful test: could the same picture be shown to someone else?** If yes, it is decoration. If it changes with the person's facts, it carries an insight.

Diagrams can help. Finnish civil servants answered questions on procurement terms **17% faster and 15% more accurately** with flowcharts and timelines ([Passera](https://acris.aalto.fi/ws/portalfiles/portal/9920876/JBTC_submission.pdf)). An expert drew those diagrams and most readers were graduates.

But three trials found people preferred infographics to plain text without learning more ([study](https://pubmed.ncbi.nlm.nih.gov/29269021/)) [abstract]. Interactivity often fails to beat a good static version too. Explorable AI lessons did not differ significantly from a static PDF among about 605 people ([preprint](https://arxiv.org/html/2507.21090v1)). So show the answer at once and make dragging optional.

Making infographics is not new either. Gemini Notebook already produces them as fixed images, and Google warns they may contain errors ([Google Help](https://support.google.com/gemininotebook/answer/16758265)) [vendor claim]. **Yours must be drawn by code, with a source line for every number.** We found no evidence that infographics bring users in or bring them back.

## The PDF agent: a doorway, not the idea

**Verdict: keep it as the way in.** Reading contracts, suggesting questions and citing sources is already advertised by [Adobe Acrobat](https://news.adobe.com/news/2025/02/acrobat-ai-assistant-contracts), and [FairPact AI](https://www.producthunt.com/posts/981051) offers scenarios and questions to ask [vendor claims].

- **Build one web app** for phone and laptop. On Android, an installed web app can [receive shared files](https://developer.chrome.com/docs/capabilities/web-apis/web-share-target). Test sharing a PDF from WhatsApp early, because we have not.
- **On iPhone, use an upload button.** Web apps there [cannot receive shares](https://bugs.webkit.org/show_bug.cgi?id=194593).
- **Avoid a floating agent over other apps.** Google Play [bars using its accessibility tools](https://support.google.com/googleplay/android-developer/answer/10964491?hl=en) for agents that plan and act on their own.
- **Do not promise "works offline on any phone".** We found no tested result for long PDFs on mid-range Indian phones.

## The head-to-head test to run

**None of this has been run.** The results would be your own original evidence, even if they go against you.

**Test 1: Will anyone reply? Do this first.** Send 20 real, polite, one-line questions about unclear notices to different offices. Ask whether the answer may be shared with all readers. Within 72 hours, count replies and permissions separately, because the lead needs a *shareable* answer.

**Test 2: Does the tool find the right lines?** Take ten public notices across three types. Ask 10 to 20 students to apply each one to the same cases, and record where they split. Then compare what these find, running each three times:

- *Plain prompt:* "Explain this notice and tell me what to do."
- *Strong prompt:* "Here are my facts. List every rule that applies, with its exact sentence. Calculate my result and date. List any line that gives two answers or none, show both readings, and draft one question to the office."
- *Your prototype.*

Use ChatGPT and Gemini with the same files. Count lines found, false alarms, wrong amounts, and answers that changed between runs.

**Test 3: Do people understand and know what to do?** Give different students the original notice, a well-written static page, a chatbot with the strong prompt, or the prototype. Score the correct result, date and next step. Do not score how much they liked it.

| If this happens | Then |
|---|---|
| Fewer than about 5 of 20 offices give a shareable answer | Drop the "official answer" claim. Switch to Said vs Signed or the student-body version |
| The strong prompt finds as many lines as the prototype | Stop claiming better detection. Keep only the issuer loop |
| The static page does as well as the prototype | Simplify the reader screen |
| Students rarely split on real notices | The problem is too small. Change the idea |

These cut-offs are our suggestions. Groups this small can show large differences only.

## A two-day build and a several-week build

Your deadline, team size and judging criteria are unknown to us. Ask the organisers for all three.

| | A day or two | Several weeks |
|---|---|---|
| **Notices** | One invented hostel notice, plus one job notice to show range | Ten public notices, three types |
| **Rules** | Typed and checked by hand | AI drafts, a person approves |
| **Must work live** | Two phones with different facts, one question, one ruling, only the affected phone updates | The same, with one real office on campus |
| **Picture** | One date strip | A strip or checklist for each type |
| **Access** | English web page, upload button | Hindi, spoken lines, Android sharing |
| **Evidence** | Ask 10 students to read one notice and count the split. Send the reply requests now | All three tests |
| **Leave out** | Automatic PDF reading, simulated readers, accounts | Simulated readers, unless they beat one strong prompt |
| **Honest claim** | "A working loop with an acted office" | "X of Y offices replied; here is where students split" |

**The lead stays the same for a short build.** In the longer build, the reply test decides. Switch to Said vs Signed if offices stay silent. Consider Which Paper Wins? if judges mainly reward documented Indian need, since the regulator has publicly described that problem.

## Conclusion

You asked why anyone would use this over ChatGPT. Not for a smarter reader, because better models will keep closing that gap. The answer is a different place to stand: between the person who is confused and the office that caused the confusion.

That moves the risk from AI to whether a busy clerk will tap one button. You can start finding out this week with 20 short messages, before writing any code.
