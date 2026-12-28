# Version history of facts without deleting earlier beliefs

As of 29 December 2026. Adds to and corrects `../Scientific evidence for our document agent/supersession_and_versions.md` and `../Nine research directions/05_*`. It does not repeat them.

**Labels.** [full text] = I read the document or its relevant sections. [reader] = a fetch tool read the page and summarised it. [abstract]. [snippet] = search summary only. [own check]. "Preprint" = no peer review found.

**Verdict**
1. **Not new.** Databases have done this for decades, and at least five current tools or papers do it for AI memory. Do not present claim 3 as a contribution.
2. **Buildable.** An append-only dated table, with the current answer calculated from it, is enough. The team's existing schema is close.
3. **Useful as a receipt and as plumbing.** I found no case in which a person won because they had kept a dated copy, and no controlled study of showing people a deadline's history.
4. **Reject the "confidence penalty".** Recalculate when the inputs are known. Show an open question when they are not.
5. **Best new finding:** in *Shiva Sharma v Union of India* (Delhi High Court, 2025) an extension moved the application date but not the eligibility date. Updating dependent facts automatically would have given the wrong answer.

---

## 1. Did the user file describe its four named works correctly?

### Takeaway
All four exist. None supports the "confidence penalty". Two are essays with no experiment. The fourth has a different title and warns against something close to a penalty.

### Cited Findings

**"Never Delete, Supersede: Memory as Evidence for Long-Lived Agents"** — Melikoğlu, Altınbaş, Tanrıöver, Zenodo, 25 August 2026, 5 pages, not peer reviewed. [full text] — [Zenodo 22087623](https://zenodo.org/records/22087623)

| What the file says | Verdict |
|---|---|
| Editing in place destroys the record of what was believed and when | CONFIRMED |
| "Every correction is a strike-through band above the old truth, never a deletion" | CONFIRMED |
| It supports two-clock ("bi-temporal") versioning (implied) | WRONG. It says: "This is not a full bi-temporal system" |
| It "implies" dependent claims should be re-evaluated | NOT FOUND in the text |

- Its evidence is a few dated anecdotes from the authors' own project. It says it did not estimate any error reduction.
- It says AI systems helped draft it, and its Zenodo record says an AI agent wrote the draft.

**"Newer Is Not Truer"** — Mahendrakar, Zenodo, 31 August 2026, single author, not peer reviewed. [full text] — [Zenodo 22182350](https://zenodo.org/records/22182350)

| What the file says | Verdict |
|---|---|
| The "newest wins" rule assumes a key, that write order follows fact order, and that newer records are as trustworthy | CONFIRMED |
| "It argues for retaining both records and labelling them" | HALF RIGHT. It endorses this, then says it only "relocates the decision" to reading time, where measured results are weakest |
| It supports a penalty (implied) | NOT FOUND |

- It reports no experiments and says it surveyed abstracts, not systems.
- Its most useful point is older theory (Katsuno and Mendelzon, 1992): "the world changed" and "the earlier record was wrong" need different rules.
- It concedes the opposing case: with a clean key, plain last-write-wins matched an elaborate method.

**Aura-memory** — an open-source package, not a paper. Version 1.65.0, MIT licence, 86 GitHub stars when checked. [full text of README] — [PyPI](https://pypi.org/project/aura-memory/), [GitHub](https://github.com/teolex2020/aura-memory)

| What the file says | Verdict |
|---|---|
| Half-open intervals `valid_from <= time < valid_until` | CONFIRMED |
| Ordinary recall returns only currently valid records | CONFIRMED |
| `version_chain()` replays supersession "as a durable frame" | SLIGHTLY WRONG. The supersession is *saved* as one durable frame. `version_chain()` is one way to view history |

- Its README example is a refund window that changes from 30 to 14 days, queried by date. That is almost our use case, already shipped.
- On its own small retrieval check, Aura found all evidence for 36 of 100 questions and a plain SQLite text index for 39.

**"Live, governed agent memory"** — the real title is **"Living, Governed Agent Memory in PostgreSQL (post-graph-rag)"**, Rajah, 8 December 2026, single author, preprint. [full text, most sections] — [arXiv 2612.14093](https://arxiv.org/abs/2612.14093)

| What the file says | Verdict |
|---|---|
| Deleting old rows destroys audit trails | CONFIRMED |
| The opposite failure is that *keeping* old rows contaminates | WRONG. The opposite failure is spreading a negative source score blindly, which "poisons" shared items that current sources still support |

### Inferences
- The file's proposed penalty resembles the failure its own fourth source measured (section 3).

### Gaps
- An exact-title arXiv search found neither Zenodo work. Consensus and Zenodo did.

---

## 2. Foundations: what does each one solve?

### Takeaway
Each solves a different piece. None decides whether notice B really changes fact F for person P. That remains the hard part.

### Cited Findings

| Tool | Solves | Leaves open | Source |
|---|---|---|---|
| Two-clock database (valid time and transaction time) | "What was true then?" apart from "what did we know then?" SQL:2011 has both table types | Which record replaces which | [Kulkarni and Michels 2012](https://sigmodrecord.org/2012/09/30/temporal-features-in-sql2011/) [snippet] |
| Truth maintenance (Doyle 1979) | Records the reason for each belief, so losing a reason exposes what depended on it | Which source to trust | [Consensus](https://consensus.app/papers/details/w:c10c6245-5cbf-4674-a06e-916005624d92/) [abstract] |
| Belief revision | "The world changed" against "the record was wrong" | Storage and evidence | [Newer Is Not Truer, section 5](https://zenodo.org/records/22182350) [full text, secondary source] |
| W3C PROV | A shared vocabulary for origin, revision and invalidation | Whether something is legally in force | [PROV-DM](https://www.w3.org/TR/prov-dm/) [snippet; one definition read] |
| legislation.gov.uk | Law as it stood on a date | Unapplied changes do not show in a point-in-time view. Earliest versions are usually 1 February 1991 | [example page](https://www.legislation.gov.uk/ukpga/1990/8/part/II) [snippet] |
| EUR-Lex consolidated texts | One readable current text | "No legal effect"; documentation only | [EUR-Lex](https://eur-lex.europa.eu/collection/eu-law/consleg.html) [snippet] |
| India Code | Central Acts in force, with rules uploaded by ministries | No point-in-time view found | [About](https://www.indiacode.nic.in/about.jsp?locale=en), [disclaimer](https://www.indiacode.nic.in/disclaimer.jsp?locale=en) [snippet] |

- **Event sourcing** (store changes, calculate the present) is the ordinary software name for an append-only table. This is general knowledge; I did not source it.
- **Both clocks matter.** In the PostgreSQL paper, filtering by valid time alone let 80 of 116 future chunks (69%) leak into historical questions. With both clocks, 0 of 36 leaked. Ten questions, one company's filings. [full text] — [2612.14093](https://arxiv.org/abs/2612.14093)
- Akoma Ntoso and the legislation.gov.uk change model are covered in the earlier note.

### Inferences
- Even the best official archives warn about completeness. Our history must say "as far as we checked".
- "Extends" means the world changed. "Corrigendum" means the record was wrong. Store them as different relations.

### Gaps
- legislation.gov.uk and EUR-Lex pages came back empty to my fetch tool, so those rows rest on search extracts.

---

## 3. After a fact is superseded, should dependent facts get a confidence penalty?

### Takeaway
No. I found no head-to-head test of a penalty against recalculation, but the nearby evidence and basic arithmetic both point the same way. **Recalculate if the new value can be worked out. Otherwise mark it "unsettled" and show the possible answers. Never lower a number.**

### Cited Findings

**The arithmetic, using our own case.** For a withdrawal on 18 December, DU's rule gives 0% if the last date is 25 November, 50% if 10 December and 100% if 20 December (figures from `00_previous_merged_report.txt`, section 2; I did not reopen the refund rule). Lower confidence in "0%" never produces "50%".

**Evidence near a penalty**
- **Spreading a negative trust score hid good facts.** Marking four old Boeing filings as untrusted, and letting that spread, pushed **23 of 36** shared items (63.9%) below the retrieval floor although the current filing still supported them. Relations per question fell from 280 to 25. [full text] — [2612.14093](https://arxiv.org/abs/2612.14093)
  - Be fair to it: accuracy only moved from 19/20 to 18/20. A version that protected shared items lost none and scored 19/20. Marking old filings at the source, without deleting them, scored 20/20.
  - These were search ranking scores, not confidence in a derived claim.
- **Blanket doubt backfires.** Where the new value could be worked out, telling a model to hedge raised wrong hedging from 0.166 to 0.534. Where it could not, the same three-sentence instruction raised the best model from 0.015 to 0.923. 130 items, five models. [abstract] — [Two Levers, NeurIPS 2026 site](https://neurips.cc/virtual/2026/169570)
  - This is the best support for the rule in the takeaway. It also shows that a **prompt** did most of the work.

**Evidence for tracing and recalculating**
- **DUNE** treats derived facts like database views: 73.6% of derived updates right, against 58.0 to 60.7% for plain retrieval and 27.0% for Mem0. 3,200 scenarios. The paper notes that a model *without* stored conclusions can simply recalculate from the sources. Its header says ICLR 2027. [full text, parts] — [2612.03740](https://arxiv.org/abs/2612.03740)
- **PALIMPSEST:** passing a withdrawal on to dependent conclusions was worth about 20 points in every setting. A rule-based method matched the full system. Working paper, single author. [abstract] — [Consensus](https://consensus.app/papers/details/w:0149bfbc-e1fa-49fd-ac44-23f70840016a/)
- **PACMI:** tracing dependencies cut errors from 11 to 3 in 300, which was **not significant** (p = 0.057). Its links were supplied by hand. Rewriting memory in place cut accuracy on historical questions to 0.42. Preprint. [full text, parts] — [2610.05732](https://arxiv.org/abs/2610.05732)

**Evidence against storing derived facts at all**
- **When Evidence Changes** compared repairing memory with re-reading the current documents. Repair used **3.5 to 4.3 times** the tokens of re-reading on held-out short records, and no significant accuracy gain was found. On records of about 10,000 tokens, memory became cheaper than full re-reading after 2 to 14 uses, but re-reading only the relevant sources stayed cheapest. Two 7B models, 20 held-out patients. Preprint. [full text, main sections] — [2610.03902](https://arxiv.org/abs/2610.03902)

**A court case that limits automatic updating**
- ***Shiva Sharma v Union of India*, Delhi High Court, W.P.(C) 10126/2024 and connected cases, 31 January 2025.** [full text] — [judgment](https://delhihighcourt.nic.in/app/showFileJudgment/PRJ31012025CW101262024_091722.pdf)
  - The bulletin fixed eligibility "as on 18/08/2023" (31 July 2023 for some posts). Those were also the original application dates.
  - Applications were extended to 19 October 2023. The extension said nothing about eligibility.
  - The candidates' results came out in between. A candidate had emailed to ask, and was told to read the bulletin.
  - Held: the eligibility date "remained unchanged". No assumption was warranted "merely because the original dates for both purposes were the same" (para 22). Petitions dismissed.
  - Limits: one judge. The court notes that Punjab and Haryana and Patna rulings "point in this direction", meaning the candidates' way. I did not check for an appeal.

### Inferences
**Rule to build**

| Situation | Action |
|---|---|
| Dependent fact is calculated from stored inputs | Recalculate from the new input. Keep the old result with its date |
| Dependent rule prints its own date | Do **not** move it. Say: "The extension does not mention this" |
| Dependent rule says "the last date" | Suggest the moved date. A person confirms |
| New value depends on something unknown | Show each result and the question that settles it |

- This is how build systems and database views behave: mark stale, then rebuild. General knowledge, not sourced here.
- Notices are short, so keep few derived facts and re-read the source whenever something changes.

### Gaps
- A direct comparison of penalty, recalculation and stale flag on official documents: not found in one 30-paper Consensus search and one web search. That is a thin search.

---

## 4. Recent AI work: does keeping history help, and do models confuse old with current?

### Takeaway
Yes, models confuse them, often. Keeping history protects historical questions but creates a new risk: the old value gets used. Simple measures (clear labels, filtering, date order, or reading everything when the pile is small) do much of the work.

### Cited Findings

**Confusion when both values are present**

| Study | Result | Status |
|---|---|---|
| [Revoked but Still Authoritative](https://arxiv.org/abs/2609.08258) | On the two systems that exposed it, the revoked fact came back in 81 of 81 cases and outranked its replacement in 8 of 9 situations. Agents then acted unsafely in **44.2%** (358/810, Graphiti) and 42.1% (Zep) of trials. Returning the validity label cut this to 1.2%. Filtering cut it to 0 of 1,620 | Header says NeurIPS 2026 [full text, parts] |
| [MERIT](https://arxiv.org/abs/2609.05441) | With both values in view, models acted on the old one 49% (gpt-4.1-mini), 39% (GPT-4.1) and 19% (Haiku 4.5) of the time. If the old value came last: 47%. If the newest came last: 9% | Preprint [reader, first two thirds] |
| [STALE](https://consensus.app/papers/details/w:efbd9e71-d3eb-4b40-b7ce-b01eb9ce1f22/) | Best model 55.2% on 400 scenarios where the change is only implied | Preprint [abstract; figure quoted in Newer Is Not Truer] |

- The unsafe rate above partly reflects how the old policy was worded. Neutral wording cut it to 8.1%.

**Keeping against deleting**
- Hiding old passages left current questions unchanged (56 of 58) but dropped historical ones from **14/14 to 4/14**. [full text] — [2612.14093](https://arxiv.org/abs/2612.14093)
- **TEPA** is a warning: with full reversals, keeping everything and last-write-wins both scored 0.210, *below* no memory at all (0.309). Withdrawing by key scored 0.950. [abstract] — [2608.07429](https://arxiv.org/abs/2608.07429)

**Against simple baselines**
- **Ground Truth First:** for questions about past values, a plain sentence of history beat two-clock links, **79/81 to 72/81**, because showing the links "puts stale values back into the answerer's view". Reading the full history scored 97.9% against 96.8% for the best memory system, a tie. Synthetic data, single author. [full text, parts] — [2607.21962](https://arxiv.org/abs/2607.21962)
- **Zep:** on changed facts it beat full context with GPT-4o (83.3 against 78.2) and lost with GPT-4o-mini (74.4 against 76.9). Its headline "18.5%" is relative; the gain is 11 points. Vendor paper. [reader] — [2501.13956](https://arxiv.org/abs/2501.13956)
- **AsOf** (Reserve Bank of India rules): correct document in the top six 95.0% against 79.3%; outdated documents retrieved 0.4% against 57.0%; 300 questions. But the questions came from the same amendment links the tool uses, and there is no date-filter-only baseline. Its README says in-place revisions of RBI directions cannot be recovered from the website. [reader] — [GitHub](https://github.com/abdurhaq/asof)
- **German statutes:** limiting retrieval by date scored 0.78 to 0.88 on recent changes, web search 0.25 to 0.67. 312 questions overall, 115 in this group. [reader] — [2605.23497](https://arxiv.org/abs/2605.23497)

### Inferences
- **"A free chatbot with one good prompt":** a student who already holds all four DU notices does not need our memory. The pile is tiny, and reading everything ties with memory systems at that size. What the chat lacks is the earlier notice nobody saved, and a record of what we told this person on a given day.
- Never hand a model the bare chain. Give it the calculated answer, with history labelled and in date order.

### Gaps
- None of these tests uses Indian notices, scans, or a change that covers only some people.

---

## 5. Does showing people the history help or confuse them?

### Takeaway
Showing old and new together, clearly labelled, helps people who had already seen the old value. It can plant the wrong value in people who had not. Corrections raise accuracy but can cost some trust. All of this comes from news and misinformation studies, not deadlines.

### Cited Findings

**For showing the old value**
- **Reminder plus correction worked best.** Repeating the earlier false claim, labelled, before the true one gave the largest drop in false belief and the best memory of the correction. 52 undergraduates, eye tracking. Peer reviewed. [full text, parts] — [Wellons and Wahlheim 2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC12229981/)
- **Remembering the correction matters later.** Memory explained 66% of the variance in people sliding back to the old belief after a month (612 people). [abstract] — [Swire-Thompson 2023](https://consensus.app/papers/details/w:e0b54614-68ac-47ea-a4ee-4ba7fb6cd367/)

**Against, or with a cost**
- **"Not X" can teach X.** For people who had never seen the original, negated corrections *increased* mentions of the wrong idea. Two experiments. [abstract] — [Autry 2021](https://consensus.app/papers/details/w:a4e7884c-35ad-4b35-9898-5826f13e7d7a/)
- **Old information lingers.** Across 32 studies (6,527 people), correction did not fully remove its effect (r = -.05). It worked better when it came from the original source and was coherent. [abstract] — [Walter 2019](https://consensus.app/papers/details/w:a733605b-ff5c-458a-bf51-b7e45254cba5/)
- **Trust falls a little.** Retractions improved accuracy more than they hurt trust in the outlet. [abstract] — [Freitag 2023](https://consensus.app/papers/details/w:28a5ccb0-558f-456f-bb73-64ab7ff37238/)
- **Explaining why helps.** Corrections lowered trust in the author's expertise; explaining their value offset some of the harm (178 people). [abstract] — [De Vos 2026](https://consensus.app/papers/details/w:f42ad5cc-9600-483e-84bf-a507bd530d64/)
- **Origin labels can mislead.** Incomplete or invalid provenance led some of 595 people to disbelieve honest media. [abstract] — [Feng 2023](https://consensus.app/papers/details/w:8cdd02ff-f475-4ab7-a093-58e5a8f91db5/)

**Updates do not reach people by themselves**
- Citations to retracted papers on Wikipedia, where every edit is public, stayed uncorrected for a median of 5.8 years (1,181 citations). [abstract] — [Shi 2026](https://consensus.app/papers/details/w:1e778bf3-63d5-4597-97b8-8f5081e0b6c0/)

### Inferences
**Screen rule**
- *Student who saw the old date:* "You were told 25 November. A notice of 27 November moved it to 10 December."
- *New student:* show 10 December first. Keep history behind a tap.
- Give the reason and the source each time.
- An extension is not a "correction". The first notice was right when printed. Do not strike it through as if it were false.

### Gaps
- No controlled study found on deadline histories, "what changed" banners for public notices, change highlighting for lay readers, or medicine and guideline changes. I ran one 40-paper and one 30-paper Consensus search; the second returned mostly software papers.
- Test this with ten students: current date only against current date plus history. Ask "what is your date?" and "what will you do now?"

---

## 6. Has a dated history ever decided an outcome?

### Takeaway
What a page said on a date does matter in disputes. But I found **no case where a person won because they had kept a dated copy**. In three of the cases below the copy failed or hurt its owner. Sell the receipt as an explanation, not as proof.

### Cited Findings

| Case | What the dated record did | Lesson |
|---|---|---|
| ***Weinhoffer v Davie Shoring***, US Fifth Circuit, 2022 and 2024 [full text] — [2022](https://www.ca5.uscourts.gov/Opinions/pub/20/20-30568-CV0.pdf), [2024](https://www.ca5.uscourts.gov/Opinions/unpub/23/23-30566.0.pdf) | Auction page was gone. The buyer used a printout and a Wayback Machine copy to cap damages at $35,500. The appeal court excluded both as unauthenticated. Final award: **$169,725** | A copy without a witness can be worthless |
| ***Hitesh Kumar v University of Delhi***, Delhi High Court, 9 October 2025 [reader] — [judgment](https://delhihighcourt.nic.in/app/showFileJudgment/59309102025CW137592025_191904.txt) | Student said a round notice was missing from the usual tab. His own home page screenshot showed it. Dismissed. The duty was to "check all the places" | Record **where** a notice appeared, not only when |
| ***Arfina Mondal v University of Calcutta***, Calcutta High Court, 13 June 2016 [reader] — [Indian Kanoon](https://indiankanoon.org/doc/7158341/) | The notice she attached differed from the one on the site. Not entertained; she could challenge again | Keep the source address and file, not just a photo |
| ***Shiva Sharma***, Delhi High Court, 2025 (section 3) [full text] | What the extension did **not** say decided it | Record silence as a finding |
| ***Doctors for America v OPM***, US District Court, DC, 11 February 2025 [full text, order] — [order](https://litigationtracker.law.georgetown.edu/wp-content/uploads/2025/05/DRS-FOR-AMERICA_2025.02.11_ORDER-GRANTING-TRO.pdf) | Agencies told to restore pages "to their versions as of January 30, 2025" | Closest support: a dated version was the remedy itself |
| ***Moffatt v Air Canada***, 2024 BCCRT 149 [snippet] — [McCarthy](https://www.mccarthy.ca/en/insights/blogs/techlex/moffatt-v-air-canada-misrepresentation-ai-chatbot) | Customer won $812 using a screenshot of the chatbot's advice | The nearest win. It is a saved chat, not a page history |

**Indian evidence rules**
- Section 63(4) of the Bharatiya Sakshya Adhiniyam replaced section 65B. It needs a two-part certificate: Part A with the file's hash value, Part B signed by an expert. The Supreme Court declined to strike it down on 22 May 2026 and left open who counts as an expert. [full text, parts; Part A from snippet] — [order, *Pune Bar Association*](https://www.livelaw.in/pdf_upload/2026/05/27/pune-bar-association-v-union-of-india-676590.pdf), [Taxmann](https://www.taxmann.com/post/blog/section-63-bsa-certificate)

**Why keeping copies still matters**
- The Wayback Machine index listed **no copy** of any of the three DU extension notices, or of the bulletin at the address I used. Queried twice; the second time the server answered normally with zero rows. Its last listed capture of the DU Ph.D. page is 6 June 2026. [own check, 29 December 2026]

### Inferences
- Save the original file, its hash, address, page location and time seen. That costs little and makes a later certificate possible. It does not make the record admissible.
- Suggested wording: "This is what we saw and when. It is not legal proof."

### Gaps
- No consumer or audit case found, and no Indian case about a silently edited page. Indian Kanoon's search blocked automated access, so its database was not searched properly.
- A UK ombudsman case about reliance on wrong immigration guidance surfaced, but its page would not open, so it is left out.

---

## 7. What is the smallest data model, shown on the DU Ph.D. chain?

### Takeaway
One row per statement, never edited. Keep four dates apart: the deadline itself, the date printed, the date posted and the date we saw it. Calculate the answer; never store "current".

### Cited Findings
All four documents were opened for this note. [full text; the second by eye because it is a scan]

| # | Notice | Says | Printed | On server (India time)* | For whom | Relation |
|---|---|---|---|---|---|---|
| 1 | [Bulletin](https://www.du.ac.in/uploads/new-web/13102026_PhD-BoI_Revised_compressed.pdf) | "Last Date for **Payment of Fees**": Sun 15 Nov 2026 | Published 6 Oct, revised 10 Oct | not checked | All | sets |
| 2 | [Extension 1](https://www.du.ac.in/uploads/new-web/17112026_Extension-of-lastdate-of-admission-to-PhD-Programme.pdf) | "Completion of admissions", Phase I: Wed 25 Nov | 16 Nov | 17 Nov, 10:36 | All Phase I | extends 1 (**our inference**) |
| 3 | [Extension 2](https://admission.uod.ac.in/userfiles/downloads/2026/26112026_Extension-LastDate.pdf) | "Further extended": Thu 10 Dec | 27 Nov | 27 Nov, 17:55 | All Phase I | extends 2 |
| 4 | [Extension 3](https://admission.uod.ac.in/userfiles/downloads/15122026_Extension_Notice.pdf) | "For few departments ... further extended": Sun 20 Dec | 15 Dec | 15 Dec, 18:46 | Few departments, **not named** | partial, on 3 |

*File's "last modified" time. It is a stand-in for the posting time, not proof of it.

**Corrections and additions to earlier notes**
1. **The original date is for a different thing.** 15 November was for *fee payment*. The extensions move *completion of admissions*. The link between rows 1 and 2 is reasonable but is our reading. This matters for refunds.
2. **Every extension came after the old date had passed.** The printed dates are 1, 2 and 5 days late. On 26 November and 11 to 14 December, the only published general date had expired.
3. **The file name is not the date.** Extension 2 is named "26112026" but is printed and signed 27 November.
4. **Posting has legal weight.** The bulletin says a change in admission rules takes effect "from the date it is posted on the admission website". Extension 1's link points to du.ac.in, though the admission site's Ph.D. page links to it.
5. All three extensions leave the reference number blank and carry the same title.

**What the table answers**

| Question | Answer |
|---|---|
| Last date, as known on 20 November? | 25 November |
| As known on 26 November? | 25 November, already passed |
| As known on 12 December? | 10 December, already passed |
| As known today? | 10 December, or 20 December if your department is one of the few |
| What did we tell this student on 28 November? | Read from the `told` record |

### Inferences

**The file's schema fails on this very chain.** After 15 December, "10 December" is replaced for some departments and still valid for the rest. A single `status` and a single `supersedes` cannot hold that. The fix is a scope on each statement, which the team's schema already has.

**Do not use "was valid until Y" for a deadline.** A deadline is a value, not the period in which a notice was in force. A student could read "valid until 27 November" as a new deadline. Say: "Said 25 November. Replaced by the notice of 27 November."

**Changes to the team's existing schema** (`supersession_and_versions.md`, section 2):

| Add | Why |
|---|---|
| `posted_at` and `posted_basis` (server time, page, unknown) on `notice` | Posting date is separate from printed date |
| `found_at_url` and `page_location` on `notice` | *Hitesh Kumar* |
| `link_basis` on `assertion` (stated, inferred) | Row 2 to row 1 is inferred |
| `anchor` on dependent rules (printed date, "last date", unclear) | *Shiva Sharma* |

Keep `extends` separate from `corrects`. Keep `scope`, `told` and replay as they are. **Do not add a confidence penalty column.** The file says our schema lacks business time; that is partly right, because it has the printed date and the deadline value but not the posting date.

**The three tests the file demands**

| | Dated history with scope | Recalculate or show as open |
|---|---|---|
| Claim allowed | "We can show what each notice said, when we saw it, and what we told you" | "When a date changes, we rework your answer, or tell you what is missing" |
| Would falsify it | A dated table, or a chatbot given all the notices, does as well on the hard cases below | It moves a date that should stay, or stays silent on one that should move, in more than 1 of 20 cases |
| Closest prior art | Aura-memory, Zep, post-graph-rag, AsOf, SQL:2011 | Doyle 1979, DUNE, PACMI, PALIMPSEST |

The 1 in 20 threshold is a judgement.

### Gaps
- Which departments are meant is still unknown.
- I did not search DU's department pages for it. The Ph.D. page lists several department notices dated 10 and 11 December, which would be the place to start.

---

## 8. Is the planned test (10 chains, 3 supersessions each) any good?

### Takeaway
Not as written. An append-only table passes by design, the sample is too small, and it skips the hard cases. Change it before running it.

### Cited Findings
- **Chains that long are scarce.** In our own table of 44 exam and admission cycles, only **7** have three or more recorded changes: CUET UG, GATE, MHT CET, KCET, OJEE, NMMSS and IGNOU July 2026. With DU that makes 8. These are minimum counts, and not all are deadline changes. [own check] — `../Nine research directions reconsidered/notice_changes_table.csv`
- **The skill being tested is already near the ceiling.** With proper records, one system scored 121 of 123 on changed-fact questions. [full text, parts] — [2607.21962](https://arxiv.org/abs/2607.21962)

### Inferences
- **Small sample.** Changes within one chain are not independent. Zero errors in 30 allows a true error rate up to about 10%; counted as 10 chains, up to about 26% (95% limits, my calculation).
- **Wrong target.** It tests whether a label prints. The hard part is deciding that notice B changes fact F for person P.

**Better test**
- Use 20 real chains of any length, including ones that never changed.
- Compare four methods: a dated table filled in by hand; latest document wins; a chatbot given every notice and one good prompt; our pipeline from raw files.
- Include these cases: some departments only; notices found in the wrong order; a correction rather than an extension; a withdrawal; a missing middle notice; a dependent rule that must **not** move.
- Score separately: the right current answer, the right answer for a past date, the old value shown as current, and a wrong move of a dependent date.
- **Stop rule:** if the prompted chatbot, given all the files, matches the pipeline within one or two cases, claim only the collecting and the receipt. I expect this outcome for short chains.

### Gaps
- This test has not been run.

---

## 9. What can the team safely say?

### Takeaway
Claim 3 is true once built, but it is not a contribution.

### Inferences
- **Say:** "We keep every date we showed you, with the notice behind it. If it changes, we tell you what changed and rework your answer."
- **Do not say:** "new", "legal proof", "confidence score", or "the date was valid until".
- **Is the combination new?** I did not find a tool joining scoped notice history, unnamed groups and a record of what each student was told. The searches were limited: exact titles on arXiv, Zenodo and Consensus, two topic searches on Consensus, about 20 web searches, and AsOf on GitHub. Every part exists already.
- **Best use in a demo:** the DU timeline with its expired gaps, then *Shiva Sharma* to show why a moved date does not move everything.

### Gaps
- The Indian INDIACom 2026 "Provenance and Supersedence Ledger" paper noted earlier is still unread in full. It remains the most likely thing a judge will raise.

## Consensus message, word for word
Upgrade to Consensus Pro to include more data like study design and key takeaways for every result.: https://consensus.app/pricing/?utm_source=claude_desktop
