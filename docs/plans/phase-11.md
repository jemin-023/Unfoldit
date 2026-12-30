# UnfoldIt Phase 11 · Domain packs

**Baseline** `bd4e55a` on GitHub `main`, the Phase 10 merge. Work on `phase-11`. Build one release candidate, test that build, then push the branch for review and merge into `main`.

The [development plan](../DEVELOPMENT_PLAN.md#phase-11--domain-packs-chapter-16) and [chapter 16](../../UnfoldIt_Final/Specification/16_Domain_packs.md) define the pack scope.

## First milestone · Complete the historical replay

The [Phase 8 sign-off](../signoff/phase-08.md) records a passing controlled Two Year Test and a successful live connection. It leaves historical replay open. The later controlled runs through Phase 10 do not close that gate.

- [ ] Use the archived first edition and corrected ONS article identified in [the fixture inventory](../../packages/fixtures/records/sources.json). Record both URLs, versions and hashes. The [existing adapter tests](../../services/api/tests/test_adapters.py) already read both pages.
- [ ] Obtain a fresh ONS draft and freeze its marks before exposing it to the app or inspecting linker output. Mark the affected claim, distinct uses of the same figure and any uses that require confirmation.
- [ ] Serve both versions under the existing public source identity in a replay. Run the real ONS adapter, the review and publish path, then catch up from the draft on the app. Record automatic links, suggested links, misses, changed and unchanged passages, and whether a second catch-up applies the correction again.
- [ ] Record the result in the sign-off before adding a pack. The replay is a historical check. A future natural change still needs its own observation.

## Second milestone · DU and UGC education

- [ ] Define a pack contract with owner, reviewer, jurisdiction, operation, required inputs, source references and versions, expiry, test references and a disable switch. Declare supported source, language, format and action combinations. Use the labels **reviewed decision**, **comparison only** and **test only**. A pack without both named people ships disabled.
- [ ] Start with historical fixtures for the six education checks. Cover refund eligibility and amount, original certificates, caution money, refund turnaround, advance fees and compulsory prospectus purchase. Keep the exclusions and exact source passages visible. Overlapping DU and UGC scope stays conditional whenever the applicable authority or coverage is unresolved.
- [ ] Keep the three grievance clocks distinct. Exercise the committee's preferred 15 working days, the 15-day appeal from receipt of the decision and the Ombudsperson's 30-day handling example. Record each trigger, calendar and wording. Use historical fixtures until the applicable sources and scope have been reviewed.
- [ ] Verify a worked case with a recorded expected result for each enabled pack, an overlapping-scope case, and an unsupported document with traceable extraction and no verdict. Check the disable switch and expiry on the candidate build.

After education, the development plan orders statistics, research papers and retractions, invoices, forms, contracts, complaints, manuals and recalls. Apply the same pack-specific checks before enabling each one. Phase 6's public-paper linking benchmark remains an open acceptance item and provides no basis to broaden automatic linking.
