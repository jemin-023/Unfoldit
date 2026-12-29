# UnfoldIt development plan, revision 2 — readiness review

**Recommendation — proceed to Phase 0 planning and compatibility checks once authorized. Keep the 15 phases.** The revised plan addresses each main issue from the [first review](UnfoldIt_Development_Plan_Review.md). It supports a credible Android demonstration and a monitored pilot for named sources. The most important unresolved question is when a person who has forgotten the paper will actually hear that it needs attention.

I compared the submitted revision with [the specification](../../UnfoldIt_Final/README.md) at commit `05c1b09`. All 20 original features and proposed F21 appear in its coverage table. Coverage means assigned work. No implementation, live detection, independent review or device test has yet established that the features work. Line numbers below refer to the submitted revision.

## Keep these changes

| Prior concern | What revision 2 resolves | Remaining proof |
| --- | --- | --- |
| End-to-end detection | The Two Year Test joins import, source discovery, release, selective repair and restore. | Separate evidence for controlled replay, live operation and recovery. |
| Linker | Unseen text tests start in Phase 1, with explicit no-link and ambiguity outcomes. | Keep development examples separate from final unseen families. |
| Private explanation | Three levels distinguish extraction, explanation and reviewed decisions. | Measure how often an explanation is useful on unfamiliar documents without losing an exception. |
| Private voice | Private Sarvam speech stays disabled until a separate decision and privacy review. | Enforce this on the server as well as the client. Test with synthetic data. |
| Recovery | A recoverable vault design starts in Phase 2. | Define how checkpoint age limits what can be recovered. |
| Evidence | The larger benchmark, paired cases, device study and release decision are restored. | Finalize scoring and the data separation protocol before exposing test material. |

## 1. Amend the Two Year Test

### A. State exactly how the user discovers a change

**Lines 38–54 and 214–220.** A public worker can see that a release changed. The proposed design keeps the relationship between a paper and that release in the private vault. While the vault is locked, the worker cannot tell which person’s sentence is affected. Unlocking the Android screen and opening an authorized UnfoldIt vault are separate events.

Keep the current privacy boundary. Describe the experience as follows.

> UnfoldIt checks supported sources while the app is closed. You can receive a general notice that updates are available. When you unlock UnfoldIt, it checks your saved work and shows which statements may need attention. You do not need to upload the paper again.

If a personalized notification **before the user returns** is essential, add a separate design decision before Phase 2. Specify what limited information is available for background matching, what it reveals and how consent and revocation work. The current plan intentionally offers a weaker notification under lock. Do not weaken the vault silently to change that behavior.

| Acceptance case | Expected result |
| --- | --- |
| Two people follow the same broad public feed. Only A cites the corrected series. Both vaults are locked. | Neither device reveals a case, value or personal impact. A permitted generic hint may reach either device. |
| Both vaults become authorized for evaluation. | A sees one relevant case update. B gets no personal update. Measure generic alerts that led to no relevant change. |
| A never returns, notifications are denied or background execution is suspended. | No promised personal delivery. Catch up on the next authorized session. Expose last successful evaluation and any gap. |
| A stays offline across several publications. | Process missed versions in order. Preserve intermediate reversals in history and group the current action into one review. |
| A’s vault locks midway through evaluation. | Commit a complete checkpoint or retry from the previous one. Keep the personal result out of the public cache. |

Track publisher-to-detection, detection-to-reviewed-release, release-to-device, device-to-authorized-match and match-to-user-review separately. Record cases never unlocked. A median computed only for people who returned will overstate unattended usefulness. Android scheduling is inexact and key access can require authentication. [WorkManager scheduling](https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started/define-work) · [Android Keystore](https://developer.android.com/privacy-and-security/keystore)

### B. Separate replay from real publisher evidence

**Lines 46–54, 135, 205–220 and 311–314.** A live public publisher cannot be instructed to repeat the historical ONS correction, replace a particular attachment on demand or advance its clock. Requiring that on every regression run would make sign-off depend on an unrelated publication schedule.

| Test | What to run | When it counts |
| --- | --- | --- |
| Controlled end-to-end | Use raw publisher files through the real fetcher, parser, reviewer flow, version log and mobile client. Change the same URL, drop a push and advance the clock. No preloaded links or manually inserted events. | Required from Phase 8 on every regression run. Test both correction and later-year branches. |
| Historical publisher replay | Supply archived before-and-after records to the production adapter and use an unfamiliar draft. Record provenance and any reconstructed data. | Required for a reproducible adapter check. A reconstructed earlier file stays labeled synthetic. |
| Live connectivity | Retrieve the actual public source and attachments. Verify source identity, extraction, monitoring coverage, a later recheck and failure handling. | Required for Phase 8. An unchanged source proves successful polling only. |
| Natural change | Observe a real subsequent publication on an enrolled source, verify the captured versions, review and deliver the affected case. Keep a dated record of any staff intervention. | Required before claiming independent live change detection. If nothing changed, record “not yet observed.” Allow unrelated engineering to continue. |

For the simulated two-year gap, expire the normal cursor, rotate the approved release key and migrate the local schema. Test retrieval from a verified snapshot. If history has expired, state which intermediate events cannot be reconstructed. A durable outcome requires an explicit history retention policy. A clock jump alone cannot establish two years of operating reliability. See [watches and sync](../../UnfoldIt_Final/Specification/10_Watches_and_sync.md).

### C. Fix the expected outputs and recovery timeline

**Lines 40–52, 139–154, 164–167 and 232–238.** The draft description omits some passages the expected results depend on. Define a separate starting file and answer key for each branch.

- **Correction case.** Specify two proposed changes, the supervisor value and the comparison with 64%. Refresh support for the majority statement. Preserve the overall figure and a quotation attributing 62% to the earlier edition. Leave the ambiguous fragment unresolved and the unrelated series untouched. The earlier “two changed, two kept” shorthand only accounts for the four original uses.
- **Later-year case.** Include both a historical sentence and one explicitly saying “currently.” Preserve the historical claim. Flag the current one. Test a changed method in a separate variant. Do not infer a trend across incomparable measurements.
- **External file changes.** Move the draft or edit it in a different application while UnfoldIt is closed. Show the saved impact without another upload. Resolve the live file and compare its version before applying a patch. If unavailable, offer a patch list or reconnection. A saved citation is not ongoing write access.

Split restoration by the last durable evidence. “One alert” means one **new case review** for an unseen correction. It does not imply exactly one operating-system notification across all phones.

| Surviving data | Required result |
| --- | --- |
| Backup before correction. Old phone never processed it. | Replay the change once after authorization. Restore the link and queue one review. |
| Old phone accepted or rejected the edit and synced a newer checkpoint. | Restore that decision. No duplicate patch, rejected suggestion or second prompt for the same event. |
| Old phone acted offline and was lost before syncing. | Disclose the recovery cutoff. Reconcile any surviving file or receipt and flag unknown effects. Do not infer an unsynced decision or repeat an external action. |
| An older snapshot predates a deletion already acknowledged by the service. | Apply the newer deletion record before showing restored content. Verify old snapshots cannot revive deleted cases after the purge window. |
| Index-only backup or missing original. | Restore watch state and saved anchors. Require a current file for a native edit. Test a full backup separately. |

These guarantees require tracking the case revision, applied events, decisions, deletion records and last acknowledged backup separately. Confirm recovery on disposable data. See [storage and recovery](../../UnfoldIt_Final/Specification/14_Storage_and_recovery.md).

## 2. Small changes to phase sign-off

| Phase | Amendment to add |
| --- | --- |
| 0 · Compatibility | Replace “pass or a clear reason” with pass, blocked, or optional capability unavailable. A failed encrypted database, share, PDF render or worker test blocks the relevant build. Missing trusted speech may pass only when the documented text fallback works. Include a worker that persists a result after UI exit. |
| 1 and 6 · Linker | Freeze a minimum useful coverage target alongside wrong-link and missed-link rates. A linker that abstains on every input must fail. Require automatic correct links on independently labeled unambiguous inputs and report confirmations separately. |
| 2 · Data protection | Before the first schema migration, distinguish private records from public staging and define what a locked worker can access. Explicitly include receipt history, confirmed and rejected links and patch decisions in the backup schema. |
| 3 · Demo | Cache the test publisher input first, then run the prepared demonstration in airplane mode without a PC. Test the connected publisher separately. A prerecorded answer cannot satisfy the propagation test. |
| 4 · Speech | Create a single operation identity for a paid request. Do not let the generic retry list override one-use consent when the provider may already have processed a clip. Fail to local speech or text on uncertain completion. Verify the disabled route rejects direct requests. Keep raw private text out of durable consent records. |
| 5 · Reading | Score both correctness and coverage by document type and language. Label answerable sections before testing. A reader that declines every section can invent nothing and still fail the product. Treat the ten documents as development examples. |
| 6 · Export | Reconcile the patch-list fallback with the mandatory Word reopen test. If only a patch list ships, record native DOCX export as missing. If export is part of the pilot, make the Word round-trip a blocking check. |
| 7–8 · Live source | Specify who may publish corrections and the maximum review delay acceptable for each source type. Exercise reviewer absence, revoked releases and expired history. An overdue check must look different from a successful check with no change. |
| 9 · External actions | Retain the pre-handoff approval check and user-controlled send. Distinguish a handed-off draft, a reported send and an issuer-confirmed result. |
| 10 · Theft | Test the old device reconnecting after revocation. Use a separate test client or second device. Reinstalling the only phone cannot by itself demonstrate that the old session is refused. |
| 11–13 · Expansion | Declare supported source, language, format and action combinations. Split distribution milestones from internal branch merges. Keep private inference and store publication subject to their own approvals. |
| 14 · Study | Lock the final holdout outside any sample bundle, app package, developer-accessible fixture tree and routine CI logs. A case used for debugging becomes development data. Predeclare the six comparators, safety stops and scoring rules before final collection. |

The final study sizes match the main [chapter 17 design](../../UnfoldIt_Final/Specification/17_Evaluation.md). Preserve 30 families in each of four domains, 40 development and 80 unseen in total. Keep the 24 JSONL regression scenarios separate from the 24 fresh papers. Include paired results, uncertainty by family and all failed or abstained cases. The community study remains conditional on that feature.

## 3. Phase 0 environment check

I found the Android SDK under the user profile’s actual `AppData/Local/Android/Sdk` directory. The earlier review could not confirm it because the environment variable used in the isolated shell pointed elsewhere.

| Item | Observation |
| --- | --- |
| Node | 22.18.0. Expo’s SDK 58 table lists a 22.13.x minimum. |
| Android SDK | Platforms 36 and 36.1 present. Build Tools 37.0.0 present. Platform 37 absent. |
| Native tooling | NDK 27.1.12297006 and CMake 3.22.1 present. Compatibility with the selected project still needs a build. |
| Java | Configured JAVA_HOME does not contain bin/java.exe. Verify or provision a suitable JDK before building. |
| Storage | Approximately 0.54 GiB free on C and 19.3 GiB free on D during inspection. Recheck before setup. Verify the SDK, dependency caches, build outputs and temporary paths, including any remaining writes to C. |

The official SDK 58 table confirms React Native 0.88, compile SDK 37 and target SDK 36. An installed Build Tools package is separate from an Android platform. [Expo SDK 58 reference](https://docs.expo.dev/versions/v58.0.0/)

One wording correction for the private reader. Google permits background batch embeddings on supported devices. Other ML Kit GenAI features are intended for foreground interactions and may be blocked in the background. Keep explanation optional and foreground-dependent. No need to add background embeddings to this plan. [Google ML Kit GenAI](https://developers.google.com/ml-kit/genai)

Sarvam documents prospective retention policies and a zero-retention option for Model APIs. The actual workspace setting remains unverified. The private voice gate stays closed. [Sarvam data retention](https://docs.sarvam.ai/api/platform/data-retention)

## Final decision

Keep revision 2 as the master plan. Add the test definitions above before Phase 1, and choose the locked-vault notification promise before Phase 2. Preserve the user’s phase-by-phase sign-off. The review does not authorize installation, provider calls, release, repository changes to the specification or a GitHub push.
