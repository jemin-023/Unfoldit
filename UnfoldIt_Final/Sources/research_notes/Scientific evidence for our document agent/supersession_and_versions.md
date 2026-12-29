# Supersession and versions: scientific basis for the notice ledger

As of 28 December 2026. Extends `why_assistants_miss_updates.md` and `currency_check_precedents.md`.

**Labels.** `[READ]` relevant full-text parts read. `[ABSTRACT]` abstract only. `[SNIPPET]` search summary only. `[OWN]` computed or run here from the team's data. Most 2026 papers below are preprints testing their own method on their own benchmark. "Consensus" links are where the paper was found.

**Verdict in five lines**
1. The ledger is well supported as engineering. It is **not a new idea**: an Indian conference paper describes a crawled, hashed, append-only "Provenance and Supersedence Ledger" for government portals, and an Indian app already shows whether a GST circular is superseded.
2. The hard part is linking the right notices, not storing versions.
3. A ledger with a gap can make an AI model **worse** than having no ledger.
4. "Nothing newer found" is weak evidence while the original deadline is still near.
5. What remains ours is a combination plus a hard domain. Say "we did not find this combination", never "first".

---

## 1. What do the key papers show, and is TIDE comparable to our test?

### Takeaway
TIDE is now the nearest benchmark, so the old gap note ("no benchmark found") needs changing. But its 26.7% does not measure our failure. The most useful paper for us is a different one, on incomplete amendment records.

### Cited Findings

**TIDE** `[READ]`, preprint: [arXiv 2608.08512](https://arxiv.org/html/2608.08512), [Consensus](https://consensus.app/papers/details/w:9d6db10f-30a5-4d3d-9812-53583ad7de37/?utm_source=claude_desktop)
- 644 Bangladesh customs instruments, 3,050 question and answer pairs, eight tasks, nine models, three settings: no document, retrieval, and correct document supplied.
- The 26.7% comes from "Context Misalignment", the smallest task (**n = 116**). A short, model-written misleading passage is put before the question, and the model must still give the correct value.
- In the setting that produced 26.7%, **the correct official document is also in the prompt**.
- 26.73% is GPT-5.2's strict score. It is not the table's best: Kimi-K2.5 scored 27.62%. Claude Sonnet 4.5 scored 14.71%, Gemini 3.5 Flash 19.88%.
- The strict score is harsh, because a wrong date on a single-date item scores zero. A separate behaviour table says models stated the authoritative value 66% of the time and adopted the planted one 16%. With no document they adopted it 65% of the time.
- Best overall average: 68.5%.

| | TIDE misalignment task | Our DU test |
|---|---|---|
| Old material | Short generated passage with a wrong detail | A real, complete, official notice |
| Is the right version supplied? | Yes, in the 26.7% setting | No, it must be found |
| Main skill tested | Resolving a conflict in the prompt | Asking "is this still current?", then finding it |
| Tools | None | Consumer apps with web search |

**Do not write "models detect outdated documents only 26.7% of the time" beside our 0 of 9.** Safe wording: "In a 2026 benchmark, a false version claim in the prompt still broke most answers even when the correct document was there."

**What LLM judges verify** `[READ]`, preprint, 48 RFC replacements: [arXiv 2611.01311](https://arxiv.org/html/2611.01311), [Consensus](https://consensus.app/papers/details/w:1ec10ab0-71e5-49e0-873e-1d4d8c1a08d7/?utm_source=claude_desktop)
- Judges saw the text of both documents plus a line from an amendment record. For 24 replaced documents the authors deleted the link, so the record wrongly said "in force".

| Model | Caught from the two texts alone | Caught with the gappy record |
|---|---:|---:|
| Gemini 3.1 Pro | 23/24 | **1/24** |
| GPT-5.5 | 23/24 | 9/24 |
| Claude Opus 4.5 | 17/24 | 9/24 |
| Gemma 4 26B | 13/24 | 0/24 |

- Changing the line to the true statement "no replacement recorded" **did not help**. Calling it an unverified note, or warning that it was incomplete, restored most catches for three models, along with false alarms.
- With no record, every wrongly flagged update had a near-identical title. Identical titles are exactly the DU situation.

**Stale-Document Poisoning** `[READ]`, preprint, 317 reversals: [arXiv 2609.31342](https://arxiv.org/html/2609.31342), [Consensus](https://consensus.app/papers/details/w:7f2482c5-8041-4e03-b05e-8e5fd3f5cfef/?utm_source=claude_desktop)
- One outdated document flipped previously correct answers: 30% (Llama) and 37% (Qwen). Told to follow the document: 66% and 75%. In a stress test GPT-5.5 flipped on 74 of 83 medical items.
- Dates alone barely helped. **Stating when the old text stopped applying did**: Qwen-72B made 50 of 50 required switches, Llama-70B 47 or 50 of 50 depending on format.
- Limit: these models already knew the right answer. No model already knows a DU extension.

**VersionRAG: correction to our notes** `[READ]`: [arXiv 2510.08109](https://arxiv.org/html/2510.08109), [Consensus](https://consensus.app/papers/details/w:0b8b1681-db42-47df-9873-9fb31391cc12/?utm_source=claude_desktop)
- "58% against 90% on 100 questions" is version 1. The current paper reports **up to 94.4%** against 40.5% for plain retrieval with the same model (869 software questions), and 74.8% against 24.5% on 547 UK legislation questions.
- The decisive control: a **plain metadata filter scored 85.5%** against 86.1% for the version graph without its change layer (p = 0.48). Clean version fields do most of the work.
- The change layer added 12 to 15 points on explicit changes and 21 to 36 on changes found by comparing texts.
- With only 26% of versions present, strict accuracy on implicit changes fell from 82.2% to 19.6%, although 85.0% of answers still named the right *interval*. So with a gap a system can say "changed between A and B" but not exactly when. A missing middle version is our 27 November case.
- It assumes one ordered line of versions. Branches were not tested.

**MemStrata** `[READ]`, single author: [arXiv 2606.26511](https://arxiv.org/html/2606.26511), [Consensus](https://consensus.app/papers/details/w:725c7ac8-4c15-4a2a-b870-283d4d4c5430/?utm_source=claude_desktop)
- Rule: normalise (subject, relation, object). If subject and relation match and the value differs, close the old row and open the new one. It uses no similarity threshold.
- The 0.59 AUROC for similarity (near chance) comes from **98 labelled pairs**.
- It scored 0.95 to 1.00 on templates with one value per fact. On messier sentences, key extraction fell to about 44% and it **lost** to ordinary retrieval, 0.62 against 0.74.

**Key assignment is the bottleneck** `[READ]`, preprint: [arXiv 2610.10265](https://arxiv.org/html/2610.10265), [Consensus](https://consensus.app/papers/details/w:10a71b6f-c960-4099-8d0d-119fbd86a714/?utm_source=claude_desktop)
- With correct keys, 0 of 1,200 prompts exposed a stale value, against 70.3% without keys.
- A missed link leaves both values visible. A **false link silently deletes the correct value**: at a 5% false-merge rate, 6.1% of queries lost it; at 20%, 22.5% did.
- Four small language models found more keys than a rule extractor, yet gave worse results because they filed facts under the wrong key.

**Others**
- **Presentation, Not Mechanism** `[READ]`, 2,907 questions: a detailed ledger seemed 18 points better, but almost all of that came from clearer layout. Simple "live or dead" marking beat fine relation types by 8.4 points. — [arXiv 2607.16019](https://arxiv.org/html/2607.16019)
- **Asking For An Old Friend** `[READ]`, ICAIL 2026, 312 German statute questions: on recent amendments, retrieval limited by validity date scored 0.78 to 0.88, web search 0.25 to 0.67. A curated dated corpus beat open search. — [arXiv 2605.23497](https://arxiv.org/html/2605.23497), [Consensus](https://consensus.app/papers/details/w:16057992-e55a-4bcd-9e79-f614cb86d079/?utm_source=claude_desktop)
- **TimelyRAG** `[READ]`, EMNLP Findings 2026: up to +28.6% nDCG@10 by adding time distance to ranking. Its benchmark has a University part, but it is **synthetic and in Korean**, written by an LLM. — [arXiv 2609.11572](https://arxiv.org/html/2609.11572), [Consensus](https://consensus.app/papers/details/w:74e25f46-06bf-4cec-b81e-de0e7c06bde4/?utm_source=claude_desktop)
- **SupersedeRank** `[ABSTRACT]`, single author: current evidence ranked first for 99.8% of 1,506 queries, but only where official records state the old and new value. — [Consensus](https://consensus.app/papers/details/w:d0faa3bd-53a8-4083-8772-026c34a4a4d0/?utm_source=claude_desktop)
- **EviLedger** `[SNIPPET]`, clinical preprint; full text did not load: stale citations 14.7% to 1.2%, by its own account. Do not use on a slide. — [Research Square](https://www.researchsquare.com/article/rs-8769058/v1)
- **Controlling Authority Retrieval** `[READ, partly]`, single author: argues that a replacement must be searched for by its *scope* (which body, which subject), because it may not resemble the question. Similarity search found the full current set for 17% of overruled US cases, scope search for 93%. — [arXiv 2604.14488](https://arxiv.org/html/2604.14488), [Consensus](https://consensus.app/papers/details/w:ca935d15-5cf7-4a37-84e5-90fbb9328a2a/?utm_source=claude_desktop)

### Inferences
- **Our ledger must never tell the model, or the user, "current".** It should pass facts: what was listed, opened, read and left unread.
- The better design keeps the model away from the decision. The model extracts fields; code resolves them.
- Fine relation types must be justified by what the resolver needs, not by accuracy claims.

### Gaps
- Still not found: a test where a user uploads a real superseded notice without mentioning it. TIDE is the closest.
- None of these papers tests image-only Indian notices.

---

## 2. How should amendment chains be represented?

### Takeaway
Use typed, dated links between notices and resolve **each field separately** (admission date, fee date, venue). Store what the notice said and when we learned it. Compute the current answer; do not store it as truth.

### Cited Findings
- **Two clocks.** *Valid time* is when a fact holds; *transaction time* is when the system learned it. This lets us replay "what did we tell this student on 1 December?" `[READ]` — [MemStrata, crediting earlier database work](https://arxiv.org/html/2606.26511)
- **legislation.gov.uk** `[READ]` records each change as an *effect*: type, affecting and affected provision, savings, extent, in-force dates, and whether it has been applied. A change can come "partly into force" one or more times "for specific geographic extents or purposes". That is the closest official model for partial scope. — [Data documentation](https://legislation.github.io/data-documentation/model/effects.html)
- **ELI** `[SNIPPET]` separates "amends" from "repeals", and its force status includes *partially in force*. — [EUR-Lex glossary](https://www.eur-lex.europa.eu/eli-register/glossary.html), [schema.org](https://auto.schema.org/Legislation)
- **Akoma Ntoso** `[SNIPPET]` has separate records for changes to text, force, efficacy and scope. Scope changes are either `exceptionOfScope` or `extensionOfScope`. — [OASIS scopeMod](https://docs.oasis-open.org/legaldocml/akn-core/v1.0/csd01/part2-specs/material/AkomaNtoso30-csd13_xsd_Element_scopeMod.html)
- **Revival is not automatic in Indian statute law.** Section 7 of the General Clauses Act 1897 makes it "necessary" to state expressly that a repealed enactment is being revived. Section 21 lets an authority rescind its own notifications. `[READ]`, unofficial copy — [Legal Authority](https://www.legalauthority.in/bare-act/general-clauses-act-1897)
- **Partial change fits badly in free text.** A deployed Chinese system chose typed fields partly because "free text expresses partial supersession poorly", and because a new notice then updates one link instead of re-indexing a family. It resolves version and scope by rules, with human review at entry. `[READ]` — [DeepKnown, arXiv 2609.18769](https://arxiv.org/html/2609.18769v1), [Consensus](https://consensus.app/papers/details/w:51564508-c893-4a52-b715-48ad13fd670b/?utm_source=claude_desktop)
  - It scored 97.7 against 88.1 for Gemini File Search on 200 questions. **Do not credit the gap to versioning**: the retriever, model and index also differed. The authors sell the product.

### Relation types

| Type | Meaning | Effect on the field |
|---|---|---|
| `sets` | First statement | Starts the chain |
| `replaces` / `extends` | New value for everyone | Becomes the general value |
| `partial` | New value for some | Adds a branch; scope required |
| `withdraws` | Cancels an earlier change | Removes that change; revival needs a person |
| `corrects` | Corrigendum | New value from its own issue date; keep the error visible |
| `restates` | "Revised" or reposted, same value | No effect, no alert |

### Schema (Postgres)

```sql
create type rel as enum('sets','replaces','extends','partial','withdraws','corrects','restates');
create type tri as enum('yes','no','unknown');

create table chain(            -- one row per FIELD, not per document
  id int primary key, issuer text not null,
  programme text, phase text, session text, field text not null);

create table notice(
  id int primary key, issuer text not null, sha256 text unique not null,
  printed_date date, seen_at timestamptz not null,
  read_state text not null check (read_state in ('listed','opened','read','unreadable')));

create table scope(id int primary key, label text not null,
  members text[]);             -- NULL = the issuer did not name them

create table assertion(
  id int primary key, chain_id int not null references chain,
  notice_id int not null references notice, relation rel not null,
  value date, scope_id int references scope,
  target_id int references assertion, revives tri not null default 'unknown',
  issued date not null,        -- printed date
  evidence text not null,      -- crop of the exact line
  recorded_at timestamptz not null, confirmed_at timestamptz, rejected_at timestamptz,
  check ((relation='withdraws') = (target_id is not null and value is null)),
  check ((relation='partial') = (scope_id is not null)));

create table scope_answer(user_id int, scope_id int references scope,
  answer tri not null, basis text, recorded_at timestamptz not null);
create table suspect(chain_id int references chain, notice_id int references notice,
  primary key(chain_id, notice_id));      -- may belong; not yet cleared
create table told(user_id int, chain_id int, at timestamptz, result jsonb);
```
For production add: a `listing` table (page, link title, file name date, server date, first and last seen), row-level security, and a non-date value type.

### Resolver: `resolve(chain, user, known_at)`
1. Take assertions recorded by `known_at` and not rejected. Separate confirmed from proposed.
2. Remove any assertion targeted by a confirmed `withdraws`. Ignore `restates`.
3. **General value** = newest remaining assertion without a scope, ordered by *issue* date, never by discovery order.
4. **Partial values** = scoped assertions issued on or after the general one. Read this user's answer for each scope: yes, no or unknown.
5. Yes: use the partial value. No: ignore it. Unknown: keep both as branches.
6. Status:
   - `PROVISIONAL` if a suspect notice is unread, a link is unconfirmed, revival is unconfirmed, the general date is missing, two general notices share a date, or a later general date is earlier than an older partial date.
   - `CONDITIONAL` if more than one branch remains. Show each result and the one question that settles it.
   - `FINAL_AS_CHECKED` otherwise. Never "current".
7. Save the output in `told`. Alert holders only when the output changes.

**Tested here** `[OWN]`: a prototype ran in an in-process Postgres (PGlite). **14 of 14 hand-written cases passed.** This shows the logic is consistent, not that it is accurate on real notices.

| Case | Result |
|---|---|
| Real DU chain, department unknown | Conditional: 10 or 20 December |
| Same chain found in the wrong order | Same result |
| Department says yes / no | 20 December / 10 December |
| Replay as known on 1 December | 10 December |
| Extension withdrawn | Provisional until a person confirms the old date returns |
| "Revised" notice, same date | No change |
| Unread candidate, or unconfirmed link | Provisional |
| Only the partial notice is held | Provisional, "general date missing" |
| Later general date earlier than an older partial date | Provisional, needs a person |

### Inferences
- "Withdrawn, so the original revives" should be the *suggested* reading, not a default. Section 7 covers enactments, not college notices, but it shows revival cannot be assumed. The revived date may also have passed already.
- A corrigendum may mean the original was *always* wrong. Whether it applies backwards is a question for the issuer.

### Gaps
- No Indian standard for typed links between notices was found. No legal source was found on revival of rescinded *notifications*.

---

## 3. How do papers link an amendment to its original, and how well?

### Takeaway
Reported scores near 98% depend on the amendment **naming** its target. Without that, treat linking as record linkage: compare fields, allow "unknown", veto conflicts, and let a person confirm.

### Cited Findings

| Work | Data | Result | Fits us? |
|---|---|---|---|
| [Legislation network, 2020](https://consensus.app/papers/details/w:e85b009e-bbc4-474b-b9f0-19e1b9d46a4e/?utm_source=claude_desktop) `[ABSTRACT]` | Statutes citing statutes | Over 98% precision and recall | No, explicit names |
| [Vietnamese references, 2023](https://consensus.app/papers/details/w:942e4489-19ef-4504-be48-1c65013df65e/?utm_source=claude_desktop) `[ABSTRACT]` | 5,031 documents, 61,446 references | F1 99.4% | No, explicit names |
| [Polish amendments, 2021](https://consensus.app/papers/details/w:1abb5910-e3c6-40ee-a846-c704d8ffd571/?utm_source=claude_desktop) `[ABSTRACT]` | Over 200 amending bills | F1 96.3 to 98.2% | No, formal drafting |
| [LexSR, Suriname, 2026](https://consensus.app/papers/details/w:8c81ec99-212f-486b-8a08-a68a1a60d13d/?utm_source=claude_desktop) `[ABSTRACT]` | Mostly scanned laws | 100% precision, 93.5% recall on 65 curated cases; **only 21% of citations resolved in the real corpus** | **Yes, best warning** |
| [GVD, 2026](https://arxiv.org/html/2609.17696) `[READ]` | 300 balanced pairs, 59 families | F1 0.971; plain embedding similarity 0.704 | Partly: finds the family, not which one is in force |

- **NEPVERSA** (Nepali law, single author) `[ABSTRACT]` states our core risk: "a missed amendment is indistinguishable from a provision never amended". — [Consensus](https://consensus.app/papers/details/w:53af26b5-df68-4564-9c4b-b2411ce16d81/?utm_source=claude_desktop)
- **Entity resolution in practice** `[ABSTRACT]`: precision needs hard vetoes, recall needs more varied candidate search, and one false link can chain unrelated records together. — [Consensus](https://consensus.app/papers/details/w:c78dbe38-629f-4c56-b26f-c5bb817296e6/?utm_source=claude_desktop)
- **Fellegi-Sunter linkage** gives each field a weight for agreeing or disagreeing, then splits pairs into link, non-link and human review. This is the textbook description, from general knowledge; the overview cited was seen as an `[ABSTRACT]` only — [Winkler 2014](https://consensus.app/papers/details/w:073f2405-7d1e-46d4-820d-15dbe7b2a07c/?utm_source=claude_desktop)
- **Our own sample, clarified:** "0 of 17 linked to the old notice" means no *hyperlink*. In the text, 6 cited the old notice by number and 3 by date. **8 of 17 did not identify it at all.** — `how_often_notices_change.md`, section 3

### Recommended method
1. **Search by scope, not similarity.** List everything from the issuer in the time window with a change word or the same normalised title.
2. **Extract** issuer, programme, phase, session, field, printed date, old value, old reference.
3. **Compare each field three ways:** equal, conflict or unknown.
4. **Veto** on any conflict: Phase I against Phase II, 2025-26 against 2026-27, fee date against exam date.
5. **Strong positive clues:** cites the old number or date; "extended from X" where X equals our stored value.
6. **All equal:** propose the link. **Any unknown:** list as suspect and block a final result. A person confirms.

**Weakness found in `check_notice.py`** (from reading the code, not reproduced):
- Its `same` filter uses plain equality. A notice whose dates were read but whose *phase* was not is left out of both `chain` and `could_not_read`. **It disappears silently**, the very failure the ledger is meant to prevent.
- Two unknown fields count as equal (`None == None`).
- It skips files by file-name date, although our own notes say file-name dates are unreliable.

### Gaps
- No published precision or recall was found for linking short administrative notices without references. We would have to measure it.

---

## 4. Polling, and what "nothing newer found" honestly means

### Takeaway
An empty search lowers the chance of a change; it does not remove it. In our own data, a quiet first three weeks means very little.

### Cited Findings
- Cho and Garcia-Molina model page changes as a Poisson process and call it a good fit for web pages `[ABSTRACT]`. — [Page refresh policies, 2003](https://consensus.app/papers/details/w:bf7f67b9-ed27-46bb-8ddb-23763f68f23d/?utm_source=claude_desktop)
- They also show that better rate estimates improved crawler freshness by 35% in one example `[ABSTRACT]`. — [Estimating frequency of change, 2003](https://consensus.app/papers/details/w:521fabb0-08ff-46ae-9d35-1daf154f75cf/?utm_source=claude_desktop)
- The standard estimator **breaks when no change has been seen**, or when every visit shows a change `[READ]`. — [Avrachenkov et al.](https://arxiv.org/html/2004.02167) Google researchers found that a prior helps for newly added pages `[ABSTRACT]`. — [Grimes and Ford 2008](https://consensus.app/papers/details/w:68a14376-1efe-41a0-af39-2686b40fb337/?utm_source=claude_desktop)
- **Capture-recapture** estimates what two searches both missed, from their overlap. Merged lists are likely to be biased downwards, and dependence between lists must be modelled `[ABSTRACT]`. — [Chao 2001](https://consensus.app/papers/details/w:cb97ac31-7d2e-44a2-b1f1-1eb8cddd2963/?utm_source=claude_desktop) Two methods applied to one literature search estimated 82 and 127 missing articles `[ABSTRACT]`. — [Rücker 2011](https://consensus.app/papers/details/w:0d3a5e38-a30b-4dd3-af34-5a7869730d0c/?utm_source=claude_desktop)

### Own calculation `[OWN]`, from the dated tables in `how_often_notices_change.md`
Chance that a notice with no change so far is changed later:

| Days since the opening notice | NTA (20 openings) | BCECE (40 openings) |
|---:|---:|---:|
| 0 | 16/20 = 80% | 20/40 = 50% |
| 14 | 15/19 = 79% | 13/33 = 39% |
| 21 | 12/16 = 75% | 7/27 = 26% |
| 30 | 2/6 = 33% | 3/23 = 13% |
| 45 | 0/4 | 1/21 = 5% |

- Median time to first change: 26 days at NTA, 16 at BCECE. At NTA, 13 of 16 first changes came on days 19 to 29.
- Limits: two issuers, small cells, first count (NTA was later recounted as 18 of 23), recent openings may still change, and one reader coded it.

**Formula.** Let π be the chance a change already exists and s the chance our search would find it:
P(change exists | nothing found) = π(1−s) / (π(1−s) + 1−π)

| | s = 0.5 | s = 0.8 | s = 0.9 |
|---|---:|---:|---:|
| π = 0.5 | 33% | 17% | 9% |
| π = 0.8 | 67% | 44% | 29% |

**s has never been measured for UnfoldIt**, and π must mean "changed by today", not the lifetime 50 to 80%. These rows are illustrations only.

### Inferences
- **Poll by deadline, not at a constant rate.** NTA changes cluster, so a steady Poisson rate is a poor model for one chain. Proposal: daily normally; every 3 hours from five days before to three days after any stored deadline. The average delay is half the interval. These intervals are judgement, not optimised.
- After 30 daily checks with no change, the 95% upper limit is still about 0.1 changes per day (simple "rule of three"). A new issuer needs a borrowed prior.
- **Do not show a completeness percentage.** Two pages of one university fail together, which makes capture-recapture too optimistic.
- Suggested text: "On 28 December at 14:10 we checked 2 DU pages. 9 change notices listed, 8 read, 1 unreadable. We found nothing later. DU can still issue one, and past notices often changed close to the last date."

### Gaps
- No Indian university page has a measured change rate. An issuer that silently replaces a file at the same address needs a hash check; how often this happens is unknown.

---

## 5. Is it new? The novelty statement, tested part by part

### Takeaway
Every part exists somewhere. The combination was not found, but this was a limited search of papers and public pages, so claim it modestly.

### Cited Findings

| Our claim | Closest prior art | Verdict |
|---|---|---|
| **Notice ledger** | [Kumar et al., INDIACom 2026](https://consensus.app/papers/details/w:dc361409-14d7-47f8-bb66-ed2eadbd4183/?utm_source=claude_desktop) `[ABSTRACT]`: crawls government portals, stores title, version, time and SHA-256 hash in an append-only "Provenance and Supersedence Ledger", follows the chain to the newest version. Reports 87.2% accuracy | **Not new.** Even the name is close. The abstract mentions no scans, partial scope, unread items or alerts |
| **"This circular has been superseded"** | [GST Press](https://apps.apple.com/in/app/gst-press/id1213423975) `[READ, store page]`, Indian app: shows if a circular "has been amended or superseded" and opens the newer one | **Not new** for tax. The user looks up a circular; no upload is mentioned |
| **Version and scope rules** | [DeepKnown](https://arxiv.org/html/2609.18769v1) `[READ]`: 1,126 registered users, about 73,000 documents | **Not new** |
| **Recall alert to holders** | Zotero and Crossmark (see `currency_check_precedents.md`); GST Press alerts on *every* new circular, and its page does not say holders of an old one are told | **Pattern not new.** Not found for Indian notices |
| **Scan to see if a paper is outdated** | [Asite](https://help.asite.com/en/articles/9546254-use-a-qr-code-on-a-file), [Catenda](https://support.catenda.com/en/articles/9330787-revision-verification-via-qr-code-on-pdfs) QR checks `[SNIPPET]` | **Not new** when the issuer adds a code. We need no issuer help |
| **Unnamed partial scope kept as two results** | legislation.gov.uk models partial extent, but editors name it | **Not found** in a consumer tool |
| **An unread item blocks the final answer** | [Governed Persistent Memory](https://consensus.app/papers/details/w:855461ec-655e-436d-8e74-7b077247bdcb/?utm_source=claude_desktop) `[ABSTRACT]` uses "fail-closed" release | **Principle not new.** Not found applied to an issuer's list |

**A warning about recall.** A randomised trial emailed authors of 86 publications that cited retracted trials. **51% replied, but only 9 publications were corrected after a year.** Contacting more people raised replies, not corrections. `[READ, abstract page]` — [Peer Review Congress](https://peerreviewcongress.org/abstract/effect-of-alerting-authors-of-systematic-reviews-and-guidelines-that-research-they-cited-had-been-retracted-a-randomized-controlled-trial) Students have more at stake, so it may not transfer, but "alert delivered" is not "problem solved".

### Inferences
**Safe statement:** "Tools already track superseded laws, tax circulars and research papers. We did not find one that starts from a student's photo of a college notice, where the issuer's list is undated, files are scans, and the notice does not say who is covered, and that shows what it could not read and later alerts everyone holding the old copy."

**Do not say:** "first", "nobody does this", "the notice ledger is our invention", "we guarantee it is current".

**Strongest honest edge:** a human-checked chain per local issuer, plus openly showing what was not read. The first grows with use; the second is a design choice rivals could copy.

### Gaps
- The Kumar paper's full text was not found. **Someone should read it before the pitch**, because a judge could raise it.
- One search for Indian exam and college notice apps surfaced news sites and notice aggregators, not a holder alert. That is weak evidence of absence. No patent search was done.

---

## 6. What this means for UnfoldIt

### Takeaway
Fix the silent-drop weakness, stop using the word "current", and measure linking before claiming accuracy.

### Inferences

**(a) Design decisions**
1. Resolve per field, with the schema in section 2.
2. Three-way field comparison. "Unknown" goes to a person.
3. Never pass ledger status to the language model as authority.
4. Where a model drafts text about an old notice, give the boundary explicitly: "applied until 27 November; replaced by notice X".
5. Order by printed date. Keep file-name and server dates only as evidence.
6. Put human effort on false links first, since they hide the right answer.
7. Alert only when the resolver's output changes, and ask the user to confirm the action.

**(b) New ideas**

| Idea | Closest prior art | Why it might fail |
|---|---|---|
| **Old-value handshake.** If a notice says "extended from 25 November", that must equal our stored value. A mismatch means a notice in between is missing | Consistency checks in legal consolidation | Many notices do not state the old value |
| **Deadline-aware freshness.** Show how often this issuer changed notices at this stage, and check more often near the deadline | Crawl scheduling | Small samples; may cause students to wait for an extension. Always show the present date as the one to meet |
| **Ledger-blind second reader.** A model reads the two notices *without* seeing the ledger; disagreement goes to a person | Follows from [2611.01311](https://arxiv.org/html/2611.01311) | More false alarms on identical titles |
| **Scope answer pooling.** One student's reply from the department office settles the branch for classmates | Crowdsourced status reports | False or forged replies; needs proof and two confirmations |
| **"What we told you" receipt.** Replay past advice from the `told` table | Bi-temporal audit | Low demand from students, useful for trust |

**(c) Experiments, thresholds fixed now**

1. **Linking test (do first).** BCECE file codes give almost free correct answers: `ITICAT26_01` and `_03` belong together, `_06` starts another round.
   - Mask codes and reference numbers. Use 60 true pairs and 60 hard non-pairs (same exam, different round or field). Freeze rules on a separate 20.
   - Baselines: title similarity, and "newest with the same title".
   - **Pass:** at most 1 false link in 60, recall at least 80%, and *zero* silent drops. Even 0 errors in 60 still allows a true rate up to about 5%.
2. **Ledger-gap test.** 24 real replaced notices, one model, three conditions: both notices only; plus a ledger line wrongly saying "no later notice"; plus "2 listed, 1 unread".
   - **Pass for our wording:** catches at most 2 below the notices-only condition. **If it fails**, hide the ledger from the model entirely.
3. **Search sensitivity (measures s).** 40 opening notices from 4 issuers whose later change is already known, found by a second person. Give the app only the opening notice.
   - **Pass:** at least 34 of 40 found, and every miss visible as unread or unknown. At 34 of 40, the 95% interval is still roughly 71 to 93%.

**(d) Corrections to existing project material**
- VersionRAG "58% against 90%": replace with the current figures, or drop it.
- "No benchmark was found where a user uploads a superseded notice": add TIDE as nearest, with the differences above.
- "0 of 17 linked": say "none had a hyperlink; 8 of 17 did not identify the old notice at all".
- "Notice ledger" as a headline invention: change to "a checked record per issuer".

### Gaps
- Not verified: full text of Kumar et al., SupersedeRank, EviLedger, LexSR, NEPVERSA and the older linkage papers; official text of the General Clauses Act; current ELI and Akoma Ntoso specification pages.
- The Cho and Garcia-Molina papers were read as abstracts only, so no formula of theirs is quoted.
- The schema test used hand-written cases by the same author as the resolver.
- Seven Consensus searches were used. A paper outside them may exist.
