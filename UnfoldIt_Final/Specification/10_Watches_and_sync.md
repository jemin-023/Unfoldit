# 10 · Watches and sync

[All chapters](../README.md) · [References](../References.md) · [PDF](../UnfoldIt_Application.pdf#page=26)

## Source changes search saved claims

### A watch is a stored query

Persist the source or series, aliases, metric, scope, language, time semantics, subscribed event types, supported coverage, priority, active interval and most recent evaluation. A 2024 observation normally watches corrections to 2024. A current summary also watches new releases. Offer both checkboxes explicitly.

The service gathers public information once per distinct supported source. The phone holds the private query index. Use exact keys and identifiers first, broader filters second and semantic methods only for uncertain candidates. A match selects work for verification. No server-side list linking a named person to a precise private claim is needed for the default design. [M14](<https://www.usenix.org/legacy/events/usenix06/tech/full_papers/irmak/irmak_html/index.html>) [M16](<https://www.elastic.co/docs/reference/elasticsearch/mapping-reference/percolator>)

### How to discover changes

| Channel | Method | Blind spot and response |
| --- | --- | --- |
| Scholarly sources | Use DOI, publisher updates, Crossref index-date windows with overlap, notices of correction or withdrawal. | Metadata updates can be housekeeping. Confirm the passage. Crossmark coverage is incomplete. [M33](<https://www.crossref.org/documentation/retrieve-metadata/rest-api/rest-api-filters/>) [M34](<https://www.crossref.org/documentation/crossmark/>) |
| Issuer or statistics site | Conditional requests, feed polling, link-list changes, new attachments and periodic content comparison at the same URL. | Broken selector, empty list, rate limit or inaccessible annex. Show a gap. Record first seen separately from published. [M35](<https://www.rfc-editor.org/rfc/rfc9110.html>) |
| User-selected storage | Provider delta token or explicit re-import. Check version and permissions. | A renamed or deleted file requires reconnection. A provider connection never grants access to every file. [M29](<https://developer.android.com/training/data-storage/shared/documents-files>) [M48](<https://developers.google.com/workspace/drive/api/guides/manage-changes>) |
| Board or forwarded image | Treat as a lead. Match candidates, redact identifying material and request independent confirmation. | A crowd photo cannot grant an extension, issue an all-clear or establish authenticity. |

### Unknown source

Offer source search over permitted public metadata after preview if the query itself reveals interests. Show candidate provenance and ask for confirmation. Keep a topic watch explicitly labeled as approximate. With no credible source, offer “saved, monitoring unavailable”.

> A person who never supplied a document or granted access cannot receive a reliable document-specific update for it.


## A missed push must not lose an update

```text
Discover → validate → publish event → signal → pull changes → commit
Public cursor 44       Private evaluation cursor 41      Vault locked
Unlock → evaluate 42, 43, 44 in order → persist outcomes + cursor 44
```

### Make each update replayable

Store a feed ID, monotonic sequence, globally unique event ID, revision and predecessor, effective and observed times, changed fields, source references and coverage. A public manifest lists supported schemas, signature, issuer, sequence, expiry and minimum client version. Pin trusted publishing identities and support reviewed key rotation.

The phone rejects incompatible packages, sequence rollback, invalid signatures and missing predecessor links. Request missing pages or a verified snapshot, then reconcile against prior local work. If a snapshot omits intermediate reversals, show the gap. Do not fabricate a complete historical record.

### Delivery policy

A push carries an opaque hint that a bundle is ready. Download only authorized public material. Use broad bundles to minimize exposed interests. A private local watch and a broad group subscription have different metadata costs. Offer manual refresh for especially sensitive cases. [M38](<https://firebase.google.com/docs/cloud-messaging/customize-messages/collapsible-message-types>) [M39](<https://firebase.google.com/docs/cloud-messaging/android-message-priority>) [M40](<https://developer.apple.com/documentation/UserNotifications/pushing-background-updates-to-your-app>) [M42](<https://firebase.google.com/docs/cloud-messaging/topic-messaging>)

Process all missed changes even if one signal replaces several. Commit result, changed dependencies, notification outbox and private cursor together. Deduplicate on case, use, revision, step and channel. A fast notification can be stale by the time it is tapped. Re-evaluate before rendering or taking action.

### Which updates deserve interruption?

Alert on changed outcome, relevant uncertainty, withdrawn support, an approaching constraint or an invalid approval. Group changes by case. Give unknown scope a review state and unaffected cases a quiet history entry. A cosmetic revision alone is silent. Critical official cautions remain visible.

> Show source checked, public data downloaded, personal result evaluated and backup completed as four independent times. Retain the previous success alongside the latest failed attempt.
