# Research directions for UnfoldIt: from student notices to a general document-verification agent

**Prepared for:** researcher agents (next round)
**Prepared by:** research lead
**Date:** 29 December 2026
**Inputs:** `UnfoldIt complete research report.pdf` (28 Dec), the audit
`Track the notice, show the gaps.txt`, and two rounds of nine-direction
research.

**How to read this document.** There are three workstreams. They are not
equal. Workstream 3 (technical depth) is **very high priority** and should
consume most of the research time. Workstreams 1 and 2 are **high priority**
and should be run in parallel by separate agents.

**Rule for every agent.** Before proposing a feature or an architecture,
write down (a) the specific claim it would let UnfoldIt make, (b) the
measurement that would falsify it, and (c) the closest published prior art.
If any of the three is missing, the proposal is not ready.

---

## Priority map

| # | Workstream | Priority | Question |
|---|---|---|---|
| 1 | General document scope + global case studies | High | Can UnfoldIt work on any document, anywhere? |
| 2 | User-facing features from case studies | High | What should the user see and do? |
| 3 | Technical depth: architecture, verification, memory, multi-agent, layout | **Very high** | What can UnfoldIt do that a chatbot cannot build in a sprint? |

---

# Workstream 1: General document scope and global case studies

## 1.1 The problem with the current report

The 28 December report is built around **one** domain: Indian college
refund rules, UGC 2018, DU notices. Every core idea (newest notice, higher
rule, which papers apply, what the paper leaves out) is valid in principle
but is currently instantiated only for Indian student documents. Two
risks follow:

- A judge can say "this is a UGC-rule lookup tool", which is a feature,
  not a research direction.
- The "higher rule" idea (core idea 2) depends on a hierarchy that exists
  in India (UGC above a college). In many jurisdictions the hierarchy is
  different (EU regulation above national law, federal above state,
  contract above default law), and in some it is inverted (a specific
  exemption beats a general rule). If the architecture assumes one
  hierarchy shape, it will not generalise.

## 1.2 Research question for this workstream

> **Which parts of the UnfoldIt design are invariant across document
> domains and jurisdictions, and which parts are India-specific?**

## 1.3 What to study: a small, comparable set of foreign cases

Do **not** search broadly. Build a table of **8–12 cases** with the same
structure, then ask which design elements each case requires. Suggested
starting set (verify each against the primary source):

| Case | Jurisdiction | Document type | What makes it hard |
|---|---|---|---|
| EU AI Act conformity assessment | EU | Regulation + harmonised standards | Standards are not law; hierarchy is contested |
| US federal benefit notices (SSA, SNAP) | US | Agency notice + state manual | State vs federal conflict; appeal deadlines |
| UK Planning permission notices | UK | Local authority notice + national policy | Conditionality and "material change" |
| GDPR data subject responses | EU | Controller letter + regulation | Rights are in the regulation, not the letter |
| Australian migration visa conditions | AU | Visa grant notice + migration regulations | Conditions attached to a visa, not in the letter |
| Canadian tax reassessment | CA | CRA notice + Income Tax Act | Deadlines, interest, objection rights |
| Singapore HDB eligibility | SG | HDB letter + eligibility rules | Means-testing, citizenship conditions |
| South Africa social grant | ZA | SASSA notice + regulations | Reapplication, proof of life |
| Brazil INSS benefit decision | BR | Administrative decision + law | Appeal windows, documentary gaps |
| Japan residence status notice | JP | Immigration notice + ordinance | Status conditions, renewal windows |

**Deliverable:** a matrix. Rows = cases. Columns = the design elements
UnfoldIt currently has: newest-notice check, higher-rule check, scope
handling, gap listing, next-step drafting, approval binding. Mark each
cell **required / useful / not applicable / impossible**. The "impossible"
column is the most valuable.

## 1.4 The invariant question

After the matrix, write **one paragraph per design element** saying whether
it is invariant or local. The expected answer (to be tested, not assumed):

- **Invariant:** "check whether a newer version exists", "show the source
  line", "show what could not be read", "ask when a deciding fact is
  missing".
- **Local:** "higher rule" (the hierarchy shape), "office email drafting"
  (channel norms), "refund percentage tables" (domain content).
- **Unknown:** whether a "bound approval" is useful outside document-
  triggered actions.

## 1.5 Global case-study sources

The best sources are **not** academic papers but institutional reports:

- **World Bank "Building Green"** — an AI extraction of building codes
  across 119 cities, with exact legal excerpts per answer. This is the
  closest published analogue to "check a document against the rule above
  it" at scale.
- **EU AI Act compliance RAG** — a context-aware RAG system that reduced
  compliance effort by 63% and improved document quality by 20% on an AI
  medical device case study.
- **US DHS Remote Identity Validation Rally** — testing commercial systems
  against AI-generated documents and deepfakes. Relevant to the "cannot
  detect forgery from pixels" limit.
- **eIDAS 2.0 / NIST digital identity** — the trust-framework layer that
  sits above any document-verification product in the EU and US.

**Research direction:** the product should not claim "we verify documents".
It should claim **"we verify a document against the rule it sits under,
and we show the chain of authority"**. The global cases tell you which
chains exist.

---

# Workstream 2: User-facing features from case studies

## 2.1 What the report already has

The 28 December report lists 10 core/support ideas and a supporting-features
table. Most are sound. The problem is not the list; it is that the features
are **reactive to one user's one notice**. The global cases suggest three
feature families the report does not yet cover.

## 2.2 Feature family A: the authority chain view

The "higher rule" check currently shows two figures (DU 50%, UGC 80%).
Across jurisdictions, the interesting object is the **chain**: regulation →
standard → guidance → local notice → office practice. The user needs to see
where the chain is broken, not just two numbers.

**Research direction:** design a **chain visualisation** that shows, for one
fact, every document that speaks to it, in authority order, with the
authority basis labelled (statute, regulation, guidance, contract, notice,
practice). Ask: can a non-lawyer read this in under 30 seconds?

**Prior art to check:** H2G-RAG's tri-level Topic–Document–Clause topology
and its "Dual-Track Status Resolution" for filtering obsolete regulations.
This is the closest published architecture to an authority chain.

## 2.3 Feature family B: the "what would change my answer" panel

The report has "what your paper leaves out". The stronger feature is
**counterfactual**: "if this one fact were different, your answer would
change from X to Y." This is what makes the agent feel like a reasoner
rather than a summariser.

**Research direction:** given the decision fields (dates, amounts, scope),
compute the **boundary** at which the answer flips, and show it as a small
table. The "answer with a hole" idea (core idea 4) is a special case of
this.

**Prior art to check:** the "refuses to guess" work and the Stanford
preprint on withholding verdicts when deciding facts are missing (cited in
the audit). The counterfactual panel is a user-facing version of that
result.

## 2.4 Feature family C: the "who can settle this" router

The report's "ask once, publish for everyone" idea is right but currently
framed as an email. In global cases, the settler is often **not** the
issuer: it is a regulator, an ombudsman, an appeal body, or a court. The
feature is not "email the office"; it is **"route the unresolved question
to the body with authority to settle it"**.

**Research direction:** a small taxonomy of settlers (issuer, regulator,
appeal body, ombudsman, court) and a rule for which one to route to. The
report already notes that an email that contradicts a clear bulletin may
not protect the student; the router should say when escalation is the
honest next step.

**Prior art to check:** the "closure gap" idea from earlier rounds; the
World Bank's legal-excerpt-per-answer design is a partial answer because it
shows the user the authority text directly.

## 2.5 Feature discipline

Do **not** add features that a chatbot can copy with a prompt. The test:
"Can a user get this by typing one sentence into ChatGPT?" If yes, it is
not a feature; it is a nicety. The three families above pass the test
because they require **a stored model of the document's authority chain**,
which a chat interface does not have.

---

# Workstream 3: Technical depth (very high priority)

This is where the product becomes defensible. The current report has a
small script and a database schema; it has no architecture that a
researcher would call a contribution. The literature below shows that
**the pieces exist separately** — neuro-symbolic document auditing,
hierarchical graph RAG for regulations, contradiction detection with
property graphs, append-only memory versioning — but **nobody has combined
them for a citizen-facing document agent**. That combination is the
research opportunity.

## 3.1 The architectural gap

The report's pipeline is: read → list → verify → ask → decide → look for
later → act. This is a **linear chain**. The literature has moved to
**typed, auditable, multi-signal architectures**:

- **RECON** (2026): a recipe-driven, evidence-fused, neuro-symbolic
  multi-agent architecture for document compliance auditing. Three
  independent signals — symbolic rules, fuzzy near-miss detection, and
  agentic LLM reasoning over hybrid retrieval — are fused into one verdict
  carrying an **evidence-aware confidence interval**. Every run is chained
  to a **SHA-256 append-only ledger**. Evaluated on 43 real enterprise
  documents with ablations.
- **PolicyGuard** (2026): separates **policy formalisation**, **local
  document interpretation**, and **symbolic compliance evaluation**, so
  review is explicit, maintainable, and systematically testable. Atoms
  encode actor roles, action categories, approval requirements, temporal
  limits, exceptions.
- **LTN-based offer validation** (2026): a language model extracts
  predicates, a **Logic Tensor Network** aggregates them into an auditable
  decision; the decision is justified by predicate values, rule truth
  values, and text passages. The claimed advantage is **interpretability**,
  not accuracy.
- **H2G-RAG** (2026): a **tri-level (Topic–Document–Clause) topology** for
  regulatory QA, with **Dual-Track Status Resolution** and **Deprecated
  Node Isolation** to filter obsolete regulations, plus status-aware
  agentic traversal. 91.43% accuracy on CorpReg-Bench.

**Research direction 3.1.** Design a **typed document-state model** in
which every claim carries:

```text
claim_id
  text_span            (exact quote + page + bbox)
  authority_level      (statute | regulation | guidance | contract | notice | practice)
  issuer
  valid_from / valid_until   (half-open interval)
  supersedes           (claim_id or null)
  status               (active | superseded | withdrawn | suspect)
  confidence           (evidence-aware interval, not a single float)
  provenance           (retrieval time, source hash, extractor id)
```

This is the **smallest object that supports all five literature
mechanisms**: symbolic rules (PolicyGuard), fuzzy near-miss (RECON),
graph traversal (H2G-RAG), contradiction detection (DocChecker), and
append-only memory ("Never Delete, Supersede").

**First experiment.** Build the schema; populate it for **one** notice
chain (the DU refund chain is fine). Measure: can every verdict be
reconstructed from the typed object without re-reading the PDF? If not,
the schema is incomplete.

## 3.2 Contradiction detection with property graphs

The report treats contradictions as "conflicts" and drops the thread. The
literature has a **mature method** that the report does not mention:

**DocChecker** (SIGMOD 2026) extracts entities and relations into a
**property graph**, joins across documents, and detects vertex- and
edge-level contradictions with **PTIME rules**. Average F1 **0.900**, up
to **0.935**, scaling in parallel to large collections.

The key idea is that a contradiction is not a sentence-pair classification
problem; it is a **graph constraint violation**. "All donors are 20–45"
and "Lisa is 70 and donates" is a vertex-level contradiction in the
property graph, not a textual inference problem. The paper notes that
**21% of news stories contain contradictions** and **3.3% of facts in the
2025 Wikipedia snapshot are inconsistent**.

**Research direction 3.2.** Replace the report's "three answers: equal,
conflict, unknown" with a **graph-constraint formulation**:

- Extract entities (person, programme, date, amount, department).
- Extract relations (applies-to, valid-until, requires, excludes).
- Detect **vertex-level** contradictions (same entity, incompatible
  properties) and **edge-level** contradictions (same relation, incompatible
  targets).
- Use the graph to answer "which claim is the *reason* for the conflict" —
  not just "there is a conflict".

**First experiment.** Take 20 notice pairs with one planted contradiction
each. Measure: does the graph method localise the contradictory claim
better than a prompt asking "do these conflict"? Compare against a
sentence-pair NLI baseline.

**Why this matters for UnfoldIt.** A graph-based contradiction detector can
say "the 15 December notice contradicts the 10 December notice on the
*scope* of the extension, not on the date." That is a different class of
answer from "these documents conflict", and it is the class a student
needs.

## 3.3 Memory as evidence, not as a cache

The report's memory idea is a dated table. The literature is sharper:

- **"Never Delete, Supersede"** (2026): editing memory in place destroys
  the record of what the agent used to believe and when. The rule is
  **every correction is a strike-through band above the old truth, never a
  deletion**. Memory becomes evidence.
- **"Newer Is Not Truer"** (2026): the recency rule presupposes a key that
  fixes which records are candidates to conflict, that write order tracks
  fact order (transaction time vs valid time), and that newer records are
  at least as trustworthy. It argues for **retaining both records and
  labelling them**, converting a write-time decision into a read-time
  one.
- **Aura-memory** (2026): **temporal memory versioning** with half-open
  validity intervals `valid_from ≤ time < valid_until`; ordinary recall
  returns only currently valid records; `version_chain()` replays
  supersession as a durable frame.
- **Live, governed agent memory** (2026): when an upstream document is
  superseded, discredited, or recalled, two opposite failure modes appear:
  deleting old rows destroys audit trails; keeping them causes source
  contamination.

**Research direction 3.3.** Adopt **bi-temporal versioning** as the
default: `valid_from` / `valid_until` (business time) and
`recorded_at` / `superseded_at` (transaction time). The report's current
schema has `recorded_at` and `link_confirmed_at` but no business-time
interval. Add it.

Then answer the hard question: **when a notice is superseded, what happens
to the *downstream* claims that depended on it?** The "Never Delete" paper
implies they should be re-evaluated; the "Newer Is Not Truer" paper warns
that a newer record is not automatically truer. The answer is a
**provenance-weighted re-evaluation**: a dependent claim inherits a
confidence penalty, not a silent update.

**First experiment.** 10 notice chains, 3 supersessions each. Measure:
after a supersession, does the agent correctly label the old value as
"superseded on date X, was valid until Y" rather than deleting it or
presenting it as current? This is the "receipt" feature, but it is now a
memory property, not a UI label.

## 3.4 Single agent or multi-agent? The evidence says: neither, by default

The report's "multi-agent" idea was dropped because debate tied with
voting at 84.4% vs 84.8% and used 3.4× tokens. That is the right call for
debate. But **new 2026 evidence complicates the broader claim**:

**"The More the Better?"** (2026) is a controlled comparison of single- and
multi-agent setups on a financial review task. One agent checks six
requirements in one call; a team of three checks two each. Under a
"decide once" instruction, **the team catches 0.08–0.10 more defects with
explanations on three of four models**, but **raises more false alarms on
all four** (significant on three). Balanced accuracy changes by **0.02 or
less**, and the team uses **2.2–2.4× the tokens**. Sampling the single
agent three times and flagging on any draw gave **higher balanced accuracy**
than the team on those models.

**Research direction 3.4.** The right architecture is not "one agent" or
"a team". It is **a typed controller with deterministic validation around a
single strong reader**, plus **selective escalation** to a second reader
only when the controller detects an ambiguity. This matches:

- RECON's **evidence fusion** rather than agent debate.
- PolicyGuard's separation of **interpretation** (LLM) from **evaluation**
  (symbolic).
- Agentic-DocVQA's **deterministic controller** that validates tool
  interactions, suppresses duplicates, and enforces budgets.

**First experiment.** Take 30 notices with one ambiguous field each. Run
(a) one reader, (b) one reader + controller, (c) controller + selective
second reader. Measure: defect catch rate, false-alarm rate, tokens. The
prediction from the 2026 paper is that (c) wins on catch rate and loses
on tokens; the controller is what makes the trade acceptable.

## 3.5 Document-scale evidence management (the missing layer)

The report treats a notice as one page. In practice, a notice sits in a
**multi-page, multi-document** setting: the bulletin, the amendment, the
FAQ, the circular, the annexure. The 2026 survey on multi-page visually
rich document understanding is explicit:

> answer-relevant evidence is sparse and distributed across pages … the
> problem of deciding how document-scale evidence is selected and reasoned
> over when it cannot all be held at once.

The survey proposes a taxonomy of **four architectural families** and
notes that **newer benchmarks score retrieval and page-localisation
alongside VQA-style answers**. It also warns that **prompt-only agentic
control is unreliable on smaller open-weight backbones**.

**Research direction 3.5.** Add an **evidence ledger** at the
document-collection level, not the single-page level. The ledger should
record, for each claim, which page and which document supported it, and
should be queryable for "show me every document that speaks to this
date". This is the structural prerequisite for the authority chain in
Workstream 2.

**Prior art to check:** Agentic-DocVQA's page retrieval, structured
extraction, visual zooming, and ledger; DocDancer's text-only controller
with a VLM Read tool. The survey's taxonomy is the map.

## 3.6 The verification layer the report does not have

The report's "verify" stage rejects quotes not found on the page. That is
**text matching**, not verification. The literature distinguishes three
layers that the report conflates:

1. **Verification** — automated extraction and logical consistency
   checking of constraints from the text.
2. **Validation** — accuracy evaluation against expert-validated reference
   annotations.
3. **Compliance checking** — the downstream assertion that a situation
   satisfies an admitted constraint set.

The GT-833 / NeuSys framework makes this distinction explicit and
provides **regulatory source traceability for V&V audit trails**.

**Research direction 3.6.** Build a **three-layer verification stack**:

- **Layer 1 (symbolic):** deterministic rules over the typed claim object
  (date arithmetic, weekday fit, scope consistency, authority ordering).
  No model call.
- **Layer 2 (neural):** NLI-style entailment/contradiction between the
  claim and the source span. The survey warns that NLI is **unreliable for
  implicit contradiction or multi-hop reasoning** — so use it only for
  explicit conflicts.
- **Layer 3 (fusion):** combine layers 1 and 2 into an **evidence-aware
  confidence interval**, as RECON does. A verdict is only shown when the
  interval clears a threshold; otherwise it is `PROVISIONAL`.

**First experiment.** 100 claims: 50 true, 25 explicit contradictions, 25
implicit. Measure how many each layer catches and how many false alarms
the fusion produces. The prediction is that layer 1 catches the explicit
contradictions cheaply, layer 2 adds little, and layer 3 is needed to
avoid overclaiming.

## 3.7 Layout verification as a first-class signal

The report's "unread ink" test is a good start but is tuned on 7 clean
pages. The 2026 tooling has moved:

- `pdfvision` reports **per-page warnings** when extraction goes wrong —
  scanned pages, broken font maps, scrambled reading order — and says what
  to do next.
- `triage` measures page signals: bounding boxes of everything drawn,
  text vs image vs vector path, without extracting.
- `tearout-pdf` reports **table-region hints** when the layout detector
  missed them, with accepted/rejected counts.

**Research direction 3.7.** Treat **layout warnings as a signal into the
verification stack**, not as a UI badge. If a page has a broken font map,
the text layer is untrusted; the claim should be marked `PROVISIONAL`
until the visual layer confirms it. This is the **cross-modal consistency**
idea, but grounded in a concrete warning taxonomy.

**First experiment.** 40 phone photos of 20 notices. Measure: how many
layout warnings are **decision-relevant** (intersect a date, amount, or
scope line) versus cosmetic. The report's unread-ink test made 47 marks on
untouched pages; the research question is how many of those were
decision-relevant.

## 3.8 The cross-jurisdiction contradiction benchmark (a contribution)

The report's benchmark is 48 Indian papers. The global workstream suggests
a harder and more publishable benchmark:

**RegDivergence-101** (2026) is a **cross-jurisdiction regulatory
contradiction benchmark** for life sciences, with 101 expert-grounded
pairs, a two-track construction protocol, and **directional "SILENT"
annotation** (SILENT_FDA vs SILENT_EMA). The pilot shows pairwise
directional analysis and reports that pair-level obligation graphs improve
over lexical but trail flat prompting on one model.

**Research direction 3.8.** Build a **small cross-jurisdiction
contradiction set for citizen-facing notices** (10–20 pairs), using the
same two-track protocol. This would be the first benchmark that tests
whether a document agent can detect a contradiction **between a notice
and the rule above it**, across legal systems. If it works, it is a
publishable contribution; if it fails, the failure mode is the finding.

## 3.9 The architecture I would defend

```text
┌─────────────────────────────────────────────────────────────┐
│ 1. INGESTION                                                │
│    pdfvision / triage / tearout warnings per page           │
│    → page_quality[] with reason codes                       │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ 2. CLAIM EXTRACTION (typed object)                         │
│    claim_id, text_span, authority_level, valid_from/until,  │
│    supersedes, status, confidence interval, provenance      │
│    (PolicyGuard atoms + H2G-RAG clause topology)            │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ 3. VERIFICATION STACK                                       │
│    L1 symbolic rules (dates, weekday, scope, authority)     │
│    L2 NLI for explicit contradiction only                   │
│    L3 fusion → evidence-aware confidence interval (RECON)   │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ 4. CONTRADICTION GRAPH (DocChecker)                         │
│    property graph of entities/relations; PTIME rules        │
│    → localised contradiction, not "documents conflict"     │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ 5. VERSIONED MEMORY (bi-temporal, never delete)             │
│    valid_from/until + recorded_at/superseded_at             │
│    version_chain(), supersession as durable frame           │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ 6. CONTROLLER (single reader + selective escalation)        │
│    deterministic validation, budget, no debate              │
│    (Agentic-DocVQA controller; "More the Better?" result)   │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ 7. PRESENTATION                                             │
│    result card, authority chain, counterfactual panel,     │
│    source crop, unread/decision-relevant marks              │
└─────────────────────────────────────────────────────────────┘
```

This is **not** a multi-agent debate. It is a **typed pipeline with a
graph in the middle and a controller on top**. Every layer has a published
prior art; the contribution is the **combination for citizen-facing
document verification**, and the **cross-jurisdiction contradiction
benchmark** that would test it.

---

## What to do first: a 5-day research sprint

| Day | Workstream | Task | Output |
|---|---|---|---|
| 1 | 3 | Read RECON, PolicyGuard, H2G-RAG, DocChecker in full | 1-page summary each |
| 1 | 1 | Build the 8–12 case table skeleton | Table |
| 2 | 3 | Draft the typed claim schema; populate for the DU chain | Schema + one populated chain |
| 2 | 2 | List the three feature families; check prior art | Feature memo |
| 3 | 3 | Run the contradiction-graph pilot (20 pairs) | Pilot result |
| 3 | 1 | Fill the matrix cells for 4 cases | Half-filled matrix |
| 4 | 3 | Run the verification-stack pilot (100 claims) | Pilot result |
| 4 | 2 | Design the authority-chain visualisation | Wireframe |
| 5 | all | Write the pre-registration for the benchmark | Pre-registration doc |

**If time runs short, stop after day 3.** The contradiction-graph pilot and
the typed schema are the two results that would most change the project.

---

## The three claims UnfoldIt could make after this research

1. **"We can tell you which document speaks with authority over this
   fact, and where the chain breaks."** (Workstream 2 + 3.1 + 3.5)
2. **"We can localise a contradiction to the claim that causes it, not
   just say the documents conflict."** (3.2 + 3.6)
3. **"We can show the version history of a fact without deleting what we
   used to believe."** (3.3)

None of these is "we read the document better". All three require the
architecture above. That is the difference between a feature and a
contribution.
