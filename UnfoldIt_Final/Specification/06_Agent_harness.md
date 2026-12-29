# 06 · Agent harness

[All chapters](../README.md) · [References](../References.md) · [PDF](../UnfoldIt_Application.pdf#page=17)

## The controller owns every transition

```text
IMPORT → CLASSIFY → READ → VERIFY → LINK → EVALUATE → PRESENT
                       ↘ NEEDS EVIDENCE → RECHECK
CHANGE → MATCH → INVALIDATE → RECOMPUTE → REVIEW → NEW REVISION
ACTION → PREVIEW → APPROVE → ATTEMPT → VERIFY EFFECT → CLOSE OR REPAIR
```

### Four constrained AI functions

| Function | Cheapest useful method | Escalation and forbidden behavior |
| --- | --- | --- |
| Goal | Buttons, selected text or a small classifier on the user’s own request. | Ask the user to resolve ambiguity. No document input to goal classification. No model-generated permissions. |
| Reader | Native text, structured fields, OCR, type parsers, then a small tagger. | A permitted model may propose uncertain spans. Require page evidence. No network tools for the model. |
| Linker | Explicit citation and identifier first, then normalized phrases, names, tables and optional local similarity. | For ambiguity present alternatives with context. A matching number alone never confirms an edge. |
| Repairer | Rules for numbers and boundaries, templates for labels and comparisons. | Wording help can propose a constrained edit. A user reviews the diff. Preserve personal edits. |

### Plain code owns the rest

The case controller manages retries and permissions. Parsers validate types and units. The verifier checks evidence and coverage. The graph stores uses. The evidence picker tests whether another fact could matter. The evaluator computes alternatives. The watcher handles public versions. The action gate enforces consent. The receipt matcher checks the requested outcome.

Each run records a job ID, trigger, case revision, goal, visibility, permitted capabilities, schema, model and rule versions, remaining work budget and cancellation token. A later user edit invalidates work tied to the prior revision. Reject a stale result before committing it.

> Prior work motivates constrained capabilities and state verification. No autonomous agent debate is required. [G17](<https://arxiv.org/abs/2405.14573>) [G18](<https://arxiv.org/abs/2505.23596>) [G20](<https://arxiv.org/abs/2503.18813>) [G29](<https://arxiv.org/abs/2611.04579>) [G30](<https://arxiv.org/abs/2602.22942>) [G31](<https://arxiv.org/abs/2606.14832>) [G33](<https://arxiv.org/abs/2610.05640>)


## Failure handling and human review

| Condition | Stored state | Next permitted step |
| --- | --- | --- |
| Unread evidence | Needs evidence | Acquire another page, crop or manual confirmation. Explain why the field matters. |
| Invalid schema or unsupported value | Invalid proposal | Attempt one bounded reparse if authorized. Otherwise present the original. |
| Two plausible readings | Disputed | Display a separating example and the relevant source regions. Escalate to a reviewer or issuer. |
| Source unavailable | As of previous check | Keep last good snapshot. Retry with backoff. Block claims requiring current evidence. |
| Low power, budget exhausted or offline | Deferred | Persist work and resume when constraints permit. Report partial progress. |
| Permission revoked, case closed or deleted | Cancelled | Cancel queued work, stop future access and reject late responses. |
| User changes an approved field | Approval expired | Regenerate the preview with the changed field highlighted. |
| External result uncertain | Unknown effect | Reconcile via status lookup or user receipt. No blind repeat. |

### Model budgets and termination

Set per-run limits on pages, candidate edges, tokens, elapsed time and cost. Start with two unsuccessful recaptures before offering manual entry. Allow one ordinary model repair attempt per invalid extraction. If a second reader would see private data, enforce the same data route. These are pilot defaults to tune.

### Human authority

A user can correct extracted facts and withdraw permissions. A reviewer can publish a validated public interpretation with test cases. Only the relevant authority can settle an unpublished policy. Preserve who supplied a fact. An office reply to one person does not automatically apply to everyone.

> Store the outcome and supporting artifacts, not hidden model reasoning. Deterministic execution cannot repair a missing exception in the input.


## Choosing one question without guessing

### Specify the outcome before measuring uncertainty

Let W be all plausible interpretations of the available evidence. Each interpretation includes a source version, scope, relevant facts and exception state. For each w, compute the target answer y(w) and the set A(w) of allowed next steps. Avoid fabricating alternatives when a page is missing. Carry an explicit unknown state.

```text
if no consistent interpretation exists → show conflict
if coverage adequate and all y agree → show the common answer
safe_steps = intersection of A(w) across admissible interpretations
if a useful reversible step survives → offer it with assumptions
otherwise → request evidence that separates the remaining answers
```

### Cheap baseline

Enumerate small date partitions, named groups and explicit conditions. For a larger space, remove irrelevant fields using the dependency graph. Reuse equal partial results. Bound search and report “not resolved” if the limit is reached. Never treat a partial enumeration as proof of consensus.

For each permitted question, group possible worlds by reply. Prioritize questions that reduce the largest remaining set of distinct answers, then lower effort and sensitivity. Skip information the user cannot establish. When evidence is scarce, two questions may be useful together even though neither settles the result alone. Avoid discarding such combinations without checking dependencies. [G1](<https://consensus.app/papers/gao-wu-explicit-memory-tracker-with-coarsetofine/w:7dc1080a-c9cd-4f94-a7df-3b2c02986500/?utm_source=chatgpt>) [G3](<https://consensus.app/papers/chen-hassani-nearoptimal-bayesian-active-learning-with/w:36dda304-2bef-4f3d-8232-188c6d8e211a/?utm_source=chatgpt>) [G8](<https://scispace.com/papers/on-optimal-stopping-strategies-for-text-recognition-in-a-1w651j9u53?utm_source=chatgpt&utm_medium=tool>) [G9](<https://www.cs.cmu.edu/~dgolovin/papers/nips10.pdf#page=1>) [G10](<https://proceedings.mlr.press/v33/javdani14.pdf>)

### Apply it to the withdrawal

On 18 December the possible DU results are 50% and 100%. A confirmed coverage list separates them. A department name without the list need not help. On 22 December both branches give 50%, so no question about scope is necessary for that amount. If the goal were proving departmental coverage itself, the same question would still matter.

> Report the missing premise using language such as “page missing”, “check this line” or “scope unresolved”. Avoid an uncalibrated confidence percentage. A useful next step and a final answer have different proof requirements.
