# 17 · Evidence and validation

[All chapters](../README.md) · [References](../References.md) · [PDF](../UnfoldIt_Application.pdf#page=46)

## What the comparison runs actually show

| Prior evaluation | Observation | Decision |
| --- | --- | --- |
| Seven replaced DU notices | With a neutral question ChatGPT found 0/7 and Gemini 2/5 answered. Explicit checking raised both to 6/7. | Keep an automatic source check when authorized. Do not build a business case on weak prompting. |
| 25 December, 27 saved chats | Across three systems a particular old DU upload produced 0/9 plain updates. Gemini found the CMAT change in 3/3. All three systems handled five promise comparisons. | Generic mismatch detection and finding famous updates are weak standalone differentiators. |
| 29 December, 38 saved chats | The appeal route and deadline were correct in 6/6. ChatGPT scored 13/16 while searching and 15/16 given the papers. Reclassifying R14 after inspection would raise 13 to 14. | Retain the original key and report the alternative. Do not combine results across products, prompts or days. |
| Notice history sample | 24/43 cycles changed a date. Of 81 changes, 41 supplied neither a parent citation nor the old value. Among 55 timed observations, 11 preceded the deadline, 27 fell on it and 17 came later. | Follow independent feeds and keep checking after deadlines. Annotate coverage and selection bias. |
| Earlier manual matching | 53 warnings for 57 changed cases, including 45 correct newest matches and 8 wrong ones. Four missed. Five false warnings among 63 others. Another preset caught 30/33 but flagged 14/40 negatives. | Separate warning coverage from correct replacement. Reconcile labeling and split samples before future comparisons. |

### Interpretation

The saved work includes different clients, signed-out sessions, command-line trials and model-assisted scoring. One scorer, incomplete services, repeated issuers and post-hoc decisions limit inference. The material shows why a controlled test is needed. It cannot establish that a commercial assistant is incapable of the task or that UnfoldIt already wins.

> Original questions, response captures, grading notes and run sheets are included in Sources. Preserve failed runs, missing responses and original denominators when presenting results.


## Lessons from the engineering trials

### Keep replacement at field level

Of 121 manually annotated notices, 64 were changes, 40 non-changes, 16 orphans and one excluded. With multiple parents there are 66 edges. In 31/66, replacing the entire parent would drop a recorded field. In the stronger citation or old-value subset the figure is 16/35. Of 209 parent keys, 95 were absent, 107 differed and seven repeated. Absence alone proves neither persistence nor cancellation. Review disjoint pairs.

| Candidate filter | Pairs | Known edges retained |
| --- | --- | --- |
| Issuer only | 1,896 | 66/66 |
| Plus program overlap | 330 | 66/66 |
| Plus event | 211 | 65/66 |
| Plus phase and session | 108 | 60/66 including 32/35 stronger links |

Excluding cu_e from historical context loses a parent even under the broad filter. An item suppressed for notifications may still matter as evidence. Honor explicit deletion and record the resulting coverage gap.

### Three tests that changed the plan

The six saved checker runs took 8–66 seconds. Four to 49 opened candidates per run remained unread. First-page reading, filename filters, missing phase, broad default scope and same-day collapsing make completeness unsafe. Rebuild these before live use.

A synthetic camera study recognized 478/480 when both versions were known. A strict test accepted 1/120 unseen versions and required 25–60% fallback. The weekday check caught 3,140/3,330 simulated one-digit errors. The unread-region test used only seven clean pages. Real photos remain necessary.

In a 32-world example a question policy lowered mean cost from 3.5 to 2.5. With an expensive route the comparison was 5.625 to 5.25. Simple skipping tied the adaptive policy across all four examples, including the invoice and cutoff. Ship the simpler approach until a harder test shows benefit. [G3](<https://consensus.app/papers/chen-hassani-nearoptimal-bayesian-active-learning-with/w:36dda304-2bef-4f3d-8232-188c6d8e211a/?utm_source=chatgpt>) [G9](<https://www.cs.cmu.edu/~dgolovin/papers/nips10.pdf#page=1>) [G10](<https://proceedings.mlr.press/v33/javdani14.pdf>)


## A benchmark that can disprove the idea

### Use equal access and repeat events

The included 24 JSONL cases are development specifications. They are unsuitable as a hidden test. For a linking study collect 24 fresh papers, six configurations and three repetitions for 432 runs. Compare identifiers alone, contextual matching, optional embedding retrieval, assisted confirmation, a well-equipped assistant and the complete system. Repetitions are clustered within paper.

For the larger study collect 30 families each for statistics, invoices, submissions and manuals. Reserve 40 families for development and 80 unseen for testing. Separate by issuer, template and source family before tuning. Give two independent graders the same evidence, define adjudication in advance, blind product identity and retain disagreements.

Give alternatives the same sources, update feed, tools, memory, budget and time. Include a simple spreadsheet or reminder baseline, a strong configured general assistant and a domain tool where available. Record model version, prompts, tool failures, cost and active user time. Swap order in user trials. [G7](<https://scispace.com/papers/vibelifebench-can-your-life-agent-be-proactive-and-ctjxmv4cpk2s?utm_source=chatgpt&utm_medium=tool>) [G17](<https://arxiv.org/abs/2405.14573>) [G18](<https://arxiv.org/abs/2505.23596>) [G19](<https://arxiv.org/abs/2608.10875>) [G24](<https://arxiv.org/abs/2608.01619>)

### Score the whole case

Require the correct target, support, scope, as-of date, affected uses, untouched controls, safe question or abstention and correct action stage. Report link precision and recall, missed and false alerts per watch-month, false reassurance, edits to protected statements, unnecessary questions and time to a useful result. Report performance by language, device, domain and coverage. Count failures and abstentions.

> Proposed gate · Improve whole-case success by at least 10 percentage points over the strongest practical comparator, or reduce median active time by 20% with no observed decrease in success. Report paired differences and uncertainty by family. Replicate independently.

> Stop external-action trials on any unauthorized or duplicate effect. Zero failures in 300 independent opportunities still leaves a one-sided 95% upper bound near 0.994%. At 30 it is 9.50%. Shared templates weaken the independence assumption.


## Acceptance tests before a pilot

| Test | Minimum evidence or stop rule |
| --- | --- |
| Link and repair | Supply both 62% claims, a 64% comparison, a stable majority claim, an ambiguous crop and a user-modified draft. Assert the exact change set. A blind replacement fails. |
| Withhold evidence | Start with 30 new notices and two applicant cases each. Compare complete and missing-fact versions. Name the gap, its owner and the changed branches. Do not reward indiscriminate refusal. |
| Scope and false certainty | Of 40 cases with 20 bounded groups, retain at least 18 and invent at most two. In 24 chains remove eight links and repeat across three seeds. Require zero false certainty and resolve at least 65% of intact chains. |
| Photos | Freeze the cutoff. Use 30 real pairs, 30 edits, 30 unseen. Accept at least 40% of known versions, achieve at least 95% correct among accepted and at most one false acceptance of unseen. |
| Community evidence | With consent, test 100 captures across 10 boards at 0, 24 and 72 hours. Seek at least nine otherwise unknown changes among 30. Separately sample 60 past changes. Nine missing online supports further work, three or fewer argues for stopping. |
| Action integrity | Mutate 20 approved drafts. Zero stale dispatches. Repeat with revoked consent, changed sources, a timeout and conflicting receipts. Stop on any duplicate external effect. |
| Phone and vault | Profile low, middle and high memory phones. Run a week of matched idle and active traces. Force low power, reboot, missed pushes, network loss, remote revocation and restore without the old phone. |
| Privacy | Inspect storage, logs, backups and network captures with seeded test markers. No private text on a public path. Demonstrate deletion across restore, account separation and a locked-device denial. |

> These are proposed pilot gates, not results. Establish sample definitions, instrumented ground truth and acceptable measurement uncertainty before running them. Any critical safety failure triggers review regardless of the aggregate score.


## Voice and explanation checks

> Added after edition 1.0. This section is not in the PDF.

| Test | Minimum evidence or stop rule |
| --- | --- |
| Listening | After hearing an explanation, people repeat the answer, affected group, open condition and next step. Score each language separately. A bilingual listener checks the actual recordings. |
| Voice privacy | Without consent, zero private requests. The public route rejects free text, and direct calls to the disabled private route are refused. |
| Offline voice | A person confirms hearing the sentence in airplane mode. A completed playback event alone is not enough. |
| Explanation level | Mark answerable sections before testing. Score correctness and coverage by document type and language. A reader that declines everything fails. |
