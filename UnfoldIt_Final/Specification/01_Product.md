# 01 · Product decisions

[All chapters](../README.md) · [References](../References.md) · [PDF](../UnfoldIt_Application.pdf#page=3)

## What UnfoldIt does

> Give UnfoldIt a document and tell it what you need. It shows what the evidence supports, remembers what you used and brings you back when something deserves review.

### The unit of work is a case

A case brings together a goal, source versions, user facts, dependent work, unresolved questions, planned actions and receipts. One paper can serve several goals. A goal can span many files. A user can read once, save without monitoring, or start a watch. No mandatory account for a local trial.

The first demonstration pairs a Delhi University admission notice with a UK statistical correction. The same controller must handle a policy with exceptions and a factual claim in a draft. The user should see the same evidence, uncertainty and approval controls in both.

### Three outcomes worth measuring

| Outcome | What the user should experience | Evidence needed |
| --- | --- | --- |
| Understand | A short answer with its source, the relevant group, date, assumptions and any missing evidence. | Can a new reader choose the right next step and explain why? |
| Maintain | A correction reaches the right sentence, chart, reminder or calculation. A true historical claim stays intact. | Which uses were repaired, protected or wrongly changed? |
| Complete | A task stays open until the evidence proves the requested stage. | Can the user distinguish a draft, an attempt, acknowledgement and acceptance? |

### What differentiates the product

Give a capable alternative the same source, tools, memory and time. The test is whether UnfoldIt can find affected work, minimize disclosure and avoid wrong edits after weeks of changes or a device replacement. Monitoring, summaries, citation search and recurring tasks already exist. [G55](<https://support.crossref.org/hc/en-us/articles/115000501246-Crossmark-registering-updates>) [G56](<https://www.zotero.org/blog/retracted-item-notifications/>) [G57](<https://help.openai.com/en/articles/10291617-scheduled-tasks-in-chatgpt>) [G58](<https://support.google.com/gemini/answer/16316416?hl=en-12>) [G59](<https://helpx.adobe.com/acrobat/web/analyzer-in-acrobat/overview.html>) [G60](<https://ironcladapp.com/resources/articles/proactive-procurement>)

> Status · Product and implementation specification. The repository contains research, tests and demonstrations. A deployed agent, live watcher, verified private vault and native applications remain to be built.


## Scope and release decisions

### Use these labels throughout the specification

| Stage | Included | Exit condition |
| --- | --- | --- |
| Demo | Android-first case UI, imported fixtures, manual verification, two replays, a proposed edit and a simulated receipt. | Show the same controller on DU and ONS. Label seeded evidence, scripted changes and sandbox actions. |
| Pilot | Real capture, automatic linking and user corrections, limited live public feeds, offline catch-up, selected backups and recovery on a second phone. | Independent evaluation, measured device cost, verified retention controls and recovery tests. |
| Expansion | Additional languages, reviewed jurisdictions, provider integrations, public QR status, shared clarifications and opt-in private processing. | Each adapter has an owner, test corpus, revocation path, failure behavior and evidence of demand. |
| Research | Efficient private inference, second readers, richer planning, community observations and cross-case effects. | Demonstrate a gain over the simpler alternative at matched risk and cost. |

### Scope is global. Support is declared per operation.

Open and explain any supported readable file. Offer generic facts, anchored comparisons and drafts even without a rule pack. Label a computed decision only where the required extraction, rule, jurisdiction, time window and evidence coverage are supported. Preserve an unsupported document for manual review if the user agrees.

The first interfaces target English and Hindi, with an optional plain Hinglish explanation. International design includes language, script, units, currencies and legal scope as independent settings. A local language does not identify the governing jurisdiction.

### Limits that stay in force

No autonomous payment, signing, one-time code entry, acceptance of terms, publication of private evidence or irreversible form submission. No scraping personal chats or continuous scanning of unrelated files. A camera match, digital signature or popular answer cannot establish that a document is true, valid or complete.

> Demo, pilot and expansion are recommended priorities. They are not statements of current availability, team approval, funding or platform certification.
