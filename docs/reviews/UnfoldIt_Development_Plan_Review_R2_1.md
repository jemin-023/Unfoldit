# UnfoldIt development plan 2.1 — final readiness review

**Decision — adopt revision 2.1 as the master plan.** Keep all 15 phases. Phase 0 is the appropriate next engineering step once authorized. No further rewrite is needed. The remaining details below belong in the relevant phase task lists.

Reviewed the revision 2.1 attachment against revision 2, the [previous findings](UnfoldIt_Development_Plan_Review_R2.md) and the [edition 1.0 specification](../../UnfoldIt_Final/README.md) at commit `05c1b09`. The plan assigns all 20 original features and proposed F21. These are design commitments. No device, application, service or two-year reliability result is certified here.

## What the revision closes

| Previous finding | Resolution in revision 2.1 | What can be claimed |
| --- | --- | --- |
| A locked phone cannot identify the affected private passage | Lines 70–90 and 251–257 distinguish a generic hint from a personal review and separate Phase 8R. | Supported sources can be monitored while the app is closed. The intended first release checks private work on authorized vault access. Personal notification before return remains experimental. |
| A public publisher cannot be made to repeat a correction on demand | Lines 59–68 and 255 separate a controlled run, archived replay, live polling and an observed new publication. | A reproducible end-to-end run can pass before a natural change occurs. Record live detection as unobserved until a real event reaches an affected case. |
| A lost phone may hold the only copy of an offline decision | Lines 80–88 and 269–275 define recovery by the last acknowledged backup, include deletion records and test the revoked device. | Restore synchronized decisions and disclose the cutoff. Never infer acceptance, rejection or dispatch after that point. |
| Tests could pass through blanket refusal or prior exposure | Lines 177, 220, 302–318 require measured coverage, separate development data and a protected final test set. | Report actual thresholds, errors, abstentions and uncertainty after evaluation. |
| Private speech and public speech could share a route | Lines 129–150 and 206–211 require server-side refusal, synthetic tests, explicit consent and a separate release decision. | The proposed launch configuration keeps private Sarvam processing disabled. |

## Put these checks in the phase task lists

### Phases 1, 3, 6 and 8 — keep linked edits consistent

The [ONS correction](https://www.ons.gov.uk/economy/economicoutputandproductivity/publicservicesproductivity/bulletins/timeuseinthepublicsectorgreatbritain/furtheranalysisfebruary2024) revises the supervisor example in section 5 to 65%. Figure 6 retains the aggregate at 62%. The 64% threshold belongs to the test draft. This is a useful real-world test of selective repair.

Line 54 asks the user to accept one edit and reject another. In the correction draft the only two proposed changes depend on each other. Accepting only the value could produce “65%, below our 64% cutoff.” Rejection must not make that contradiction disappear from the case.

| User choice | Required outcome |
| --- | --- |
| Accept both changes | Reopen the copy. Confirm the supervisor value is 65%, the comparison says above 64%, and the overall statistic and earlier-edition quotation survive. |
| Accept only the value | Preserve the user's rejection. Flag the incompatible comparison, show both passages and keep the case unresolved. Do not label the copy fully verified. |
| Accept only the comparison | Detect that the old 62% still conflicts with “above 64%.” Apply the same unresolved state. |
| Reject both | Preserve the original and rejection history. Suppress repeated prompts for that event. Leave the source discrepancy inspectable. |
| Resolve manually or undo | Re-evaluate the actual saved text. Clear the conflict only if the dependencies agree. Recheck on reopening and after restoration. |

Offer one grouped review of dependent changes. Keep individual decisions available. A persistent conflict indicator is separate from asking the user to accept a rejected edit again. Test the simple accept-one/reject-one path on two independent edits as well.

### Phase 8 — assign the right evidence to each branch

Line 255 requires historical replay. Line 57 correctly labels the later-year branch synthetic. Use both branches in controlled tests. For the historical test use genuine archived versions where available. The ONS correction note establishes the prior wording, but a recreated earlier file remains a reconstruction. If a genuine historical pair is unavailable, use another documented archived pair for that check or label the historical check pending. Never report a synthetic pair as historical evidence.

Also test watch enrollment separately for corrections only, later releases only and both. A correction-only watch should not alert on a later measurement. A new-release watch should not authorize rewriting a historically true statement. Record generic hints per user and the fraction that lead to a relevant review. This measures unnecessary interruptions under the locked-vault design.

### Phase 8R — keep the experiment separate

A public series identifier can become sensitive when associated with a particular person. Keep the optional list outside the release configuration until separately approved. Compare it with generic hints using relevant alerts, false interruptions, missed changes, battery cost and exposed information. Verify pause, stop, deletion, account switching and revocation. A match to a series is only a possible update. Confirm the actual group, period and linked passages after vault unlock.

### Phase 10 — state the backup contents precisely

Line 88 groups index-only and missing-original restoration. Name exactly which claim values, citations, evidence excerpts and file references each tier backs up. Restore only that tier. An index-only restore can resume tracking without guaranteeing that every source excerpt or original is present. Show what needs reconnection before editing. See [storage and recovery](../../UnfoldIt_Final/Specification/14_Storage_and_recovery.md).

## Local setup status

At inspection, C had approximately 0.26 GiB free and D had 19.31 GiB. The Android SDK contained platforms 36 and 36.1 and Build Tools 37.0.0. Platform 37 was absent. Expo lists compile SDK 37 for SDK 58. [Expo SDK reference](https://docs.expo.dev/versions/v58.0.0/)

Before a native build, confirm storage headroom and the toolchain. Demonstrate an encrypted database, PDF rendering, Android share intake and persisted background work in a standalone build. Keep offline speech fallback explicit. No files were removed, no dependencies installed and no development phase started during this review.
