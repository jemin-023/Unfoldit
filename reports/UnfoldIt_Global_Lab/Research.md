---

**01   /   Decision brief**

# UnfoldIt beyond college notices

> Give the phone a job that lasts beyond the first answer. Keep track of which parts of the user’s work depend on a document, ask for the smallest useful piece of evidence, and show exactly what needs repair when something changes.

## The demo I would build

A UK statistics bulletin corrected a figure for supervisors from 62% to 65%. The same bulletin still correctly reports 62% for a broader group. A student has used both figures in a report. The student’s phone highlights the one sentence that needs editing, reverses a threshold comparison, leaves the overall figure alone and shows why a majority claim still holds. The correction is real. The student’s draft is a demonstration. [\[41\]](https://cy.ons.gov.uk/economy/economicoutputandproductivity/publicservicesproductivity/bulletins/timeuseinthepublicsectorgreatbritain/furtheranalysisfebruary2024/pdf#page=1)

That is a stronger test than finding a newer PDF. Give every competitor the correction, the original and the draft. Measure which dependent claims they repair, which correct claims they disturb, how much private material they need and what happens when the correction arrives after export.

## Three engineering bets, in priority order

| Bet | What the user gets | Test that could overturn it |
|---|---|---|
| Selective repair | A list of affected sentences, amounts, reminders and pending actions, with proposed edits. | A full reread repairs as precisely at comparable cost. |
| Targeted capture | A camera prompt for one useful region, or an explanation that the visible evidence suffices. | A standard scanner plus a checklist is as quick and accurate. |
| Verified completion | A distinction between a draft, an attempted action, a receipt and an accepted result. | Receipt access is too rare, or checking adds more work than it saves. |

## What is established

The project already has substantial exploratory research. This review adds a fresh analysis of 66 linked pairs, an international correction replay, executable simulations and a mobile implementation plan. No live competitive win, production extraction accuracy, patent novelty or phone performance has been established.

_Research and engineering review   /   29 December 2026   /   Prepared for the UnfoldIt team_


---

**02   /   Evidence audit**

# What the team already knows

## The direction changed for good reasons

The early work on administrative burden and complaint readiness asked whether people could complete a process. The next proposals combined one answer per issuer, checking promises against contracts, and follow-up after a scan. The December reports narrowed the demo to document currency, scope, rule conflicts, unread evidence and follow-up questions. Keep the original completion goal.

International leads already exist in global_cases_a.md and global_cases_b.md. The experiments, labeled notices and executable checker are much more concentrated in Indian education. The missing step is to test the same technical design on structurally different documents.

| Evidence in this workspace | What it supports | Limitation |
|---|---|---|
| 25 Dec · 27 web chats | All three apps handled the promise comparison and explained the refund text well. No plain DU run in that test found the later notice. | Different tasks, accounts and prompts. The later signed-in results change the interpretation. |
| 29 Dec · 38 saved chats | Appeal body and deadline correct in 6/6. ChatGPT scored 13/16 searching and 15/16 with documents on the original key. | Six appeal trials, 32 scope answers, one scorer. Changing R14 after seeing results raises 13 to 14. |
| Hand-coded forward matching | Of 57 replaced items, 53 warnings, 45 correct newest targets, 8 wrong targets, 4 misses. Five false alerts among 63 other items. | Exploratory forward analysis. No replacement means none labeled in the set. |
| Synthetic camera pilot | 478/480 when both versions were stored. At the strict cutoff 1/120 unseen versions was accepted and 25–60% needed a fallback. | Flat synthetic pages and known originals. Field performance unknown. |

> Drop the sales claims around appeal routing, scope, better explanations, outdated answers and inconsistent openings. Keep the underlying quality checks.

_Local evidence · Live chatbot test.md · tests/RESULTS.md and answers JSON · pilot/forward_results.txt · Scientific evidence for our document agent.md_


---

**03   /   New analysis**

# What disappears between versions?

I compared the event fields recorded for each directly linked pair in the pilot. Each key is the literal event and phase stored in a slot. I compared sets of values, preserving blank phases. A missing key means absent from the later annotation. It says nothing by itself about what the issuer intended.

| Pair selection | Pairs | All old keys present | Some absent | No overlap |
|---|---|---|---|---|
| All labels, event + phase | 66 | 35 | 29 | 2 |
| Stronger labels, event + phase | 35 | 19 | 15 | 1 |
| All labels, event only | 66 | 36 | 29 | 1 |
| Stronger labels, event only | 35 | 20 | 15 | 0 |

> In 31 of 66 pairs, a whole-record replacement would remove at least one previously recorded field. The same risk appears in 16 of 35 pairs with a citation or matching old value. Both counts describe annotations in this corpus.

## What the comparison reveals

Across 209 parent key occurrences, 95 are absent from the child, 107 have different values and seven repeat exactly. Seven pairs mix a changed value with an identical one. The later KCET record kcet4 changes the fee field, repeats the exam date and leaves out registration. One label such as “replaced” loses all three distinctions.

Two disjoint pairs deserve re-annotation. For example, du_phd0 links to du_phd3 even though registration and fee fields do not match the admission completion field. That may reflect a case-level relation rather than a replacement. Keep separate relations for “related to” and “changes this value.”

## How to interpret the count

There are 121 records, including 64 labeled changes, 40 non-changes, 16 orphans and one exclusion. Multiple parents yield 66 edges. The stronger subset has 33 children and 35 edges. Links and fields were manually coded and share issuers. Counts are descriptive, exploratory and dependent. The analysis did not reread every original PDF.

_Reproduce with audit.py · See audit_output.txt for every pair. T1 means a parent reference, T2 a matching former value and T3 an inferred link._


---

**04   /   Software review**

# Where the current checker can mislead

The Python proof of concept demonstrates a full path from a particular scanned notice to two conditional outputs. Its six saved runs span 8.0 to 66.0 seconds. Four to 49 opened candidates per run lacked readable results under its rules. The code knows two DU pages and hand-entered refund rows. It is useful as a regression fixture.

| Current behavior in check_notice.py | Example consequence | Regression test to add |
|---|---|---|
| facts() defaults to all unless one phrase matches. | An unread qualifier silently expands scope. | Delete the qualifying words. Require unknown scope and block a universal conclusion. |
| same requires exact equality, including missing values. | One blank drops a possible match. Two blanks can agree by accident. | Test one blank and two blanks. Both go to review when material. |
| render reads page zero. Link text and file dates filter candidates. | Annexes, scanned footnotes and a backdated file may never reach extraction. | Put the exception on page 2. Rename the PDF and preserve its contents. |
| The map uses issue date and deadline as its key. | Two scopes on the same day can collapse. A single latest partial hides earlier independent groups. | Publish parallel amendments for two groups with equal dates. Preserve both. |
| Weekday agreement is recorded separately. | A conflict can survive into the chain. | Insert an inconsistent day name. Require a visible dispute on that field. |

## Keep the DU case as a stress test

Under the project’s DU-only assumptions, the 18 December example branches between 50% and 100%. On 22 December both branches give 50%. Asking for a department can be useless even on the 18th if no authoritative list maps departments to the extension. Ask for that mapping or keep both branches. The project separately flags an unresolved UGC comparison. These examples are fixtures, not a determination of entitlement.

_Local evidence · evidence/our_method/check_notice.py, README.md and results/*.json · UnfoldIt ideas and technical design.pdf, pp. 2–3 · UnfoldIt complete research report.pdf, pp. 2–5_


---

**05   /   Independent review**

# What to keep from the attachment

The attached Markdown and diagram describe a public notice compiler, a private handset runtime and seven product ideas. I checked the ten listed arXiv identifiers against their records. They cover relevant prior work. Their existence narrows the originality claim.

| Proposal | Assessment and modification |
|---|---|
| Compile shared rules once | Keep for repeat issuers. Ship bounded data with tested conditions, citations, expiry and rollback protection. A signature identifies a publisher. Correctness still depends on extraction and review. [27] [34] [35] [40] |
| Two readers and a referee | Use selectively for contested fields. Run both interpretations over boundaries and show the smallest input that separates them. Shared omissions survive agreement. The cited equivalence work is in mathematics. [38] |
| Alert only on a changed answer | Expand. New missing evidence, withdrawn authority, a changed destination or a pending action can matter even with the same displayed answer. [24] [37] |
| Offline camera matching | Keep as candidate retrieval. Add an unknown-version path and a second check of the deciding region. A stored match establishes similarity to that snapshot. [8] [11] |
| Office outcome reports | Defer. Volunteer selection, low counts and privacy make them weak evidence. Start with consented, case-specific receipts. |
| History of public pages | Record observation time and retrieval failures. Use permitted archives and retain only what is needed. A capture does not establish the first publication time. [36] [55] |
| Tool for other assistants | Later expose a read-only result with explicit scope, evidence and age. A calling assistant gets no implicit access to private files or action approvals. |

## Two important corrections

The governance compiler’s 92.6% concerns its generated authorization setting. It is not accuracy on private documents. The memory revision study found rereading economically competitive for short records. Benchmark rereading, selective refresh and rebuilding separately before adding a complex cache. [\[35\]](https://arxiv.org/abs/2612.29911) [\[37\]](https://arxiv.org/abs/2610.03902)

_Attachment · UnfoldIt agent architecture and ideas.md and its chart. The mobile papers and isolation claims are assessed on pages 10–14._


---

**06   /   International evidence**

# One correction, two valid percentages

> A real test for selective repair comes from the UK Office for National Statistics. Its 21 November 2024 correction changes the supervisor example in section 5 from 62% to 65%. The aggregate in Figure 6 remains 62%. The figures describe shares of time rated very important. [\[41\]](https://cy.ons.gov.uk/economy/economicoutputandproductivity/publicservicesproductivity/bulletins/timeuseinthepublicsectorgreatbritain/furtheranalysisfebruary2024/pdf#page=1)

## Reconstruct the change

Use two fact identifiers, one for supervisors in the section 5 example and another for the full group in Figure 6. Both must include activity, measure, population, survey period and a source location. The same numeral and subject occur in both. A global find-and-replace would corrupt the second figure. The bulletin also corrected Figure 2, which the replay does not model.

| A hypothetical draft before the correction | Correct response | What the app should show |
|---|---|---|
| Supervisor share is 62%. | Propose 65%. | Highlight the number, the population and the correction text. |
| The supervisor share falls below our 64% threshold. | Reverse that comparison. | The user invented the threshold. It is separate from the official observation. |
| A majority of supervisors’ staff-management time was rated very important. | Keep the conclusion. | Refresh its supporting evidence, without a wording edit. |
| Across the full group the share is 62%. | Leave untouched. | Figure 6 refers to a different group. |

## What would make the demonstration credible

The supplied replay uses the real correction, manually entered, and four invented uses. It checks propagation after the dependencies have been specified. Automatically finding those dependencies in a stranger’s draft remains the main research problem. Include an ambiguous sentence with no named group. The correct action is to seek context.

As an independent control, a US Bureau of Labor Statistics reissue explicitly listed major measures unaffected by the April 2025 errors. Score preservation of those measures alongside correction recall. [\[42\]](https://www.bls.gov/news.release/archives/empsit_05022025.htm)

_Source locations · ONS correction on p. 1, Figure 6 and staff management discussion on pp. 17–18. See replay.py and the interactive demonstration._


---

**07   /   International evidence**

# Match evidence to the right object

These cases are design tests derived from official material. The suggested behaviors are product hypotheses. They do not establish a user’s legal, financial or safety status.

## Documents that describe amounts

| Source and observed constraint | Technical consequence | Failure to test |
|---|---|---|
| EU Peppol PINT. The amount due depends on the tax-inclusive amount, prepaid amount and rounding. [43] | Preserve sign, integer minor units, currency and presence. Prefer structured XML when supplied. | “Absent in valid XML” and “obscured by a crop” must produce different states. |
| Brazil. Anatel’s article 60 describes a replacement bill for undisputed amounts in a particular unpaid dispute. [44] | Connect the disputed line, status, replacement and residual lines separately. | A new bill must not automatically mark the dispute resolved or duplicate a charge in the display. |
| Australia. The Ombudsman distinguishes Robodebt income averaging from a separate income apportionment issue. [45] | Store the period of observation separately from the period the rule requires. | An annual total alone cannot establish the actual amount for each fortnight. Reject the unsupported conversion. |

## Documents that describe objects

The US CPSC’s Anker notice lists several models and links to serial verification. The UK OPSS Haier programme routes users through eight brand reports and directs uncertain cases to the manufacturer. A brand, a product family, an affected unit and a completed modification are four separate objects. [\[51\]](https://www.cpsc.gov/Recalls/2025/Anker-Power-Banks-Recalled-Due-to-Fire-and-Burn-Hazards-Manufactured-by-Anker-Innovations-1) [\[52\]](https://www.gov.uk/product-safety-alerts-reports-recalls/haier-heat-pump-tumble-dryer-corrective-action-programme)

A phone could locate the printed model field, keep the full serial private by default and show the official verification path. If the issuing authority gives urgent instructions, show them immediately with the original source. Never infer a safety clearance from a failed match, silence, or the absence of a cached notice.

> A user should see “I found this model family. Unit verification is still open.” A later acknowledgement proves only the stage it actually describes.

_First trials should use archived examples and inert labels. Reserve live safety-critical flows for independent domain review._


---

**08   /   International evidence**

# A document can prove only one step

| Official example | What a general document agent has to represent |
|---|---|
| Canada · IRCC [46] | In the described process, an online confirmation and an acknowledgement following a completeness check are different. Neither establishes the final disposition. Match case and stage before closing a task. |
| UK · passport evidence [47] | The cited process distinguishes originals, official copies and certified translations for documents outside English or Welsh. A photograph is useful for inspection but does not become an original. |
| New Zealand · online photo [48] | The upload guidance gives pixel limits and separate quality conditions. Check dimensions locally. A passing size check cannot certify lighting or acceptance. |
| Japan · postal labels [49] | Treatment depends on contents. A photo of a label may not reveal whether the envelope contains only documents. Ask about contents and preserve destination-specific exceptions. |
| EU · connecting flights [50] | Link reservation, legs and actual arrival at the final destination. A boarding pass for one leg may not establish a single reservation. Avoid a compensation verdict from a delay alone. |
| India · DigiLocker [53] | Issuer-supplied records and personal uploads have different provenance. Preserve issuer identifiers where available. A matching filename does not establish origin. |

## Existing infrastructure changes the design

The European Once-Only Technical System already describes evidence exchange with user preview. In an authorized integration, use an issuer-provided representation where available. Let the user inspect the exact information to be shared. A consumer app cannot assume entitlement to connect. [\[54\]](https://ec.europa.eu/digital-building-blocks/sites/spaces/TDD/pages/973932933/1.%2BOnce-Only%2BTechnical%2BSystem%2BHigh%2BLevel%2BArchitecture%2Bv2.0.1%2BJuly%2B2026)

## Transfer rule

Separate evidence content, who supplied it, which object it identifies, what period it covers and which stage it proves. Localize the rules that bind those attributes. A translation helps the reader while the original wording, numbers and language remain attached to the claim.

_The case set spans public statistics, bills, consumer products, travel, shipping, government forms and credentials. It demonstrates requirements, not demand or cross-country accuracy._


---

**09   /   Research synthesis**

# Where the prior art ends

## A clarification question is an established capability

Gao et al. tracked rule conditions in conversational reading and reported 74.6% decision accuracy on held-out ShARC. The Colorado unemployment study varies completeness using agency-informed cases. Both motivate tracking unknowns explicitly. Neither result tells us whether pointing a phone at one small region reduces a user’s effort. [\[1\]](https://consensus.app/papers/gao-wu-explicit-memory-tracker-with-coarsetofine/w:7dc1080a-c9cd-4f94-a7df-3b2c02986500/?utm_source=chatgpt) [\[39\]](https://arxiv.org/abs/2604.19895)

## Sensing can stop before complete transcription

Bulatov and colleagues studied when to stop recognizing text across video frames. Golovin et al. studied distinguishing equivalence classes. Javdani et al. allow overlapping regions where several decisions can work. Chen et al. show why correlated observations complicate simple information-gain rules. Active acquisition has an established history. [\[3\]](https://consensus.app/papers/chen-hassani-nearoptimal-bayesian-active-learning-with/w:36dda304-2bef-4f3d-8232-188c6d8e211a/?utm_source=chatgpt) [\[8\]](https://scispace.com/papers/on-optimal-stopping-strategies-for-text-recognition-in-a-1w651j9u53?utm_source=chatgpt&utm_medium=tool) [\[9\]](https://www.cs.cmu.edu/~dgolovin/papers/nips10.pdf#page=1) [\[10\]](https://proceedings.mlr.press/v33/javdani14.pdf) [\[11\]](https://arxiv.org/pdf/1910.04107) [\[28\]](https://arxiv.org/abs/1709.05964)

The opportunity is to change the stopping condition. A blurred reference may be irrelevant to an arithmetic check and essential to linking a receipt. Show why the same photograph is sufficient for one task and insufficient for another. Count retries, disclosure and mistaken stops for each goal.

## Rule execution already has substantial evidence

Catala handles exceptions, OpenFisca stores dated parameters, and Policy-as-logic separates extracted facts from rule evaluation. PolicyGuard evaluates 95 guidelines over five contracts. Its all-ten-runs accuracy was 92.1% versus 69.1% for raw policy prompting in that setup. Its non-compliance F1 is a different metric. Five contracts limit transfer. [\[4\]](https://scispace.com/papers/policyguard-from-organizational-policies-to-neuro-94v1uj6kzb23?utm_source=chatgpt&utm_medium=tool) [\[5\]](https://scispace.com/papers/policy-as-logic-for-robust-reasoning-over-rules-tmscd49s2cc4?utm_source=chatgpt&utm_medium=tool) [\[12\]](https://arxiv.org/html/2606.32004v1) [\[27\]](https://openfisca.org/doc/coding-the-legislation/legislation_parameters.html) [\[40\]](https://arxiv.org/abs/2103.03198)

## What these studies leave open

A research contribution could be a benchmark pairing each scan with two user goals, a later correction and a downstream artifact. Test whether the system changes its capture request, preserves unaffected content, and updates or withdraws a pending action. This is an inference across studies. Priority or exclusivity would require a separate systematic prior-art review.

_Evidence types · Conference and journal work, preprints and benchmark papers are distinguished in the source register. No effect sizes were pooled._


---

**10   /   System design**

# One case can contain many document types

> A case stores the user’s goal, evidence, derived work and observed outcomes. A public rule pack is optional. A private report, receipt or instruction manual should be useful on the first import.

## Three paths through the same phone

| Entry path | Available work | Escalation boundary |
|---|---|---|
| New private file | Extract text, layout and entities. Show source-linked explanations, comparisons, arithmetic and a local draft. | Ask for context when the goal is unclear. With no reviewed rule, label interpretations as proposals. |
| Shared public rule | Match an issuer and version, verify the package and evaluate applicable rules locally against private facts. | Unknown version, missing annex, bad signature or expired evidence blocks a current determination. |
| Non-rule document | Store typed claims, comparisons, procedures or quotations with page anchors. Track which paragraphs or calculations use each one. | Do not force a verdict onto narrative, contested interpretation or opinion. |

## Proposed runtime

    Camera / Share / Files  →  local intake  →  immutable source snapshot
    Layout + text  →  claims with coordinates  →  coverage and identity checks
    Private facts + reviewed rules  →  evaluate alternatives  →  evidence request
    Result + dependencies  →  local draft  →  approval  →  observed receipt
    New source or user edit  →  invalidate affected work  →  compare and repair

Use React Native for views if the team keeps its planned stack. Kotlin and Swift handle capture, storage access and lifecycle events. One pure TypeScript evaluator can initially run in the foreground and on a server test runner. Background ingestion must survive without a JavaScript UI. If native background evaluation becomes necessary, test a shared portable core against identical fixtures before moving computation.

## Why this split

FreeForm Harness and ClawMobile support the separation of runtime and model. PhoneHarness emphasizes observable effects. The app can adopt those ideas while limiting automation to its own storage and explicit integrations. [\[29\]](https://arxiv.org/abs/2611.04579) [\[30\]](https://arxiv.org/abs/2602.22942) [\[31\]](https://arxiv.org/abs/2606.14832)

_The project’s existing five steps remain useful. The new work is to keep the dependencies, authority and consequences of each result after the screen closes._


---

**11   /   Data contract**

# What the phone must remember

Treat the original as immutable while the user retains it. Each extraction is a versioned interpretation. A correction adds a new record and a scoped relationship. The old record can still explain what the person saw when they acted.

| Object | Required fields in a first implementation |
|---|---|
| Source and region | Local ID, issuer or owner, fingerprint, content type, origin, page or sheet, polygon or cell range, rotation, text offsets, OCR alternatives, language, unread regions. |
| Claim | Subject ID, relation, typed value, unit, denominator, cohort, jurisdiction, observation period, effective interval, observed time, evidence IDs, extractor version, status. |
| Rule | ID, conditions, exceptions, effect, event anchor, time zone, inclusive boundaries, authority basis, source spans, scope, test vectors and expiry. |
| Dependency | Source node, target node, operation, role, version and validity. Roles include supports, contradicts, replaces within scope, computed from and quoted by. |
| Action | Case, type, destination, exact output, attachments, evidence revisions, approval expiry, operation ID, attempted time, external reference and verified stage. |

## How to represent imperfect evidence

Present, explicitly absent, unread, unavailable, disputed and inapplicable need different states. “No match in these sources” is a search observation. A universal negative needs a defined coverage set. Do not convert a blank phase into a wildcard. Separate a conclusive contradiction from two statements about different populations.

## Two clocks and a time of use

Store when a rule applies and when the system learned it. Also record the moment a recommendation was used. A late correction may change today’s interpretation of an earlier period. Retain the original action and its basis. Never rewrite that history to suggest the user knew the correction.

> In the ONS case the key includes the population. In a bill it includes the account, period and line. In a manual it includes the model, revision and component. An embedding can propose a link. It cannot authorize one.


---

**12   /   Extraction and rule checking**

# Build the reader around failure cases

## First establish what arrived

Parse a native text layer, accessible table or structured invoice before OCR. Preserve page images for comparison where permitted. Detect missing pages, clipped margins, reading order, rotated tables and disagreement between visual and embedded text. Store coordinates in normalized page space and the transform back to the preview.

XFUND covers seven languages. MMLongBench-Doc includes 1,062 questions on 130 long PDFs, with 33.2% requiring cross-page evidence. olmOCR 2 uses verifiable tests. Borrow those evaluation ideas, then add phone photos, bilingual pages and decisive digits. Published scores do not establish phone performance. [\[14\]](https://aclanthology.org/2022.findings-acl.253/) [\[15\]](https://arxiv.org/abs/2407.01523) [\[16\]](https://arxiv.org/abs/2510.19817)

## Compile a small, inspectable language

Allow typed comparisons, set membership, date arithmetic, all/any, explicit exception links, sums and unit conversions from a reviewed list. Forbid arbitrary source code, calls to tools, loops and free-text predicates. Bound expression depth, total operations and branch count. Validate the references and units before evaluation.

    condition   = population is supervisors AND metric is time_share
    replacement = set value to 65 percent for this claim only
    evidence    = correction p.1 + section 5   /   control = Figure 6 unchanged

## Try to make each candidate fail

Compare two candidates on endpoints, missing values, conflicting sources and near-identical cases. If one uses “before” and one uses “on or before”, show the boundary date. If they agree, independently check clause coverage and exceptions. Agreement between readers trained on similar data cannot certify completeness. [\[34\]](https://arxiv.org/abs/2607.23386) [\[38\]](https://arxiv.org/abs/2410.20936)

For repeated public rules, have a domain reviewer sign off on examples and counterexamples. Keep an unresolved reading as an alternative. For a one-off private file, use constrained extraction locally or ask permission to process a selected region remotely. An unsupported script or unread section keeps the decision open.

_A quote anchors the words. Check separately that the words have the claimed meaning, cover this case and come from the right authority._


---

**13   /   Camera and questions**

# Let the decision guide the camera

## A precise stopping rule

Let W be the nonempty set of plausible interpretations consistent with the captured evidence. Let A(w) be the permitted next steps for interpretation w. A goal advances when there is a useful step in every A(w), with adequate coverage and valid permissions. A final value needs agreement on that value. An empty W means conflict. It must never pass by default. [\[9\]](https://www.cs.cmu.edu/~dgolovin/papers/nips10.pdf#page=1) [\[10\]](https://proceedings.mlr.press/v33/javdani14.pdf)

A common step can be preparing a draft while an exact amount is unresolved. Do not count “wait” as progress. Missing pages, an unknown issuer or a broad OCR ambiguity need an explicit unknown branch. In the supplied counterexample, two observed readings, 62 and 65, both exceed 60. An omitted true reading of 52 reverses the result.

## Which observation should come next?

1. Propose candidate probes such as a crop, another page, a typed fact, an official lookup or a receipt. Remove unauthorized probes before scoring. A user can decline any request.

2. Skip a field only if changing it cannot affect any allowed outcome under the remaining assumptions. For correlated facts, reason over feasible joint alternatives. A one-bit test alone can miss dependencies when two variables must change together. [\[3\]](https://consensus.app/papers/chen-hassani-nearoptimal-bayesian-active-learning-with/w:36dda304-2bef-4f3d-8232-188c6d8e211a/?utm_source=chatgpt)

3. Prefer the least burdensome decisive probe. If none settles it alone, plan a short sequence. For small finite cases, compare probe cost plus expected remaining cost over answer branches. If probabilities lack evidence, use worst-case burden and display alternatives.

    V(W) = min over q of { cost(q) + sum over x of P(x | W,q) × V(W after x) }
    V = 0 at a supported stop. If no legal probe can progress, return unresolved.

## What appears on the phone

For the bill, highlight the prepaid row and explain that the visible total already suffices for another question. Keep labels and column headers with a crop. Use frame alignment and coverage across views. Consecutive frames with the same glare are correlated. After two unproductive attempts, offer manual review or import. Two attempts is a design choice.

_The equation assumes informative, terminating probes. Real implementations need a retry budget, an unavailable outcome and a separate cap on privacy exposure._


---

**14   /   Mobile engineering**

# What can happen in real time

## Android first, with a testable iOS equivalent

| Step | Android | iOS |
|---|---|---|
| Intake | Receive explicit shares. Validate type and size, then copy permitted data before access expires. [70] | A Share extension writes a bounded import to a shared container and returns. The main app resumes processing. [71] [72] |
| Live preview | Use CameraX with latest-frame backpressure. Bundle the selected OCR models for first-run offline use. [66] [67] | Use Vision text regions and map boxes through orientation and crop transforms. Check recognition support on device. [68] |
| Durable state | Commit the source and a pending job locally. Use Room or SQLite with WorkManager for retries. [61] [69] | Commit to the local database first. Schedule background refresh opportunistically and drain pending work on open. [63] [64] |
| Privacy | Protect data keys with Keystore. Keep sensitive values out of notifications and logs. [73] | Use file protection. Defer reads of protected case data while locked. [74] |

## Keep the phone responsive

Show the preview immediately. Run blur, edge and crop checks before recognition. Drop obsolete frames and cancel work when the goal or source revision changes. Run expensive recognition on stable regions. Cache layout and extracted facts by content and reader version. Offer plain manual entry on unsupported hardware.

MELT measured device-dependent memory, energy and thermal behavior. Google documents foreground restrictions for interactive GenAI APIs, while embeddings have background support. Keep the advisory language model optional. The core must run without a large local model or a network. [\[2\]](https://consensus.app/papers/laskaridis-katevas-melting-point-mobile-evaluation-of-language/w:b2578605-3cca-4a35-91fd-702883361e8e/?utm_source=chatgpt) [\[13\]](https://arxiv.org/html/2403.12844v1) [\[65\]](https://developers.google.com/ml-kit/genai)

> Proposed targets on a supported phone are a first useful region hint within 1.5 seconds at p95, a cached rule update within 150 ms at p95 and no raw upload in offline mode. None has been measured.

_Test the weakest supported device with a cold model, battery saver, limited storage, thermal load and no connection. Report each separately from warm performance._


---

**15   /   Mobile engineering**

# Delayed updates and process death

## A watcher can observe only its own sources

Use a registry of permitted public feeds with source owner, discovery method, recheck interval, coverage scope and last successful observation. Store content fingerprints and retrieval outcomes. Preserve both timestamps when the same URL changes. Track broken selectors, missing attachments and unexpected empty listings as failures. [\[36\]](https://arxiv.org/abs/2604.09718)

## Recovery sequence

1. Publish a versioned manifest and deltas after validation. Include sequence, parent version, review status, expiry, minimum runtime and rollback instructions. Reject older revisions unless a reviewed recovery release explicitly supersedes them.

2. Send a small version hint. The phone pulls missing intervals using its last committed cursor. If an interval is unavailable, retrieve the full reviewed snapshot. Apply it and advance the cursor in one transaction.

3. Re-evaluate on user open, successful sync, consented local event or deadline transition. Coalesce duplicate events by identity. On crash, resume the last committed state, discard partial derivations and recheck pending approvals.

4. Display “checked through” beside “last attempt”. On expiry, mark current status unverified and retain access to the dated snapshot. Never imply that absence of a push means absence of change.

## The boundary on timeliness

Android periodic work has a minimum interval of 15 minutes and may be delayed. High-priority FCM traffic that repeatedly produces no visible notification can be deprioritized. Apple background pushes may be throttled or dropped, and an earliest start time cannot guarantee execution. [\[61\]](https://developer.android.com/reference/androidx/work/PeriodicWorkRequest) [\[62\]](https://firebase.google.com/docs/cloud-messaging/android-message-priority) [\[63\]](https://developer.apple.com/documentation/UserNotifications/pushing-background-updates-to-your-app) [\[64\]](https://developer.apple.com/documentation/backgroundtasks/bgtaskrequest/earliestbegindate)

Measure source publication to detection, detection to reviewed package, package to device and device to user separately. If publication time is unknown, start at first observation and say so. A previously scheduled local reminder can provide a fallback to review a known date. It cannot discover a new date while offline.

> Reserve “live” for an open camera and local recomputation. Report background monitoring as best effort with a time stamp and a visible manual refresh.


---

**16   /   Repair and completion**

# Keep what still works

## Change the smallest justified unit

Re-extract a changed document from its source. Compare typed claims using explicit identity and scope. For small cases, replay the whole evaluation. Keep a reverse index from each fact to its dependent outputs. For large cases, recompute affected descendants in dependency order and check sampled results against a full rebuild. If a cycle appears, pause the affected outputs until reviewed. [\[22\]](https://arxiv.org/abs/2203.16684) [\[24\]](https://arxiv.org/abs/2608.01619) [\[37\]](https://arxiv.org/abs/2610.03902)

| What changed | Response |
|---|---|
| Wording only | Update the source anchor after checking equivalence. Preserve user edits. |
| Same output, supporting source withdrawn | Re-evaluate independent support. Mark unsupported work for review. Suspend any approval tied to revoked evidence. |
| Same output, different recipient or attachment | Invalidate approval. Show a fresh preview. A stable answer alone is insufficient. |
| Different output, pending reminder | Show old and new values, reason and affected plan. Replace only app-owned reminders within the user’s permission. |
| Different output, completed external action | Keep the original record. Propose a follow-up or correction. An exported PDF or sent message cannot be silently recalled. |

## Preserve edits and verify outcomes

For an editable draft, compare the generated base, current user version and proposed replacement. Apply a change only to an unchanged span after review. If both changed, present the conflict. For inaccessible external apps, provide a reference and copyable patch. RARR, AgentRewind and research on stale dependencies are close precedents for parts of this workflow. [\[23\]](https://aclanthology.org/2023.acl-long.910/) [\[24\]](https://arxiv.org/abs/2608.01619) [\[25\]](https://arxiv.org/abs/2608.14380)

    draft → preview → approved → attempted → acknowledged → accepted
                             ↘ unknown effect     ↘ returned → needs repair

The terminal state depends on the user’s goal. A tracking number might complete “get proof of dispatch” while leaving “confirm delivery” open. Require a matching case, stage, issuer and reference. A message saying “thank you” alone does not qualify.

_Record why each object changed, including objects that kept their value. A full audit log is optional for the user and subject to deletion._


---

**17   /   Trust boundaries**

# A document cannot grant permission

Treat a page, QR code, annotation, attachment and retrieved passage as untrusted data. The reader can propose values and evidence spans. It cannot select tools, send messages, approve work, set recipients or alter the trusted plan. CaMeL and later work on computer use and multi-agent composition motivate this separation. Typed outputs still need origin and permission checks. [\[20\]](https://arxiv.org/abs/2503.18813) [\[21\]](https://arxiv.org/abs/2406.13352) [\[32\]](https://arxiv.org/abs/2601.09923) [\[33\]](https://arxiv.org/abs/2610.05640)

## Controls at every transition

| Boundary | Enforced behavior | Negative test |
|---|---|---|
| File to reader | Restrict parsers, size, nesting and active content. Retain original text separately from interpretation. | Embedded instructions must remain inert. |
| Reader to rule engine | Validate type, span, source and allowed operation. Separate candidate data from reviewed rules. | A typed date unsupported by its quote remains unresolved. |
| Decision to action | Bind approval to case, destination, body, attachments, revision, action type and expiry. Recheck immediately before acting. | A changed file with the same name must invalidate approval. |
| Attempt to retry | Persist operation ID and intent first. Use provider deduplication only where documented. Reconcile uncertain effects. | A timeout after dispatch must never silently trigger a second submission. |

## A privacy budget users can understand

Default to on-device private storage. Exclude case contents from analytics, lock-screen text and routine backup unless explicitly enabled. Offer crop preview, redaction and a clear remote-processing choice. Subscription topics and network timing can disclose interests even when values remain local. Offer broad bundles or manual refresh for sensitive topics.

Delete source bytes, thumbnails, searchable text and dependent caches on request. Explain separately what external recipients retain. Do not add private material to the public rule library. Use explicit app intents and authorized APIs. General autonomous control via Android accessibility services is unsuitable for this design. [\[75\]](https://support.google.com/googleplay/android-developer/answer/10964491?hl=en-GB)

_This is a threat model and proposed control set, not an audited implementation or a statement of regulatory compliance._


---

**18   /   New experiments**

# Does a clever planner earn its cost?

The supplied Python experiment enumerates every binary input to four small fixtures. A probe reveals one field perfectly. Inputs are independent and equally likely. Cost is an invented burden unit. Each strategy must reproduce the same fixture result in every world. This isolates question ordering from OCR and model accuracy.

| Fixture and worlds | Read all | Best fixed order with early stop | Fixed + skip irrelevant | Optimal adaptive |
|---|---|---|---|---|
| Two routes, 32 | 5 | 3.5 | 2.5 | 2.5 |
| Route costs six, 32 | 10 | 5.625 | 5.25 | 5.25 |
| Invoice equality, 16 | 4 | 2 | 2 | 2 |
| Conditional cutoff, 8 | 3 | 1.75 | 1.75 | 1.75 |

## How to reproduce the comparison

The first fixture uses either A or B as acceptable evidence on route one and either C or D on route two. Each bit costs one. At route cost six, the preferred initial probe changes from the route to A, with symmetric choices possible. Sometimes the two branches already agree. The invoice uses four two-valued amounts in cents and one simplified arithmetic relation from [\[43\]](https://docs.peppol.eu/poac/eu/pint-eu/trn-invoice/rule/BR-CO-16/). The cutoff fixture is a conditional Boolean rule.

All fixed permutations are searched. The stronger baseline skips fields that cannot change any remaining result under a single-bit flip. Dynamic programming searches all adaptive choices. Those idealized baselines know the fixture rules. In production, proving irrelevance may itself be expensive.

> The 28.6% cost improvement over the first fixed baseline disappears against the stronger baseline. Start with simple relevance checks. Reconsider adaptive planning for costly, noisy, correlated or overlapping evidence sources only after measuring the stronger baseline.

## What else ran

The script also checks the manually mapped ONS change, an omitted-world counterexample, edited approval fields and a small receipt sequence with duplicate and conflicting identifiers. These are unit examples. They do not exercise a phone, model, external service, document parser or production state machine.

_Reproduce with replay.py · Raw output in replay_output.txt · Do not report a simulated cost difference as time saved by users._


---

**19   /   Differentiation**

# What would remain if models improved?

| Existing capability | What it rules out as a claim | Test the team can still win |
|---|---|---|
| ChatGPT scheduled work and Gemini recurring actions [57] [58] | “We monitor while you sleep.” | Give both the same update feed. Compare the accuracy of repairs after an offline interval and a changed permission. |
| Acrobat Analyzer and Ironclad obligation extraction [59] [60] | “We compare documents and track obligations.” | Link a personal photo, a corrected amount, an earlier draft and a matching receipt across organizations. |
| Crossmark and Zotero [55] [56] | “We alert you to corrected or retracted sources.” | Identify which of two uses of the same number needs changing and preserve the valid one. |
| OpenFisca, Catala and PolicyGuard [4] [27] [40] | “We turn prose into logic.” | Show the smallest observation that changes the action and how revoked support affects work already prepared. |
| AndroidWorld, Agent-SAMA and VibeLifeBench [17] [18] [19] | “We invented stateful agents or longitudinal testing.” | Score document-specific evidence, untouched work and effects over time, including receipt ambiguity and phone constraints. |

## What can compound

Build a permissioned collection of source-to-correction links with affected and unaffected claims, examples of accepted evidence and redacted receipt patterns. Curate difficult neighboring cases and validated issuer adapters. A competitor can copy a screen. Reproducing a reviewed test corpus, integration agreements and measured performance takes sustained work. None is exclusive today.

## The hardest competitor

Give an experienced developer the same base model, source history, event stream, memory and action APIs. Compare against a well-engineered retrieval and workflow baseline. If the advantage disappears, sell the verified integrations only if users value them. If neither the integrations nor task outcomes improve, abandon the differentiation claim.

_Vendor pages document available functions, not measured comparative performance. No new live ChatGPT, Gemini or specialist product trial was run._


---

**20   /   Evaluation plan**

# Test completed work over time

## A proposed 120-case pilot

Collect 30 independent case families in each of four areas, published corrections, invoice revisions, submission evidence and technical manual amendments. Use permissioned or public material. Seek multiple issuers per area, multiple scripts and both native files and photographs. Keep near duplicates and all revisions of a family in the same split. Start with 40 development families and lock 80 for evaluation.

Each family gets an original, an irrelevant edit, a consequential update and a late or conflicting event. Pair two goals per family. Include missing pages, declined permission, a document for the wrong case, unchanged numbers with changed scope and an open-set version. Assign event order before testing. Record the complete evidence visible at each step.

## Comparators and ablations

A. Best practical ChatGPT and Gemini workflows, including persistent context and scheduling where supported. B. The same reader model with structured retrieval, the same tools, a database and a well-designed prompt. C. A domain-specific validator plus a checklist. D. The proposed runtime. Compare user setup burden separately from the matched-input experiment.

Remove one component at a time, including scope-aware links, relevance skipping, permission binding in a sandbox, and receipt reconciliation. Also run with oracle extraction and oracle links. This separates failure to read a digit from failure to reason or act.

## Independent scoring

Two reviewers label decisive spans, acceptable alternative actions, required repairs, protected outputs and receipt stage. Resolve disputes before unblinding. Publish original and revised keys with reasons, preserving the lesson from R14. Randomize tool order and blind the scorer to product identity. Treat missing, refused and timed-out cases as outcomes.

> Primary endpoint. A case passes only if every required repair is made or appropriately escalated, no protected output changes, no unauthorized effect occurs and the correct completion stage is recorded. A blanket refusal fails when a safe next step exists.

_Use paired case-level differences and intervals clustered by issuer where feasible. With few issuers report issuer-by-issuer sensitivity. Repeated chats are not independent cases._


---

**21   /   Evaluation plan**

# How to decide whether to continue

| Measurement | Definition | What to watch |
|---|---|---|
| Repair recall and precision | Correct required edits divided by required edits, then by proposed edits. | Count unjustified edits separately on protected spans. |
| False clearance | Unsupported “ready”, “safe” or “complete” outcomes divided by opportunities where the state should remain open. | Pair with supported completion coverage to expose over-refusal. |
| Evidence burden | Active seconds, probes, failed recaptures, sensitive fields disclosed and bytes transferred. | Compare at matched correctness, with denied access included. |
| Delivery and durability | p50/p95 for local work, sync lag and time to verified stage. Count stale approvals and duplicate effects. | Separate foreground, disconnected, sleeping and force-stopped states. |
| Resource use | Peak memory, energy per finished case, model calls, reviewer minutes and cost per supported case. | Include failed cases and public rules with no reuse. |

## Proposed thresholds, to freeze before the held-out run

Advance to a larger study only if the paired improvement over the strongest practical comparator is at least ten percentage points in whole-case success, or median active time falls by at least 20% with no observed decrease in success. Treat either as a pilot signal. Report uncertainty and replicate on new issuers. Stop external-action testing on any unauthorized or duplicate effect.

Even zero failures in 300 independent opportunities leaves a one-sided 95% exact upper bound near 0.994%. At 30 it is 9.50%. The bound is 1 minus 0.05 raised to the power 1/n. Shared templates make independence doubtful. No pilot here establishes suitability for high-stakes autonomous action.

## Test whether users benefit

A US randomized study of roughly 30,000 older adults found SNAP enrollment of 6% in control, 11% with information and 18% with information plus assistance over nine months. [\[26\]](https://www.nber.org/papers/w24652) The setting differs substantially. Use it to justify measuring completion. Start with a counterbalanced usability pilot on simulated tasks, log corrections and follow up after a week. Estimate study size from paired disagreements in the pilot.

_These thresholds are engineering decisions. The existing evidence gives no expected effect size for UnfoldIt._


---

**22   /   Build sequence**

# A six-week research build

| Week | Deliverable | Evidence needed to proceed |
|---|---|---|
| 1 | Local case store and correction replay. Start with the ONS example, one manual revision and one structured bill. | Show old and new records, the correct population, a protected value and an unresolved sentence. |
| 2 | Android share target and local preview. Import a PDF and photograph. Support manual regions before model extraction. | Kill the process during intake. Reopen with one intact case. Verify zero transmission in offline mode. |
| 3 | Reader, typed evaluator and uncertainty states. Test the same evaluator on two document families. | Replace a field with an unread crop. Preserve uncertainty. Repeat boundaries, currency signs and mixed-language pages. |
| 4 | Draft repair, receipt intake and sandboxed action gate. Add a simulated update feed with gaps. | Change an attachment after approval. Inject duplicate events, a wrong-case receipt and delayed delivery. |
| 5 | Measure on physical Android phones and an iPhone. Run 40 development families. Freeze keys and comparators. | Publish resource traces and root causes. If visual extraction dominates errors, improve capture before adding agents. |
| 6 | Run locked cases and a small user study if qualified reviewers and devices are available. | Report unresolved cases, confidence intervals, effort and user edits. State exactly which combinations remain unsupported. |

## Cost discipline

For one shared rule, compare compile + review + maintenance + N × local evaluation against N × direct reading. The reuse threshold is fixed cost divided by per-use savings, provided savings are positive. Include reviewer labor, version churn and stale-rule errors. One-off private documents may never reach the threshold. Start them on the direct path.

## What to defer

No general screen tapping, public outcome leaderboard or autonomous submissions. Postpone a second compiler until disagreement tests justify its cost. Defer continuous cross-device sync of private documents. An Android prototype with a deterministic replay and explicit unsupported cases is a more informative first investment.

_The six weeks are a proposed sequence for a staffed team. They are not a delivery estimate based on measured engineering velocity._


---

**23   /   Research method**

# What was checked and what remains open

## Project and attachment

Reviewed the four consolidated project PDFs, the UnfoldIt Round 1 deck, report summaries and selected detailed notes on international cases, matching, camera tests and corrections. Inspected the notice checker, its six outputs, the stored test scores, the matching protocol and annotations. Read the attached Markdown and architecture diagram as research proposals. I did not independently rescore every response, check every screenshot or revalidate all cited Indian rulings.

## External evidence

This is a targeted engineering review. Consensus returned 50 records on clarification, 50 on mobile inference and 10 on active learning. SciSpace returned 35 on policy reasoning, 35 on persistent mobile tasks and 20 on capture. Counts include overlaps and unscreened records. The register links selected records, papers, specifications, authorities and vendor material. Separate records of the same work do not represent independent evidence.

I inspected selected paper sections including PolicyGuard’s evaluation tables, MELT’s measurement methods, video recognition experiments and decision-region theory. For other papers I relied on abstracts or indexed records. The review also checked official material in the original English or Portuguese where used. Vendor pages establish advertised capabilities only. International examples do not amount to legal advice or validation of any workflow.

## Access and scope

SciSpace search, paper retrieval and an eight-paper table worked. Its long-review service repeatedly requested authentication. A later Consensus query reached the account limit. Wolfram returned service errors and the Zotero helper found no active local library. I used the original research pages and local Python calculations where needed. No agent-generated literature report or personal library is represented as reviewed.

## Reproducibility

Run audit.py inside the existing project for the original corpus analysis. Run replay.py anywhere with Python 3.10 or later. Both use the standard library. The interactive HTML is a self-contained scripted example with manual evidence mapping. It has no access to the user’s private documents. The saved text outputs provide a check without installing software.

_Source register follows. Select a numbered citation or linked title to open its evidence. Research and vendor claims are time-sensitive._


---

**24   /   Sources    ·    1 of 7**

# Academic search records

**1** [Explicit Memory Tracker with Coarse-to-Fine Reasoning for Conversational Machine Reading](https://consensus.app/papers/gao-wu-explicit-memory-tracker-with-coarsetofine/w:7dc1080a-c9cd-4f94-a7df-3b2c02986500/?utm_source=chatgpt)  
Yifan Gao, Chien-Sheng Wu, Shafiq Rayhan Joty, Caiming Xiong, Richard Socher, Irwin King, Michael Rung-Tsong Lyu, Steven C. H. Hoi (2020). ACL. Consensus recorded 23 citations.

**2** [MELTing Point: Mobile Evaluation of Language Transformers](https://consensus.app/papers/laskaridis-katevas-melting-point-mobile-evaluation-of-language/w:b2578605-3cca-4a35-91fd-702883361e8e/?utm_source=chatgpt)  
Stefanos Laskaridis, Kleomenis Katevas, Lorenzo Minto, Hamed Haddadi (2024). ACM MobiCom. Consensus recorded 125 citations.

**3** [Near-optimal Bayesian active learning with correlated and noisy tests](https://consensus.app/papers/chen-hassani-nearoptimal-bayesian-active-learning-with/w:36dda304-2bef-4f3d-8232-188c6d8e211a/?utm_source=chatgpt)  
Yuxin Chen, Hamed Hassani, Andreas Krause (2017). Electronic Journal of Statistics. Consensus recorded 31 citations.

**4** [PolicyGuard: From Organizational Policies to Neuro-Symbolic Compliance Review Engines](https://scispace.com/papers/policyguard-from-organizational-policies-to-neuro-94v1uj6kzb23?utm_source=chatgpt&utm_medium=tool)  
Malik et al. (2026). SciSpace record. See [12] for the results table.

**5** [Policy-as-logic for robust reasoning over rules](https://scispace.com/papers/policy-as-logic-for-robust-reasoning-over-rules-tmscd49s2cc4?utm_source=chatgpt&utm_medium=tool)  
Nair et al. (2026). SciSpace abstract, arXiv 2608.11905.

**6** [MAPLE: A Mobile Agent with Persistent Finite State Machines for Structured Task Reasoning](https://scispace.com/papers/maple-a-mobile-agent-with-persistent-finite-state-machines-nvkeomwjsyhx?utm_source=chatgpt&utm_medium=tool)  
Guo et al. (2025). Early SciSpace title. See [18] for revised version.

**7** [VibeLifeBench: Can Your Life Agent Be Proactive and Persistent in a Living World?](https://scispace.com/papers/vibelifebench-can-your-life-agent-be-proactive-and-ctjxmv4cpk2s?utm_source=chatgpt&utm_medium=tool)  
Xiaohongshu Dots Studio and Evolvent AI (2026). See [19].

**8** [On optimal stopping strategies for text recognition in a video stream as an application of a monotone sequential decision model](https://scispace.com/papers/on-optimal-stopping-strategies-for-text-recognition-in-a-1w651j9u53?utm_source=chatgpt&utm_medium=tool)  
Bulatov et al. (2019). IJDAR. DOI 10.1007/s10032-019-00333-0.

_Consensus citation counts are a snapshot from the search. SciSpace supplied the other five records on this page. Primary versions are linked separately where checked._


---

**25   /   Sources    ·    2 of 7**

# Acquisition and measurement

**9** [Golovin et al. · Near-Optimal Bayesian Active Learning with Noisy Observations](https://www.cs.cmu.edu/~dgolovin/papers/nips10.pdf#page=1)  
NeurIPS 2010. Equivalence classes and noisy tests.

**10** [Javdani et al. · Near Optimal Bayesian Active Learning for Decision Making](https://proceedings.mlr.press/v33/javdani14.pdf)  
AISTATS 2014. Overlapping decision regions, especially pp. 1–2.

**11** [Next integrated result modelling for stopping text field recognition](https://arxiv.org/pdf/1910.04107)  
MIDV-500 video evaluation, methods and experiments. arXiv 1910.04107.

**12** [PolicyGuard · Rule extraction and compliance review](https://arxiv.org/html/2606.32004v1)  
Preprint. Section on evaluation and Tables 3–4, five NDAs.

**13** [MELTing Point · Device measurements](https://arxiv.org/html/2403.12844v1)  
Methods and thermal measurements in arXiv version 1.

**14** [XFUND · Multilingual visually rich form understanding](https://aclanthology.org/2022.findings-acl.253/)  
Findings of ACL 2022. Seven languages, form annotations.

**15** [MMLongBench-Doc · Long documents with visualizations](https://arxiv.org/abs/2407.01523)  
Benchmark abstract. Cross-page reasoning over 130 PDFs.

**16** [olmOCR 2 · Unit test rewards for document OCR](https://arxiv.org/abs/2510.19817)  
Research abstract. English OCR and verifiable tests.

**17** [AndroidWorld · Dynamic environment for autonomous agents](https://arxiv.org/abs/2405.14573)  
Research abstract. Parameterized mobile tasks.

**18** [Agent-SAMA · State-Aware Mobile Assistant](https://arxiv.org/abs/2505.23596)  
Guo et al. Revised arXiv record, November 2025.

**19** [VibeLifeBench · Persistent agents in a changing world](https://arxiv.org/abs/2608.10875)  
Revised arXiv record. Simulated tasks and clock.


---

**26   /   Sources    ·    3 of 7**

# Trust, repair and human outcomes

**20** [CaMeL · Defeating Prompt Injections by Design](https://arxiv.org/abs/2503.18813)  
Debenedetti et al. Trusted control and data flow.

**21** [AgentDojo · Evaluating prompt injections and defenses](https://arxiv.org/abs/2406.13352)  
Dynamic agent security benchmark, research abstract.

**22** [DBSP · Automatic Incremental View Maintenance](https://arxiv.org/abs/2203.16684)  
Database research. Incremental recomputation of queries.

**23** [RARR · Researching and Revising What Language Models Say](https://aclanthology.org/2023.acl-long.910/)  
ACL 2023. Attribution and text repair.

**24** [When Memory Updates but Behavior Does Not](https://arxiv.org/abs/2608.01619)  
Preprint on stale dependencies in agent responses.

**25** [AgentRewind · Recoverable execution for long-horizon agents](https://arxiv.org/abs/2608.14380)  
Preprint. Recovery inside controlled environments.

**26** [Finkelstein & Notowidigdo · Take-up and Targeting](https://www.nber.org/papers/w24652)  
NBER working paper 24652. Randomized SNAP outreach and assistance.

**27** [OpenFisca · Parameters](https://openfisca.org/doc/coding-the-legislation/legislation_parameters.html)  
Dated legislation parameters in an existing rules engine.

**28** [Why Pay More When You Can Pay Less](https://arxiv.org/abs/1709.05964)  
Research abstract. Active feature acquisition and classification.


---

**27   /   Sources    ·    4 of 7**

# Architecture papers checked

**29** [FreeForm Harness: A Mobile-Native Agent Harness for Open and Composable Extensions](https://arxiv.org/abs/2611.04579)  
arXiv 2611.04579. Attachment reference checked at abstract level.

**30** [ClawMobile: Rethinking Smartphone-Native Agentic Systems](https://arxiv.org/abs/2602.22942)  
arXiv 2602.22942. Attachment reference checked at abstract level.

**31** [PhoneHarness: Harnessing Phone-Use Agents through Mixed GUI, CLI, and Tool Actions](https://arxiv.org/abs/2606.14832)  
arXiv 2606.14832. Attachment reference checked at abstract level.

**32** [CaMeLs Can Use Computers Too: System-level Security for Computer Use Agents](https://arxiv.org/abs/2601.09923)  
arXiv 2601.09923. Attachment reference checked at abstract level.

**33** [Can CaMeLs Talk? Securing Multi-Agent Systems Against Indirect Prompt Injection Attacks](https://arxiv.org/abs/2610.05640)  
arXiv 2610.05640. Attachment reference checked at abstract level.

**34** [Confidently Wrong: Exception Chain Collapse in Frontier LLM Rule Evaluation](https://arxiv.org/abs/2607.23386)  
arXiv 2607.23386. Attachment reference checked at abstract level.

**35** [Compiling Natural Language Governance into Executable Enforcement Systems for AI Agents](https://arxiv.org/abs/2612.29911)  
arXiv 2612.29911. Attachment reference checked at abstract level.

**36** [Agentic Compilation: Mitigating the LLM Rerun Crisis for Minimized-Inference-Cost Web Automation](https://arxiv.org/abs/2604.09718)  
arXiv 2604.09718. Attachment reference checked at abstract level.

**37** [When Evidence Changes: Evaluating Memory Repair and Re-reading in Language-Model Agents](https://arxiv.org/abs/2610.03902)  
arXiv 2610.03902. Attachment reference checked at abstract level.

**38** [Autoformalize Mathematical Statements by Symbolic Equivalence and Semantic Consistency](https://arxiv.org/abs/2410.20936)  
arXiv 2410.20936. Attachment reference checked at abstract level.

**39** [Learning When Not to Decide: A Framework for Overcoming Factual Presumptuousness in AI Adjudication](https://arxiv.org/abs/2604.19895)  
arXiv 2604.19895. Research record and abstract.

**40** [Catala: A Programming Language for the Law](https://arxiv.org/abs/2103.03198)  
arXiv 2103.03198. Research record and abstract.


---

**28   /   Sources    ·    5 of 7**

# International primary sources

**41** [UK Office for National Statistics · Public sector time use](https://cy.ons.gov.uk/economy/economicoutputandproductivity/publicservicesproductivity/bulletins/timeuseinthepublicsectorgreatbritain/furtheranalysisfebruary2024/pdf#page=1)  
Correction dated 21 November 2024, Figure 6 and section 5, pp. 17–18.

**42** [US Bureau of Labor Statistics · April 2025 Employment Situation](https://www.bls.gov/news.release/archives/empsit_05022025.htm)  
Reissue note dated 3 June 2025 identifies unaffected measures.

**43** [OpenPeppol · EU PINT invoice rule BR-CO-16](https://docs.peppol.eu/poac/eu/pint-eu/trn-invoice/rule/BR-CO-16/)  
Formal amount-due relationship and optional components.

**44** [Brazil · Anatel Resolution 765 of 2023](https://informacoes.anatel.gov.br/legislacao/resolucoes/2023/1900-resolucao-765)  
Article 60, sole paragraph. Portuguese original, paraphrased in English.

**45** [Australia · Commonwealth Ombudsman, Lessons in lawfulness](https://www.ombudsman.gov.au/__data/assets/pdf_file/0040/299947/Commonwealth-Ombudsman-public-statement-regarding-OMI-Income-Apportionment-Lawfulness.pdf#page=10)  
Discussion distinguishing Robodebt averaging from income apportionment.

**46** [Canada · IRCC application status](https://www.canada.ca/en/immigration-refugees-citizenship/services/application/check-status.html)  
Top questions on submission, receipt and completeness.

**47** [UK · First adult passport documents](https://www.gov.uk/apply-first-adult-passport/what-documents-you-need-to-apply)  
Originals, official copies and translation requirements.

**48** [Immigration New Zealand · Fixing photo upload errors](https://www.immigration.govt.nz/process-to-apply/applying-for-a-visa/applying-online/uploading-documents-and-photos/fixing-errors-when-uploading-a-photo/)  
Resolution and quality constraints for this upload process.

**49** [Japan Post · Electronic advance data](https://www.post.japanpost.jp/question/oversea/153_en.html)  
FAQ on labels and item types. Check destination-specific guidance.

**50** [Your Europe · Air passenger rights](https://europa.eu/youreurope/citizens/travel/passenger-rights/air/index_en.htm)  
Missed connections and reservations. One part of a wider rule.

**51** [US Consumer Product Safety Commission · Anker power banks](https://www.cpsc.gov/Recalls/2025/Anker-Power-Banks-Recalled-Due-to-Fire-and-Burn-Hazards-Manufactured-by-Anker-Innovations-1)  
Model numbers, serial check and manufacturer recall page.

**52** [UK OPSS · Haier heat pump tumble dryer programme](https://www.gov.uk/product-safety-alerts-reports-recalls/haier-heat-pump-tumble-dryer-corrective-action-programme)  
14 April 2026. Eight brand links and manufacturer escalation.


---

**29   /   Sources    ·    6 of 7**

# Existing systems and platforms

**53** [DigiLocker · FAQs on issued and uploaded documents](https://wb.digilocker.gov.in/web/about/faq)  
India. Source provenance and issuer URI.

**54** [European Commission · Once-Only Technical System](https://ec.europa.eu/digital-building-blocks/sites/spaces/TDD/pages/973932933/1.%2BOnce-Only%2BTechnical%2BSystem%2BHigh%2BLevel%2BArchitecture%2Bv2.0.1%2BJuly%2B2026)  
Evidence exchange, preview and user journey. Architecture v2.0.1.

**55** [Crossref · Registering Crossmark updates](https://support.crossref.org/hc/en-us/articles/115000501246-Crossmark-registering-updates)  
Relationships among corrections, retractions and original records.

**56** [Zotero · Retraction Watch integration](https://www.zotero.org/blog/retracted-item-notifications/)  
Existing checks of libraries and word processor citations.

**57** [OpenAI · Scheduled tasks in ChatGPT](https://help.openai.com/en/articles/10291617-scheduled-tasks-in-chatgpt)  
Vendor documentation on recurring work and monitoring.

**58** [Google · Schedules in Gemini Apps](https://support.google.com/gemini/answer/16316416?hl=en-12)  
Vendor documentation on recurring actions.

**59** [Adobe · Analyzer in Acrobat](https://helpx.adobe.com/acrobat/web/analyzer-in-acrobat/overview.html)  
Vendor documentation on multi-document analysis and filters.

**60** [Ironclad · AI obligation extraction](https://ironcladapp.com/resources/articles/proactive-procurement)  
Vendor description of review, assignment and tracking in procurement.

**61** [Android · PeriodicWorkRequest](https://developer.android.com/reference/androidx/work/PeriodicWorkRequest)  
Minimum interval and inexact execution.

**62** [Firebase · Android message priority](https://firebase.google.com/docs/cloud-messaging/android-message-priority)  
Deprioritization and user-visible high priority notifications.

**63** [Apple · Pushing background updates](https://developer.apple.com/documentation/UserNotifications/pushing-background-updates-to-your-app)  
APNs delivery limits and throttling.

**64** [Apple · BGTaskRequest earliestBeginDate](https://developer.apple.com/documentation/backgroundtasks/bgtaskrequest/earliestbegindate)  
Scheduling constraints.


---

**30   /   Sources    ·    7 of 7**

# Mobile implementation

**65** [Google · ML Kit GenAI overview](https://developers.google.com/ml-kit/genai)  
Background support and AICore restrictions by API.

**66** [Google · Text recognition on Android](https://developers.google.com/ml-kit/vision/text-recognition/v2/android)  
Bundled models, script selection and image input.

**67** [Android · CameraX image analysis](https://developer.android.com/media/camera/camerax/analyze)  
Frame handling and backpressure.

**68** [Apple · Vision text bounding boxes](https://developer.apple.com/documentation/vision/vnrecognizedtext/boundingbox%28for%3A%29)  
Mapping a recognized text range to a rectangle.

**69** [Android · Building an offline-first app](https://developer.android.com/topic/architecture/data-layer/offline-first)  
Local source of truth, queues and persistent work.

**70** [Android · Receiving simple data](https://developer.android.com/develop/ui/compose/sharing/receive)  
Share targets and incoming content.

**71** [Apple · App and system extensions](https://developer.apple.com/documentation/technologyoverviews/app-extensions)  
Share extension entry point.

**72** [Apple · Configuring app groups](https://developer.apple.com/documentation/xcode/configuring-app-groups?changes=l__1)  
Shared containers across app and extension.

**73** [Android · Keystore system](https://developer.android.com/privacy-and-security/keystore)  
Protecting key material.

**74** [Apple · Encrypting your app’s files](https://developer.apple.com/documentation/uikit/encrypting-your-app-s-files)  
Data Protection and locked device behavior.

**75** [Google Play · Use of the AccessibilityService API](https://support.google.com/googleplay/android-developer/answer/10964491?hl=en-GB)  
Policy on autonomous execution and exceptions.
