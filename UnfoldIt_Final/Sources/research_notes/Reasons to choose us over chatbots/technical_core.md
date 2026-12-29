# Technical core: from document to open points, to the right question, to an update for everyone affected

Checked 25 December 2026. Does not repeat `llm_document_failures.md`, `value_beyond_one_chat.md` or `prior_art_and_delivery.md`; those are named where used.

**Read level.** `[PART]` = full text obtained, abstract plus relevant passages and tables read. `[PAGE]` = page read through an automated extraction tool, so re-check quotes. `[SNIPPET]` = search result only. No paper was read cover to cover.
**Age flag.** `[OLD MODELS]` = models from 2025 or earlier.
**None of the numbers below come from Indian notices, and none come from our own app.** Nothing was built or tested for this note.

**Main conclusion**
1. **The loop itself is not new.** One company intranet product already groups unanswered questions by meaning, sends them to the policy owner, tells the people who asked, and flags answers whose source changed (MangoApps). Government tenders already answer one bidder's question for all bidders.
2. **What was not found** is the loop built on *rules and personal results* rather than on *questions and text answers*, for a public document whose readers and issuer share no system.
3. The proposed core is one shared object, the **open rule slot**: document version + clause + the condition the document leaves undecided. This is our design inference, not a proven method.
4. **A big risk is not AI accuracy but slow or missing official replies.** In a real WhatsApp deployment in Rajasthan, single expert replies took about 31 hours on average and agreed answers about 59 hours; by then workers had usually found answers elsewhere (section 6).

---


## 0. Feasibility verdict for each step

### Takeaway
Calculating, asking and updating are student-ready now. Extraction, matching and reply reading work only with a person confirming. Promise matching is promising but unmeasured for adverts.

### Cited Findings

| Step | Best method | Best number found (model, data) | Two days | Several weeks |
|---|---|---|---|---|
| Extract rules | Model drafts, person approves | Human-checked rules raised GPT-4.1 from 48 to 87 right of 100 on US tax cases ([2508.21051](https://arxiv.org/pdf/2508.21051v3), earlier notes) | One document, by hand | Yes, 2 to 3 document types |
| Find open points | Run cases through approved rules | Direct ambiguity detection: recall 0.605, Claude Sonnet 4.5, synthetic access rules ([2612.31243](https://arxiv.org/html/2612.31243)). No number for case-running on notices | Yes, in code | Yes |
| Promise to clause | Pair first, then judge each pair, with a "silent" label | F1 0.840 to 0.921, GPT-5.1, mostly planted policy conflicts ([CLASH](https://arxiv.org/pdf/2611.36774)); 0.83 macro-F1, Claude Haiku, 101 regulator pairs ([RegDivergence](https://arxiv.org/pdf/2608.28607), abstract only). **Neither tests adverts against contracts** | One prepared example | Yes, for one type such as coaching adverts |
| Choose question | Exact calculation over unknown facts | 66.5% correct against 17.1% for plain asking, GPT-5-nano, simulated legal cases ([2603.05909](https://arxiv.org/pdf/2603.05909)) | Yes, no AI | Yes |
| Same document | QR or hash, then text, then issuer, date and amounts must agree | 100% precision, 82.9% recall on archive scans, on the pairs used for tuning ([2610.32126](https://arxiv.org/html/2610.32126)) | QR only | Yes, with confirmation |
| Same question | Choose from the slot list, user confirms | Fine-tuned checker AUC 0.88 at best ([2611.40702](https://arxiv.org/pdf/2611.40702)) | Fixed list | Yes, with confirmation |
| Read reply | Tap first; closed checks; person approves | Macro-F1 84.6 to 84.9, Gemini 3 Flash and a tuned 4B model, English earnings calls ([2601.09142](https://arxiv.org/html/2601.09142v2)) | Tap only | English yes; Hinglish draft only |
| Change the rule | Person approves an old-versus-new line | 50.3% exact when automatic, German statutes ([NLLP 2025](https://aclanthology.org/2025.nllp-1.29.pdf)) | Yes, by tap | Yes, never automatic |
| Update affected people | Stored dependencies and versions | Exact by design; no benchmark needed | Yes | Yes |

### Inferences
- The two-day and several-week verdicts are our judgement, not measured.

### Gaps
- No number in this table comes from Indian notices.

---
## 1. Detecting what a document leaves unanswered for this person

### Takeaway
Do not ask a model "what is missing?". Run a fixed list of cases through human-checked rules and see which come back undecided. Measured results show models either miss gaps or raise too many. Two different gaps must be kept apart: **the reader has not told us a fact** (ask the reader) and **the document does not say** (ask the issuer).

### Cited Findings
- **Refusing when the text is insufficient (RefusalBench, October 2025, 30+ models).** Best refusal accuracy on a single document: 73.0% (Claude Sonnet 4). On several documents: best 47.4% (DeepSeek-R1), with Claude Sonnet 4 falling to 36.1%. GPT-4o caught most flawed cases but refused over 60% of *answerable* questions. More reasoning gave under 1 point of improvement for Claude Sonnet 4. Simply missing information was the easiest type; mismatched detail level was the hardest `[PART]` `[OLD MODELS]` — [arXiv 2510.10390](https://arxiv.org/pdf/2510.10390)
- **Ambiguous rules slip through in 2026 too.** With Claude Sonnet 4.5 as detector on 2,360 synthetic access rules, recall for ambiguous rules was 0.605: 287 of 1,015 went straight to translation. Human labellers agreed only 67.9% of the time on what is ambiguous `[PAGE]` — [arXiv 2612.31243](https://arxiv.org/html/2612.31243)
  - Guessing silently mistranslated 44.3% of the policies. Offering the distinct readings for someone to choose cut this to 12.1%. This supports "show both readings", not "write an open question".
- **ConRAP (2024)** finds ambiguous contract sentences, writes questions, then searches the whole document and drops questions already answered. Precision rose from 0.54 to 0.64 with that search step; recall 0.97. In a review of 100 sentences, 70% of the 250 ChatGPT-written questions were judged useful `[PAGE]` `[OLD MODELS: GPT-3.5]` — [arXiv 2403.08053](https://arxiv.org/html/2403.08053v1)
- **Many apparent gaps are search failures.** In a production support system, 76% of facts missing from what the bot retrieved were already in the documents. At most 24% were real gaps `[PART]` — [AskALCF, November 2026](https://arxiv.org/pdf/2611.15700)
- TCS Research labelled 11,000 paragraphs in 240 policy documents into five types of possible misreading, with F1 around 0.89 to 0.96. The labels were first made by the framework, and one type is simply "legal terminology", so this shows labels can be learned, not that readers are really confused `[PART]` — [LREC 2026](https://aclanthology.org/2026.lrec-1.651.pdf)
- **Promise-to-clause matching.** No benchmark of adverts or sales promises against contracts was found in 1 new search, matching the earlier notes. In CLAUSE (planted contract errors), Gemini 2.5 Flash found about 90% or more of the planted errors, but precision was near 49% on one set and 27 to 36% on the other `[PART]` `[OLD MODELS]` — [arXiv 2511.00340](https://arxiv.org/pdf/2511.00340v2)
- From earlier notes (not repeated): InsufficiencyBench over-asking, DELTA case-based ambiguity testing, CLASH pair-then-judge.

### Inferences
- **Recommended method**
  1. Extract rules as rows: *condition, value, result, clause quote*.
  2. A person approves the rows.
  3. Generate cases: every combination of the few facts the rules use, plus values either side of each date or limit.
  4. Run the cases in code. Each returns **settled**, **conflict** (two rows give different results) or **silent** (no row applies).
  5. Before calling a point open, search the entire document again for an answer, as ConRAP does.
- "Said vs Signed" fits the same engine. A promise is one more row, marked *source: told*. Matching it to a clause gives supported, contradicted, weaker or silent. The last three become open points.
- "Settled" must mean "the approved rules give one result", never "legally certain".

### Gaps
- No 2026 frontier-model figure was found for unanswerable-question detection on consumer notices (1 search).
- No accuracy figure for Indian notices or Hindi documents.

---

## 2. Choosing the single most useful question

### Takeaway
Calculate which unknown would change the result, and ask only that. Research supports structured selection over prompting, but on tool calls and exam-style cases with simulated users. For a small rule set this can be computed exactly, with no AI.

### Cited Findings
- **SAGE-Agent (ACL Findings 2026, Maryland and Adobe)** scores questions by expected value of perfect information. It covered 7 to 39% more on ambiguous tasks and asked 1.5 to 2.7 times fewer questions than its baselines. Models: GPT-4o and Qwen2.5-14B. The unknowns were tool settings, not document rules `[PART]` `[OLD MODELS]` — [ACL Findings 2026](https://aclanthology.org/2026.findings-acl.2028.pdf)
- **InfoGatherer (March 2026)** combines documents with follow-up questions. Legal cases with GPT-5-nano: 66.5% correct, against 17.1% when the model simply decides when to ask, and 32.8% for an information-gain prompting method. With Qwen3 32B the gap to that method shrank to 64.3% against 60.8%. **Simulated users, bar-exam and medical-exam cases** `[PART]` — [arXiv 2603.05909](https://arxiv.org/pdf/2603.05909)
- **Reducing questions has a cost.** AskALCF's largest prompt fault was asking when evidence was already enough. Fixing it also increased cases where the bot should have asked but did not `[PART]` — [arXiv 2611.15700](https://arxiv.org/pdf/2611.15700)
- People may not know a fact. One 2025 paper advises easy forms such as "above or below X?" instead of an exact figure `[SNIPPET]` — [GEM 2025](https://preview.aclanthology.org/corrections-2025-08/2025.gem-1.15.pdf)
- One search for ranking rule ambiguities by how many cases they affect found no method. A vendor post describes 96 ambiguities among 47 rules, showing why ranking matters `[SNIPPET]` — [Progress](https://www.progress.com/blogs/more-examples-of-accounting-for-uncertainty-in-rule-modeling)

### Inferences
- **To the reader:** ask a fact only if at least two of its possible values give different results. Among those, choose the one that splits the remaining results best. If no fact changes the result, ask nothing.
- **To the issuer:** rank open slots by *readers whose result changes × what is at stake (rupees or a lost deadline) × urgency*. Send one question with two or three readings as tap options plus "none of these". This ranking is our proposal; weights need testing.
- **Worked example, checked against the circular's text** `[PART]` — [HSNC University, 18 June 2024](https://kccollege.edu.in/wp-content/uploads/2024/06/CIRCULAR-Fee-Refund-Policy-2024-25.pdf). Own arithmetic on an ₹80,000 fee:
  - Up to 30 September: ₹80,000 by paragraph and table. **Settled; the open line does not matter.**
  - 1 to 15 October: ₹79,000 by the paragraph (₹1,000 deducted), ₹80,000 by the table.
  - 16 to 31 October: ₹79,000 by the paragraph, ₹72,000 by the table (90%).
  - 1 December: no row covers it (one ends 30 November, the next says "After 1st December"). A real silent case.
  - **Fair reading:** the table is introduced for admission schedules running past 31 October, so an official may say there is no conflict and the paragraph applies. Yet the table prints 31 October as its own last date. Call it "unclear", not "wrong".
- This is a clear difference from a chatbot, which tends to ask whether or not the answer matters.

### Gaps
- No study was found of issuer-directed question ranking, or with real users on notices.

---

## 3. Recognising the same document and the same question

### Takeaway
Matching free-text questions to each other is risky. Matching each question to a short approved list of slots for *that* document is much safer. A wrong merge sends someone a wrong official-looking answer, so aim for very high precision and send doubtful cases to a person.

### Cited Findings
**Same question**
- On public benchmarks, a loose similarity cut-off gave a wrong answer on 11 to 34% of requests. A ready-made checking model helped little; fine-tuning on the local data raised its ranking quality (AUC) from 0.72 to 0.88 and from 0.60 to 0.71. **The authors warn these error rates are overstated, because many "wrong" labels were themselves wrong** `[PART]` — [arXiv 2611.40702, November 2026](https://arxiv.org/pdf/2611.40702)
- An older system reached precision 0.72, against 0.52 for a common open-source tool `[SNIPPET]` `[OLD]` — [MeanCache](https://arxiv.org/pdf/2403.02694)
- vCache learns a separate cut-off for each stored item, with an error limit the user sets `[SNIPPET]` — [arXiv 2502.03771](https://arxiv.org/html/2502.03771v5)
- Repeat questions are common in courses: 25.6% of posts in one class were duplicates, and suggesting similar posts cut duplicates by 40% `[SNIPPET]` — [PARQR, 2019](https://arxiv.org/pdf/1909.02043)

**Same document**
- For scanned pages, a three-part method (image embedding for ten candidates, then point matching, then text similarity) reached **100% precision, 82.9% recall** on 1,472 hand-checked pairs. **Those pairs were also used to choose the thresholds, and they are archive scans, not phone photos**, so expect worse. It says ordinary image hashes miss rescans because of noise and distortion `[PAGE]` — [arXiv 2610.32126, October 2026](https://arxiv.org/html/2610.32126)
  - **Trap:** it deliberately counts the same form filled in for two different orders as a duplicate. For us, last year's circular on the same template must *not* match.
- MinHash on clean text: precision 0.929, recall 0.902 `[SNIPPET]` — [RETSim paper](https://arxiv.org/pdf/2311.17264)

### Inferences
- **Document matching:** (1) identical file hash or a QR code; (2) OCR text similarity to find candidates; (3) *hard checks that must agree*: issuer, reference number, date, session and every amount; (4) if any differ, treat as a possible new version and ask. QR on the published copy avoids the problem entirely.
- **Question matching:** the model picks from the document's slot list or answers "none of these". Then show the person: "Is this your question?" One tap is a cheap precision check.
- **Near-misses matter more than paraphrases:** "refund before 31 October" and "refund after 31 October" look alike but need different answers. The slot key should contain the condition value.
- To claim a wrong-merge rate under 5% with 95% confidence, you need about 60 tested merges with zero errors.

### Gaps
- No benchmark of phone photos of the same paper notice was found (1 search).
- No benchmark for "same policy question, different condition" was found (1 search).

---

## 4. Turning a free-text reply into a rule change

### Takeaway
Avoid the hard problem: get a tap, not a paragraph. When a letter or email does arrive, a model can sort clear answers from evasions fairly well, but "partly answered" is the weak class. It should draft the change, and a person must approve it.

### Cited Findings
**Detecting non-answers and partial answers**
- **EvasionBench (2026)**, 1,000 earnings-call answers, macro-F1: Gemini 3 Flash 84.6, Claude Opus 4.5 84.4, GPT-5.2 80.9, a fine-tuned 4B model 84.9. Fully evasive answers were easiest (about 91 to 92). **Partial answers scored 76 to 80, the lowest class for three of the four models** (GPT-5.2's lowest was direct answers, 75.4 against 76.1) `[PAGE]` — [arXiv 2601.09142](https://arxiv.org/html/2601.09142v2)
- **SemEval-2026 Task 6**, US political interviews, 41 teams: best 0.89, second 0.85 macro-F1 (GPT-5.2) on 237 items. The second-placed system reached only 0.73 on its development set with another model. **55% of its development errors treated a vague reply as a clear commitment**, the dangerous direction for us `[PART]` — [arXiv 2607.20439](https://arxiv.org/pdf/2607.20439)

**Writing the change into the rules**
- **Applying amendments to German statutes with a language model:** 93 to 99% text similarity, but only **50.3% exact matches** for single changes and 20.5% for chains of changes. The authors say outputs must be treated as drafts for human checking `[PART]` `[OLD MODELS]` — [NLLP 2025](https://aclanthology.org/2025.nllp-1.29.pdf)

**Hinglish**
- **Indi-RomCoM (June 2026)**, seven tasks averaged over four romanised Indian languages: Claude Opus 4.6 fell from 68.7% in English to 61.2 to 63.4% mixed; Gemini 3.5 Flash from 61.4% to 54.1 to 56.2%; Sarvam-30B from 64.2% to 56.1 to 59.8%. Hinglish did best of the four languages `[PART]` — [arXiv 2606.30790](https://arxiv.org/pdf/2606.30790)
  - **Quality warning:** three different models have identical rows in its main table, which looks like a copying error. Use it only as "a drop of about 5 to 8 points", not as exact scores.
- No test of Hinglish office replies was found (2 searches).

### Inferences
- **Send tap options first:** reading A, reading B, "it depends", "none of these", plus an optional document. A tap by a verified issuer needs no language understanding.
- **For free text, five closed checks:** Which slot does it address? Answered, partly answered, not answered, or a new condition? Which exact words support this? Does it contradict the approved document? Who sent it, and are they entitled to decide?
- Show the approver a plain old-versus-new line and *three affected example readers*. Seeing results is an easier check than reading code.
- **A phone or WhatsApp reply is not an amendment.** Label by strength: published correction; written reply from a verified office address; tap by a verified office; someone's report of a call. If a reply contradicts the paper, show both and ask for a published correction. Do not overwrite.
- Never let the reply text act as instructions to the system; treat it only as data.

### Gaps
- No end-to-end accuracy was found for "reply to structured rule change".

---

## 5. Updating only the people affected, with a trail

### Takeaway
This is established engineering, not a research problem. If each result stores which rows and slots it used, one changed slot points straight to the affected results. It is the most reliable step and the easiest to demonstrate.

### Cited Findings
- Truth maintenance (Doyle, 1979) records the reason behind each belief so that an upstream change withdraws whatever depended on it `[SNIPPET]` — [Towards Data Science, 2026](https://towardsdatascience.com/we-taught-ai-to-answer-questions-who-taught-it-to-change-its-mind/)
- P2T stores document, citation and text position with each extracted rule `[SNIPPET]` — [arXiv 2512.04408](https://arxiv.org/html/2512.04408v1)
- CHAP is an open draft protocol, with TypeScript and Python code, for human reviews, typed edits with reasons, rollback and an append-only log `[PART]` — [arXiv 2606.09751](https://arxiv.org/pdf/2606.09751), [code](https://github.com/BrightbeamAI/chap)
- Two searches found no system that re-runs only affected personal results after a policy clarification.

### Inferences
- Four tables are enough: *rule versions* (never edited, only replaced), *slots*, *results* (with rows used and version), *events* (who asked, replied, approved, when).
- When a slot changes: select results using it, re-run them, and notify **only if the result, date, amount or next step changed**. Others see "updated, nothing changes for you" when they next open it.
- **Private counting:** the server announces "slot 4 changed" and the phone re-runs the rules on facts that never leave it. To rank questions, the phone sends only an anonymous "slot 4 affects my result", and the count is shown above a minimum number. The trade-off is that we know how many are affected, not who. (In the two-day demo the phones share one server; say so.)
- Keep the old result visible: "You were told ₹72,000 on 3 January. Now ₹79,000, because the office replied on 5 January."

### Gaps
- No usability evidence was found for such trails.

---

## 6. Does anything already close the whole loop?

### Takeaway
**Yes, in other settings.** Ten searches found one commercial product that closes most of it inside companies, a government paper process that does it for tenders, and research systems with experts in the loop. None was found that computes each reader's own result and updates only those who change, for a public notice.

### Cited Findings

| Prior work | What it already does | What it does not do |
|---|---|---|
| **[MangoApps Ask AI](https://hq.onemango.com/help/ask_ai_app_faq)** `[PAGE]` (vendor help page): **closest** | Groups 30 days of unanswered questions "by meaning"; assigns each group to an owner, using the policy chapter's owner where that is the nearest source; publishes the answer; tells people who asked "A question you asked Ask AI now has an answer"; warns when a source behind an earlier answer changes | Inside one organisation, for staff. Answers are text. No undecided-case testing or per-person result from the document's rules is described. **It weakens any claim that "ask once, tell everyone" is new** |
| **Tender clarifications (India)** | An earlier edition of an official manual says copies of the query and the clarification go to all prospective bidders who received the documents, and that changes need a formal correction, not just minutes `[SNIPPET]` — [Manual for Procurement of Goods](https://iip-in.com/uploads/News1/Pdf/Manual%20for%20Procurement%20of%20Goods.pdf) (2022 copy; exact edition and page not confirmed), [example: SIDBI](https://www.sidbi.in/uploads/tenders/Response%20to%20Pre%20Bid%20Queries_GeM-Bidding-Corr-7290136-6.pdf) | Manual, PDF tables, no personal effect. **Useful as proof that the principle is accepted in Indian government** |
| **[CHAP](https://arxiv.org/pdf/2606.09751)** `[PART]` | Worked example almost identical to our step: the policy does not say, the bot sends HR a question with tap options and a deadline, and the answer enters the knowledge base | A protocol example, not a deployed study. No reader matching or recalculation |
| **[CataractBot](https://arxiv.org/html/2402.04620)** `[PAGE]`, Bengaluru, 49 patients and attendants | Expert corrects; asker gets the correction; approved answers are added nightly for later askers. Accurate-and-complete answers rose 9.9% (medical) and 22.9% (logistical) between weeks 1 and 6; the cause was not isolated | Average wait for checking about 163 minutes. No rule changes |
| **[ASHABot](https://arxiv.org/pdf/2409.10913)** `[PART]`, Rajasthan, 20 health workers, Hindi | Unanswered questions go to several nurses; a consensus goes back | See the warning below |
| **[AskALCF](https://arxiv.org/pdf/2611.15700)** `[PART]` | Finds documentation gaps from 2,174 real support turns, merges messages into 1,512 standard questions | Text answers. No generated fix had yet been merged into the live system |
| [QueryQuilt](https://arxiv.org/abs/2512.22404) `[ABSTRACT]` | Finds common gaps from student chats, for instructors. 100% was on *simulated* students | Reports to the teacher only |
| Smith.ai, Referrizer, Adobe | Surface unanswered questions, save the staff answer `[SNIPPET]` — [Smith.ai](https://smith.ai/blog/self-healing-faqs-ai-receptionist), [Referrizer](https://support.referrizer.com/article/what-if-ai-assistant-does-not-know-the-right-answer) | Earlier askers not described as told |

**The most important warning: ASHABot's real deployment** `[PART]` — [arXiv 2409.10913](https://arxiv.org/pdf/2409.10913)
- The bot could not answer 16.4% of questions, and in 92.8% of those cases no *consensus* answer came. **This is not a no-reply rate:** three nurses had to agree, and questions drew only 2.28 replies on average.
- One reply took about 31 hours on average; consensus answers arrived after about 59 hours. By then workers "typically had already found answers elsewhere".
- Reasons: lack of time, lack of knowledge, and **concern about accountability**. It needed three nurses to agree, which we would not.

**Useful open source:** Microsoft's [BYOeB](https://github.com/microsoft/byoeb) is an expert-in-the-loop WhatsApp bot framework, and ASHABot was built on it `[SNIPPET for the repository]`. It could save weeks later, but do not adopt it for a two-day demo.

**Searches run (10):** knowledge-gap detection; self-improving FAQ; tender queries; notify all askers; course forums; Indian exam cells; expert-in-the-loop reuse; policy-owner clarification; ask-once public notices; employee policy assistants.

### Inferences
- **Do not claim** "first to ask once and answer everyone". A judge can disprove it.
- **Defensible claim:** "We did not find a system that turns a public notice into checkable rules, shows which readers' results depend on an unsettled line, asks the issuer that one line, and recalculates only those readers."
- **Why not a chatbot:** ChatGPT or Gemini can find an ambiguity and draft an email. A private chat does not hold an issuer-approved shared state for the document, count whose result depends on it, or recalculate other people's results.
- **Design for no reply.** Always give: the safer action under both readings, a dated record that the question was asked, and a deadline after which the app says "still unsettled". Use tap answers, one named owner and one question at a time.

### Gaps
- MangoApps was read from its help page only; not used or tested. Other intranet vendors may do the same.
- Indian products not indexed in English may be missed. Patents were not searched systematically; [one patent](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/12001801) covers dynamic question-answer databases `[SNIPPET]`.

---

## 7. Which step is the most defensible innovation?

### Takeaway
The **open rule slot with reader-weighted asking and selective recalculation** (steps 2 and 5 joined through step 1). Each ingredient exists. The combination was not found, and it can be shown live.

### Inferences

**How one object joins the steps**

| Step | Without slots | With slots |
|---|---|---|
| Find gaps | "What is unclear?" prompt | Cases that return conflict or silent |
| Choose question | Model's opinion | The slot that changes most readers' results |
| Same question? | Compare free text | Same slot key |
| Reply | Another paragraph | A proposed value for the slot |
| Update | Re-read everything | Re-run results that used the slot |

**Weak points, stated plainly**
- Everything depends on the rule rows being right. Limit to two or three document types and have a person approve every row.
- Slots suit dates, fees, eligibility and documents required. They do not suit "good conduct" or "at the discretion of the principal". Show those as "decided by the office".
- It is copyable. The protection would come from issuer relationships, approved rules and a published test set, not from the algorithm.
- "Said vs Signed" is the second novel use: a promise becomes a slot the other side must confirm. No consumer rival was found in the earlier 5 searches. The evidence for its accuracy is thinner.

---

## 8. Architecture, cost and evaluation

### Takeaway
Use AI at the edges (reading, matching, drafting) and ordinary code in the middle (results, choosing questions, updates). Running cost is small; human approval time is the real cost.

### Cited Findings
- Gemini API standard prices per million tokens: 3.5 Flash-Lite $0.30 in, $2.50 out; 3.8 Flash $0.75 in, $3.75 out until 31 December 2026, then **$1.50 in, $7.50 out**. Both have a free tier, but **Google may use free-tier Flash data to improve its products** `[PAGE]` — [Google](https://aistudio.google.com/docs/pricing)
- Scan reading: about ₹0.50 a page at Sarvam (earlier notes, `prior_art_and_delivery.md`).

### Inferences

**Running cost, own arithmetic.** Assume a 10-page notice with ten checks of 10,000 input tokens each and 20,000 output tokens in total. That is about $0.08 on 3.5 Flash-Lite, or about $0.30 on 3.8 Flash at January 2027 prices, once per document, not per reader. Each reader's result runs in code at almost no cost. Extra tries, message fees and hosting are excluded.

**Components**

| Part | Simple choice | AI? |
|---|---|---|
| Read scan | Cloud OCR or a multimodal model; show the source line | Yes |
| Extract rows | Model with a fixed JSON form, run twice, mark differences | Yes |
| Approve rows | One review screen | Person |
| Results and cases | Small Python or TypeScript evaluator with yes / no / unknown | No |
| Choose question | Loop over values, count changed results | No |
| Match question | Model picks a slot or "none"; user confirms | Yes |
| Reply | Signed link with tap options; free text goes to review | Mostly no |
| Store and update | PostgreSQL or SQLite, live update by Supabase or WebSocket | No |
| Send | Email link first; WhatsApp by a user-pressed share link | No |

Avoid a graph database, multi-agent framework, vector database, fine-tuning or a logic solver at this stage. A few hundred slots need none of them.

**Two-day demo**
- Use *one* real document, the HSNC refund circular, with hand-checked rows and one known open slot.
- Build for real: evaluator, question choice, two phones with different dates, issuer tap page, live recalculation, before-and-after trail.
- Prepare by hand and *say so*: rule rows, reader profiles, the issuer (a teammate, labelled "simulated office").
- One live AI moment: photograph the notice, extract rows, compare with the approved ones. Have a saved result ready.
- One "Said vs Signed" item: an advert line becomes a "not in the paper" slot.
- The strongest moment: three phones, one reply, **two go from "unsettled" to one amount and one correctly stays the same** (withdrawal dates 10 October, 20 October and 20 September).
- Do not auto-send anything to a real authority in the demo.

**Several weeks**
1. Weeks 1 to 2: 20 to 30 public fee-refund and scholarship notices; row form; review screen; test set.
2. Weeks 3 to 4: case generation, document matching with hard checks, slot matching, reply checks in English, Hindi and Hinglish.
3. Weeks 5 to 6: one willing college office or student society; measure reply rate and time. This is the test that matters most.
4. Later: WhatsApp channel, on-phone recalculation, promise matching for coaching adverts.

**Evaluation plan**

| Step | Metric | Test | Suggested bar (our choice) |
|---|---|---|---|
| Extraction | Rows fully right, including date and amount | 20 notices, two checkers | Report it; person fixes the rest |
| Open points | Recall and false alarms per notice | 40 planted gaps plus clean notices | Beat the strong prompt |
| Question to reader | Share of questions that could change the result | 100 cases | 100% by design; also count needed questions missed |
| Same question | **Wrong-merge rate** | 150 pairs, half near-misses, giving 60 or more merges | 0 wrong in 60 merges |
| Same document | False matches between years or versions | 20 notices, 3 photos each, plus last year's version | 0 false matches |
| Reply | Recall on non-answers and partial answers | 60 written replies, a third Hinglish | Over 95% of non-answers caught |
| Update | **Wrong updates and missed updates** | Compare with a full re-run | 0 difference |
| Whole loop | Reply rate, median hours, share of readers whose result was corrected | One real office | Report honestly |

**Baseline that must be run:** ChatGPT and Gemini with one plain and one *strong* prompt, three runs each, same notices. If the strong prompt finds the open points equally well, stop claiming better detection and rest the pitch on the shared state and updates.

### Gaps
- Nothing here was built or measured by us.
- No figure exists for how often Indian offices would reply to a tap link.

---

## 9. What is unreliable today (summary)

### Takeaway
Reliable: calculating, storing, updating, clear evasions, exact file matches. Unreliable: open-ended gap finding, partial replies, applying amendments automatically, and getting a human to answer.

### Inferences

| Unreliable | Evidence | Safeguard |
|---|---|---|
| "Tell me what is missing" | 60.5% recall on ambiguous rules; over 60% needless refusals by GPT-4o | Case list plus search again |
| Partial replies | F1 76 to 80; vague taken as clear | Tap options; person approves |
| Automatic rule edits | 50.3% exact | Draft only |
| Matching similar questions | 11 to 34% wrong at loose cut-offs (overstated) | Slot list plus confirm |
| Same template, new year | Matching methods merge templates | Date and reference must agree |
| Hinglish | About 5 to 8 points lower for mixed text averaged over four languages; Hinglish was the best of them | Repeat back for confirmation |
| Issuer replies | About 31 hours for one reply, 59 for an agreed one (ASHABot); about 163 minutes with a named expert and escalation (CataractBot) | Named owner, tap answer, safe action under both readings |

### Gaps
- Transfer of these figures to Indian notices is an assumption throughout.
