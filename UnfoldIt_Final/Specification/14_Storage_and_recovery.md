# 14 · Storage and recovery

[All chapters](../README.md) · [References](../References.md) · [PDF](../UnfoldIt_Application.pdf#page=36)

## Memory is three separate budgets

| Layer | Keep here | When resources run low |
| --- | --- | --- |
| Working RAM | One active page or tile, selected OCR regions, a bounded result set and the current model only if needed. | Downsample preview, drop decoded images, close cursors, unload optional models and pause indexing. |
| Durable local state | Encrypted case rows, watch keys, source anchors, dependency edges, decisions, approvals, receipts, cursor and pending writes. | Protect uncommitted work. Ask before deleting irreplaceable material. Explain the space freed by each choice. |
| Rebuildable cache | Thumbnails, downloaded public bundles, OCR intermediates and optional similarity indexes. | Start with 128 MiB for regenerated data. Evict least recently used unpinned items. Limit model downloads separately. |
| Original archive | Selected offline files, reconnectable provider references or optional encrypted copies. | Offer “free local copy” only after verifying another readable copy, or explicitly warn of loss. |

### Keep the working set small

An A4 page at roughly 2,480 × 3,508 pixels needs about 33.2 MiB at four bytes per pixel before copies. Do not decode an entire scan in parallel. Use a bounded native reader, a small SQLite page cache and indexed pagination. Use structured fields, aliases and full-text search for retrieval before embedding ambiguous regions. [M6](<https://scispace.com/papers/mobilerag-a-fast-memory-efficient-and-energy-efficient-xj6j7pyxz0qc?utm_source=chatgpt&utm_medium=tool>) [M10](<https://arxiv.org/html/2507.01079v1>) [M13](<https://aclanthology.org/2021.acl-short.123/>) [M32](<https://sqlite.org/pragma.html>) [M46](<https://developer.android.com/topic/performance/memory/manage-app-memory>)

### Measure what consumes disk

Show separate totals for originals, case data, search, temporary storage, models, backup quota and reclaimable bytes. Warn before a scan if there is insufficient room for staging, transaction logs and the final copy. Batch writes and checkpoint when safe. Never copy a live database file alone while a write-ahead log is active. [M30](<https://www.sqlite.org/backup.html>) [M31](<https://sqlite.org/wal.html>)

> A file URI is a location. It does not guarantee that access survives moving the file, uninstalling the app or changing devices. [M29](<https://developer.android.com/training/data-storage/shared/documents-files>) [M48](<https://developers.google.com/workspace/drive/api/guides/manage-changes>)


## A million claims without a million vectors

### Reproduced desktop study in the mobile research folder

| Synthetic workload | Stored size | What this leaves out |
| --- | --- | --- |
| 1,000 documents | 0.828 MiB | Ten compact claim records per document. |
| 10,000 documents | 8.363 MiB | No original PDFs, photos or complete page text. |
| 100,000 documents | 86.855 MiB | One million claims. Unencrypted test schema. |

The saved desktop lookup example used 499 distinct lookup keys and returned 505 hits. A scan took about 230.37 ms and an indexed lookup 0.2971 ms. Device results will differ. The experiment supports testing indexed matching first. It does not establish mobile speed, whole-vault size or user-level accuracy.

### Marginal cost for one million claims

| Representation | Additional raw space | Decision |
| --- | --- | --- |
| 200-byte excerpt each | 190.7 MiB | Keep enough evidence to interpret the claim. Let users retain selected pages. |
| 384 float32 dimensions | 1,464.8 MiB | Avoid as a default. |
| 384 int8 dimensions | 366.2 MiB | Candidate only after quality testing. [M50](<https://www.wolframalpha.com/input?i=1000000+*+384+bytes+to+MiB>) |
| 384 binary dimensions | 45.8 MiB | Test missed matches and index overhead. |
| 5% selected, int8 | 18.3 MiB | A possible local ambiguity cache. |

```text
Disk = files + rows + anchors + indexes + vectors + WAL + staging
RAM peak = decoded tiles + model working set + DB cache + UI + copies
```

Account for database pages, encryption overhead, fragmentation, duplicates and model files. A thousand 2 MiB originals already consume about 1.95 GiB. Deduplicate within one vault only. Use the included Planner for assumptions and repeat the lab with real encrypted files and limited storage.


## Replace a lost phone without trusting it

### Enrollment and restore

Use a reviewed authenticated-encryption library, a random vault key and per-object protected keys. Bind vault, object, schema and version as authenticated context. Use Android Keystore or Apple Keychain with suitable device-only access controls for the local wrapper. Protect database, temporary files and previews consistently. Exclude sensitive files and keys from unmanaged automatic backup. [M19](<https://developer.android.com/privacy-and-security/keystore>) [M20](<https://support.apple.com/guide/security-pdf/keychain-data-protection-secb0694df1a/web>) [M21](<https://support.apple.com/en-gb/guide/security/secb010e978a/web>) [M22](<https://developer.android.com/identity/data/autobackup>) [M23](<https://developer.apple.com/documentation/foundation/urlresourcevalues/isexcludedfrombackup>) [M25](<https://developers.google.com/tink/bind-ciphertext>)

Offer an encrypted backup with its own independent recovery route. A trusted second device or high-entropy recovery key stored off the phone can recover the vault key. Confirm enrollment with a restore rehearsal. Account authentication alone cannot decrypt this design. A sole device-bound key lost with the phone cannot restore data. [M2](<https://scispace.com/papers/a-mixed-methods-study-on-user-experiences-and-challenges-of-j2nvkrwgwf8l?utm_source=chatgpt&utm_medium=tool>) [M3](<https://scispace.com/papers/secret-key-recovery-in-a-global-scale-end-to-end-encryption-d4dhmh7koyeq?utm_source=chatgpt&utm_medium=tool>) [M8](<https://www.usenix.org/system/files/usenixsecurity24-holtervennhoff.pdf>) [M9](<https://www.usenix.org/conference/osdi24/presentation/connell>) [M17](<https://support.signal.org/hc/en-us/articles/9708267671322-Signal-Secure-Backups>) [M18](<https://support.apple.com/en-gb/102641>)

| On replacement | Required check |
| --- | --- |
| Authenticate | Verify the new device separately. Show last successful backup and exact coverage. Revoke the missing device and outstanding sessions. |
| Restore | Verify the manifest and object integrity. Compare against a trusted recent checkpoint and deletion records. Flag possible rollback if no independent checkpoint survives. |
| Resume | Issue new device credentials, renew provider permissions, invalidate old approvals and rebuild disposable indexes. Pull changes from the last evaluated cursor. |
| Test | Open a random original and an anchored claim. Replay a missed correction once. Verify a deleted file stays deleted and an unresolved send remains unresolved. |

### If the phone was stolen

Offer OS lost-device guidance, session revocation and rotation for future writes. Require online authorization before sync. Remote wipe and revocation cannot guarantee erasure of an offline or previously unlocked copy. A compromised recovery secret requires new key material and re-protection of retained content. If all recovery factors are lost, disclose permanent loss. [M26](<https://support.google.com/android/answer/6160491>) [M27](<https://support.apple.com/en-in/120837>) [M28](<https://firebase.google.com/docs/auth/admin/manage-sessions>)

> Local-only mode has no server restoration. An index-only backup restores watched facts and links, but the original must be reconnected. Full recovery requires the selected originals and a usable recovery factor.
