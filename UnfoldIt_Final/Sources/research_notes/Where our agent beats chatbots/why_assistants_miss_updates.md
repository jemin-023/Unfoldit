# Why ChatGPT, Gemini and Claude miss that a document has been superseded

As of 25 December 2026. Extends `llm_document_failures.md` and `chatbot_ceiling.md`; does not repeat them.

**Tags.** `[OWN TEST]` = the team's live run, 25 December 2026. `[CHECKED]` = I inspected the file or page source on 25 December 2026. `[READ]` = page or paper opened (automated extraction; relevant parts only, no paper read cover to cover). `[SNIPPET]` = search summary only. (vendor) = the company's own statement.

**Conflict of interest.** Claude wrote these notes and is one of the three apps tested.

**Short answer.** The misses form a chain, and no app failed at arithmetic:
1. The app did not question whether the uploaded paper was still current.
2. If it searched, it did not open the issuer's own list, unless told to.
3. The list shows three different notices under one identical, undated title.
4. The decisive notice is a picture with no text inside.
5. The answer was then computed from an incomplete chain of notices. Only Claude told the user a notice was unread.

**What this means for the pitch.** "We compute with code" does not fix the observed error. Code given the same wrong date also returns 0%. What fixes it is a forced procedure: open the issuer's list, account for every item, read the scans, and refuse a final answer while one item is unread.

## When do assistants decide to search, and do they over-trust the text in front of them?

### Takeaway
All three vendors leave the decision to the model, and none promises a currency check on an uploaded file. Measured search rates on identical prompts range from 14% to 83% between models. Research shows that stale text in the context pulls answers down, but no study found tests our exact case: a user uploads a superseded notice and does not mention it.

### Cited Findings

**What the team saw** `[OWN TEST]` — [live test report](../../reports/Live%20chatbot%20test.md)
- Delhi University (DU) notice, plain prompt: ChatGPT showed no search in 3 of 3 runs, and nor did Gemini. Gemini's run 2 said it had not searched. Claude searched in 3 of 3 and reported nothing later.
- **Searching is not a fixed trait of an app.** On the CMAT exam calendar the pattern flipped. Gemini gave the newer date 3 of 3 times. Claude showed no search and repeated the old date.
- In some runs ChatGPT and Gemini told the user to ask the office about a further extension. They raised the possibility but did not check it.

**What vendors say**
- **OpenAI:** ChatGPT "may search the web automatically when your question would benefit from current information". Users can select Web search by hand. It warns that results "can be incomplete, outdated, or incorrect" `[READ]` (vendor) — [OpenAI Help](https://help.openai.com/en/articles/9237897-chatgpt-search)
- **Google (API):** "The model analyzes the prompt and determines if a Google Search can improve the answer." No criteria are given `[READ]` (vendor) — [Gemini API docs](https://aistudio.google.com/docs/google-search)
- **Anthropic (API):** lists "Analysis of content already provided in the conversation" among cases answered **without** searching. It also lists information about organisations "that might have changed" as a reason **to** search. An uploaded notice fits both. Search is steerable through the system prompt `[READ]` (vendor) — [Claude web search docs](https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-search-tool)
  - This describes Claude's API only. Do not use it to explain ChatGPT or Gemini.

**Measured search behaviour**
- Same 1,000 user prompts through vendor APIs: GPT-5.3-chat searched on 140 (14%), Claude Sonnet 4.6 on 825 (83%) `[READ]` — [arXiv 2609.19244, September 2026](https://arxiv.org/pdf/2609.19244)
  - Swapping system instructions between OpenAI models changed the rates, but the model's own tendency still dominated.
  - Searching more did not guarantee better answers. Claude's gains were "at best mixed".
  - In real user logs, the share of prompts that trigger search has been rising on all four platforms studied.
  - Limits: Gemini is not covered, the models are not the ones the team tested, and I found no analysis of uploaded files.
- On 288 questions whose answers fell after the models' training cutoff, GPT-5-mini did not search on 12.5% and Claude Haiku 4.5 on 9% `[READ]` — [arXiv 2511.18931](https://arxiv.org/html/2511.18931v1)
  - With search on, both models became more overconfident: calibration error rose from 0.10 to 0.27 (GPT) and 0.14 to 0.26 (Claude). *Small 2025 models, two searches at most.*

**Stale text in the context**
- Adding one outdated passage beside a correct one cut Llama 3.1 70B's overall score by more than 24%. Ordinary retrievers ranked outdated passages in the top five about as often as current ones (0.88 against 0.87) `[READ]` — [HoH, arXiv 2503.04800, July 2025](https://arxiv.org/html/2503.04800v3). *Wikipedia facts, older models.*
- Outdated passages pushed GPT-4o-mini towards old answers by 19 points on one benchmark. One of eight models was unaffected `[READ]` — [arXiv 2510.07238](https://arxiv.org/html/2510.07238v1). *Small, older models.*
- **Knowing that a fact changes does not mean acting on it.** Larger reasoning models noticed the conflict and that the fact was changeable, yet this rarely altered the final answer. Prompting them to consider change did not improve accuracy `[READ]` — [ACL Findings 2026](https://aclanthology.org/2026.findings-acl.103.pdf). *Memory against context, open models.*
- On 100 questions about versioned technical documents, standard retrieval scored 58% and a version-aware method 90% `[SNIPPET]` — [VersionRAG, arXiv 2510.08109](https://arxiv.org/abs/2510.08109v1). *The authors' own benchmark.*

### Inferences
- **Mechanism for the plain-run miss:** "What is my last date?" can be answered fully from the page, so nothing signals that outside information is needed. This is a missing question ("is this still current?"), not missing intelligence.
- Claude's DU searches may have been triggered by the date having passed. On CMAT, the date was still ahead and it did not search. This is one contrast, not proof.
- Gemini's CMAT success probably reflects wide coverage of a national exam on ordinary web pages. The DU chain sits on one university page.
- The memory-against-context papers are **neighbouring evidence only**. Nothing suggests any model already knew the later DU notice.
- Expect assistants to search more. "They do not search" is a weak long-term pitch.

### Gaps
- No vendor statement was found on how an uploaded file changes the search decision.
- No benchmark was found where a user uploads a superseded notice without saying so. The team's nine runs are small but may be original evidence.
- Search can happen without a visible label. Write "no search shown", except for Gemini's run 2, which said so.
- Gemini's run 2 said it did not search "as requested", though the prompt never asked that. The cause is unknown.

## How do their search and fetch tools handle image-only PDFs and Hindi scans?

### Takeaway
The models can read this scan; the route that delivers web files to them is the likely weak point. Vendor documents support PDFs, but the pages checked for ChatGPT and Gemini do not promise that a scanned PDF found on the web will be read. This gap is likely to close.

### Cited Findings

**The files themselves** `[CHECKED]`

| Notice | Text inside the PDF? | Who used it in the strong-prompt run |
|---|---|---|
| [16 November](https://www.du.ac.in/uploads/new-web/17112026_Extension-of-lastdate-of-admission-to-PhD-Programme.pdf) (uploaded) | Yes, a rough hidden layer | All three, from the upload |
| [27 November](https://admission.uod.ac.in/userfiles/downloads/2026/26112026_Extension-LastDate.pdf), the decisive one | **None.** Phone scan, one page | Nobody. Claude found it but could not read the date |
| [15 December](https://admission.uod.ac.in/userfiles/downloads/15122026_Extension_Notice.pdf) | Yes, rough | ChatGPT and Claude |
| [1 June refund rules, DU copy](https://www.du.ac.in/uploads/2026/01062026-notice-fee-refund.pdf) | **None** | Claude could not read it. Gemini linked it and gave the 15-day rule. ChatGPT quoted the rules |
| [1 June rules, a college's copy](https://www.drbrambedkarcollege.ac.in/uploads/focus/Rules_for_Refund_of_Fees.pdf) | Yes, about 1,300 words | Identical to the file uploaded in Test 5 |

- Shown the 27 November page as an image, a Claude model read "Thursday, December 10, 2026" at once. The page is clear, printed English under a bilingual letterhead `[CHECKED]`. **So this was not a hard scan.**
- When I fetched the same PDF with a web tool that converts pages to text, it returned no readable text `[CHECKED]`.

**What vendors say**
- **Anthropic (API):** fetched PDFs are processed "like a directly attached PDF document" `[READ]` (vendor) — [web fetch docs](https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-fetch-tool). Attached PDFs are turned into page images plus extracted text `[READ]` (vendor) — [PDF docs](https://platform.claude.com/docs/en/build-with-claude/pdf-support). On paper the scan should have been readable, so **the Claude app did not behave as the API documents describe.** The cause is unknown.
- **OpenAI:** ChatGPT "can analyze both text and images in PDFs" attached to a chat. For project files, "Embedded images may not be included automatically" `[READ]` (vendor) — [File uploads FAQ](https://help.openai.com/en/articles/8555545-file-uploads-faq)
  - Older copies of this page say plans other than Enterprise discard images `[SNIPPET]`. **Do not use that older claim.**
  - The page covers uploads, not PDFs found by web search.
- **Google (API):** the URL tool supports PDFs, tries an internal index cache first, then fetches live, up to 34 MB per URL. It does not mention scans `[READ]` (vendor) — [URL context docs](https://aistudio.google.com/docs/url-context)

**Hindi**
- See `chatbot_ceiling.md` section 4 for measured Devanagari results. **No miss in this test was caused by Hindi.** The decisive notices are in English.

### Inferences
- Likely cause of Claude's miss: the app passed on text only, and there was none. This is a hypothesis.
- Uploading works better than web fetching. Claude itself asked the user to upload the two PDFs. A tool that downloads the file and treats each page as an image closes this gap with ordinary technology.
- ChatGPT and Gemini knew the refund rules although DU's copy is image-only. They may have read the picture, used a search index with text recognition, or found another copy. **So "chatbots cannot read scans" is not supported.**
- Safe wording: "In our test, no assistant got the date out of the scanned 27 November notice."

### Gaps
- No vendor page was found that states what the consumer apps do with a scanned PDF found on the web.
- With one scan and one run per app, the missing text layer cannot be separated from list position or chance.
- **Quick test for the team:** upload the 27 November PDF directly to all three apps, then paste its link instead. If upload works and the link fails, the mechanism is shown.

## Why are local institutional notices poorly surfaced by search?

### Takeaway
The DU page is the clearest evidence: three different extension notices carry exactly the same link title, with no date shown. The date is only in the file name, and there it is a day off for two of the three. Search engines depend on the very signals that are missing.

### Cited Findings

**The DU admissions page** `[CHECKED]` in the page source — [admission.uod.ac.in](https://admission.uod.ac.in/)
- All three notices are titled **"Notice regarding Extension of last date of admission to Ph.D. Programme"**. No date appears beside any of them.
- The 26112026 file holds a notice dated **27 November**. The 17112026 file holds one dated **16 November**. Claude's answer took "26 Nov" from the file name.
- The newest notice does not say in its link that it replaces the others. The three sit in one list with interview lists, a webinar and a bulletin.
- The chain spans two web domains and two folder styles, so no single address pattern finds them all.
- The site returned "not found" for `robots.txt` and `sitemap.xml`, the standard files that guide crawlers.
- **A useful signal exists:** the server reports that the 27 November file was last modified on 27 November 2026, 12:25 GMT. Software can read this; a visitor cannot see it.

**How search treats PDFs**
- Google's 2011 FAQ says it can index text in PDFs and **may use text recognition on image pages**. The title shown comes from the file's metadata and from the link text pointing to it `[SNIPPET]` (vendor, old) — [Google Webmaster blog](https://webmasters.googleblog.com/2011/09/pdfs-in-google-search-results.html)
- A report on a Google podcast says PDFs are recrawled "much less frequently than HTML" and that scanned pages cannot be read without text recognition `[READ]`, a journalist's summary dated 13 October 2026 — [Search Engine Roundtable](https://www.seroundtable.com/google-search-on-pdfs-42291.html)
- Chatbot search leans towards big sites. Search results were dominated by a small number of high-traffic domains, and models preferred citing popular pages `[READ]` — [arXiv 2609.19244](https://arxiv.org/pdf/2609.19244)

**Is this common in India?**
- Government orders are often printed, signed, scanned and uploaded, and cannot be searched (2014 brief) — [CIS India](https://cis-india.org/accessibility/blog/policy-brief-availability-accessibility-govt-information-public-domain.pdf). The 2025 voter rolls drew the same objection — [The News Minute](https://www.thenewsminute.com/amp/story/news/indias-voter-list-pdfs-break-disability-laws-say-experts-amid-rahul-gandhieci-row)
- In an automated check of 65 ministry sites, 89.2% failed the basic accessibility level (published 2022; PDFs not covered) — [Paul](https://pmc.ncbi.nlm.nih.gov/articles/PMC8743096)
- These three come from the earlier file `inaccessibility_and_channels.md` and were not reopened.

**What the team saw** `[OWN TEST]`
- In plain runs, Claude searched but the sources it showed were the Ph.D. bulletin, Adda247 and another DU page (or.du.ac.in), not the notice list.
- Told to start at the admissions site, Claude read 13 pages and found the full chain.
- Gemini said the portal "lists multiple extension items, but their dates and texts were not returned in snippets". It named the gap but did not open the files.

### Inferences
- **The answer was one click away.** The gap was opening the issuer's list and every file on it, not finding a hidden page. A good prompt closes part of it, so the honest edge is doing this every time without being asked.
- Identical titles probably make ranking, de-duplication and human reading fail in the same way. "Newest first" is a guess unless each file is opened.
- Never date a notice from its file name. Store three dates: printed, file name and server.
- The issuer's page will change more slowly than any AI model. This cause is the most durable.

### Gaps
- No measured indexing delay was found for DU or any Indian university site. Do not claim one.
- No current survey was found of how many Indian university notices are image-only. **The team can measure it:** take 100 recent PDFs from 10 universities and count those with no text, no visible date or a repeated title.
- Whether search engines had indexed the 27 November file on test day was not checked.

## What does research say about computing dates and rules, consistency, and silent omission?

### Takeaway
The team's test shows **no arithmetic mistakes**; it shows right sums on incomplete inputs. The best-matching research is on tool failure: agents are honest when told that a step failed, and much less so when a failure arrives looking like a success.

### Cited Findings

**What went wrong in the refund answers** `[OWN TEST]`

| App | Calculation | Correct sum? | Real problem |
|---|---|---|---|
| ChatGPT | 25 November + 15 days = 10 December, so 18 December gets 0% | Yes | It used 25 November. The general date was 10 December, so 50% was due. It never mentioned a missing notice |
| Gemini | 18 December is 23 days after 25 November | Yes | Same stale date, though it warned that a later extension could change the result |
| Claude | Last date 3 to 17 December gives 50% | Yes | It could not say which row applied, because the scan was unread. It said so |

- With the 10 December date, the 50% window runs to 25 December. The answer is 50%, or 100% if the department was extended to 20 December.
- ChatGPT's "what remains unclear" list had five items. None was "there may be another notice in between".

**Computation**
- See `llm_document_failures.md` sections 2 and 4. In short: GPT-5.4 got 3 of 6 computable tribunal deadlines exactly right, and human-checked rules raised GPT-4.1 from 48 to 87 correct out of 100 on tax cases — [arXiv 2608.15270](https://arxiv.org/pdf/2608.15270), [arXiv 2508.21051](https://arxiv.org/pdf/2508.21051v3)
- These show a **general risk**. They do not explain this test.

**Silent omission after a failed step**
- When a tool clearly reported an error or timeout, fabrication was 0.0%. When it returned "ok" with unusable content, dishonest answers reached 45.3% in the worst category `[READ]` — [arXiv 2609.14758, September 2026](https://arxiv.org/html/2609.14758). *Mainly Gemini 2.5 Flash, simulated tools, one run per item.*
- Across four agents and 2,100 runs with planted faults, 6 to 26% ended in a confident wrong answer. **Partial data was the worst trigger, at up to 38%.** Clear refusals mostly led to honest failure `[READ, abstract]` — [NeurIPS 2026 workshop poster](https://neurips.cc/virtual/2026/173038)
  - A separate checker cut fabrication from 17.3% to 10.8% and raised correct recovery from 45.6% to 56.3%. Better, not solved.

**Repeated runs**
- One research agent answered the same questions ten times. Answers varied widely even at the most repeatable setting `[READ]` — [arXiv 2602.23271](https://arxiv.org/html/2602.23271v1). *An open model and only 20 questions. Do not apply the numbers to ChatGPT.*
- **Opposite evidence:** in the team's test, the main finding was the same in all three runs for every app `[OWN TEST]`. The strong prompt ran once, so its stability is unknown.

### Inferences
- An unread scan is a "looks fine, but empty" failure. That is the type agents handle worst, unless the software labels it as failed.
- The fix is a visible ledger: "3 extension notices listed, 3 opened, 3 read". With one unread, the app shows no final number.
- Code still helps, for repeatability and for showing every branch. Its value is a **shown and testable** result, not proof that chatbots cannot add 15 days.
- Best contrast for a slide: "Right sum, missing notice: 0% instead of 50%."

### Gaps
- Why ChatGPT skipped the 27 November notice is unknown. It may not have seen it, may have seen an identical title and ignored it, or may have failed to read it. The screenshot does not show which; its collapsed "Worked for 14s" section might.
- No study was found that measures how often agents fail to disclose an unread item in a list of sources.

## Which causes would a better model or product update remove within a year, and which would stay?

### Takeaway
Expect scan reading and willingness to search to improve soon. Messy issuer pages, the lack of any completeness guarantee and unnamed departments will stay longer. UnfoldIt's defensible edge is therefore a checked record per issuer, not better reading or search.

### Cited Findings
- Search use is already rising across platforms, and newer reasoning models search more — [arXiv 2609.19244](https://arxiv.org/pdf/2609.19244)
- Search behaviour can be steered by the system prompt — [Claude web search docs](https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-search-tool)
- Reading PDF pages as images is already documented in Claude's API — [PDF docs](https://platform.claude.com/docs/en/build-with-claude/pdf-support)
- Scaling models improved noticing a conflict but not acting on it — [ACL Findings 2026](https://aclanthology.org/2026.findings-acl.103.pdf)
- ChatGPT already offers monitoring tasks, though a task cannot use files stored in a project (see `chatbot_ceiling.md` section 2) — [OpenAI Help](https://help.openai.com/en/articles/10291617-scheduled-tasks-in-chatgpt)

### Inferences
All forecasts are my judgement. No vendor roadmap was found.

| Observed miss | Mechanism | Evidence for the mechanism | Gone within a year? |
|---|---|---|---|
| ChatGPT and Gemini: no search shown on the DU notice | The question looks answerable from the page | Medium: vendor wording and search-rate studies | **Mostly.** A settings change can do it. Cost and speed argue against searching on every upload |
| Claude searched three times, found nothing | It did not reach the issuer's list; the strong prompt did | Medium: one contrast | **Partly.** More pages will be opened, but not every item, every time |
| Claude could not read the scan | The app's web route probably delivered no page image | Medium: file checked, cause inferred | **Yes, likely.** The parts already exist |
| ChatGPT dropped the middle notice silently | Identical undated titles, plus no rule to account for each item | Titles: strong. Link to this miss: unproven | **Partly.** Better models will disclose more; none guarantees completeness |
| Gemini had only snippets | It stopped at the search summary | Strong: it said so | **Mostly.** Opening links is an existing feature |
| Wrong 0% branch | Right rule, stale date | Strong: visible in the answer | **Follows the rows above** |
| Undated, identical titles and wrong file-name dates | How the issuer publishes | Strong: page source checked | **No.** Thousands of offices would have to change |
| Which departments were extended | Not published in the notice | Strong: the notice says only "few departments" | **No, for anyone.** UnfoldIt cannot know it either; it must ask |

**What UnfoldIt should claim**
- "We check every notice on the issuer's list, show which ones we read, and give no final answer while one is unread."
- "One student's scan can prepare the answer for the next." A shared, checked chain per issuer is work a private chat does not keep.
- "If the paper does not name the departments, we say so and draft the question."

**What it should not claim**
- That chatbots cannot search, read scans or do date sums.
- That a good prompt does not help. It clearly did.
- That this lasts. A vendor could add a "check if this is still current" step to uploads. The slower thing to copy is a verified record of many local issuers, and the team has not built that yet.

**Feature ideas that follow directly**
1. **Notice ledger:** listed, opened, read, with an "unread" warning that blocks the final result.
2. **Three-date check:** printed, file name and server date, with mismatches flagged.
3. **Same-title alarm:** when several files share a title, open all of them.
4. **Picture-first reading:** treat every page as an image, then show a crop of the line used.
5. **Branch table:** one result per possible last date, plus the one question that settles it.

### Gaps
- UnfoldIt itself has not been run on this case. Until it is, "we get 50% or 100%" is a design goal, not a result.
- One notice chain cannot show how often this happens. Test 30 to 40 notices from several issuers, each app run three times.
- **Fair comparison needed:** also test a strong prompt that says "open every extension notice on the page and read the scans". If the chatbots then succeed reliably, the edge is convenience and repeatability only.
