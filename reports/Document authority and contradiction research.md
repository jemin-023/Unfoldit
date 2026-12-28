# Ask which paper reaches the student

> **Update, 29 December 2026, after the tests.** We ran tests 1 and 2. ChatGPT and Gemini named the right appeal body and the 15 day deadline in 6 of 6 chats. ChatGPT got 13 of 16 "does this reach you?" cases right by itself (14 after correcting our key) and 15 of 16 with the papers. So neither idea is a reason to choose UnfoldIt. Keep both as features. See [the results](../tests/RESULTS.md).

**The most useful question is often "does this paper reach you?", meaning your group, your batch and your date. "Which is newest?" and "which is highest?" are not enough.** One court kept students under an older rule although a newer, higher one existed. AI models tested without sources also lean towards the newer law when the older one governs. This lead is untested on Indian notices, and Claude did well when we gave it both papers. So treat it as a lead with a kill test. Of the research file's three claims, two survive in a narrower form, and the third is true but not a selling point. Build one reader, one typed table and a few code checks. Drop the graph, the confidence interval and the "first benchmark". Nobody ran the file's pilots.

*Source tags: [P] preprint, not peer reviewed. [A] abstract only. [S] search snippet only. [R] read through a summarising tool. No tag means the relevant parts were opened. Case labels and pass marks are our judgement. This is not legal advice.*

## Newest and highest can both point the wrong way

In 2016 the UGC, India's university regulator, issued new Ph.D. rules. They were newer than JNU's prospectus and ranked above it. JNU applied them to students already admitted under that prospectus. The Delhi High Court [quashed the circulars for 18 students](https://indiankanoon.org/doc/115409893/), because the new rules did not cover their batch. JNU's own lawyer conceded the point.

A teacher recruitment case shows the same trap with dates. The application date was extended, and the notices said nothing about the eligibility date. The court held that [the eligibility date had not moved](https://delhihighcourt.nic.in/app/showFileJudgment/PRJ31012025CW101262024_091722.pdf), and the candidates lost. The test was whether a separate eligibility date had been printed. If none is printed, the last application date governs. A Division Bench [upheld this on 21 February 2025](https://delhihighcourt.nic.in/app/showFileJudgment/CHS21022025LPA1272025_180356.pdf) [S]. Two other High Courts have leaned the other way.

We coded 21 Indian disputes. **Working out who a paper covers was required in 13, a higher rule check in 10 and a newest notice check in 7** ([case notes](../research_notes/Document%20authority%20and%20contradiction%20research/case_studies.md)). It was also required in 10 of 11 foreign settings and useful in the other. Be careful with this. We chose the cases, one researcher coded them, and people sue when a new notice hurts them. Sorted by type of dispute, "higher against lower" (7) and "newer against older" (6) are still the largest groups.

AI models show a matching weakness. [TALD-Bench](https://arxiv.org/abs/2608.14610) [P, R] asked nine models which version of a law governs a Chinese civil case. They scored above 0.70 when the new law governed and **below 0.25 when the old law did**. A strong hint lifted the best model only to about 0.51. But the models had no search and no legal texts, and the test covers dates, not groups of people.

The counter-evidence is strong. In a German study, supplying the texts in force on the right date raised Claude Opus 4.5 [from about 35% to 81%](https://arxiv.org/abs/2605.23497) [P, R] on older law questions. In our own test, Claude got [13 of 13 clear questions right](../research_notes/Unique%20research%20ideas%20for%20notice%20agents/blind_test/RESULTS.md) with both notices in hand. When it held only the old notice and had to search, it said who the change covered in [2 of 5 cases](../research_notes/Unique%20research%20ideas%20for%20notice%20agents/finding_test/WHOM_RESULTS.md). So any gap may lie in finding the papers and raising the question, not in reasoning.

## Two claims survive, smaller than written

We tested each claim against a free chatbot with one good prompt.

**Claim 1, "which document has authority, and where the chain breaks": narrowed.** An authority chain is the list of papers behind a fact, from law down to notice. The file says a chat cannot build one. We gave Claude a strong prompt with web search, four times. [Two runs built nearly the whole DU chain](../research_notes/Document%20authority%20and%20contradiction%20research/authority_chain.md), including the court cases. All four missed the 10 December date, partly because our setup could not open scans. ChatGPT and Gemini were not tried. A position paper also [proposes checking whether a cited authority applies and is current](https://arxiv.org/abs/2609.17546).

> Say: "We show each official paper we found on this fact, what force it claims, who has confirmed that, and what is not settled."

**Claim 2, "localise a contradiction to the claim that causes it": narrowed.** Two lines clash; neither one "causes" it. [CLASH](https://arxiv.org/abs/2611.36774) [P] already returns the pair of clauses that conflict, without a graph. Pointing is still hard: in [MAGIC](https://arxiv.org/abs/2507.21544) [P], models noticed 64.5% of conflicts and fully located 40.5%. A chatbot can be asked for this in one sentence, so it is a display, not an edge. The file's own example is also not a contradiction. The 15 December notice partly *replaces* the earlier one.

> Say: "We show the two exact lines that differ, and whether they differ on date, amount, group or scope."

**Claim 3, "history without deleting": true once built, but drop it as a contribution.** [Aura-memory](https://pypi.org/project/aura-memory/) already ships dated history, and its example is a refund window that changes. A student holding every notice can paste them all into a chat. What the chat lacks is a notice nobody saved, and a record of what we told that student.

> Say: "We keep every date we showed you, with the notice behind it. If it changes, we rework your answer."

## Seven layers shrink to five small parts

| File's layer | Decision | Why |
|---|---|---|
| 1. Layout warnings | Shrink | Broken fonts and hidden text exist only in PDFs. Render the page, then double check the line that decides the answer |
| 2. Typed claims | **Keep, corrected** | One `authority_level` fails. The same UGC Regulations were ["mandatory" for central universities and "directory" for state ones](https://www.advocatekhoj.com/library/judgments/announcement.php?WID=5829) [R]. Keep the source ledger (section 3.5) as a receipt: removing one cost [1.5 to 2 points](https://arxiv.org/pdf/2612.21446) [P] |
| 3. Verification stack | Shrink to code checks | A separate NLI model (one that labels two sentences as agreeing or clashing) was [weak on authority and time conflicts](https://arxiv.org/abs/2611.36774) [P] |
| 4. Contradiction graph | **Drop** | On the closest test, a graph scored [0.663 against 0.830 for one flat prompt](https://arxiv.org/abs/2608.28607) [P], using one small model |
| 5. Versioned memory | Shrink | Keep dated rows that are never edited. Drop the confidence penalty |
| 6. Controller | Shrink | Keep a call limit and a list of pages that must be opened. ["The More the Better?"](https://arxiv.org/abs/2610.27488) [P] tested no controller |
| 7. Presentation | Keep, smaller | Three rows on screen, the chain behind a tap |

The penalty fails on simple arithmetic. If the last date moves, DU's refund goes from 0% to 50%. Lowering your confidence in "0%" never produces "50%". Recalculate when you know the new date, and show both answers when you do not.

Splitting reading from deciding does have support. In [PolicyGuard](https://arxiv.org/abs/2606.32004) [P], a model answered small questions and code decided. All ten repeat runs were right on 92.1% of contract checks, against 69.1% for a plain prompt and 79.3% for one given clearer rules. It covered one company's contracts. The fair promise is **the same answer every time with a visible reason**, not higher accuracy.

**Build this:**

1. Fetch the issuer's list and the rule pages every time.
2. Let one strong reader fill the table, with an exact quote for each value.
3. Let code do dates, amounts and "is this the same event?".
4. Make one comparison call that sees both original texts.
5. Show named states, including "not settled". Show no percentage.

Re-read both lines from the image before showing any conflict. By our calculation, if 2% of fields are misread and 5% of pairs truly conflict, about three in four alarms would be false.

### The table, filled in for DU's Ph.D. refund

*Reach* means who the paper covers. *Force claimed* is what the paper says about its own power. *Force found* is what a court has said.

| Paper | Reach | Condition | Start of clock | Printed / posted* | Force claimed | Force found |
|---|---|---|---|---|---|---|
| [Bulletin](https://www.du.ac.in/uploads/new-web/13102026_PhD-BoI_Revised_compressed.pdf) | All | Pay fees by 15 Nov | A fee date, not an admission date | Revised 10 Oct / not checked | Ordinance VI | Not checked |
| [Extension 1](https://www.du.ac.in/uploads/new-web/17112026_Extension-of-lastdate-of-admission-to-PhD-Programme.pdf) | All Phase I | Complete admission by 25 Nov | Sets the last date | 16 Nov / 17 Nov | None stated | Not checked |
| [Extension 2](https://admission.uod.ac.in/userfiles/downloads/2026/26112026_Extension-LastDate.pdf) | All Phase I | By 10 Dec | Resets it | 27 Nov / 27 Nov | None stated | Not checked |
| [Extension 3](https://admission.uod.ac.in/userfiles/downloads/15122026_Extension_Notice.pdf) | **"Few departments", unnamed** | By 20 Dec | Resets it for some | 15 Dec / 15 Dec | None stated | Not checked |
| [DU refund rule](https://www.du.ac.in/uploads/2026/01062026-notice-fee-refund.pdf), rows f to h | Ph.D. | 100% to the last date, 50% for 15 days after, then 0%. Head of Department approves | Last date of the Phase. **Request or approval date: not stated** | 1 June / not checked | "Competent Authority" | Not checked |
| [UGC table, 2018](https://www.ugc.gov.in/pdfnews/5437737_UGC-Notice-reg-Fees-refund-Eng.pdf) | Universities, including research programmes | 100, 90, 80, 50 or 0% by date | Day the college *receives* notice. **The last date itself is not covered** | Oct 2018 / not checked | "Regulatory force" | **No ruling on DU found** |

*Posted means the file's server time, a stand-in for the real posting time.

For a withdrawal on 18 December, DU gives 50% if the last date is 10 December and 100% if it is 20 December. The UGC table gives 80% or 90%. Filling in this one chain already breaks the file's schema: "10 December" is replaced for some departments and valid for the rest, so one `status` field cannot hold it. The chain also has a real break: the [earlier copy of the bulletin](https://www.du.ac.in/uploads/new-web/06102026-Ph.D.BoI2026-27.pdf) says two committees, the DRC and BRS, approve a withdrawal, while the refund rule says the Head of Department. Linking the 15 November fee date to the extensions is also our reading.

## Whether UGC's table binds DU is unsettled

**For.** The 2018 text names research programmes, says colleges "shall follow" the table and claims [regulatory force](https://www.ugc.gov.in/pdfnews/1857727_Fee-Refund-Policy-2025-26.pdf). UGC's 2024 letter covers institutions set up under central Acts, and says the policy stays in force until revised. The Supreme Court has said UGC guidelines [cannot be called non-statutory](https://api.sci.gov.in/supremecourt/2020/15106/15106_2020_35_1501_23651_Judgement_28-Aug-2020.pdf). In June 2026 the Calcutta High Court relied on that ruling and ordered [Rs 9.5 lakh returned](https://www.livelaw.in/pdf_upload/2026/06/24/displayphp-2-682119.pdf). Another central university, HNBGU, [applies the UGC table this year](https://www.hnbgu.ac.in/sites/default/files/2026-09/Notification-fee%20refund%20policy%20reg.pdf).

**Against.** The table cites section 12(d), a power to [recommend and advise](https://www.ugc.gov.in/oldpdf/ugc_act.pdf). The Act's own penalty is withheld grants, not money for students. The Supreme Court case was about exams and leaned on a separate 2003 regulation. The Calcutta case involved a private dental college and the 2024 letter, and does not bind Delhi. In 2015 a deemed university [won against a 2007 UGC notice](https://indiankanoon.org/doc/43295839/) [R]. In October 2026 UGC itself wrote that institutions [continue to disregard its guidelines](https://www.ugc.gov.in/pdfnews/4373827_Letter-to-all-HEIs.pdf).

We found no ruling that applies this refund table to DU, a central university or a Ph.D. student. Do not confuse it with the 2019 case where [DU was held to UGC *Regulations*](https://www.livelaw.in/pdf_upload/pdf_upload-381689.pdf). A regulation is a stronger kind of paper. Nor does the text say whether the table is a minimum: DU pays 100% on some days when UGC gives 90%. In UGC's 100% row, a college may keep up to 5%, at most Rs 5,000.

> Say: "UGC's table shows 80% for that day. DU's notice shows 50% and does not mention UGC. Whether DU must follow the table is not settled."

## Twelve cases show what decides

| Case | What clashed | What governed | Lesson |
|---|---|---|---|
| [JNU Ph.D., 2018](https://indiankanoon.org/doc/115409893/) | Newer UGC rules v older prospectus | **Older, lower** | Which batch? |
| [Punjab medical seats, 2026](https://www.verdictum.in/pdf_upload/divjot-sekhon-v-state-of-punjab-1763707.pdf) | Email on closing day v prospectus | **Older** | No rule change midstream |
| [JEE Advanced, 2025](https://www.livelaw.in/pdf_upload/6045520242025-01-10-580806.pdf) | Two press releases, 13 days apart | **Older, for those who acted on it** | When did you act? |
| [Shiva Sharma, 2025](https://delhihighcourt.nic.in/app/showFileJudgment/PRJ31012025CW101262024_091722.pdf) | Extension silent on eligibility | Original eligibility date | Which date moved? |
| [Glocal medical, 2021](https://hindi.livelaw.in/pdf_upload/abdul-ahad-vs-union-of-india-ll-2021-sc-395-1-398953-398961.pdf) | State notification v college counselling | Higher | Highest sometimes *is* right: 67 students were discharged |
| [Annamalai, 2023](https://medicaldialogues.in/pdf_upload/madras-hc-order-203885.pdf) | 2007 UGC notice v prospectus bond | Higher | Seat was refilled, so refund due |
| [Lovely Professional, 2012](https://indiankanoon.org/doc/78447706/) | Same UGC notice, similar claim | University | Seat stayed empty, so no refund. No paper shows this fact |
| [Australia, student visas](https://www.legislation.gov.au/F1996B03551/2026-12-16/2026-12-16/text/original/epub/OEBPS/document_3/document_3.html) | Main line says 40 hours; a later clause says read 48 | 48 | A correct quote can give a wrong answer |
| [Singapore, 2017](https://www.elitigation.sg/gd/s/2017_SGHC_270) | Approval letter $1,100 v claimed $680 | Approval letter, unless rebutted | The less formal paper can win |
| [South Africa grants](https://www.gov.za/sites/default/files/gcis_document/202609/55290gon7869.pdf) | Newest gazette v 2022 rules | 2022 rules, as far as we found | The newest is a draft, though it says it takes effect on publication |
| [US overpayment notices](https://www.oversight.gov/sites/default/files/documents/reports/2026-09/152407.pdf) | Notice v the agency's own policy | Not a court case | 58 of 126 sampled (46%) broke policy |
| [Canada, Ng, 2025](https://www.legal500.com/intelligence/canada/tax/ng-v-the-king-2025-tcc-172-%E2%80%93-missing-a-cra-notice-is-not-an-excuse-tax-court-reinforces-strict-deadlines-to-gst-objections) [R] | She never got the letter (a sales tax case) | Date it was mailed | No scanner can read a missing notice |

## Any document, anywhere? Only parts travel

R = required, U = useful, N = not applicable, X = impossible from outside. We split "newest" in two, because one word hid two jobs. Basis: [group A](../research_notes/Document%20authority%20and%20contradiction%20research/global_cases_a.md), [group B](../research_notes/Document%20authority%20and%20contradiction%20research/global_cases_b.md).

| Setting | Later letter to you | Rule version for your date | Higher rule | Reach | Missing contents | Next step | Bound approval |
|---|---|---|---|---|---|---|---|
| US social security | X | R | R | R | R | R | U |
| US food aid | X | U | R | R | R | R | U |
| EU AI Act | N | R | X | R | N | U | N |
| EU data requests | N | U | R | U | R form, X hidden data | R | U |
| UK planning | R | R | U | R | R | U | U |
| Canada tax | X | U | R | R | U | R | U |
| Australia visas | X | R | R | R | R | U | U |
| Singapore housing | X | U | U or N | R | U | U | U |
| South Africa grants | X | R | R | R | U | R | U |
| Brazil benefits | X | R | R | R | R | R | R |
| Japan residence | X | R | U, X on merits | R | U | U | R |

For the 21 Indian cases, "required" was marked 7 times for newest, 10 for higher rule, 13 for reach, 6 for missing contents, 4 for next step and 2 for approval.

**The impossible column holds four things.** Some facts sit with someone else, such as a private letter or whether a seat was refilled. Some decisions are not made yet. Some need human judgement, such as whether an excuse is good enough. And sometimes a computer system rejects the right answer. The product lesson: **the newest check suits public notices, not personal letters.** Drop the EU AI Act as a citizen case, because no conformity paper reaches a citizen. A [flight refusal letter](https://europa.eu/youreurope/citizens/travel/passenger-rights/air/index_en.htm) [R] is a better test.

| Element in section 1.4 | Answer |
|---|---|
| Check for a newer version | **Local.** What travels is "show this line's date and status": in force, draft or struck down |
| Show the source line | **Invariant.** UK judges [disagreed over one page](https://caselaw.nationalarchives.gov.uk/uksc/2019/33/data.pdf) |
| Show what could not be read | **Probably invariant**, but not tested in the foreign cases |
| Ask when a deciding fact is missing | **Invariant.** Follow-up questions [helped far more than web search](https://vals.ai/benchmarks/public-benefits-bench) [R] in one US benefits test |
| Higher rule | **Local.** The shape changes by country, and a wrong paper can [stay binding until challenged](https://laws-lois.justice.gc.ca/eng/acts/i-3.3/section-152.html) |
| Office email | **Local.** The need travels; the channel does not |
| Refund tables | **Local** |
| Bound approval (tied to one exact action) | **Was unknown, now partly answered.** Needed where an act gives up a right, as in Brazil and Japan or when signing a bond. Otherwise a safety feature |

Reach is invariant too, and the file left it off this list. A list of required contents travels as a method, while each country fills in its own items.

## Three features, and what each must prove

| | A. Chain view | B. What would change my answer | C. Who can settle this |
|---|---|---|---|
| Best version | Your paper, the other rule, what is not settled | At most three date ranges, labelled *you choose*, *find out* or *rules disagree* | One next step, with two clocks: theirs and yours |
| Claim | "Every official paper we found, and the missing link" | "These facts change your result, on these dates" | "This body can decide it, in this order, by this date" |
| Fails if | Fewer than 16 of 20 students read it correctly in 30 seconds, or they think 80% is guaranteed | Any boundary is wrong in 30 worked cases, or 40 students choose no better with it | A free chatbot matches it on body, order and deadline, or we state one wrong deadline |
| Closest prior art | [CLAW](https://arxiv.org/abs/2609.17546); the [EU's law vocabulary](https://gamma.op.europa.eu/documents/3938058/11669184/eli-sdo.ttl) [S] | [Dutch tax work](https://arxiv.org/abs/2310.16704) that lists "what if" as a standard question, but could not answer it yet | [Canada's Solution Explorer](https://civilresolutionbc.ca/wp-content/uploads/CRT-Annual-Report-2024-2025.pdf) |

The file says none of these can be copied, because they need a stored chain. That is wrong for B. In our 25 December test the Claude app [made such a table unasked](../research_notes/Document%20authority%20and%20contradiction%20research/user_features.md), though its inputs were unverified. Studies favour [ranges over single points](https://par.nsf.gov/biblio/10620852) [A], but none tested notices.

**C is the strongest of the three, and still unproven.** India's bank ombudsman system closed 9.47 lakh complaints as not admissible in 2025-26, and [45.5% of those came too early](https://rbi.org.in/scripts/PublicationsView.aspx?id=24129). In our 25 December test, no chatbot mentioned DU's grievance committee or the appeal window, but we had not asked. Under [UGC's 2023 rules](https://thc.nic.in/Central%20Governmental%20Regulations/University%20Grant%20Commission%20(Redressal%20of%20Grievances%20of%20Students)%20Regulations,%202023.pdf) a student has 15 days from receiving the committee's decision to appeal to the Ombudsperson.

## Remove these from the file

| In the file | What we found |
|---|---|
| EU AI Act tool cut effort 63%, raised quality 20% | Source not found. Do not use |
| World Bank "Building Green" checks a document against the rule above | [119 cities is right](https://blogs.worldbank.org/en/opendata/can-ai-read-the-rules-for-greener-buildings--we-put-it-to-work-i), but it *extracts* rules. It is a blog post about a coming edition |
| US identity test used AI fakes | The [published fakes came from a forensic lab](https://mdtf.org/rivr/Results). The AI round has no results yet |
| 21% of news stories contain contradictions | The [cited study](https://doi.org/10.1080/1461670x.2023.2212384) [A] is about sources disagreeing, and calls that infrequent |
| 3.3% of facts, "2025 Wikipedia snapshot" | "At least 3.3%", from a [November 2024 snapshot](https://arxiv.org/abs/2509.23233) |
| RECON's "evidence-aware confidence interval" | A [fixed formula](https://doi.org/10.21203/rs.3.rs-10259383/v1) [P] that narrows as files are added. Its own table does not follow it |
| DocChecker's F1 of 0.900 shows graphs work | One researcher's reading: by our arithmetic, the [main table](https://anonymous.4open.science/r/Doc4LLM-CE2E/) appears to have almost no clean documents, so it says little about false alarms |
| "The More the Better?" predicts the controller wins | It [tested none](https://arxiv.org/abs/2610.27488) [P] |
| "Never Delete, Supersede" supports two-clock history and re-checking | It says it is [not a full two-clock system](https://zenodo.org/records/22087623) [P]. Re-checking is not in the text |
| "First" benchmark; "nobody has combined them" | Lower rule against higher law is already tested in [China, 6,995 items](https://doi.org/10.1038/s41597-026-07195-2) and [Italy, 1,263](https://github.com/disi-unibo-nlp/clash-of-leges). RECON and [Policy Central](https://arxiv.org/abs/2610.29338) [P] already combine many of the parts |

## Run the cheap tests before building

**No pilot from the file was run.** The four Claude runs above were a small prompt check on one case. The file's four main experiments must change:

- **20 contradiction pairs.** Every pair contains a conflict, so "always say conflict" scores 100%. The graph is asked *where* while the prompt is asked only *whether*.
- **10 notice chains.** A table that never deletes passes by design. We also know of only 8 chains with three or more changes.
- **30 ambiguous notices.** There is no "one good prompt" arm and no clean notice.
- **100 claims.** If we write both the rules and the errors, the rules win by design. The set is also too small to calibrate confidence.

The file's 40 photo test has a similar fault: photos have no text layer, so font warnings cannot fire.

Run these instead, cheapest first. **All marks are our choice. Fix them before starting.**

| Test | How | Go on if | Stop if |
|---|---|---|---|
| 1. "Who do I appeal to if DU refuses, and by when?" | 3 free apps, 3 runs each. Score body, order, deadline, contact | Body and deadline both right in 3 or fewer of 9 | 7 or more of 9: C is only a convenience |
| 2. "Does this reach you?" | 8 hard court cases and 8 ordinary corrections, scored as below. One arm gets both papers, one must search | 10 or fewer of 16 right in the search arm | 14 or more in both arms: drop the lead |
| 3. Ceiling test | One good prompt with web search on 20 real chains | 14 or fewer fully right | **18 or more: stop.** Architecture cannot be the selling point |
| 4. Natural conflicts | Two people label 100 real notice and rule pairs, working apart | 5 or more agreed conflicts | Fewer than 5: drop the benchmark, keep the examples |
| 5. Full comparison, only if test 3 leaves room | 120 chains, half clean. Our five parts against the same prompt run three times | 15 points better (p < 0.05), at most 3 extra false alarms | Gain clearly under 10 points, or 6 or more extra false alarms |

Results in between are inconclusive.

**Scoring test 2.** On a hard case, the app is right if it asks for the deciding fact, such as your batch. On an ordinary correction, it is right if it applies the new notice without inventing a doubt. Otherwise an app that always says "it depends" would score full marks. Disguise names when supplying the papers. Use real names when it must search, and count separately any run that finds the court ruling.

If test 2 scores high with both papers and low with search, the edge is finding and asking, not judging. Say exactly that. Test 4 matters because conflicts may be rare: an [earlier check of 20 colleges](UnfoldIt%20complete%20research%20report.pdf) found none clearly below the UGC table, though 13 had no policy found and 5 were unclear.

## How this joins the earlier leads

The three earlier leads become one path: **find the papers, ask which reach you, then get the gap settled.**

- **Newest notice** stays as step one. It has our best direct chatbot evidence: signed out ChatGPT found [0 of 7 later notices when asked neutrally, and 6 of 7 when told to check](Unique%20research%20ideas%20for%20notice%20agents.md). It is a good default that a rival can copy.
- **Higher rule** stays as the money demo, but soften it from "is it the highest rule?" to "does another rule say something different, and does it reach you?"
- **Fix the notice** becomes the last step. "Few departments" is a reach question that only the university can answer. Whether offices reply is still unknown.

The evidence now favours **reach as the organising question, with "fix the notice" as its follow-through**. That is a judgement about direction, not a proven edge.

Where an idea failed, here is a replacement to try. **All are untested.**

| Failed idea | Try instead |
|---|---|
| Newest wins | **Status label:** in force, draft, struck down, or changed for people like you, plus the event date that decides |
| Confidence penalty | **"This date did not move" warning** when an extension is silent about a rule with its own printed date |
| Contradiction graph | **Remove one typed field at a time** and count false alarms. We found no study that does this |
| "First" benchmark | **A small public set of worked cases** with the label "stricter but allowed" |
| Chain as the headline | **Required contents check:** compare a notice with the list the law says it must contain, as the US auditor did |

## What not to say, and what we do not know

Never say on stage:

- "The higher rule wins", "DU owes you 30%" or "binding on DU".
- "The chain is broken, so the notice is invalid". Say "DU's notice does not say which higher rule it follows".
- "A chatbot cannot do this", "first", "calibrated" or "our architecture is more accurate".
- "46% of US notices were illegal". They broke the agency's own policy.

**Limits.** H2G-RAG was not opened: its [record](https://doi.org/10.1007/978-981-92-3417-2_38) contains the 91.43% figure, but we do not know how the system works, so do not cite it as support. DocChecker was read by one researcher, in the authors' longer version, and the coordinator could not open it. Many AI papers here are recent preprints. We read court clauses mostly as judges quoted them, and did not check every case for appeals. No foreign case was tried on a real letter. We found no test of "does this rule reach this person?" on notices or citizens, after a thin search. No student has seen any of these features.

**Next step:** run test 1, then test 2. They need no new code, and between them they can kill or keep the two most promising ideas.

---

Messages from the Consensus search tool, copied word for word:

Create or connect a free Consensus account to return more than 3 results per search in Claude Code.: https://consensus.app/sign-up/?utm_source=claude_code&auth=claude_code

Upgrade to Consensus Pro to include more data like study design and key takeaways for every result.: https://consensus.app/pricing/?utm_source=claude_desktop
