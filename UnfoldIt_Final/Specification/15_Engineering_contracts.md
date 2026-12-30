# 15 · Engineering contracts

[All chapters](../README.md) · [References](../References.md) · [PDF](../UnfoldIt_Application.pdf#page=39)

## A relational core for reproducible cases

> Start with ordinary tables and explicit links. Derive timelines, explanations and search indexes from immutable revisions.

| Location and entities | Required columns and relationships |
| --- | --- |
| Public registry | issuer, jurisdiction, language, approved origins, contact proofs, checking policy, owner. Source contains stable logical ID, series and coverage. |
| Public versions | version ID, source ID, previous versions, publication, effective interval, observed time, body digest, locator, status and retrieval evidence. Keep withdrawals and partial corrections as events. |
| Public rule release | rule ID, input types, source anchors, applicability, expression, exceptions, tests, author, reviewer, version, valid interval and revocation state. |
| Private cases | vault ID, case ID, goal, current revision, document copies, user assertions with dates, permissions and provenance. Keep factual inputs distinct from simulated ones. |
| Claims and uses | claim ID, normalized subject, predicate, value, unit, denominator, cohort, territory, time and version. Use ID, artifact version, location, excerpt, formula and expected old value. |
| Dependencies | from ID, to ID, edge kind, support version, method, confirmation and invalidation reason. Index both endpoints. Record alternate supports. |
| Execution | watch, bundle cursor, decision, question, plan step, approval, attempt, receipt, notification outbox and tombstone. All reference their case revision where applicable. |

### Constraints

Key local rows by vault and immutable ID. Use foreign keys, transaction boundaries and uniqueness for versioned records. Prevent duplicate deliveries with a unique event and consumer pair. Index source keys, series, time, open tasks and next eligible work. Use decimal arithmetic, explicit rounding rules and ISO times with timezone context. Unknown is a typed state. A missing value is never silently zero.

> The public database does not mirror private tables. Back up encrypted objects and manifests separately. Keep table migrations reversible or recoverable from a tested checkpoint.


## Interfaces and failure semantics

### Proposed version 1 contracts

| Operation | Input and return |
| --- | --- |
| GET /v1/bundles/{id}/events | Supply after and limit. Return ordered sequence, source revision, event type, changed scope, retrieval time, next cursor and whether more remain. |
| GET /v1/releases/{id} | Return versioned manifest, allowed assets, checksums, evidence references, evaluator compatibility, expiry and revocations. Permit conditional reads. |
| POST /v1/reviews | Authorized public staff only. Require proposal, expected version, evidence and rationale. Emit a publication event after required approval. |
| PUT /v1/vault/objects/{id} | Authorized device uploads encrypted bytes with an idempotency key and version precondition. Return a receipt. An object write alone does not advance the restore manifest. |
| POST /v1/vault/commits | Supply prior checkpoint and encrypted manifest. Verify object availability. Advance once or return a conflict for local resolution. |
| DELETE /v1/devices/{id} | Reauthenticate and revoke sessions and push routing. Return recorded time and pending limitations. |

### Example event and local result

```text
{ "bundle":"statistics", "seq":44, "type":"correction",
  "source":"ons-time-use", "release":"fixture-v2", "scope":"supervisors" }
{ "case":"paper7", "base":3, "event":44, "status":"review",
  "change":["u1","u3"], "keep":["u2","u4"], "edited":false }
```

These are two different records. Only the first crosses the public feed. On 401 renew authentication, on 403 stop unauthorized work, on 409 or 412 reload and compare revisions. For an expired cursor return 410 with a snapshot and history recovery route. Mark unavailable history as a gap. On 429 honor Retry-After. On transient 5xx retry eligible reads with limits. [M35](<https://www.rfc-editor.org/rfc/rfc9110.html>)

> Use a managed identity service, short-lived scoped tokens, secure refresh storage, explicit session revocation and step-up approval for device or recovery changes. Validate schemas at both boundaries.


## Reliable operations and controlled cost

### One source update from start to finish

```text
DUE → LEASED → FETCHED → VALIDATED → REVIEWED → PUBLISHED
                         ↘ QUARANTINED        ↘ SUPERSEDED
```

Use a unique job key comprising source, revision or scheduled slot, operation and worker version. Workers claim short leases and renew them only while progressing. On expiration, a new worker checks durable outputs before retrying. A stale worker cannot publish across a newer lease or source revision. A broken parser or incomplete fetch never replaces a last good release.

Write evidence, event and delivery outbox in one transaction. At-least-once delivery is acceptable with idempotent consumption. Limit network concurrency by origin and prioritize imminent, consequential changes. Bound retry counts and route terminal failures to review. Queue overload must be visible in source freshness.

### What the operations team needs

| Monitor | Response |
| --- | --- |
| Time from source publication to detection, review, delivery and personal evaluation | Break down each delay. Show unknown publisher time explicitly. Publish coverage status when the backlog grows. |
| Match yield, false alerts, missing evidence, overrides and rejected patches | Review consenting or public examples. Roll back a bad model, revoke affected rules and replay dependent cases. |
| Requests, byte volume, model tokens, review minutes and per-source spend | Cache permitted public work, limit expensive fallbacks and switch to manual checks before exceeding budget. |
| Restore failures, sync conflicts and deletion backlog | Stop destructive cleanup on inconsistent state. Verify recovery and escalate overdue deletions. |

> Use structured reason codes and coarse counters. Avoid raw text and stable private identifiers in logs. Limit privileged access. Migrate with dual-read checks, a small canary, a compatible fallback and a verified backup. Restore drills include both data and rule versions.


## Public review and release controls

### Minimum review screen

Give the operator the issuer page, captured copy, current and prior versions, relevant crop, side-by-side text, extracted fields, competing interpretations, missing evidence and affected rule tests. Flag OCR disagreement, changed units, source identity changes, silent edits and revoked evidence. Keep private cases invisible to this screen.

| State | Who can move it forward |
| --- | --- |
| New or changed | Fetch worker records time, headers, body digest, retrieval outcome, origin and immutable evidence where permitted. A change detector creates a proposal. |
| Needs interpretation | Reviewer checks exact passages, official standing, affected population, valid dates and any referenced parent. Request another document or preserve uncertainty. |
| Ready to publish | Independent reviewer signs off consequential interpretations after boundary and regression tests. Store author, reviewer, source, release ID and reason. |
| Released | Publisher sends a versioned event with affected keys and revocation information. Devices can evaluate older history and newer outcomes separately. |
| Disputed or withdrawn | Pause verified guidance for affected fields. Publish the change, notify affected cases, review dependencies and retain the decision audit under policy. |

### Public status link or QR

Encode an opaque public record identifier and verified service location. Resolve to source, version captured, current known status, affected groups, publication date, last successful check and correction-reporting control. No private decision, profile, recipient or tracking payload belongs in the label. Distinguish an UnfoldIt-issued label from an issuer endorsement.

For offline use show the last verified copy with expiry and a reconnect option. If the printed version is unknown or the history incomplete, say so. Reject unsupported deep-link actions. Opening a link cannot approve an operation.

> A group report starts a review. Strip identifying details with user confirmation before sharing a lead. A public answer is reusable only after independent confirmation of its intended scope.


## Voice contracts

> Added after edition 1.0. This section is not in the PDF.

| Operation | Input and return |
| --- | --- |
| GET /v1/releases/{id}/speech/{line} | Language and voice settings from a fixed list. Return audio for an approved, current, impersonal line. Refuse free text, unknown lines and withdrawn releases. |
| POST /v1/installations | Return a random token. The server keeps only its digest. |
| POST /v1/private-speech | **Proposed, disabled.** Always refused, before the text is read, until the gate in [chapter 13](13_Security_and_privacy.md) is met. |

Public recordings are made in advance by a command on the publisher's computer and shipped with the app. No route and no page can start a paid request. The public route gives only those files, to a known installation, within a limit.

Each paid request has one operation ID. For public clips retry only 429, 500, 502 and 503, within a limit. Before any live call, require a total spending ceiling. Each attempt is reserved in one saved list before it is made. Before any phone can cause a paid call, also require an installation identity and per-device limits. An attempt with an unclear result counts as paid and is never repeated by itself. Key the public cache by script version, language, model, speaker, speed, pronunciation settings and format.
