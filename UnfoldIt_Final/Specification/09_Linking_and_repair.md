# 09 · Linking and repair

[All chapters](../README.md) · [References](../References.md) · [PDF](../UnfoldIt_Application.pdf#page=24)

## The first engineering risk is the linker

> A watch has value only if the app remembers how a source was used. Build these relationships while the user imports or edits the work, before any correction exists.

### Build links in three passes

| Pass | Evidence to inspect | What can be persisted |
| --- | --- | --- |
| Direct | DOI, footnote, formula reference, exact citation, stable table identifier, issuer and document ID. | A supported candidate with an explicit anchor. Verify the citation actually supports the claim. |
| Contextual | Named subject, number, unit, metric, time, geography, population, denominator and nearby source text. | Ranked alternatives and reasons for exclusions. A change in units or subgroup can disqualify a match. |
| Ambiguous | Local semantic retrieval over authorized regions. Present original and proposed support together. | Confirmed, rejected or unresolved. Save a rejection so recurring updates do not recreate a discarded link without new evidence. |

### A testable data example

```text
c1 = ONS / staff management / supervisors / Feb 2024 / 62 percent
c2 = ONS / staff management / overall / Feb 2024 / 62 percent
u1 = draft.p7 quotes c1        u2 = chart.bar references c2
u3 = conclusion compares c1 to 64       u4 = majority test on c1
```

The corrected version of c1 changes u1 and u3, refreshes the support of u4 and does not modify u2. If the population disappears, request the header. If a new paragraph is written entirely by the user, require evidence before attaching it to c1.

### Prototype sequence

Hand-label the true links, missing links and protected passages in a small set of drafts. Measure exact rules alone, then context, then local similarity and finally an authorized model. Include unlabeled figures and repeated percentages. Use cases where a correct outcome is “no link”. Compare false links and lost links separately.

> The earlier replay demonstrated propagation with manual edges. It never measured whether an unfamiliar paragraph could be linked correctly. [G23](<https://aclanthology.org/2023.acl-long.910/>) [G24](<https://arxiv.org/abs/2608.01619>) [G41](<https://cy.ons.gov.uk/economy/economicoutputandproductivity/publicservicesproductivity/bulletins/timeuseinthepublicsectorgreatbritain/furtheranalysisfebruary2024/pdf#page=1>)


## Recompute only what depends on the change

### Change classification drives repair

| Event | Proposed treatment |
| --- | --- |
| Correction to the same observation | Re-read the authoritative changed region and exceptions. Recompute linked values, comparisons, charts and reminders. |
| Later observation | Preserve historical statements. Review uses claiming to be current. Offer a new series point or updated sentence with its own date. |
| Method, denominator or scope change | Show the difference and require comparability evidence. Do not infer a trend from inconsistent measures. |
| Withdrawal or conflicting evidence | Look for independent support. If absent, mark affected uses unsupported and suspend dependent approvals. |
| Cosmetic edit | Re-anchor if semantics and coverage hold. Suppress the personal alert. |
| Same value, changed basis | Refresh citations and recheck any approval tied to the former revision. A material withdrawal still deserves review. |

### Repair transaction

Use a reverse index from fact to uses. Follow reachable dependencies in order. Detect cycles and conflicting derivations. Pause a disputed subgraph while preserving independent outputs. For small cases, a complete reread can be simpler. Compare a sample of incremental results with a full rebuild. [G22](<https://arxiv.org/abs/2203.16684>) [G37](<https://arxiv.org/abs/2610.03902>)

Generate a patch containing the base version, target span, original text, proposed value, reason, supporting regions, protected neighboring spans and conflicts. At acceptance compare base, current and proposed text. If the user edited the same span, show a three-way diff. If the file is read-only, provide a patch or annotated copy.

### Respect downstream effects

A changed draft can be revised. A shared PDF or submitted form may already be in other hands. Preserve the original receipt, create a follow-up task and let the user choose whether to send a correction. Never assume an approved action is reversible. [G25](<https://arxiv.org/abs/2608.14380>)

> A value can stay correct while its source becomes invalid. Track output correctness, evidence validity and action authorization separately.
