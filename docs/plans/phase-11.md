# UnfoldIt Phase 11 · Domain packs

**Baseline** `bd4e55a` on GitHub `main`, the Phase 10 merge. Work on `phase-11`. Build one release candidate, test that build, then push the branch for review and merge into `main`.

The [development plan](../DEVELOPMENT_PLAN.md#phase-11--domain-packs-chapter-16) and [chapter 16](../../UnfoldIt_Final/Specification/16_Domain_packs.md) define the pack scope.

## First milestone · Complete the historical replay

The [Phase 8 sign-off](../signoff/phase-08.md) records a passing controlled Two Year Test and a successful live connection. It leaves historical replay open. The later controlled runs through Phase 10 do not close that gate.

- [x] Verify the archived first edition and corrected ONS article against [the fixture inventory](../../packages/fixtures/records/sources.json).
- [x] Freeze a [fresh draft and expected results](../../packages/fixtures/drafts/historical/ons-brief.json) before running the linker. The draft and marks were authored for this replay and committed together as `c11a1a5`.
- [x] Replay both versions under the real ONS source identity through the ONS adapter, staff review, publisher and mobile update code. The API used saved responses for the ONS addresses and temporary staff accounts. The mobile code used its PC test vault.
- [x] Verify the correction flow on the PC with the [second draft](../../packages/fixtures/drafts/historical/ons-committee-brief.json), frozen at `b612948`. Confirm the supervisors evidence and accept the correction. Only the marked 62% changes to 65%.
- [x] Confirm the Android correction flow in a separate encrypted database. The test APK used the packaged ONS event, while the PC replay covered the archive and real signed publisher.

### Original replay result

Run from the repository root with `uv run --project services/api pytest -c services/api/pyproject.toml -s services/api/tests/ons_replay.py`. Install the locked workspace dependencies first. The test checks both source hashes and prints the result for each mark. A successful test run verifies delivery and safe handling, while the table records linking misses.

| Draft passage | Observed result |
| --- | --- |
| Supervisors, section 5 | Asked for confirmation and suggested the all-worker figure. Missed the required 62% → 65% correction. |
| All workers, Figure 6 | Automatically linked the correct 62% figure and kept it. |
| What the October edition printed | Kept 62%, but asked for confirmation against the all-worker figure. |
| Unspecified group | Asked for confirmation, as expected. The suggestion was the all-worker figure. |
| Made-up workshop poll | Left untouched. |

The real publisher delivered one signed correction on the first catch-up. The second catch-up added no event or case revision. No draft text was changed. The run exercised the mobile update code on the PC, so the Android phone check remains open.

### Follow-up replay

The candidate ranker now puts matches from the contextual linker ahead of candidates that only share a number. A link confirmation can use the evidence version from a received correction, including a second release on the same date. The contextual linker's rules for automatic links stay as recorded in the Phase 6 benchmark.

On both drafts, the app asked for confirmation and offered the correct supervisors evidence first. Confirming the link offered 65%, and accepting it changed exactly that figure. The other figures stayed as written. The fresh draft's unlabelled group stayed unresolved, and the signed correction was taken in only once. The PC run used isolated server and vault data.

The signed UnfoldIt Test APK for `b032eb3`, build `b032eb3092-202612310037`, passed the APK check and installed over the existing test app. Android reported a successful cold launch. After the user unlocked Android, the app reported that the saved data or its key did not fit. The in-app retry returned the same message. The cause is unverified, and the existing test vault was left in place. The on-device replay remains open.

The related suites passed 86 JavaScript tests and 34 API tests. A separate full API run on Windows passed 152 tests and failed six existing checks for file mode handling and subprocess home-directory lookup.

## Shared pack contract

- [x] Define the [shared pack contract and selector](../../packages/core/src/domain-packs.ts). A pack declares its owner, reviewer, jurisdiction, operation, required inputs, exact source versions, expiry, test references, and switch. Each coverage row declares a source version, language, format, and action together.
- [x] Test the selector with made-up metadata. Disabled, expired and unreviewed packs are unavailable. Comparison-only packs cannot give a decision, and test-only packs require a self-test caller. Missing facts and overlapping matches yield no selected pack.

## First pack · DU and UGC education

- [ ] Wire the selector into the app with an approved pack catalog after the historical replay acceptance gate is closed.
- [x] Implement the six historical education comparisons in the self-test app. The refund case uses the stored Ph.D. notices and both DU and UGC alternatives. It preserves notice roles, deposit and deduction evidence separately. The other five comparisons use explicit example clauses and receipts.
- [x] Keep the three grievance clocks distinct. The committee uses the example working-day calendar, the appeal starts when the student receives the decision, and Ombudsperson handling starts at its own receipt. Missing triggers stay unresolved.
- [x] Verify the six worked cases, unresolved DU/UGC overlap and the unsupported-document fallback on the signed test APK. Exercise the disabled pack in the app and its expiry in selector tests.
- [ ] Verify a release candidate for each pack selected for enablement once its owner, reviewer and coverage are approved.

The self-test app includes **Run Phase 11 checks** in Settings and on the test app's vault-error screen. The education examples use bundled fixtures. The ONS phone check uses a separate encrypted database and the packaged correction. The PC replay covers the real archive-to-signed-publisher path. The education pack catalog entry is disabled pending named ownership and review.

The signed build `d4f003baa1-202612310054` passed the APK check and the isolated Android checks. The phone showed the expected conditional refund schedules, recorded all six examples and three grievance clocks, and withheld a verdict on the unsupported manual. The ONS check received one event, applied only the 62% → 65% supervisors correction after confirmation, and found nothing on repeat. The existing test vault still reports an opening error and was left in place.

The candidate passed 810 JavaScript tests, with two existing TODOs, along with TypeScript, source hashes, the Git check and Android bundle isolation checks.

After education, the development plan orders statistics, research papers and retractions, invoices, forms, contracts, complaints, manuals and recalls. Apply the same pack-specific checks before enabling each one. Phase 6's public-paper linking benchmark remains an open acceptance item and provides no basis to broaden automatic linking.
