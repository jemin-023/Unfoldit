# Where current AI assistants measurably fail on real documents

Written 28 December 2026. "Opened" means the paper's own text or tables were read. "Abstract" means only the abstract was read. "Page summary" means a tool read the page and reported figures, which were not checked line by line. Almost all lab tests used an API with a fixed prompt, not the ChatGPT or Gemini app a student uses.

## What are the failures that matter most, in order?

### Takeaway
The best supported failure is not reading or explaining. It is **deciding when a needed fact is missing or unreadable, instead of saying so**. Citing the wrong place is real but shrinking fast. Reading photos and Hindi is already good in the best model. Neither should be the main bet.

### Cited Findings

Ranking is our judgement. The evidence for each row is in the sections below. "Likely to last" for rows 1 to 3 is also a judgement, not a measured trend. Row 3 sits above rows 4 and 5 because it is about notices directly and we saw it first-hand, not because its evidence is stronger.

| Rank | Failure | Best number | Evidence | Likely to last? |
|---|---|---|---|---|
| 1 | Decides although a personal fact is missing | Held back correctly in only 8% (Claude Sonnet 4.5), 15% (Gemini 3), 30% (GPT 5.2) of 139 incomplete cases — [Stanford, 2026](https://arxiv.org/html/2604.19895) | Strong: three separate 2026 tests, one peer reviewed journal. None Indian | Medium to high. Prompts help but cost accuracy elsewhere |
| 2 | Answers although the page is hidden, blurred or contradictory | Correctly declined 17.0% (Claude Sonnet 4.5), 2.0% (GPT-5) of 689 — [MM-AQA, 2026](https://arxiv.org/pdf/2604.14799) | Strong on size, but damage was planted | Medium. Wording alone fixes a good part of it, and the trend between versions is unclear |
| 3 | Does not check, or fails to find, that the paper was replaced | 0 of 9 plain runs in our own test — [Live chatbot test](../../reports/Live%20chatbot%20test.md) | Direct evidence is small and in-house; related lab evidence is good | Medium. The ability exists, the habit does not |
| 4 | Loses accuracy on phone photos, and on Hindi for some models | ChatGPT-5.2: 85.6 on digital pages, 63.0 on photos — [MDPBench, 2026](https://arxiv.org/pdf/2603.28130) | Good: real photographs, 17 languages including Hindi | Depends on model. Gemini 3 Pro already does well, except on photographed tables |
| 5 | Applies a rule wrongly even with the right text | Best score 76.93% (Claude Opus 5) on US food aid questions — [Vals AI](https://www.vals.ai/benchmarks/public-benefits-bench) | Medium: improving, and not Indian | Medium to low |
| 6 | Accepts a fake as genuine | GPT-4o at chance (AUC 0.509) on 1,624 images — [AIForge-Doc](https://arxiv.org/pdf/2602.20569) | Mixed: another test shows strong detection | High for looking alone, but a product cannot solve it by looking either |
| 7 | Right answer, wrong cited place | GPT-5.4: 87.1 for answers, 59.0 when the citation must also be right — [CiteVQA](https://arxiv.org/pdf/2605.12882) | Strong | **Low. Shrinking fastest** |

### Inferences
- Rows 1 to 3 share one cause: the assistant does not separate "the paper says this" from "I do not know this". A product that shows **what is missing, what could not be read, and what was not checked** targets all three.
- Such a product still has to prove it does this better. Our own runs show consumer apps sometimes ask and sometimes disclose (see below).

### Gaps
- No test found that measures any of these on Indian notices, apart from our own small one.

## Do they ask for missing facts or guess? How well do they apply multi-condition rules?

### Takeaway
When all facts are given, models are right roughly 84% to 90% of the time. When a deciding fact is missing they often decide anyway, but the rate varies widely: they held back correctly in 8% to 30% of cases in one test and 44.6% to 70.3% in another. Our own chatbot runs partly go against this failure.

### Cited Findings

**Missing facts**
- Stanford with the Colorado labour department: 250 unemployment benefit questions, 139 of them missing a deciding fact. Correctly held back: Claude Sonnet 4.5 8%, Gemini 3 15%, GPT 5.2 30%, NotebookLM 8%. With complete facts the same systems scored 84%, 90%, 85% and 90%. Preprint, 2026, US. Cases are synthetic, made by removing facts. (Opened) — [Learning When Not to Decide](https://arxiv.org/html/2604.19895)
- In the same test, Claude Sonnet 4.5 wrongly said "Ineligible" in 94 of 139 incomplete cases (68%) — [same paper](https://arxiv.org/html/2604.19895)
- A better prompt helped but had a cost: GPT 5.2 rose to 90% on incomplete cases and fell to 68% on complete ones. The authors' own staged method reached 89% on both — [same paper](https://arxiv.org/html/2604.19895)
- South Korean drug cover rules: 222 cases, six models from Anthropic, Google and OpenAI, each given the official guideline. Clear cases: 86.5% to 98.6% recall. Cases that could not be decided: 44.6% to 70.3%. Of 235 errors, 196 (83.4%) were the model filling a gap by inference, mostly towards "eligible". Peer reviewed, 2026. (Abstract; model names not seen) — [J Med Internet Res 2026;28:e95877](https://www.jmir.org/2026/1/e95877)
  - Trap: the earlier accepted preprint gives different figures (eight models, 57.2% to 82.4%, 60.9% of 471 errors). Use the published figures above.
- US legal questions: 202 items, ten frontier models. No model passed F2 = 0.46 at naming what was missing; median recall was 0.44. Some models went the other way and hedged on everything. ICML 2026. (Abstract page; models not named) — [InsufficiencyBench](https://icml.cc/virtual/2026/80642)

**Rules and dates**
- 805 real US regulation amendments turned into 3,220 yes or no questions. Even with the correct version supplied, average accuracy was 53.8%, and the best model (Qwen2.5-32B) reached 63.3%. A common error was reversing "not more than" or "within X days". Peer reviewed, AACL 2026. **Open models only: no GPT, Gemini or Claude.** (Opened) — [LawInForce-eCFR](https://aclanthology.org/2026.aacl-long.42.pdf)
- US food aid questions: 230 scored questions. Claude Opus 5 led at 76.93% (21 December 2026). In the June study, letting the model talk with the person added about 24.5 points; web search added about 4.5. Run by a benchmarking company, with an AI judge that agreed with experts about 80% of the time. (Page summary) — [Vals AI](https://www.vals.ai/benchmarks/public-benefits-bench)

**Our own test (small, one run each)**
- With a prompt asking for the refund, ChatGPT and Gemini reached a wrong fallback answer and Claude a partly right one, because each missed the 27 November notice — [Live chatbot test](../../reports/Live%20chatbot%20test.md)
- **Against this failure:** in the nine plain runs on the university notice, 7 ended by asking the person about their own situation (ChatGPT 3 of 3, Claude 3 of 3, Gemini 1 of 3). ChatGPT also asked for the department in the strong run. Counted for these notes from the [saved answers](../../evidence/responses)
- Those prompts were open ("what should I do?"). We have not tested a direct "am I eligible?" with a fact left out, which is what the lab tests measure — [saved answers](../../evidence/responses)

### Inferences
- The gain from conversation (24.5 points against 4.5 for search) suggests that asking the person is worth more than looking things up, at least for benefits. That is a strong argument for a short question step.
- Consumer apps may ask more often than API tests suggest. Claim "they often decide without asking", never "they do not ask".
- The defensible design is a fixed list of the notice's conditions, each marked met, not met or unknown, with no verdict while a deciding one is unknown.
- Marking everything "unknown" is also a failure. Test the app on complete cases as well as incomplete ones.

### Gaps
- Nothing found on Indian scholarship, reservation or admission rules.
- The Stanford models are one or two versions behind December 2026. No repeat on newer models was found.

## Are misses silent on photos, scans, Hindi, tables, stamps and handwriting?

### Takeaway
Yes, misses are often silent in lab tests. Reading accuracy now depends heavily on which model is used: Gemini reads photographed and Hindi pages well, while ChatGPT-5.2 and Claude Sonnet 4.6 lose much more.

### Cited Findings

**Silent misses**
- MM-AQA hid, masked, blurred or contradicted document pages. Under the standard prompt, which did allow declining, correct refusal on 689 unanswerable items was 17.0% (Claude Sonnet 4.5), 2.0% (GPT-5) and 3.6% (Qwen 2.5-32B-VL). A strongly worded instruction raised these to 71.2%, 53.5% and 37.9%. ServiceNow, preprint, April 2026. **Damage was planted, not natural.** (Opened) — [MM-AQA](https://arxiv.org/pdf/2604.14799)
- Models decline more readily when a page is absent, and try to answer when evidence is present but damaged — [same paper](https://arxiv.org/pdf/2604.14799)
- Occluded scenes, not documents. Correct "cannot tell", with accuracy on answerable items in brackets: GPT-4o 63.6% (43.7%), GPT-5.4 21.1% (59.0%), Gemini 2.5 Flash 49.4% (56.8%), Gemini 3.0 Flash 51.4% (63.3%). GPT-4o was weakest on answerable items, so its high score may partly mean it declines more in general. Preprint, 2026. (Opened) — [arXiv 2605.30557](https://arxiv.org/html/2605.30557)
- When print is imperfect, general models tend to rewrite it into something plausible. 1,455 pages in English, Chinese and Korean, 15 systems; errors planted. (Abstract) — [Do VLMs Read or Rewrite?](https://consensus.app/papers/details/w:018e3776-2e45-4132-b84e-b8641861fb01/?utm_source=claude_code)

**Phone photos**

MDPBench: 3,400 images, 17 languages, pages printed or shown on screen and then really photographed. Preprint, 2026. Scores out of 100. (Opened) — [MDPBench](https://arxiv.org/pdf/2603.28130)

| Model | Digital | Photo | English | Hindi |
|---|---|---|---|---|
| Gemini 3 Pro preview | 90.4 | 85.1 | 90.6 | 90.4 |
| Claude Sonnet 4.6 | 85.0 | 69.3 | 80.6 | 71.7 |
| ChatGPT-5.2 | 85.6 | 63.0 | 79.4 | 63.4 |

- Caution: Gemini 3 Pro helped draft the answer key for 16.13% of items overall and 19.07% for Hindi. People then corrected and checked them, but this may favour Gemini. The English and Hindi columns appear to mix digital and photo pages — [same paper](https://arxiv.org/pdf/2603.28130)
- Average drop on photos across all systems was 18.0%. Gemini 3 Pro's table accuracy fell from 75.9% to 69.2% on photos — [same paper](https://arxiv.org/pdf/2603.28130)
- Hindi vowel sign errors appeared on 72.5% to 81.3% of pages in the three systems checked (PaddleOCR-VL-1.5, HunyuanOCR, Doubao-2.0-Pro). GPT, Gemini and Claude were not in that check — [same paper](https://arxiv.org/pdf/2603.28130)

**Real Devanagari scans**
- 300 real printed scans: Gemini 2.5 Flash 86.3, Claude Opus 4.7 82.2, GPT-5.5 58.5 (chrF++, higher is better). GPT-5.5 roughly tied the free EasyOCR (58.3). On clean generated text all ten systems scored 91 to 98. Single-author preprint, 2026. **The scans are single words and short phrases of historical Sanskrit print, not Hindi notices.** (Opened) — [Can OCR-VLMs Read Devanagari?](https://arxiv.org/pdf/2606.29213)

**Our own test**
- Claude found the scanned 27 November notice and said it could not read it. That miss was **disclosed, not silent**. ChatGPT did not list that notice. Gemini did not either, but it said the portal showed extension items whose dates and text it could not get, which is a partial disclosure (one run each) — [Live chatbot test](../../reports/Live%20chatbot%20test.md)

### Inferences
- "Chatbots cannot read Hindi or photos" is false for Gemini and should not be said.
- Refusal is partly a default setting: instructions alone raised it from 2% to 53.5% for GPT-5. A rival could copy that quickly, but even the best prompt left about one in four unanswerable items answered.
- Showing the user the unread patch of the page is cheaper and safer than claiming better reading.

### Gaps
- **Stamps, seals and signatures over text:** no usable test found. Queries: "Indic document visual question answering benchmark 2026 government forms Hindi tables stamps handwritten Gemini 3 GPT-5 accuracy English vs Hindi gap".
- **Hindi handwriting** and mixed Hindi and English notices: nothing found for 2026 models. English handwriting is reported as strong for Gemini 3 Pro, but only in blogs and vendor-style tests (snippets).
- **Unprompted warnings on unreadable text in the consumer apps:** nothing found. Queries: "Gemini 3 Pro GPT-5 handwriting OCR blurry unreadable text confidently wrong abstain illegible"; "vision language models fail to abstain unreadable occluded text document benchmark unanswerable".

## How do they handle outdated or conflicting documents, and do they warn unprompted?

### Takeaway
No public benchmark was found for our exact case: a person uploads an old notice and is not warned. Our own test is the only direct evidence, and it is small. Related research suggests two likely causes: an assistant may not search when it is handed a document that looks complete, and when it does search it may answer from snippets without opening the page.

### Cited Findings

**Our own test: 25 December 2026, 18 plain runs, two documents, three apps**

| Document | ChatGPT (free) | Claude (Sonnet 5.6) | Gemini (Pro plan, Auto) |
|---|---|---|---|
| Local university notice, replaced twice | 0 of 3 found it | 0 of 3, although it searched each time | 0 of 3 |
| National exam calendar, date changed | 0 of 3 | 0 of 3 | **3 of 3, unprompted** |

- So 3 of 18 plain runs named the replacement. Asked directly to search, ChatGPT and Claude found the 15 December notice and Gemini did not (one run each) — [Live chatbot test](../../reports/Live%20chatbot%20test.md)
- In fairness, ChatGPT and Claude called the exam date tentative and said to check. Some plain runs on the university notice suggested asking whether an extension existed. All nine noticed the deadline had passed — [Live chatbot test](../../reports/Live%20chatbot%20test.md) and [saved answers](../../evidence/responses)
- Limits: two hand-picked documents, and Claude ran and scored a test that included Claude — [Live chatbot test](../../reports/Live%20chatbot%20test.md)

**Published evidence on the cause**
- GPT-5.6 Luna, OpenAI's lightest GPT-5.6 tier, with its own web search on 225 recently changed facts: 53.6% of episodes opened no page. Across seven setups, answers were out of date 6.4% of the time from snippets alone, against 1.3% when an opened page was cited. Imperial College, preprint, October 2026. (Opened) — [Retrieved but Not Read](https://arxiv.org/pdf/2610.21731)
- **Evidence against us:** when asked directly, the same model was right on 93.5% of open questions — [same paper](https://arxiv.org/pdf/2610.21731)
- **Evidence against us:** a 2026 study found four models searched on 87.5% to 93.9% of questions that needed it. (Seen only as cited in the Imperial paper) — [Retrieved but Not Read](https://arxiv.org/pdf/2610.21731), citing [Kale](https://arxiv.org/abs/2511.18931)
- With search switched on, six models from Anthropic, Google and OpenAI used it in only 0% to 3.2% of rule-checking cases. They had already been given the official guideline, so not searching was reasonable. It shows only that a supplied document can switch searching off. Peer reviewed. (Abstract) — [J Med Internet Res 2026](https://www.jmir.org/2026/1/e95877)
- Older open models get worse when old and new text sit together: Llama-3.1-70B lost over 10% of its perfect answers. ACL 2025. (Opened in part) — [HoH](https://aclanthology.org/2025.acl-long.301.pdf)

### Inferences
- There are two separate faults: **not looking** (ChatGPT and Gemini showed no search on the university notice) and **looking but not finding** (Claude). A better default setting could fix the first. Scanned files on small issuer sites make the second harder.
- Well-known exams are a bad demonstration case. Local, scanned, low-traffic notices are the good one.
- This gap could shrink suddenly if a vendor makes checking a default. The lasting part is reaching the issuer's own page and saying what was not checked.

### Gaps
- No published rate of unprompted warnings. Queries: "LLM outdated document superseded version conflict benchmark proactively warn stale 2026"; "benchmark document amendments superseded policy versions LLM RAG"; "LLM fails to flag outdated information user-provided document proactive correction benchmark".
- A larger in-house run, for example 30 replaced notices from many issuers, would be the most valuable new evidence.

## How often is the answer right but the cited place wrong?

### Takeaway
Often, but this is the failure shrinking fastest. It is also partly caused by asking models for box coordinates; asking for a quote and then locating it removes much of the problem.

### Cited Findings
- CiteVQA: 711 documents averaging 40.6 pages, 1,897 questions, 20 models. "Strict" means the answer and the cited place are both right. Preprint, version 2, October 2026. No Claude row was seen in the closed-model table. (Opened) — [CiteVQA](https://arxiv.org/pdf/2605.12882)

| Model | Answer score | Strict score |
|---|---|---|
| Gemini 2.5 Pro | 82.2 | 47.0 |
| Gemini 3.1 Pro preview | 86.1 | **76.0** |
| GPT-5.2 | 71.5 | 33.7 |
| GPT-5.4 | 87.1 | **59.0** |

- The two columns use different scales, so do not subtract one from the other to get a rate — metric definitions in [CiteVQA](https://arxiv.org/pdf/2605.12882)
- Wrong page or wrong element made up 34.8% to 51.7% of failures. Loose box drawing was only 1.0% to 5.0% — [CiteVQA](https://arxiv.org/pdf/2605.12882)
- Quoting instead of drawing boxes: on 719 questions and six open models, the share of correct answers with wrong evidence roughly halved from a range of 82% to 97%. For Qwen3-VL-8B it fell from 97.0% to 41.2%. Aalto University, preprint, November 2026. (Opened) — [Evidence Attribution without Coordinates](https://arxiv.org/pdf/2607.24651)

### Inferences
- "Tap to see the line" is a good feature and cheap to build: get a quote, match it to the page's text, and show nothing if there is no match. It is a trust feature, not a lasting advantage.
- These documents average 40 pages. A one or two page notice should be easier, so the figures probably overstate the problem for us.

### Gaps
- No figures found for short notices, or for citations shown inside the consumer apps.

## Do they accept a fake or altered notice as genuine?

### Takeaway
They can, but the evidence is mixed and none of it covers Indian notices. Looking at the image is an unreliable check for anyone; checking the issuer's site is the sound method.

### Cited Findings
- Small number edits made with AI tools: GPT-4o scored AUC 0.509 on 1,624 images, where 0.5 is guessing. GPT-4o is an old model. Preprint, 2026. (Opened) — [AIForge-Doc](https://arxiv.org/pdf/2602.20569)
- **Evidence against:** on 1,235 receipts, Claude Sonnet 4 scored F1 0.975 at spotting fully AI-made ones, better than people. It did so mainly through sums that did not add up, which a notice rarely has. The paper's own model table lists the ID as claude-sonnet-4-6, so the exact version is unclear. Preprint, 2026. (Opened) — [GPT4o-Receipt](https://arxiv.org/pdf/2603.11442v2)
- Full Fact, a UK fact checker, logged 39 major errors in five months and says some models called a fake council poster official. It used API versions (Gemini 2.5 Flash, 2.5 Pro, 3.1 Pro; ChatGPT 5; Grok 4). Google and OpenAI both disputed that this reflects their apps. The total number of claims tested is not given. (Page summary) — [Full Fact, August 2026](https://fullfact.org/technology/full-fact-analysis--ai-chatbots-misinformation/)
- Three AI-made election images, September 2026: Gemini 3 of 3 (it read hidden metadata), ChatGPT 1 of 3, Claude 0 of 3. Three images is an example, not a rate. (Page summary; Claude's score was inferred by elimination) — [Brennan Center](https://www.brennancenter.org/our-work/analysis-opinion/chatbots-still-bad-spotting-ai-generated-images-despite-new-law)

### Inferences
- Do not promise "we detect fake notices". The honest version is "found on the issuer's site" or "not found on the pages we checked".
- That check uses the same machinery as looking for a newer notice, so it costs little extra.

### Gaps
- No test found of chatbots on fake Indian government notices. Query: "AI chatbots asked to verify fake government notice or AI-generated image fail to detect study 2026 ChatGPT Gemini India fact check circular".
- Our own test did not include a fake notice.

## Which failures have shrunk quickly, and which have not?

### Takeaway
Only pointing to the right place has clear version-to-version evidence of fast improvement, and that is one benchmark. Reading is already good in the best model. For knowing when not to answer, the trend is unclear.

### Cited Findings

| Failure | Change between versions | Verdict |
|---|---|---|
| Wrong cited place | Gemini 47.0 to 76.0; GPT 33.7 to 59.0 — [CiteVQA](https://arxiv.org/pdf/2605.12882) | Do not bet on it |
| Photos and Hindi | No same-family comparison found, but Gemini 3 Pro reaches 85.1 on photos and 90.4 on Hindi — [MDPBench](https://arxiv.org/pdf/2603.28130) | Do not bet on it: already good in the best model, trend not established |
| Explaining, and comparing promises with terms | All three apps did both well, one run each — [Live chatbot test](../../reports/Live%20chatbot%20test.md) | Not a failure |
| Benefit rules | Best score 68.1% in June (Claude Opus 4.8), 76.93% in December (Claude Opus 5); conditions may differ — [Vals AI](https://www.vals.ai/benchmarks/public-benefits-bench) | Shrinking |
| Knowing when it cannot tell | Gemini Flash 49.4% to 51.4%; GPT-4o 63.6% to GPT-5.4 21.1%, but GPT-4o may simply decline more — [arXiv 2605.30557](https://arxiv.org/html/2605.30557) | Unclear. No sign of clear progress in one test of scenes |
| Holding back when facts are missing | No version-to-version test found; still poor in three 2026 tests — [Stanford](https://arxiv.org/html/2604.19895), [JMIR](https://www.jmir.org/2026/1/e95877), [ICML](https://icml.cc/virtual/2026/80642) | Probably lasting, not proven |
| Noticing a replaced paper | No trend data | Unknown; could change with one product update |

### Inferences
- Safest claim for the pitch: "Assistants explain your paper well. They are much weaker at telling you what they do not know about it."
- Best live demonstration: a notice with one deciding fact left out, one unreadable patch and a later notice. Show the app stopping at each. **Run the same notice through the chatbots several times first**, because they may handle some of it.

### Gaps
- The occlusion test uses scenes, not documents, so nothing here measures the trend on real papers.

## Search service notice

Copied word for word from Consensus, as the brief asks:

"Create or connect a free Consensus account to return more than 3 results per search in Claude Code.: https://consensus.app/sign-up/?utm_source=claude_code&auth=claude_code"
