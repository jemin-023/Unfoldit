# 08 · Evidence and rules

[All chapters](../README.md) · [References](../References.md) · [PDF](../UnfoldIt_Application.pdf#page=22)

## A claim has more than one date

### Store identity before similarity

A source is a work, rule, series or publication. A version is a specific snapshot. A region is a location within that version. A claim states something about an identified subject in a particular context. A use records where the user relied on the claim. An update is an observation about a source. These must remain separate objects.

| Record | Minimum payload |
| --- | --- |
| SourceVersion | Source ID, issuer, edition, jurisdiction, language, origin, digest, issued time, known publication time, observed time, coverage, accessibility and retrieval outcome. |
| Evidence | Version, page or sheet, normalized polygon, rotation transform, offsets or cell, raw quote, alternative readings, confidence metadata and evidence state. |
| Claim | Subject, predicate, normalized value, unit, denominator, cohort, geography, method, observation period, validity interval, source evidence, provenance and extractor version. |
| Use | Artifact version, stable anchor, surrounding context, operation, upstream claims, manual edit status, comparison threshold and approval dependencies. |
| Relation | From, to, role, scope predicate, applicable interval, support spans, reviewer, review state and superseding relation. |

### Time semantics

A rule’s effective time answers which rule applied then. Observation time answers what the agent knew then. Keep a separate time of use for the draft or action. A correction can change the interpretation of the past without rewriting what a person saw when acting. Store civil dates separately from instants. Preserve the named time zone, deadline inclusivity and working-day calendar version.

### Evidence states

Present, explicitly absent, unread, unavailable, disputed and inapplicable lead to different actions. Treat a blank phase as unknown. A source that was never indexed cannot justify a universal negative. Distinguish verified transcription, supported inference and external confirmation.

> An association graph is useful for provenance and recomputation. It does not automatically adjudicate contradictory law or replace source interpretation.


## A bounded language for decisions

Use typed data for reviewed rule packs. Permit set membership, comparisons, controlled date arithmetic, sums, all/any, branch conditions and scoped exceptions. Prohibit arbitrary code, unbounded recursion, tool calls and model-generated executable instructions. Bound expression depth and total work. [G4](<https://scispace.com/papers/policyguard-from-organizational-policies-to-neuro-94v1uj6kzb23?utm_source=chatgpt&utm_medium=tool>) [G12](<https://arxiv.org/html/2606.32004v1>) [G27](<https://openfisca.org/doc/coding-the-legislation/legislation_parameters.html>) [G40](<https://arxiv.org/abs/2103.03198>)

### Resolve a notice without erasing its neighbors

1. Retrieve candidate sources by issuer, program, series, identifiers, event and aliases. Include earlier applicable versions and referenced documents. Use issue order for discovery. Do not infer precedence from file dates.

2. Compare event, unit, phase, group and applicable time. Record related, repeats, corrects, replaces within scope, withdraws, clarifies, conflicts or unknown. Two simultaneously applicable subsets need separate edges.

3. Keep unchanged fields. Mark an omitted field “unmentioned here”. Determine survival from the amendment and parent, not silence. Recompute a relative deadline when its anchor changes. Leave an independently printed date intact unless another instruction changes it.

4. Validate each source’s authority for that claim. A court order, private letter, general policy and issuer clarification can have different scopes. Preserve conflicts where authority or applicability is unresolved.

### Illustrative typed rule

```text
IF event = admission_complete AND group IN extended_groups
THEN last_date = 2026-12-20  ELSE last_date = 2026-12-10
IF group membership unknown THEN evaluate both supported dates
late_days = approved_withdrawal_day minus last_date
DU example = 100% if late_days ≤ 0, 50% if ≤ 15, otherwise 0%
```

This fixture omits live entitlement checks. A production pack needs exact evidence anchors, issuer, jurisdiction, effective dates, publisher, version, expiry, runtime compatibility and review tests. A valid signature establishes package provenance. It cannot guarantee that the rule was correctly authored.

> Check both sides of every threshold, missing values, ties, weekend and holiday assumptions, currency precision, conflicting versions and nested exceptions.
