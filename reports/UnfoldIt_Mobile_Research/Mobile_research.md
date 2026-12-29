---

**01   /   Decision brief**

# A document agent that can sleep

> Keep the watch active while the phone sleeps. Monitor public sources once for many users. On the phone, keep a small private index of what matters. Restore that index independently of large files and resume from the last confirmed update.

## The design I would prototype

Imagine losing your phone in 2025. A statistic you cited in 2024 is corrected in 2026. A replacement phone should be able to tell you which sentence deserves review even if you have not reopened the paper. Three things must survive independently.

| What must survive | Where to put it | What failure looks like |
|---|---|---|
| Your work | An original in a verified external location, or an explicitly enabled encrypted copy of the file. | A restored reference can identify a missing document. It cannot recreate its bytes. |
| What the work depends on | An encrypted backup of tracked claims, references, evidence locations, user edits, relationships and sync positions. | Without a recoverable key or a completed backup, some private state may be gone permanently. |
| Changes in public sources | Shared, versioned public feeds with dates, source history and explicit coverage. | If the phone misses a notification, the next sync retrieves the gap. Unobserved changes remain unknown. |

## What the experiments changed

A synthetic index of one million claims occupied 86.9 MiB on this Windows machine. The public catalogue does not have to run a language model for each copy of that claim. But aggressive filtering can also miss changes. In the existing notice sample, a strict matching rule missed six labeled links even with all parent records available.

## The hard limit

An end-to-end encrypted private library unavailable to the service cannot be evaluated by that service in plaintext. With no authorized device online, public monitoring continues. Personal matching waits. The user must see when that last happened.

_UnfoldIt engineering research   /   29 December 2026   /   All mobile performance targets are proposals. The measurements in this report come from desktop tests or cited studies._


---

**02   /   Architecture**

# Separate the public feed from private work

## A shared service for public changes

Register supported feeds and their expected publication rhythm. Prefer structured change streams and publisher updates. Use Crossref index-date windows with overlap, cursor checkpoints and deduplication for scholarly metadata. A reindex can be bookkeeping. Crossmark participation does not guarantee coverage. Confirm material changes from the publisher. [\[33\]](https://www.crossref.org/documentation/retrieve-metadata/rest-api/rest-api-filters/) [\[34\]](https://www.crossref.org/documentation/crossmark/)

For public pages use conditional retrieval where supported. An HTTP 304 can save downloading the body. It still costs a request. Keep retrieval failures separate from successful checks with no change. Parse new versions, compare stable identifiers and fields, then use AI on difficult changes once per distinct public revision. [\[35\]](https://www.rfc-editor.org/rfc/rfc9110.html)

    Public source → version log → typed change → broad public update bundle
    Phone inbox → authorized local match → affected uses → evidence review
    Private vault → encrypted checkpoint → recovery store → replacement phone

## Two different server responsibilities

| Service | What it needs to know | What to keep out |
|---|---|---|
| Public monitor | Public source ID, observation time, version, coverage, event type, supporting passage. | Private file names, citations from a particular user, personal results. |
| Backup and access service | Account, registered devices, access status, opaque encrypted objects and synchronization history. | Decrypted contents, recovery secrets and document summaries in logs. |
| Optional delivery service | Device endpoint and broad bundle choice, or a generic signal that a public catalogue is ready. | Individual claim values, paper titles and sensitive topic strings on the lock screen. |

## A new file versus a new source

Index a user-selected file on import or when its authorized provider reports a change. A provider cursor can reduce repeat scans. On a public change, search the saved claim subscriptions instead. Prospective search and query percolation are established techniques. The product question is how to preserve coverage across device loss and strict local privacy. [\[14\]](https://www.usenix.org/legacy/events/usenix06/tech/full_papers/irmak/irmak_html/index.html) [\[16\]](https://www.elastic.co/docs/reference/elasticsearch/mapping-reference/percolator) [\[29\]](https://developer.android.com/training/data-storage/shared/documents-files) [\[48\]](https://developers.google.com/workspace/drive/api/guides/manage-changes)

_Model metadata as sensitive too. Even broad topics, the time of access and backup sizes can disclose interests. Publish a plain-language description of each mode._


---

**03   /   Recovery choices**

# What should survive losing a phone?

| Option | What survives | Tradeoff and recommendation |
|---|---|---|
| Device only | The user’s files wherever else they already exist. | Lowest extra exposure. If the phone was the only copy, the index and unique notes are lost. Keep as an explicit mode. |
| Rebuild from existing files | Documents still available after reconnecting their providers. | Slow after loss. User annotations, decisions and lost local originals may be irrecoverable. Useful fallback. |
| Encrypted index backup | The private history and pointers through the last confirmed checkpoint. | Compact and suitable for cloud-hosted originals. Recheck location and version before any edit. |
| Encrypted index and selected originals | Also covers unique scans, local drafts and files the user elects to keep. | More bandwidth and retention exposure. Recommend this option for irreplaceable local content. |
| Provider-readable cloud library | Server can match while every handset is locked. | Changes who can see personal data. Avoid making it the default just to deliver faster alerts. |

## Recommended first-run experience

Ask the user to choose recovery during setup. Show separate status for “index backed up”, “original recoverable”, “source access verified” and “recovery tested”. Never present one green backup check if a local-only original has no independent copy. An encrypted offline export is a useful alternative for people who decline hosted storage.

## Why an ordinary cloud file link is insufficient

An authorized folder grant can be lost or require renewal. A file can move, change ownership or be deleted. Save a stable provider ID when available, a version fingerprint, location within that version and enough context to match a later copy. On restore, ask the user to reconnect. If a different version is found, propose a relink for review. [\[29\]](https://developer.android.com/training/data-storage/shared/documents-files) [\[48\]](https://developers.google.com/workspace/drive/api/guides/manage-changes)

> A recovery screen should be able to say “1,240 document records recovered. 1,201 originals accessible, 32 need reconnection and seven had no file backup.” These counts illustrate the interface.


---

**04   /   Recovery design**

# A login and a recovery key do different jobs

A successful login authorizes an account request. It should not, by itself, let the server decrypt a private vault. A device-only key is useful because it stays with a handset. That same property makes it unsuitable as the only route to a new handset. [\[19\]](https://developer.android.com/privacy-and-security/keystore) [\[20\]](https://support.apple.com/guide/security-pdf/keychain-data-protection-secb0694df1a/web)

## Proposed design for independent review

1. Use an established, reviewed encrypted storage and backup implementation. Give the vault a random data key. Protect access on each approved phone through its local platform key store. Require user presence for sensitive access and new-device enrollment. Verify device capabilities instead of assuming hardware protection.

2. Provide a separate recovery path through an existing approved device or a high-entropy recovery secret kept outside the phone. Use reviewed key wrapping and authenticated encryption. No home-grown encryption or short PIN as the sole backup secret. Store a wrapped copy of the vault key, never the recovery secret, with the encrypted backup. [\[17\]](https://support.signal.org/hc/en-us/articles/9708267671322-Signal-Secure-Backups) [\[25\]](https://developers.google.com/tink/bind-ciphertext)

3. Confirm recovery by restoring a harmless test item through the independent path. Check that the user can also recover their account without the lost handset. Offer a printable kit or separate password manager the user can reach after loss. Warn when both factors depend on the same phone.

4. Bind each encrypted object to its vault, object ID, schema and revision. Associated data can be visible, so use opaque identifiers. Verify freshness separately. A valid encrypted object can still be an old one. [\[25\]](https://developers.google.com/tink/bind-ciphertext)

## What research says about real users

Höltervennhoff et al. surveyed 281 encrypted email users and examined 196 support requests. Lost codes and mistaken assumptions about support access were practical problems. A setup checkbox is a weak proxy for successful recovery. The sampled service and self-selected requests do not establish UnfoldIt’s failure rate. [\[2\]](https://scispace.com/papers/a-mixed-methods-study-on-user-experiences-and-challenges-of-j2nvkrwgwf8l?utm_source=chatgpt&utm_medium=tool) [\[8\]](https://www.usenix.org/system/files/usenixsecurity24-holtervennhoff.pdf)

Signal documents an independent recovery-key pattern. Apple documents contact-assisted recovery for its own system. Connell et al. describe a deployed multi-provider recovery service. Consider assisted recovery later if user studies warrant the infrastructure and trust costs. [\[3\]](https://scispace.com/papers/secret-key-recovery-in-a-global-scale-end-to-end-encryption-d4dhmh7koyeq?utm_source=chatgpt&utm_medium=tool) [\[9\]](https://www.usenix.org/conference/osdi24/presentation/connell) [\[17\]](https://support.signal.org/hc/en-us/articles/9708267671322-Signal-Secure-Backups) [\[18\]](https://support.apple.com/en-gb/102641)

_If every authorized device and recovery secret is gone, private backup recovery may be impossible. Explain this before setup finishes._


---

**05   /   Theft response**

# A stolen phone may already be unlocked

| Situation | Immediate control | Remaining exposure |
|---|---|---|
| Locked phone, offline | Use user-authenticated key access, protected files and automatic app relock. Hide notification content. | Server revocation cannot erase offline bytes. Files exported to other apps follow their own protection. |
| Unlocked phone or known passcode | Require fresh independent authorization for vault export, recovery changes, new-device enrollment and bulk release. | A thief may already have seen open data. The same compromised passcode is a weak second check. |
| Account taken over | Require an additional trusted-device or recovery step for key release. Alert existing trusted endpoints to enrollment and recovery changes. | Account access could enable deletion or disruption. Protect backup deletion with separate confirmation and version retention. |
| Device reported stolen | Revoke the device registration, refresh sessions, push destination, sync credentials and server-side write privileges. Cancel outstanding approvals. | Long-lived tokens and pre-issued download URLs can persist. Verify device status at the service and bound URL lifetimes. [28] |

## After revocation

On a trusted device, assess exposure and rotate credentials. If vault key material might have been accessible, issue fresh key material to remaining devices and re-encrypt protected data under a reviewed migration plan. Merely rewrapping an already exposed data key cannot protect earlier copies. Retain recovery throughout rotation and test interrupted migration.

Provide links to official system loss tools. Google lists connectivity and other prerequisites. Apple states an offline erase begins when the device reconnects. Show “revoked on server” separately from “erase confirmed”. Never promise to retrieve copied plaintext. [\[26\]](https://support.google.com/android/answer/6160491) [\[27\]](https://support.apple.com/en-in/120837)

## Local data beyond the main database

Protect the journal, temporary files, thumbnails, excerpts, vector indexes and crash reports. Lock background previews and avoid logging content. Configure and test OS backup and device-transfer paths explicitly. Device-only key material, live credentials and caches should not be copied into a new active session. [\[19\]](https://developer.android.com/privacy-and-security/keystore) [\[20\]](https://support.apple.com/guide/security-pdf/keychain-data-protection-secb0694df1a/web) [\[21\]](https://support.apple.com/en-gb/guide/security/secb010e978a/web) [\[22\]](https://developer.android.com/identity/data/autobackup) [\[23\]](https://developer.apple.com/documentation/foundation/urlresourcevalues/isexcludedfrombackup) [\[24\]](https://mas.owasp.org/MASVS/05-MASVS-STORAGE/) [\[47\]](https://developer.apple.com/library/archive/documentation/NetworkingInternet/Conceptual/RemoteNotificationsPG/CreatingtheNotificationPayload.html)

_The security design is a proposal. It needs platform-specific review and physical-device tests before use with private records._


---

**06   /   Continuity**

# How a replacement phone catches up

## Write recoverable checkpoints

Commit the user’s edit, dependency changes and sync progress atomically. Build an encrypted, consistent checkpoint plus incremental changes. Upload new objects first, verify them, then publish a manifest referencing the completed set. Keep the last good version until the new one passes restore checks. SQLite provides snapshot primitives. An arbitrary copy of an open database can omit journal state. [\[30\]](https://www.sqlite.org/backup.html) [\[31\]](https://sqlite.org/wal.html)

Track two independent positions. One records private changes safely backed up. The other records the last public revision fully evaluated against the private index. A downloaded public batch does not advance the second position until the matching transaction commits.

## Restore in order

| Step | Required check before moving on |
|---|---|
| Establish trust | Reauthenticate independently, approve the new device, verify the recovery secret and provision its local key. Reject revoked device credentials. |
| Restore small state first | Validate manifest integrity, freshness, object count, schema and deletion history. If the latest version cannot be verified, disclose the last verified recovery point. |
| Reconnect originals | Match provider ID, version and context. Keep unresolved links visible. Large files can load on demand. |
| Resume monitoring | Replay public events since the saved cursor. If history expired, fetch a supported snapshot and revalidate. Show any interval whose intervening changes cannot be reconstructed. |
| Resume user actions | Keep prior receipts as history. Require fresh approval for pending work. Reconcile uncertain effects instead of resubmitting. |

## Avoid resurrecting deleted material

Retain deletion markers long enough for all eligible offline devices to synchronize. Retire overdue devices or require a fresh restore before accepting writes. Apply deletions before loading an old backup into active use. Resolve concurrent document edits explicitly. Define when historical backups expire and tell the user how long recovery copies persist.

> Example. The phone saved cursor 41. Later it receives a hint for 44. It requests 42–44, includes any reversals, commits once and advances to 44. Duplicates are harmless. A crash before commit leaves 41 available for retry.


---

**07   /   Storage design**

# Give each kind of data a different lifetime

| Data | Keep or rebuild | Proposed policy |
|---|---|---|
| Unique work | Recoverable with consent | Preserve notes, corrected labels, receipt references, user-created relationships, chosen originals and exact evidence versions where permitted. |
| Watch index | Local, reconstructable from backed-up claim records | Retain small keys even when the file is old. Include original source, metric, cohort, period, unit, claim type and links to dependent spans. |
| Search accelerators | Rebuild as needed | Cache a selected set of text or semantic indexes. Mark them with extractor and model versions. Never delete the last copy of user-authored work as a cache eviction. |
| Working files | Temporary and bounded | Stream pages. Keep a small decoded image window. Release OCR buffers and model state on completion, lock or memory pressure. |

## Storage, RAM and network are different budgets

A 100 MiB on-disk index need not occupy 100 MiB of RAM. Read only matching database pages and limit concurrent readers. A 4,000 by 3,000 RGBA buffer alone takes about 45.8 MiB. Two such buffers can dominate the memory footprint of a small library. Decode lower-resolution previews and recapture a full-resolution region when needed.

Use a bounded page cache and one background worker initially. Watch transient space during WAL growth, migration, backup, re-indexing and restore. The SQLite cache setting is a suggestion for a connection. It cannot cap the application heap. Respect OS memory-pressure events. [\[31\]](https://sqlite.org/wal.html) [\[32\]](https://sqlite.org/pragma.html) [\[46\]](https://developer.android.com/topic/performance/memory/manage-app-memory)

## Let the user decide what can disappear

Offer “keep watching”, “available offline” and “back up original” as independent controls. Show a storage meter by category. A user can remove a cached PDF while retaining its watch. Deleting the watch must also stop future monitoring of that private dependency.

_Set a trial cap of 128 MiB for disposable local caches, with a smaller low-space mode. Keep essential records outside this cap. When space runs out, report paused ingestion rather than quietly losing a watch._


---

**08   /   Desktop experiment**

# How large is a million-claim index?

I built three temporary SQLite databases on Windows using Python 3.12.14 and SQLite 3.53.1. Each synthetic document has ten tracked claims, a short title and fixed-size identifiers. Each claim points to one downstream use. A composite index supports source, metric, cohort and period queries. A second index groups claims by file.

| Documents | Claims | Base MiB | Indexed MiB | Bytes per claim |
|---|---|---|---|---|
| 1,000 | 10,000 | 0.57 | 0.83 | 86.8 |
| 10,000 | 100,000 | 5.70 | 8.36 | 87.7 |
| 100,000 | 1,000,000 | 59.07 | 86.86 | 91.1 |

## The result is a compact reference point

This is unencrypted synthetic metadata, with IDs standing in for dictionaries. The measurement omits source documents, full text, real dictionaries, multiple revisions, encryption overhead, sync logs, models and embeddings. Production metadata will differ. At a million claims, one extra 200-byte excerpt per claim adds about 191 MiB before database overhead.

Ten thousand separate 2 MiB originals would occupy about 19.5 GiB. Compare that with 8.36 MiB for the experiment’s metadata at the same document count. This difference is why the product must distinguish preserving the original from preserving its watch.

## How much do indexes buy?

At one million claims, 499 distinct synthetic update keys matched 505 rows. A single grouped scan took a median 230.37 ms across seven repetitions. The indexed join took 0.30 ms and counted the same rows. Counts exclude fetching the full affected material, semantic checks and writing results. One exact-key lookup measured 0.21 ms median across 500 requests.

> The experiment supports testing indexed routing first. It does not establish phone latency or battery savings. Warm caches, selective keys, query order and an intentionally simple count query favor the index.

_Evidence · lab.py and results.json. Four KiB database pages, suggested 4 MiB page cache. The timings are from one machine and can change on rerun._


---

**09   /   Retrieval research**

# Store fewer vectors and protect them

At one million claims, one dense vector per claim can dominate storage. The table assumes 384 dimensions and includes raw vector bytes only. These are calculations, separate from the measured SQLite results. Wolfram confirmed the conversion for the byte representation. [\[50\]](https://www.wolframalpha.com/input?i=1000000+*+384+bytes+to+MiB)

| Representation | Raw size | What to test |
|---|---|---|
| 32-bit float | 1,464.8 MiB | Offline quality reference. Keep only if retrieval benefits justify the cost. |
| 8-bit integer | 366.2 MiB | Recheck scale metadata, recall for rare entities and mixed languages, and storage for search structures. |
| One bit per dimension | 45.8 MiB | Use a trained or validated encoding. A compact representation alone does not guarantee useful semantic matching. |
| 8-bit for 5% of claims | 18.3 MiB | Cache ambiguous items. Maintain a cheap watch for every tracked claim even if its vector is evicted. |

## Evidence and limits

Shen et al. explored compressed sentence representations. Yamada et al. paired binary candidate retrieval with reranking. MobileRAG used graph partitioning and partial loading on a Galaxy S24 with 8 GB RAM, evaluating image and text retrieval and three QA benchmarks. These papers motivate experiments. They do not establish whether an old correction survives compression. [\[6\]](https://scispace.com/papers/mobilerag-a-fast-memory-efficient-and-energy-efficient-xj6j7pyxz0qc?utm_source=chatgpt&utm_medium=tool) [\[7\]](https://scispace.com/papers/learning-compressed-sentence-representations-for-on-device-3my89jb2kr?utm_source=chatgpt&utm_medium=tool) [\[10\]](https://arxiv.org/html/2507.01079v1) [\[13\]](https://aclanthology.org/2021.acl-short.123/)

Embeddings can carry sensitive information. Protect them like source text and delete dependent vectors when the corresponding item is removed. Avoid sending a private vector to a public search service under the assumption it is anonymous. [\[12\]](https://aclanthology.org/2023.emnlp-main.765/)

## A staged retrieval policy

First match explicit correction links, document IDs and known source aliases. Next use field names, units, population and time to rank evidence. Escalate unresolved candidates to a small local semantic index or a consented review path. On a missed exact match, keep a broader search route open. A precise but empty index lookup can hide a renamed source.

_A fixed historical claim watches corrections to that period. A statement claiming to be current also watches the series for new releases. Store these as distinct watch types._


---

**10   /   Project experiment**

# The cost of discarding context

I replayed candidate generation on the project’s manually labeled notices. For each incoming record, candidate parents had to be earlier, with same-day ties broken by stored order. I counted candidate pairs across all 120 non-excluded incoming records. The table allows an excluded earlier item as historical context. This adjustment matters.

| Candidate rule | Pairs | Labeled links kept | Strong links kept | Misses |
|---|---|---|---|---|
| Same issuer | 1,896 | 66 / 66 | 35 / 35 | 0 |
| Issuer + program overlap | 330 | 66 / 66 | 35 / 35 | 0 |
| Issuer + program + event | 211 | 65 / 66 | 35 / 35 | 1 |
| Also require phase and session agreement | 108 | 60 / 66 | 32 / 35 | 6 |

## The excluded record that mattered

The original pilot excludes cu_e, a deferred exam notice. The next record, cu_f, still names it as a parent. Removing it from the available history reduced even issuer-only coverage to 65 of 66. The service should distinguish “do not notify about this item” from “erase the only available evidence connecting two items”. Explicit user deletion still wins.

## Implication for the compute budget

Adding the program check cut candidate pairs by 82.6% on this corpus. A strict filter saved more comparisons but lost six links. Start with a broad first pass and a stricter ranking pass. Reserve part of the budget for checking low-ranked items and known gaps. Never let a missing phase become a definitive exclusion.

## Why this is an exploratory result

T1 and T2 are project labels for references or matching old values. Some remaining links were inferred using the same fields that are being tested. An included pair means only that a downstream verifier could inspect it. The data are largely Indian education notices with hand-entered fields. The reduction cannot be generalized to scientific papers without new evidence.

_Reproduce with routing.py and routing_results.json. The alternate run excludes cu_e from both sides. The input is the original pilot/notices.json in the project._


---

**11   /   Computation**

# Which work belongs on the phone?

| Trigger | Shared service | Phone |
|---|---|---|
| No known change | Monitor supported public sources at a frequency suited to the source. | No model loop. Reconcile occasionally or on open. Avoid per-document timers. |
| User imports a file | No access to private content unless the user explicitly selects remote processing. | Extract once, preserve anchors and watch keys. Use text before OCR. Temporarily mark incompletely indexed pages. |
| Public material changes | Validate the version and generate a compact event. Reuse public parsing across users. | Fetch the bundle when permitted. Match keys locally and recompute affected dependencies only. |
| Ambiguous match | Offer public evidence and correction links. | Compare original excerpts. Use a model only if needed and allowed. Defer or ask if the budget is exhausted. |
| User edits one section | No change to public catalogue. | Reindex the changed section and dependencies. Rebuild a larger region if page boundaries or table headers moved. |

## Why continuous inference is the wrong baseline

MELT measured large differences across devices and frameworks, with memory, heat and energy limiting sustained mobile inference. MobileRAG’s Galaxy S24 experiments also show that changing model size and input length changes power costs. Neither study measured UnfoldIt’s standby workload. [\[1\]](https://consensus.app/papers/laskaridis-katevas-melting-point-mobile-evaluation-of-language/w:b2578605-3cca-4a35-91fd-702883361e8e/?utm_source=chatgpt) [\[6\]](https://scispace.com/papers/mobilerag-a-fast-memory-efficient-and-energy-efficient-xj6j7pyxz0qc?utm_source=chatgpt&utm_medium=tool) [\[10\]](https://arxiv.org/html/2507.01079v1) [\[11\]](https://arxiv.org/html/2403.12844v1)

Prior work on email sync, traffic scheduling and batching motivates grouping small operations. Ju et al. reported an 8.4% energy reduction under their own conditions. The hardware and workload differ. Do not use this figure as an app battery prediction. [\[4\]](https://scispace.com/papers/energy-efficient-batch-scheduling-for-background-network-3t9oqvtzp2?utm_source=chatgpt&utm_medium=tool) [\[5\]](https://scispace.com/papers/the-great-expectations-of-smartphone-traffic-scheduling-3ygb5u7b69?utm_source=chatgpt&utm_medium=tool) [\[15\]](https://www.microsoft.com/en-us/research/publication/optimizing-background-email-sync-on-smartphones/)

## When a model is unavailable

Keep indexed comparisons, local calculations and status displays functional without a model. Google distinguishes background-capable embedding work from interactive GenAI calls that may be blocked while the UI is hidden. Make heavier reading a foreground or explicitly deferred step. [\[45\]](https://developers.google.com/ml-kit/genai)

_The idle goal is zero scheduled private model calls. Network, scheduling, database work and public server computation still cost resources._


---

**12   /   Mobile scheduling**

# What the operating system will allow

## Two queues prevent a privacy mistake

1. The public inbox holds non-personal bundle identifiers and signed public revisions. A generic wake signal means “new data may exist”. The app can fetch public material where permitted. Do not reveal a claim, diagnosis, school, document title or private decision on the lock screen. [\[42\]](https://firebase.google.com/docs/cloud-messaging/topic-messaging) [\[47\]](https://developer.apple.com/library/archive/documentation/NetworkingInternet/Conceptual/RemoteNotificationsPG/CreatingtheNotificationPayload.html)

2. The protected queue matches those revisions after the vault is accessible. A locked phone may have downloaded public changes but still be unable to compute personal relevance. Show separate public-download and private-evaluation times. Never downgrade file protection silently for faster notifications. [\[19\]](https://developer.android.com/privacy-and-security/keystore) [\[20\]](https://support.apple.com/guide/security-pdf/keychain-data-protection-secb0694df1a/web) [\[21\]](https://support.apple.com/en-gb/guide/security/secb010e978a/web)

## Android

Use unique WorkManager jobs with network constraints, persistent progress and retry limits. Periodic work has a minimum interval of 15 minutes and can be deferred. Doze can suspend network access. FCM can collapse messages and lose queued events. Reserve high priority for legitimate user-visible notifications. A silent hint for every paper is unsuitable. [\[36\]](https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started/define-work) [\[37\]](https://developer.android.com/training/monitoring-device-state/doze-standby) [\[38\]](https://firebase.google.com/docs/cloud-messaging/customize-messages/collapsible-message-types) [\[39\]](https://firebase.google.com/docs/cloud-messaging/android-message-priority)

## iOS

Apple treats background notifications as low priority and can throttle or drop them. An earliest start request does not guarantee execution. Use short opportunistic sync, persistent resumption and a foreground catch-up. Do not promise a personalized alert by a fixed time while the user’s vault remains locked. [\[40\]](https://developer.apple.com/documentation/UserNotifications/pushing-background-updates-to-your-app) [\[41\]](https://developer.apple.com/documentation/backgroundtasks/bgtaskrequest/earliestbegindate)

## An initial policy to test

Use a six-hour target for general research bundles, a daily integrity check and immediate foreground reconciliation. Deduplicate due work into a single session. Provide an optional higher-frequency watch for narrowly selected time-sensitive public sources. One emergency public bulletin should not trigger private model calls on every phone.

> Three timestamps should be visible. “Source checked Monday. Public changes downloaded Tuesday. Your documents checked Wednesday.” If a check failed, preserve the previous successful time.

_Source monitoring intervals, operating-system scheduling, lock duration and review delay all contribute to freshness. A six-hour target is not an end-to-end deadline._


---

**13   /   Scheduling experiment**

# Fewer sessions mean a longer wait

I simulated 1,400 public changes over seven days, uniform in time. The phone was offline for one continuous day. Each online hint had a simulated 10% chance of loss. Every successful catch-up reads all missing events. An independent 5% urgency draw produced 67 urgent events. These are chosen stress conditions, not measured delivery rates.

| Policy | Sessions | Unseen at end | Median delay | 95th percentile |
|---|---|---|---|---|
| One hint per event, no replay | 994 | 346 | 0* | 0* |
| Every 15 minutes | 576 | 0 | 8 min | 1,009 min |
| Every hour | 144 | 0 | 35 min | 1,062 min |
| Every six hours | 24 | 0 | 215 min | 1,322 min |
| Once daily | 6 | 0 | 819 min | 2,265 min |
| Six hours + urgent hints | 68 | 0 | 90 min | 1,009 min |

## What the mixed policy buys

A delivered urgent hint triggers a catch-up of all pending changes. The mixed policy used 68 distinct session minutes versus 576 in the 15-minute schedule. That is 88.2% fewer simulated session opportunities. Median delay grew from eight to 90 minutes. Among 55 urgent events arriving while online, the mixed policy had a 162-minute 95th percentile. Its median was zero at minute resolution.

Changing the periodic target to hourly with urgent hints raised sessions to 188 and reduced the online urgent 95th percentile to 54 minutes. Urgent items that arrived offline still waited. The dominant tail risk is unavailable access, which more polling cannot remove.

## What the model omits

Sessions sharing a minute count once. The model assumes immediate processing, successful periodic execution while online, complete retained history and an accessible index. It ignores throttling, radio behavior, authentication, download duration and user reading time. More efficient scheduling cannot be translated directly into a battery percentage.

_* Only delivered hints have measured delays. The 346 missing events have no finite latency in that policy. See results.json and routing_results.json. Random seed 917._


---

**14   /   Compute economics**

# Budget the phone and the service separately

## The service should share the expensive public work

Suppose 10,000 people each follow 30 public sources, collectively covering 3,000 distinct sources. At four checks per day a per-person design schedules 1.2 million source checks. Shared monitoring schedules 12,000. The 100-fold difference applies only to requests before retries under these assumptions. As subscriptions become unique, the saving shrinks.

If 2% of those 12,000 checks produce distinct new revisions and one in five needs model review, that is 48 public model jobs per day. With 2,000 input and 250 output tokens per job, plan for 96,000 input and 12,000 output tokens. Add OCR, egress, retained history, monitoring, human review, backup storage and restore traffic. No provider price is assumed.

    Shared checks per day = distinct monitored sources × checks per source
    Public AI jobs = distinct changed revisions × escalation fraction
    Delivery volume = sum of bundle bytes received across all devices

## Private work cannot be shared this way

When 10,000 people upload 10,000 private drafts, plan for 10,000 independent processing jobs. Use local file-version checks, incremental text extraction and queueing. Never use cross-account private-file deduplication as an implicit permission to share. Even popular public changes can be expensive to deliver at scale. Use broad topic bundles with rate and byte limits.

## A measurable battery allowance

For an illustrative 15 Wh battery, a proposed 0.5 percentage point daily monitoring allowance equals 0.075 Wh or 270 joules. At 24 sync sessions a day that leaves 11.25 joules per session if every other cost were zero. This is an engineering ceiling to test. It says nothing about actual energy per session.

Subtract observed daily idle overhead, retries and maintenance before allocating the remaining energy to optional work. Never estimate joules from a desktop SQL timer. The companion calculator varies workload and budget assumptions.

_Initial import, a full restore, background monitoring and interactive questions need separate budgets. A large one-time migration must not be hidden inside an average idle-day result._


---

**15   /   Product and testing**

# What would make this a differentiator?

> Test a two-year relationship compressed into a short replay. Index a draft, lose the phone, change the source while no device is active, restore on another device, reconnect the draft and identify the one use that needs revision.

## The first demonstration

Use the UK ONS correction. The supervisor figure changes from 62% to 65%, while the aggregate in Figure 6 remains 62%. In a separate synthetic run, make 65% a new year’s observation. Preserve the old historical statement and flag only statements claiming currency. In a third run, remove access to the draft. The system should recover the evidence trail and request reconnection. [\[49\]](https://cy.ons.gov.uk/economy/economicoutputandproductivity/publicservicesproductivity/bulletins/timeuseinthepublicsectorgreatbritain/furtheranalysisfebruary2024/pdf#page=1)

## Three features to build together

| Feature | Behavior the team can demonstrate |
|---|---|
| Recovery rehearsal | Restore a synthetic marker without the old device, then display separate coverage for files, index and user changes. A recovery code stored only on the same phone fails the rehearsal. |
| Watch without an offline copy | Evict a local PDF and its vectors under storage pressure. Later, a source event still finds its tracked claim. Require source verification before proposing a patch. |
| Explain delayed alerts | Show the source check, receipt, private match and last successful backup independently. Let users see what a locked phone could and could not process. |

## A fair competitive test

Give a capable general assistant the same source feeds, documents, tools, memory, permissions and recovery opportunity. Include a straightforward database plus scheduled search as a second baseline. Score successful recovery, wrongly modified claims, missed corrections, active user time, network bytes and energy. Provide the official update to every system so the comparison does not depend on one missing the news.

_The proposed contribution is maintaining a correct, private watch across file eviction, loss of the phone and delayed updates. The ingredients already exist. The end-to-end advantage remains unproven._


---

**16   /   Validation plan**

# What to measure on real phones

## Separate background cost from normal battery drain

Use at least one low-memory Android, a midrange Android, a recent Android and an iPhone. Rotate conditions on each device. Match battery health, screen time, radio signal, unsolicited traffic and temperature. Run repeated paired 24-hour trials with monitoring off, periodic only and the mixed policy. Use a controlled feed and record OEM restrictions.

Measure incremental energy per day, CPU time, wakeups, radio bytes, peak resident memory, database plus journal size and temperature. Use Android PowerMetric where supported and Xcode energy diagnostics on iOS. An energy-impact score is not a calibrated joule measurement. Use external instrumentation where absolute energy comparisons are required. [\[43\]](https://developer.android.com/topic/performance/benchmarking/macrobenchmark-metrics) [\[44\]](https://developer.apple.com/documentation/xcode/analyzing-your-app-s-battery-use)

## Proposed trial gates

| Test | How to decide |
|---|---|
| Restore after loss | Verify every committed test record against a known manifest. Account for each missing original. Reject stale approvals and prevent deleted records from reappearing. |
| Locked and stolen phone | Inspect notifications, logs, backup contents and exported data. Confirm revocation at the service, including previously issued sessions. Document residual local access. |
| Battery and memory | Aim for at most 0.5 additional battery percentage points per idle day on the selected devices. Report paired results with uncertainty. Measure low-memory behavior and peak restore space separately. |
| Monitoring quality | Publish missed changes and delay distributions for all events, including still-unseen events. Keep first discovery and correct personal matching separate. |

## Stop conditions

Suspend rollout if a restore silently loses a committed claim, a revoked device receives fresh authorized data, a personal claim appears in an unintended channel or background cost exceeds the agreed budget repeatedly. Reproduce any failure under a fixed event trace before changing the policy.

_These are prototype gates, not demonstrated performance or a security certification. No physical phone, production encryption, cloud service or user recovery trial was tested here._


---

**17   /   Scope and reproducibility**

# How the research was conducted

## A targeted technical review

The review focused on usable encrypted recovery, mobile storage and retrieval, reverse matching, background scheduling and power measurement. SciSpace returned 35 recovery, 35 scheduling and 30 vector-index records. The results overlap and include unscreened records. Seven selected records were retrieved and displayed. I checked relevant sections of the USENIX recovery study, MobileRAG and MELT alongside primary platform guidance.

Fresh Consensus searches hit the account limit or failed. I reused the previously retrieved Consensus MELT record and checked the paper. SciSpace search and paper retrieval worked, but its long-review service repeated an authentication request. Wolfram provided independent unit conversions. The Zotero helper found no active local library. The search is neither exhaustive nor a systematic review.

## What was run locally

lab.py generates three temporary databases with synthetic values, measures sizes and timings, simulates delayed updates and checks six simplified state invariants. The SQLite demonstration deliberately uses no real records or encryption. It is a measurement tool only. The output includes query plans, SQLite version and matching counts.

routing.py applies candidate rules to the existing project annotations and runs an urgency-sensitive scheduling simulation with the same event stream. It does not change the input files. When the original project is unavailable it skips the annotation analysis. The companion JSON files preserve the observations.

## Limits that matter

The desktop results describe favorable sparse keys. Add hot sources, long strings, many uses per claim, version history and ambiguous identifiers before setting production limits. The notice annotations are a convenience sample. The offline simulation assumes that every scheduled online fetch succeeds. Corpus results and model outputs should be inspected separately from physical-device measurements.

> The most important next test is a restore on a second real phone with no original handset available. Demonstrate working evidence links after a missed public update, then repeat the test with one deleted file and one revoked provider grant.

_The register includes records and primary versions of the same work. Numbers refer to source entries, not counts of independent studies. Select a citation or source title to open it._


---

**18   /   Sources    ·    1 of 5**

# Recovery and mobile research

**1** [MELTing Point: Mobile Evaluation of Language Transformers](https://consensus.app/papers/laskaridis-katevas-melting-point-mobile-evaluation-of-language/w:b2578605-3cca-4a35-91fd-702883361e8e/?utm_source=chatgpt)  
Laskaridis, Katevas, Minto & Haddadi (MobiCom 2024). Prior Consensus record, 125 citations at retrieval.

**2** [A Mixed-Methods Study on User Experiences and Challenges of Recovery Codes for an End-to-End Encrypted Service.](https://scispace.com/papers/a-mixed-methods-study-on-user-experiences-and-challenges-of-j2nvkrwgwf8l?utm_source=chatgpt&utm_medium=tool)  
Höltervennhoff et al., 2024. SciSpace record. Methods and limitations in [8].

**3** [Secret Key Recovery in a Global-Scale End-to-End Encryption System.](https://scispace.com/papers/secret-key-recovery-in-a-global-scale-end-to-end-encryption-d4dhmh7koyeq?utm_source=chatgpt&utm_medium=tool)  
Connell et al., 2024. SciSpace record. Deployed recovery infrastructure [9].

**4** [Energy-efficient batch scheduling for background network services in mobile devices](https://scispace.com/papers/energy-efficient-batch-scheduling-for-background-network-3t9oqvtzp2?utm_source=chatgpt&utm_medium=tool)  
Ju et al., ICCE 2016. SciSpace abstract. Background batch scheduling.

**5** [The great expectations of smartphone traffic scheduling](https://scispace.com/papers/the-great-expectations-of-smartphone-traffic-scheduling-3ygb5u7b69?utm_source=chatgpt&utm_medium=tool)  
Looga et al., 2015. SciSpace abstract. Tests scheduling assumptions against traffic data.

**6** [MobileRAG: A Fast, Memory-Efficient, and Energy-Efficient Method for On-Device RAG](https://scispace.com/papers/mobilerag-a-fast-memory-efficient-and-energy-efficient-xj6j7pyxz0qc?utm_source=chatgpt&utm_medium=tool)  
Park et al., 2025. SciSpace record, preprint. Experiments in [10].

**7** [Learning Compressed Sentence Representations for On-Device Text Processing](https://scispace.com/papers/learning-compressed-sentence-representations-for-on-device-3my89jb2kr?utm_source=chatgpt&utm_medium=tool)  
Shen et al., 2019. SciSpace abstract. Learned binary sentence representations.

**8** [USENIX Security 2024 · Recovery code study](https://www.usenix.org/system/files/usenixsecurity24-holtervennhoff.pdf)  
Methods and results from an encrypted email service, pp. 7–10.

**9** [OSDI 2024 · Secret key recovery at global scale](https://www.usenix.org/conference/osdi24/presentation/connell)  
SVR3. Deployment and trust model described by the authors.

**10** [MobileRAG · EcoVector and selective content reduction](https://arxiv.org/html/2507.01079v1)  
arXiv 2507.01079, sections 5.1–5.3, Galaxy S24 experiments.


---

**19   /   Sources    ·    2 of 5**

# Retrieval and device trust

**11** [MELTing Point · Device evaluation methodology](https://arxiv.org/html/2403.12844v1)  
Thermal and power measurement methods. Preprint of [1].

**12** [Morris et al. · Text Embeddings Reveal (Almost) As Much As Text](https://aclanthology.org/2023.emnlp-main.765/)  
EMNLP 2023. Motivation to protect embeddings as sensitive data.

**13** [Yamada et al. · Efficient Passage Retrieval with Hashing](https://aclanthology.org/2021.acl-short.123/)  
ACL 2021. Binary candidate selection and reranking.

**14** [Irmak et al. · Efficient Query Subscription Processing for Prospective Search Engines](https://www.usenix.org/legacy/events/usenix06/tech/full_papers/irmak/irmak_html/index.html)  
USENIX 2006. Prior work on indexing subscriptions.

**15** [Optimizing Background Email Sync on Smartphones](https://www.microsoft.com/en-us/research/publication/optimizing-background-email-sync-on-smartphones/)  
MobiSys 2013. Standby energy and pull versus push.

**16** [Elasticsearch · Percolator field type](https://www.elastic.co/docs/reference/elasticsearch/mapping-reference/percolator)  
Existing implementation of queries that match incoming documents.

**17** [Signal · Secure Backups](https://support.signal.org/hc/en-us/articles/9708267671322-Signal-Secure-Backups)  
Optional encrypted archive, recovery key and restoration requirements.

**18** [Apple · Recovery contacts](https://support.apple.com/en-gb/102641)  
Recovery for Apple accounts and protected iCloud data. Analogy only.

**19** [Android · Keystore system](https://developer.android.com/privacy-and-security/keystore)  
Key use restrictions, hardware protection and user authentication.

**20** [Apple Platform Security · Keychain data protection](https://support.apple.com/guide/security-pdf/keychain-data-protection-secb0694df1a/web)  
Device-only classes, passcode conditions and access control.


---

**20   /   Sources    ·    3 of 5**

# Storage and loss protection

**21** [Apple Platform Security · Data Protection classes](https://support.apple.com/en-gb/guide/security/secb010e978a/web)  
File availability while locked.

**22** [Android · Auto Backup](https://developer.android.com/identity/data/autobackup)  
Include, exclude and device transfer behavior.

**23** [Apple Foundation · isExcludedFromBackup](https://developer.apple.com/documentation/foundation/urlresourcevalues/isexcludedfrombackup)  
Backup exclusion property. Verify behavior with an actual restore.

**24** [OWASP MASVS · Storage](https://mas.owasp.org/MASVS/05-MASVS-STORAGE/)  
Sensitive information at rest and leakage through other data paths.

**25** [Google Tink · Bind ciphertext to its context](https://developers.google.com/tink/bind-ciphertext)  
Associated data is authenticated and visible. Use opaque identifiers.

**26** [Google · Find, secure or erase a lost Android device](https://support.google.com/android/answer/6160491)  
Prerequisites for device management and remote erase.

**27** [Apple · If an iPhone or iPad is stolen](https://support.apple.com/en-in/120837)  
Offline erase is deferred until connectivity returns.

**28** [Firebase · Manage user sessions](https://firebase.google.com/docs/auth/admin/manage-sessions)  
Token lifetimes and revocation checks. Example service only.

**29** [Android · Storage Access Framework](https://developer.android.com/training/data-storage/shared/documents-files)  
User-selected document access and persisted URI grants.

**30** [SQLite · Online Backup API](https://www.sqlite.org/backup.html)  
Snapshot consistency during concurrent changes.


---

**21   /   Sources    ·    4 of 5**

# Monitoring and scheduling

**31** [SQLite · Write-ahead logging](https://sqlite.org/wal.html)  
Checkpointing and growth of auxiliary files.

**32** [SQLite · PRAGMA cache_size](https://sqlite.org/pragma.html)  
A suggested page cache size. Total application memory remains separate.

**33** [Crossref · REST API filters](https://www.crossref.org/documentation/retrieve-metadata/rest-api/rest-api-filters/)  
Index-date filters and metadata change discovery.

**34** [Crossref · Crossmark](https://www.crossref.org/documentation/crossmark/)  
Publisher-maintained corrections and coverage limitations.

**35** [RFC 9110 · HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html)  
Sections 13.1.2 and 15.4.5. Conditional requests and 304 responses.

**36** [Android · Define work requests](https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started/define-work)  
Constraints, periodic work, deferral and expedited jobs.

**37** [Android · Doze and App Standby](https://developer.android.com/training/monitoring-device-state/doze-standby)  
Network restrictions and background work deferral.

**38** [Firebase · Collapsible and non-collapsible messages](https://firebase.google.com/docs/cloud-messaging/customize-messages/collapsible-message-types)  
Missed messages and full synchronization.

**39** [Firebase · Android message priority](https://firebase.google.com/docs/cloud-messaging/android-message-priority)  
User-visible priority and deprioritization.

**40** [Apple · Pushing background updates to your app](https://developer.apple.com/documentation/UserNotifications/pushing-background-updates-to-your-app)  
Throttling and lack of guaranteed delivery.


---

**22   /   Sources    ·    5 of 5**

# Measurement and integrations

**41** [Apple · BGTaskRequest earliestBeginDate](https://developer.apple.com/documentation/backgroundtasks/bgtaskrequest/earliestbegindate)  
Earliest start constraints.

**42** [Firebase · Topic messaging](https://firebase.google.com/docs/cloud-messaging/topic-messaging)  
Broad distribution of public information.

**43** [Android · Macrobenchmark metrics](https://developer.android.com/topic/performance/benchmarking/macrobenchmark-metrics)  
PowerMetric and measurement availability.

**44** [Apple · Analyzing battery use](https://developer.apple.com/documentation/xcode/analyzing-your-app-s-battery-use)  
Xcode energy diagnostics on physical devices.

**45** [Google · ML Kit GenAI APIs](https://developers.google.com/ml-kit/genai)  
Interactive foreground restrictions and API-specific exceptions.

**46** [Android · Manage your app’s memory](https://developer.android.com/topic/performance/memory/manage-app-memory)  
Reclaiming cached memory and low-memory behavior.

**47** [Apple · Remote notification payload](https://developer.apple.com/library/archive/documentation/NetworkingInternet/Conceptual/RemoteNotificationsPG/CreatingtheNotificationPayload.html)  
Archived Apple guidance on sensitive data in payloads.

**48** [Google Drive · Retrieve changes](https://developers.google.com/workspace/drive/api/guides/manage-changes)  
Page tokens and resuming after a successful batch.

**49** [UK ONS · Public sector time use, February 2024](https://cy.ons.gov.uk/economy/economicoutputandproductivity/publicservicesproductivity/bulletins/timeuseinthepublicsectorgreatbritain/furtheranalysisfebruary2024/pdf#page=1)  
Correction of 21 November 2024, section 5 and Figure 6.

**50** [Wolfram|Alpha · Storage unit conversion](https://www.wolframalpha.com/input?i=1000000+*+384+bytes+to+MiB)  
Independent unit check for one million 384-byte vectors.
