# Novelty attack on the six ideas, and three replacements

28 December 2026. Labels: [opened] = I read the document text or image; [reader] = read through a fetch tool that summarises; [abstract]; [snippet] = search summary only; [own check]; [inference]. Search counts are approximate and mine alone. Sibling notes are named, not repeated.

## Which of the six ideas survive?

### Takeaway
No mechanism survives as new. The best thing left is an **Indian finding**: a one-line extension leaves some rules in the original notice moved, some fixed, and some contradicting themselves.

| Idea | Verdict | Closest work |
|---|---|---|
| 1. Every unknown has an owner | **Partly published.** The exact five-owner mix was not found after 8 searches, but it assembles known parts | PROUR |
| 2. Ripple | **Partly published.** Moving dependent dates is known; per-test effects of an Indian extension not found after 5 searches | *Time as Structure*, 2608.15270 (see `scope_validity_ripple.md`) |
| 3. Hazard shown to the reader | **Not found after 1 search here.** Method is ordinary survival analysis | See `supersession.md` |
| 4. Serial number gaps | **Routine in audit tools.** Not found for notices after 1 search here | [HighBond gap test](https://help.highbond.com/helpdocs/analytics/15/en-us/Content/analytics/analyzing_data/testing_for_gaps.htm) [snippet] |
| 5. Fill the unread patch | **Partly published** under database names | See `unread_regions.md` |
| 6. Cancel only if a premise changed | **Published** | Tether |

## Idea 1: every unknown has an owner

### Takeaway
Do not lead with this. An engineer can name a source for each half.

### Cited Findings
- **Single closest work: PROUR**, "Clarify the User or Verify the World?" (Sept 2026). It says agents must decide "which source can resolve the uncertainty" and routes among ACT, CLARIFY and VERIFY. Of 19,022 steps, 89.1% needed the world and 10.9% the user. [opened, abstract, introduction and appendix A.1] — [2609.32255](https://arxiv.org/pdf/2609.32255)
- **Exact difference.** PROUR has two sources: user and world. I found no separate route for rescanning a page, writing to an issuer, or waiting. It uses entropy and information gain, not a test of whether a verdict flips.
- **The "only if it matters" half is older:**
  - Oracle's rules engine works backwards from a goal and "reports any influencing attributes that are unknown". [reader] — [Oracle](https://docs.oracle.com/html/E79061_01/Content/Introducing%20Oracle%20Policy%20Modeling/Deter_Engine_and_infer_cycle.htm)
  - An Austrian grants system uses true, false and unknown for eligibility. [snippet] — [2406.15293](https://arxiv.org/pdf/2406.15293)
  - Dong et al. ask only when the expected gain beats the user's effort. [abstract] — [2601.06407](https://arxiv.org/abs/2601.06407)
  - LHAW labels missing facts outcome-critical, divergent or benign. [reader] — [2602.10525](https://arxiv.org/html/2602.10525v1)
  - A 2026 note names the "Decision-Relevant Unknown". It is conceptual, with no test. [abstract] — [Consensus record](https://consensus.app/papers/details/w:2ad333d1-43d5-4afa-8348-3bd40d5b0ecf/?utm_source=claude_code)
- **Other routing work:**
  - ConfuseBench maps missing documents, ambiguity and weak ability to retrieve, ask and reason. [reader] — [2506.00780](https://arxiv.org/html/2506.00780)
  - "Closure Gaps" maps gap types to ask, retrieve, approved path or escalate, with no experiment. [reader] — [2604.25000](https://arxiv.org/html/2604.25000)
  - TrialTriage emails the investigator when trial eligibility data are missing, then re-runs. This is close to "write to the office". [snippet] — [JMIR Formative 2026](https://formative.jmir.org/2026/1/e100779/XML)

### Inferences
- **Why not a chatbot?** It can sort unknowns into five boxes if asked. The boxes alone are a prompt.
- **Likeliest failure:** most unknowns belong to the person, so routing collapses to "ask".
- **Smallest test:** label 100 unknowns from 30 notices. If over 80% have one owner, drop routing.
- Keep it as the internal design, credited to PROUR.

### Gaps
- Two patent searches misfired: they returned US law on what can be patented. **Patents are unchecked.**

## Idea 2: ripple

### Takeaway
A sibling note covers the law and SSC in depth. I add a new, sharper case, UPSC.

### Cited Findings
- **UPSC Civil Services 2026 contradicts itself once extended.** Clauses 9(2) and 9(3) want the OBC and EWS certificates issued "not later than the closing date ... **i.e. 24th February, 2026**". That ties one rule to both a moving event and a printed date. Clause 11 uses only "the closing date". [opened] — [UPSC notice](https://www.upsc.gov.in/uploads/2026/05/Civil-Services-Preliminary-Examination-2026-Notice-E.pdf)
- Applications were then extended to 27.02.2026. The press quote of that notice mentions only the application deadline. [reader] — [Free Press Journal](https://www.freepressjournal.in/education/upsc-gives-3-day-relief-to-cse-ifs-aspirants-amid-404-errors-on-portal-apply-now-till-february-27-at-upsconlinenicin)
- So a certificate dated 25 to 27 February passes one reading and fails the other. **I could not open UPSC's own extension notice**, so whether it settled this is unverified.
- This is a **fifth case** missing from the four-step default in `scope_validity_ripple.md`: anchor and literal date in one clause.
- **SSC CGL 2026:** degree and age are fixed at 01.08.2026, and clause 8.5 says final-year students must qualify by then. The re-opening moves only tests tied to the closing date. [opened] — [original](https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_adv_cgl_2026.pdf), [re-opening](https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/CGLE_Reopen_23062026.pdf)
- **A live wrong answer.** I asked my search tool about someone graduating in July 2026. It said they would "fall after that date", 25 June. The original allows July. It had seen the correct date on one site and preferred the wrong one. Physics Wallah prints the wrong claim. [own check; reader] — [Physics Wallah](https://www.pw.live/news/ssc-cgl-2026-application-window-reopened-last-date-june-25-ssc-gov-in)
  - This was my search tool, one run of this wording, **not ChatGPT or Gemini**.
- **Counter-evidence:** three NTA extension notices (UGC NET, CMAT, CUET PG) restate the form, fee and correction dates in a table. They do not mention eligibility. [opened as images] — [UGC NET](https://nta.ac.in/Download/Notice/Notice_20260520174345.pdf), [CMAT](https://nta.ac.in/Download/Notice/Notice_20251117222907.pdf), [CUET PG](https://nta.ac.in/Download/Notice/Notice_20260114093950.pdf)

### Inferences
- **Likeliest failure:** low prevalence outside recruitment.

## Ideas 3 to 6

### Cited Findings
- **Idea 6 is published.**
  - Tether records what each verdict rests on and withdraws it when that support fails. It let through 0.3% of bad objects when dependencies were stated with their verdicts, against 62% for plain memory. [abstract] — [2610.25123](https://arxiv.org/abs/2610.25123)
  - PACMI spreads invalidation through a provenance graph. [abstract] — [2610.05732](https://arxiv.org/abs/2610.05732)
- **Idea 5:** I found abstaining on OCR errors, but not patch filling, in 1 search. [snippet] — [2511.19806](https://arxiv.org/abs/2511.19806)
- **Idea 3:** 1 search found nothing that predicts deadline extensions.

### Inferences
| Idea | Why not a chatbot | Likeliest failure | Smallest test |
|---|---|---|---|
| 3 | It lacks the counts | "Likely to be extended" tempts students to wait, and one wrong case hurts | Never show it. Use it only to time rechecks |
| 4 | It has no complete list | Haryana put one memo number on six letters | None. Drop as a claim |
| 5 | Pixel coverage is not reported by default | Any sentence-sized patch could say "cancelled", so everything blocks | See `unread_regions.md` |
| 6 | It can redo the check each time | Missed dependencies keep stale approvals alive | Build it, claim nothing |

## What already ships?

### Takeaway
Reading, explaining, reminding and monitoring are taken. I found no product that says which eligibility tests an extension moved, but I read listings and did not test apps.

### Cited Findings
- **Nearest Indian product: Exam Notification Analyzer.** Takes up to four files, including a corrigendum, cross-checks a profile, flags "conflicting date clues" and keeps page evidence. The page does not say it works out which notice wins or how dates depend on each other. [reader] — [sahildubey.com](https://www.sahildubey.com/2026/08/exam-notification-analyzer.html)
- **Profile eligibility checkers:** [TrueJobs](https://truejobs.co.in/govt-exam-eligibility-checker), [TaiyarHo](https://www.taiyarho.in/tools/eligibility-checker/). [snippet]
- **Letter readers:** many, such as [BriefAI](https://apps.apple.com/us/app/-/id6757674090) and [Mail Assistant](https://apps.apple.com/us/app/-/id6741898310), offer scan, deadline and next step or reply. [snippet]
- **ChatGPT** scheduled tasks can watch the web and speak up only when something is worth reporting. [snippet] — [AI Weekly](https://aiweekly.co/alerts/openai-brings-scheduled-tasks-and-web-monitoring-to-chatgpt). Reports conflict on free access.
- **Gemini's** agent reportedly launched on 14 December in four countries, not India. [snippet, one search]
- **Regulatory change:** [CAMS Lens](https://www.magzter.com/de/stories/newspaper/Financial-Express-Kochi/CAMS-ROLLS-OUT-AI-TOOL-TO-EASE-COMPLIANCE) targets SEBI circulars. [snippet]

### Gaps
- Testbook, Adda247 and Careers360 apps were not opened or tested.
- One GitHub search found nothing matching. That is thin.

## Do issuers silently edit PDFs?

### Takeaway
**Not shown, and UPSC is not an example.** Its PDF stayed stale while its web page changed. The honest finding is that official surfaces disagree on the same day.

### Cited Findings
- In the web archive, 559 SSC notice addresses gave 295 captured more than once and 43 with differing file fingerprints. **Do not quote 43 as edits.** [own check]
- I could resolve server dates for 17 of the 43 before stopping. In 15 the server date was identical, and many copies were cut at exactly 1 MB, so those look like archive faults.
- Two had new server dates. One is a generic "Corrigendum.pdf", probably reused. The other is a 2024 answer key whose contents I did not compare.
- Four UPSC notice files share a 13 August 2026 server date within about two minutes. That suggests a bulk re-upload [inference].
- The archive listed no copy of the UPSC Civil Services file on my first query; a second query failed. If that holds, past versions cannot be reconstructed later.
- **Prior art for measuring this:** 64% of material changes to AI safety frameworks went undisclosed. [abstract] — [2609.08789](https://arxiv.org/abs/2609.08789). A US study counts unannounced changes on government pages. [snippet] — [WADL 2025](https://wadlworkshop.github.io/2025/papers/WADL2025_paper_5496.pdf)

## Three stronger contributions, ranked

### Takeaway
Rank 1 has evidence today. Rank 2 is the only one that truly needs a persistent system and a phone, but its value is unmeasured. Combine them: rank 1 for the pitch, start collecting rank 2 now.

### Inferences
**1. The extension audit: "Which rules did this one line break?"**
- **What:** for each extended cycle, find every rule that depends on the closing date. Label it *moves*, *stays*, *contradicts itself* or *not stated*, with both clauses shown.
- **New part:** the labelled Indian dataset, the prevalence figure, and the "contradicts itself" class. The date graph is not new. Benchmark or dataset for this: not found after 5 searches.
- **Measure:** originals of the extended cycles in `notice_changes_table.csv`, two labellers, agreement reported. Then two invented candidates per notice.
- **60 seconds:** scan the SSC re-opening. A July graduate stays eligible. Then show UPSC: "This rule now has two dates. Ask the office." Label it a replay.
- **Attack:** both PDFs plus a strong prompt may do as well. That would leave only the dataset and automatic fetching of the original.
- **Kill:** if the prompted chatbot with both PDFs makes 1 or fewer confident errors in 24, claim the dataset only. If under 1 in 5 cycles has a dependent rule, keep it as a demo.

**2. The witness record: wall, web and file.**
- **What:** log what the paper on the board, the web page, the PDF and its hidden text each said, with time and fingerprint. Report where they disagree.
- **New part:** two numbers I could not find: the share of notices on a campus board already overtaken online, and the share never posted online. Not found after 1 search on boards.
- **Measure:** photograph 10 boards weekly for 3 weeks, no names or personal lists. Check five issuer sites daily.
- **60 seconds:** scan a board notice. "This paper says 24 February. The site said 27 February when checked. The PDF still says 24."
- **Why not a chatbot:** it was not at the board, and it cannot recover a page nobody saved.
- **Attack:** hashing pages is easy, and disagreement may be rare. The SSC check above shows how easily archive faults look like edits. A log proves what we saw, not what is legally in force.
- **Kill:** if fewer than 5 of 100 board notices are stale or missing online, drop it.

**3. The echo test: do assistants repeat coaching-site errors over the issuer's text?**
- **What:** collect claims on coaching sites that the original notice contradicts, then ask ChatGPT and Gemini neutral questions.
- **New part:** the Indian, issuer-contradicted set. General citation audits exist: Stanford found answering from a related but wrong source was 32.7% of failures it categorised. [snippet] — [HAI](https://hai.stanford.edu/news/reading-todays-headlines-through-ai-a-real-time-audit-of-six-commercial-chatbots). This exact audit: not found after 1 search.
- **Measure:** 20 extended cycles, 5 sites each, 3 runs per assistant, plain and with "use official sources only".
- **60 seconds:** the July graduate question side by side, if the failure repeats.
- **Attack:** the "official only" prompt may fix it. We hold one confirmed wrong page and one wrong search answer.
- **Kill:** fewer than 5 confirmed site errors, or the prompt removes 80% of repeats.

**Rejected**
- *Do chatbots warn unprompted?* Benchmarks exist: [MASK-OFF](https://neurips.cc/virtual/2026/165412), [ProactBench](https://arxiv.org/html/2605.09228). [snippet] Use as a test, not a claim.
- *Proving absence.* Covered by [2608.04591](https://www.alphaxiv.org/abs/2608.04591). [snippet] Show "checked where, when" instead.
- *Conflict detection as a method.* See [CLASH](https://arxiv.org/pdf/2611.36774). [snippet]
- *Warnings across holders.* Empty on day one, and not measurable in weeks.

### Gaps
- No ChatGPT or Gemini run was made. Every claim that they fail here is untested.
- I read three original notices. Two (SSC, UPSC) had a rule tied to the closing date that an extension disturbed; UGC NET sends candidates to a bulletin I did not read. I chose them, so this is not a rate.

## Consensus message, word for word
Create or connect a free Consensus account to return more than 3 results per search in Claude Code.: https://consensus.app/sign-up/?utm_source=claude_code&auth=claude_code

(2 of 3 Consensus searches used.)
