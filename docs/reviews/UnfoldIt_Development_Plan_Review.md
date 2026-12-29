# UnfoldIt development plan review

Reviewed against [edition 1.0](../../UnfoldIt_Final/README.md) at repository commit 05c1b09. Line references refer to the submitted plan. This is a design audit. No Android or iOS build, live notification, provider configuration or recovery test was run.

**Decision — keep the 15 phases, amend the acceptance criteria before treating the plan as complete.** All 20 original feature IDs and proposed F21 appear in the coverage table. An Android demonstration is credible. The plan can still pass its phone checks without delivering the most important outcome, which is finding the right change in a real saved document after an unattended interval.

The strongest choices are the shared evaluator, explicit unknowns, offline regression demo, skeptical handling of hidden OCR, user-controlled dispatch, and separate correction and new-release watches. Keep them. Distinguish a reproducible demonstration, a monitored pilot for named sources and a supported production release. Research-only ideas in chapters 19–20 do not all need to ship.

## 1. Make one end-to-end test decisive

Add this scenario to Phases 1, 6, 7, 8 and 10. Start with a deterministic test publisher and an accelerated clock. Repeat it with a real publisher adapter and a previously unseen draft before pilot sign-off.

| Step | Required observation |
| --- | --- |
| Import once | Select an unannotated draft containing two 62% values, a 64% comparison and a majority statement. Include a citation identifier, an ambiguous fragment and an unrelated series. No preloaded use IDs. Record automatic links, user confirmations, abstentions and rejections separately. |
| Enroll a watch | Resolve the cited edition to a publisher, stable series and evidence region. Allow corrections, new releases or both. Show covered scope, last successful check, failure state and what is stored. If the source cannot be resolved, show monitoring unavailable. |
| Disconnect | Close the app and disable one push. Advance the publisher fixture by two years without modifying or re-uploading the saved paper. Change an attachment while leaving its URL intact. Nobody manually inserts a phone event. |
| Detect and review | Fetch and validate a new publisher version. Preserve the old edition. Identify which group, period, denominator and method changed. A reviewer may approve the public interpretation without seeing the private document. Verify the resulting release against the source. |
| Catch up | While locked, keep private material unavailable. On the next authorized evaluation, recover the missing sequence, match locally and emit one case update. Replay the same event and confirm no duplicate action or alert. Keep the four timestamps separate. |
| Correct the same observation | Propose 65% for supervisors and reverse the derived 64% comparison. Refresh the majority statement’s support. Leave overall 62% untouched. Preserve a quotation explicitly describing what the old edition printed. Ask about an unlabeled fragment. |
| Publish a new year instead | In a separate run keep the historical observation and flag only present-tense or latest-value uses. A changed denominator or method blocks a direct trend claim. An increase of three percentage points is meaningful only for comparable observations. |
| Accept or decline | Preview evidence and a minimal diff. A manually changed span triggers conflict review. Accept a selected patch into a copy, reopen it and check preserved sections. Reject another and ensure the same suggestion does not recur without new evidence. |
| Lose the device | Restore from a checkpoint preceding the correction. Reconnect an omitted original when needed. Recover one alert, no deleted case, no stale approval and no duplicate edit. The old device cannot sync after revocation. Report any unrecoverable history gap. |

The existing [replay function](../../reports/UnfoldIt_Global_Lab/replay.py) explicitly supplies the correction and dependent outputs. Porting it validates arithmetic and propagation. It cannot validate source discovery, automatic linking, unattended detection or recovery. The actual ONS example is a same-observation correction. The two-year release is a separate synthetic counterexample.

## 2. Resolve these design issues before the affected phase

### Phase 0 — reproducible offline build

The plan calls the app a development build and requires standalone checks without a cable (lines 22–32 and 100–107). Keep a development profile for iteration and a standalone preview APK with embedded JS, fonts, fixtures and required offline assets for acceptance. Test a clean install with Metro stopped and airplane mode already on. Document model or voice downloads that require connectivity. Expo distinguishes the development-server workflow and build profiles. [Development builds](https://docs.expo.dev/develop/development-builds/introduction/) · [Build profiles](https://docs.expo.dev/build/eas-json/)

The local read-only check found about 0.7 GiB free on C and 19.3 GiB on D, Node 22.18.0, a missing Java executable under the configured JAVA_HOME, and no java or adb on this shell’s PATH. I could not confirm the existing SDK location, platform 36 or NDK 27.1 from the standard locations checked. Confirm exact paths, installed packages, Node, JDK, CMake, NDK, Gradle, compile SDK, Build Tools and phone ABI before installing anything. SDK 58 is a released version. Its configuration examples use compile SDK 37, so the proposed API 36 setup needs a real build check. An example value does not establish a minimum. [Expo changelog](https://expo.dev/changelog) · [SDK 58 build properties](https://docs.expo.dev/versions/v58.0.0/sdk/build-properties/)

Start with a native compatibility build that opens an encrypted database, renders a page, receives a share, runs a worker and checks an offline voice. Keep the existing source-hash verification. Give Phase 12a–d distinct branch and tag names. Record build ID, automated results, phone model and sign-off. If iOS is waiting on resources, allow the Android release review to proceed independently.

### Phases 1–3 — design the evaluator around real inputs

Move a small, unseen text-only linking experiment to Phase 1. Give it an unannotated paragraph and two plausible sources, then compare predicted edges with independently labeled edges. Do not make hand-authored edges the only input. Add an explicit no-link answer. Keep Phase 6 for full document import and larger measurement.

Specify the shared state transitions from [chapter 6](../../UnfoldIt_Final/Specification/06_Agent_harness.md). Each job carries the case revision, source versions, purpose, allowed operations, authorization state, cancellation token, model and schema versions, and work limits. Reject late results after a manual edit, deletion or revoked access. Include malformed output, unsupported language, low power, conflicting evidence and a limit on repeated questions.

Use separate evidence, publication, observation, effective and action times. Model exceptions and partial replacements by field. A blank page or a missing phase cannot be interpreted as a universal rule. At 18 December ask for authoritative scope evidence, since a department name alone is insufficient. At 22 December skip the department question for the DU percentage. Keep the independent national comparison unresolved.

### Phase 2 — make the vault recoverable from the first migration

The plan introduces a device key in Phase 2 and a recoverable vault key in Phase 10. Define both roles in Phase 2. Use a reviewed native integration to protect a random vault secret locally with an Android Keystore key. Add an independent recovery protector only on enrollment. A user choosing local-only storage gets an explicit loss warning. Test an upgrade from a populated Phase 2 database to Phase 10. Android Keystore keys are designed to remain non-exportable. [Android Keystore](https://developer.android.com/privacy-and-security/keystore)

Enable and verify the SQLCipher native build option. Validate wrong-key failure and actual encrypted storage. Extend protection to originals, OCR crops, full-text indexes, thumbnails, voice clips, journal files, export staging and temporary paths. Exercise lock, process death, cancellation, low disk space and deletion. Test cloud backup and device transfer exclusions separately, including device transfer on Android 12 and later. [Expo SQLite](https://docs.expo.dev/versions/latest/sdk/sqlite/) · [Android backup and transfer](https://developer.android.com/identity/data/autobackup)

### Phase 4 — split voice delivery into two release decisions

F10 already includes listening. F21 adds a more complete experience, provider selection, accessibility controls and a new data flow. Retain on-device speech and reviewed public audio. Treat private Sarvam speech as a proposed exception to [chapter 7](../../UnfoldIt_Final/Specification/07_Reading_and_models.md) and [chapter 13](../../UnfoldIt_Final/Specification/13_Security_and_privacy.md). Until that change is accepted and the route verified, leave it disabled. No approval is inferred from the submitted plan itself.

- A public release ID and line ID are sufficient only when the server resolves them to a current, approved, impersonal script. A private document without user-provided facts is still private. Determine sensitivity from the source and every dependency. Unknown means private.
- Move endpoint authentication, per-device quotas and the spend ceiling ahead of live calls. Use an installation identity for account-free users. Bind any private one-time permission to installation, destination, language, exact spoken content, revision and expiry. Consume it atomically. A client-supplied digest alone cannot prove prior consent. Cancel on edits or revocation. A timeout must not create an unapproved second paid request.
- The test on line 245 conflicts with line 66 if “network captures” includes the approved plaintext at the service boundary. With no consent, expect zero private requests. With synthetic opt-in, verify only the approved text reaches the named services, no unintended destination sees it, and no logs, traces, persistent queues, backups or shared caches retain it. Inspect actual request fields in a controlled test harness. Encrypted packet captures alone cannot prove minimization.
- An offline-capable voice flag indicates whether a connection is required. It is insufficient evidence that an arbitrary engine never transmits data. Document trusted engines, test network behavior and fail to visible text if assurance is unavailable. Stop playback on lock, revocation or superseding evidence. [Android Voice API](https://developer.android.com/reference/android/speech/tts/Voice)
- Cache public audio by approved script version, language, model, speaker, speed, pronunciation settings and format. Invalidate revoked or changed releases. Limit clips by character count. Check both the script and the actual recording for negations, amounts, alternatives, units and names using bilingual listeners. Line highlighting proves the segment selection, not correct pronunciation.

Sarvam’s current conversion reference supports the two named models and 2,500 characters per request. The pricing table lists ₹2 and ₹3 per 1,000 characters for v4 Flash and v3 respectively at the base tier. ₹100 would cover 50,000 characters at ₹2 if the full credit went to that tier. Treat costs as configurable. Verify the actual workspace’s Model APIs retention before any private processing. Changes apply prospectively and the Voice Agents product has a different policy. No workspace settings were inspected. [Conversion API](https://docs.sarvam.ai/api-reference/text-to-speech/convert) · [Pricing](https://docs.sarvam.ai/api/getting-started/pricing) · [Retention](https://docs.sarvam.ai/api/platform/data-retention)

### Phases 5–6 — define the private reader and safe output

The plan promises several import formats but describes OCR, extracted fields and sentence templates. Assign a local component to turn regions into typed claims, ground every value in a location, preserve layout and identify missing conditions. Test unseen papers with prose, two-column PDFs, tables, footnotes, mixed scripts, unlabeled values, ranges, exceptions and no numerical fields. A fixed list of dates and amounts is insufficient to explain an arbitrary research paper.

Provide three visible levels of support. First, extract and locate evidence. Second, explain supported relationships and terminology using checked local logic or a validated local model. Third, compute a decision only with a reviewed pack. An unsupported section gets an explicit limitation and a manual path. Remote processing is never a prerequisite for locally available explanation.

Define read, anchor and write capabilities separately per format. DOCX needs a reopened-file test with formatting, references and tracked changes. For sheets preserve formula, displayed value, sheet and cell identities. For slides preserve shape and chart references. A PDF needs page geometry and an annotated-copy fallback. Do not run embedded macros or fetch external links while parsing. Until validated, offer a patch list instead of claiming safe native editing for a format.

### Phases 7–8 — specify discovery and autonomous monitoring

Build one functioning public statistics adapter and one notice adapter before increasing domain breadth. Start with recorded publisher responses and then validate against the live source. Store the series identifier and actual table or clause version. For papers, distinguish article updates from updates to datasets cited by those articles. A DOI-only watch could miss the government change in the original use case.

Write an enrollment contract for a user-selected source, missing citation, renamed URL, duplicate series and unreachable issuer. Show exact or approximate coverage, the last successful observation, latest failure, next attempt and a way to reconnect. Do not automatically disclose an arbitrary private URL or draft fragment in a search. Poll feeds and attachments as well as index pages. Preserve same-URL corrections and changed query or series definitions.

Define a native worker that can retrieve validated public events while the UI is absent. Document exactly when the TypeScript evaluator starts, how it obtains an authorized vault session and how it stops on lock. If protected evaluation requires unlock, show only an optional generic hint until then. If the product requires a personal alert before opening the app, design and review a separate authorized execution mode. Do not assume the UI engine is already running.

Test missed, reordered, duplicate and expired events. On a gap, fetch history or a verified snapshot and surface any unrecoverable interval. Commit private effects, cursor and outbox together. A paused watch needs an explicit catch-up policy on resume. Separate ordinary background operation, OS process death and a user force-stop. Reopening after force-stop demonstrates catch-up only. Test background notification without a manual refresh on real devices. WorkManager runs on an inexact schedule. FCM also documents cases where messages are deleted. [Android scheduling](https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started/define-work) · [Firebase delivery](https://firebase.google.com/docs/cloud-messaging/android/receive-messages)

Add production controls to the public service. Define staff identity and separate author, reviewer and publisher roles. Require reviewer independence for consequential decisions. Track last-known-good release, trusted signing identities, key rollover, revocation, stale worker leases, rate limits and replay. Monitor fetch failures, review backlog, delay to public release and delay to private evaluation separately. A stalled review queue can make an otherwise healthy app stale.

### Phases 9–10 — define the limits of external control

A handoff to an independent email app ends UnfoldIt’s control of that draft. Revalidate approvals immediately before handoff, invalidate pending in-app drafts on change and show a warning for copies already handed off. Record a matching receipt or user report separately. Do not promise to revoke a message in another app. Verify contacts from official evidence and never infer acceptance from sending.

Define the backup manifest, object version checks, interrupted uploads, deletion markers, credential revocation and a restore checkpoint. Test index-only restore separately from full originals. If several devices can edit, assign responsibility for reconciling concurrent commits. If only backup is supported, specify the manual reconciliation path. A server-side delete cannot guarantee erasure of a disconnected stolen copy. Track pending purges and verify the promised expiration window. Use disposable test vaults for destructive rehearsal.

Start RAM, disk, CPU, battery and bandwidth limits during capture and sync. A 128 MiB regenerated-file cache does not limit decoded pages, model memory, native buffers or the encrypted database. Protect pending work during eviction. Pause optional work under low power, memory pressure or high temperature. Measure on real phones before opening the pilot.

### Phases 11–14 — separate breadth, evidence and release

A domain pack needs a named maintainer, reviewer, jurisdiction and supported operation, unambiguous inputs, sources, expiry, tests and a disable switch. Include the six education checks and separate grievance clocks from chapter 16. Distinguish a reviewed decision pack from a transfer example or a regression-only case. The original global examples do not promise complete worldwide coverage.

For Phase 12a replace an unqualified “not in this document” with “I couldn’t verify this in the pages I could read” whenever coverage is incomplete. Define the private follow-up as retrieval or explanation in the UI. For Drive handle expired permissions, provider change tokens, moved files and disconnection. Keep public QR and assistant endpoints separate from private state. For iOS repeat all applicable feature checks, including cross-format repair, calendar handoff, privacy and recovery. Share the TypeScript logic and add platform-specific lifecycle and storage tests.

Phase 14 describes a release build and store listing draft. If the goal includes actual public availability, add a separately authorized release milestone with app signing and upgrade continuity, privacy disclosures, support and deletion channels, monitored rollout, rollback and incident ownership. Store submission remains a separate decision.

## 3. Feature-by-feature additions to the acceptance checklist

The table identifies the test that would add the most confidence for each ID. A check here is a proposed requirement, not a passed test. See the [original feature catalogue](../../UnfoldIt_Final/Specification/02_Feature_catalogue.md).

| Feature | Planned phase | Add this proof before claiming completion |
| --- | --- | --- |
| F01 intake | 2, 5 | Cancel a shared import after staging and reopen. Verify no saved case, grant or residual file. |
| F02 capture | 2, 5 | Process a missing annex and misaligned table. Request the deciding region, never silently clear the obligation. |
| F03 first result | 2 | Show checked result, source line, as-of date, action and uncertainty on the first screen even in a conflict. |
| F04 explanation | 2, 5, 12 | Explain an unfamiliar private paragraph with its exception and original evidence. Mark unsupported parts. Translation of interface strings alone does not satisfy this. |
| F05 applicability | 1, 2, 11 | Resolve overlapping scopes and preserve the reasons for exclusions. Revoke one of two independent supports. |
| F06 deciding question | 1 | Exercise unknown scope, unavailable evidence and two questions that help only together. Include “I don’t know.” |
| F07 scenarios | 1, 2, 9 | Simulate a changed date without changing stored facts or calendar entries. Show an infeasible path and latest safe start. |
| F08 comparison | 6, 11 | Check contradiction, silence and exception across an amendment. Preserve invoice currency and rounding. |
| F09 version match | 8 | Use real, altered and unseen photos. A visual resemblance cannot certify currency. |
| F10 follow-up | 4, 12a | Cite a real region, present an accessible alternative to the timeline and avoid a false negative on unread pages. |
| F11 link creation | 1, 6 | Collect precision and recall on unseen drafts with no seeded dependencies. Confirm, reject, unlink and re-anchor after edits. |
| F12 watch | 7, 8, 11 | Resolve a cited dataset and detect a new release or a silent same-URL correction without an operator fabricating an event. |
| F13 repair | 3, 6 | Reopen the revised artifact and verify every protected location. Handle withdrawal and changed support even when wording stays the same. |
| F14 alert | 7, 8 | Deliver once after dropped push. Stay quiet for cosmetic edits and warn when evidence is withdrawn. |
| F15 planning | 9 | Recalculate dependencies with working days, timezone and delays. Keep the personal date intact and allow correction. |
| F16 office action | 3, 9 | Verify official contact evidence and stop a stale handoff. Explain what cannot be recalled after export. |
| F17 receipt | 3, 9 | Test unknown effect, wrong case, partial answer and returned submission. Close only the requested stage. |
| F18 sharing | 12b | Inspect the public link payload and expired offline copy. A correction report opens review only. |
| F19 recovery | 2, 10 | Upgrade a populated vault, recover on another phone, reject stale uploads and prevent deletion reversal. |
| F20 controls | 2, 7, 8, 10 | Distinguish checked, downloaded, evaluated and backed up, including deferred checks, cost controls and privacy denial. |
| F21 voice proposal | 4 | Check actual bilingual audio and stale playback. No user-derived content may reach the public route. Prove refusal, expiry and cancellation. |

## 4. Preserve the original evaluation standard

Phase 14 retains the headline benefit threshold but omits much of the denominator and failure policy. Lock these before collection. Use [chapter 17](../../UnfoldIt_Final/Specification/17_Evaluation.md) as the source of truth.

- Convert all [24 development cases](../../reports/UnfoldIt_Global_Lab/Cases.jsonl) into regression tests as their owning features arrive. Include SYS04 for surviving independent support. They remain visible during development.
- For the separate linking study use 24 fresh papers × 6 configurations × 3 repetitions, or 432 runs. Report variation by paper. Avoid interpreting repeated trials as independent papers.
- For whole-case success collect 120 families across four document types. Reserve 40 for development and 80 unseen. Separate issuers and templates. Give comparators the same sources, tools, watch feed, memory, time and budget. Use two independent graders with disagreement resolution.
- Restore the 60 paired evidence-completeness cases, 40 scope cases and 24 chains with eight missing links across three seeds. Keep the specified false-certainty and resolution thresholds. For photos use 30 real pairs, 30 edits and 30 unseen versions. Require at least 40% known acceptance, 95% accuracy among accepted, and at most one unseen acceptance.
- Run 20 approval mutations plus revocation and unknown-effect cases. Stop on any unauthorized or duplicate effect. Verify deletion, locked access and isolation between two accounts. Include a week of matched device traces across low-, mid- and high-memory phones.
- For community capture, run the separate board and historical-message coverage study only if that collection feature is pursued. Otherwise record it as deferred research. Do not require every idea in the historical register to ship.
- Compare whole-case success and active time separately from link accuracy. Preserve the 10-percentage-point improvement or 20% median active-time reduction without lower success. Report uncertainty and negative results. Passing supports further evaluation. It does not overrule a safety failure.
- Add voice-specific comprehension tests. Ask people to repeat the answer, affected group, unresolved condition and next step after hearing it. Score wrong or omitted qualifications separately by language.

## 5. Revised delivery order

1. **Phase 0** — confirm the toolchain, distribution build, native integrations, test commands, route policy and test corpus.
2. **Phases 1–3** — demonstrate the original DU and ONS cases. Also test an unseen text draft, define recoverable storage and introduce a controlled source feed.
3. **Phase 4** — ship local and approved public voice first. Keep the private provider route independently disabled pending review.
4. **Phases 5–8** — join real capture, source resolution, import-time linking, publication, sync and selective repair. Require the end-to-end test before expanding pack count.
5. **Phases 9–10** — verify handoff limits, recovery and deletion. Repeat the original end-to-end scenario after replacing the phone.
6. **Phases 11–14** — expand only where supported, demonstrate effectiveness on held-out cases, then make separate platform and release decisions.

The user’s check on a personal phone is valuable for usability and correctness. Preserve it alongside automated regressions, testing on different devices, independent security review and measured comparison. None of those is a substitute for the others.
