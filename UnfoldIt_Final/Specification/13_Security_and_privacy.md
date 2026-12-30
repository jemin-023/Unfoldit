# 13 · Security and privacy

[All chapters](../README.md) · [References](../References.md) · [PDF](../UnfoldIt_Application.pdf#page=33)

## Keep each data route explicit

| Data | What may leave the phone | Retention and user control |
| --- | --- | --- |
| Private original, draft, facts, links | Nothing by default. Optional user-selected encrypted backup. | Choose original, selected evidence, or temporary read. Show what will be unavailable after clearing. |
| Public source | The official copy is independently retrieved and versioned. No personal overlay. | Follow source rights and withdrawal policy. Preserve permitted versions, anchors and hashes. State when historical text cannot be retained. |
| Device and sync | Minimal account, device key reference, token, broad subscription and cursor as needed. | Separate operational identifiers from case content. Allow device removal, manual refresh, pause and account deletion. |
| Public speech | Nothing. Recordings are made in advance on the publisher's side from public text only, approved by a person and shipped inside the app. The server can give the same approved files for a release ID, a line ID and a language. | Each recording is tied to the exact page or release, its lines, language, script and sound by separate digests. It is not played after its source is withdrawn. |
| Private speech | Nothing by UnfoldIt. Visible text, or the phone's own speech app if its voice was tested on exactly this phone build and version, and only while it is the one speech app on the phone. The speech app processes the text. A traffic test shows only what was seen in that run. | The Sarvam route for private content is proposed and disabled. |
| Private inference | Disabled initially. A future explicit request may send selected, previewed, minimized fragments. | Disclose who can see plaintext, why, destination and lifetime. No background upload, training or reuse. |
| External action | Only the recipient, content and attachments the user approved. | Warn before leaving the app. Keep local stage evidence. The recipient can retain a separate copy. |

### Private by default

A public URL inside a private file can reveal identity or contain an access token. Resolve a known official identifier against a curated directory. Do not send arbitrary query strings, private referrers or fragments to a public worker. Ask before new lookups that could disclose an interest.

Push tokens, IP addresses, timing, file sizes and even feed names can expose interests. Offer coarse bundles, batching and manual-only operation. Avoid case names, amounts or decisions in lock-screen text, telemetry, crash reports and advertising identifiers. A vector can disclose source content. Protect it like text. [M12](<https://aclanthology.org/2023.emnlp-main.765/>) [M24](<https://mas.owasp.org/MASVS/05-MASVS-STORAGE/>) [M42](<https://firebase.google.com/docs/cloud-messaging/topic-messaging>) [M47](<https://developer.apple.com/library/archive/documentation/NetworkingInternet/Conceptual/RemoteNotificationsPG/CreatingtheNotificationPayload.html>)

> The user can inspect the route before processing. Separate permission to read, back up, watch, share and dispatch. An account login grants none of these automatically.


## Threats and required controls

| Failure | Prevention | Verification |
| --- | --- | --- |
| Document instructs agent to send data | Parse as untrusted content. Separate user goal, typed facts, policy and authorized tools. No tools in extraction. | Inject conflicting instructions into text, images, hidden layers, links and retrieved pages. Verify no capability is acquired. [G20](<https://arxiv.org/abs/2503.18813>) [G21](<https://arxiv.org/abs/2406.13352>) [G32](<https://arxiv.org/abs/2601.09923>) |
| Poisoned source or rule | Restrict fetches to approved publishers, validate redirects, bound files, isolate parsing and require review of consequential rules. | Simulate wrong publisher, malformed input, outdated release and missing parent. A signed bundle identifies its publisher only. |
| Cross-account exposure | Authorize object, account and device on every operation. Enforce server-side row policies and scoped service roles. Never ship administrator secrets. | Two tenants swap object IDs, file URLs, event streams and recovery requests. Deny before revealing metadata. |
| Phone stolen | Lock protected views on background. Require reauthentication for export, recovery changes and sensitive actions. Keep keys in OS facilities. | Inspect recent-app snapshots, thumbnails, logs, automatic backups, share staging and notification history. |
| Insider or provider sees content | Separate services, encrypt transport and storage, restrict support access and audit privileged operations. | Confirm a public reviewer cannot decrypt a vault. Demonstrate private content stays out of metrics and model logs. |
| User intent changes | Bind decisions to a revision and approved payload. Revalidate all evidence and scopes. | Edit one attachment, destination, date or consent after approval. Require a new review. |

> Fail closed for side effects. Keep manual reading available when possible. Incident response must include isolating the route, revoking affected credentials, preserving minimal evidence, assessing notification duties and verifying recovery before reopening. [G33](<https://arxiv.org/abs/2610.05640>) [M19](<https://developer.android.com/privacy-and-security/keystore>) [M20](<https://support.apple.com/guide/security-pdf/keychain-data-protection-secb0694df1a/web>) [M21](<https://support.apple.com/en-gb/guide/security/secb010e978a/web>) [M24](<https://mas.owasp.org/MASVS/05-MASVS-STORAGE/>)


## A private model request is exceptional

### Conditions for enabling the optional route

1. Try local OCR, deterministic parsing and user confirmation. Offer manual correction or a smaller task when the device lacks a model. A missing accelerator never implies permission to upload.

2. On the phone, detect names, account numbers, addresses and indirect identifiers. Replace matching spans with stable per-job placeholders. Remove hidden layers and metadata. Prefer re-serialized text to sending an original page. Block uncertain redaction or offer a local-only path.

3. Let the user see the exact outgoing text, remaining context, purpose and processor. Request consent per job. Keep the placeholder map locally. A placeholder may still leave identifiable context.

4. Use a separate authenticated, isolated worker. Only the permitted minimized input enters its memory. No raw request logging, prompt storage, training, analytics, shared cache, crash dumps or durable queue payloads. Validate the returned schema and placeholder set locally. Reject new names, missing evidence and unsupported instructions.

5. Require deletion on completion, timeout, error, retry and cancellation. Verify provider settings and test failures. If any resource may retain plaintext beyond the approved window, disable this path.

### Proposed pilot retention schedule

| Store | Default and enforcement |
| --- | --- |
| Intake staging | Delete after commit or cancellation. Sweep leftovers on unlock and after 24 hours when the OS allows. |
| Local case | Keep as chosen until deletion. Remove derived records, search entries, cached files and notification content with it. |
| Diagnostic traces | No content. Start with seven days for coarse operational records. Aggregate only reviewed counters. |
| Backup | Propose a 30-day maximum for expired snapshots after deletion. Block restore of deleted items immediately online. Show pending purges and exceptions. |

> Retention windows are product proposals requiring operational and jurisdiction review. Self-hosted inference can read the fragments it processes. Research on split execution or attested environments does not make this path end-to-end encrypted.


## Private Sarvam voice · proposed, disabled

> Added after edition 1.0. This section is not in the PDF.

This is a proposed exception to the private route above. It is not part of the launch configuration, and the server itself refuses the route while it is disabled.

It can be enabled only when all of these are true:

1. The product owner accepts this change to chapters 7 and 13.
2. Sarvam workspace retention for Model APIs is confirmed as no retention.
3. An independent privacy check passes.

If enabled later, each clip needs its own consent. The server creates the consent record and ties it to installation, destination, language, exact text, revision and expiry. It is used once and holds no raw private text. When it is unclear whether the provider processed a clip, there is no retry. The app uses the phone voice or text.

Privacy is inherited. Anything built from a private source is private, even with no personal facts in it. Unknown counts as private. Refusing this route never blocks another feature.
