# Phase 7 sign-off (with Phase 5 and Phase 6 merged)

**Status: works on the test phone, not yet signed off by the user, not merged to `main`.** vivo V2437, Android 16, 30 December 2026. Self-test app with public and made-up papers only. Hackathon scope: moderate tests.

## Seen working on the phone
| What | Result |
|---|---|
| Upgrade from the Phase 7 build without Phase 6 | All saved cases still open (database version 5) |
| Signed update list over the USB cable | Fetched, verified in Kotlin, compared with the cases |
| **Signed list over mobile data** | Wi-Fi off, cable forwarding removed, through a temporary Cloudflare tunnel: worked, and the state of the sources arrived |
| Tunnel closed | "Unable to check". The last good result stayed |
| Watching a source | Offered from the link, started and stopped by a tap. An unknown paper says "Monitoring unavailable" |
| A made-up notice changed at its source | Proposed, written, approved by a second account, published, received, and the demo case moved to 23 December |
| Word file (Phase 6) | Opened, 6 figures linked, the unrelated 62% not linked, one change accepted, copy saved. On the PC: only `word/document.xml` differs, by one tracked change of UnfoldIt, and the earlier tracked change of another author stayed. The original is unchanged |
| Promise and contract (Phase 6) | 1 agrees, 1 differs, 1 exception, 1 not mentioned |

PC: 637 JavaScript and 123 server tests pass, and types, source hashes, Git and bundle checks.

## The live run
30 December 2026, 10:44 to 10:45 UTC, by hand. ONS article, ONS dataset and DU admissions all answered, nothing to review. This proves only that checking works. **A natural change was not yet observed.** The dataset and DU pages were asked twice, because `worker check` also runs what else is due.

In the two-person review both accounts were used by one tester. For real use they must be two people.

## Found and fixed
- A notice newer than the packaged pages counted as "not yet known", so a truly new date never changed the answer.
- After a good check the Updates screen still said that no source had been checked.

## How the phases were joined
- The Phase 6 database step now comes last (pages, watches, Office files). Phase 6 alone used version 3 for its own step. **A phone that ran a Phase 6 build must have that app removed before this one is installed**, or its vault will not open. That deletes its cases, so export first what is needed.
- An Office file has its own column, `office_file_id`. `file_id` names a page picture.

## Open
- **Phase 6 linking bar not met.** Real public papers: 0 of 10 clear figures linked, and 1 wrong automatic link (a newer edition was quoted than the one we hold). The sources of that test are not in the app. The rule behind it ("It fits one source this draft names elsewhere") was not changed, because the test set is used up and a fix needs a fresh one.
- **DU updates reach demo cases only.** `moveNotice` skips a case without a demo, so a real public DU notice changes no private DU case.
- PDF papers cannot be compared yet, and Excel and PowerPoint give a list of changes, not a copy.
- The tunnel address is new at each start, and it can take some minutes until it is found. The app must be built for it: `UNFOLDIT_FEED_HOST=https://… scripts/build-apk.sh selftest`. Start it well before the presentation and leave it running.
- Not tested: the pilot app, a real Word program with a copy made in this merged build, Android 11 to 15, and confirming an added source on the phone.
