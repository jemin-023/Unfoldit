# Phase 14 sign-off

**Status: the rules, the scoring, the guides and the release check are built and tested on a PC. One of ten studies was run. Nothing is released, and the app is not ready to be released.** 31 December 2026. Plan: [phase-14.md](../plans/phase-14.md). Merged on the owner's word. Merging is not a release.

Android only. **Phase 13 (iPhone) was skipped on the owner's word**, because this is for the hackathon: no Swift was written and no iPhone claim is made.

The app itself did not change. No new package from outside, no Kotlin change, no change of the vault.

## 1. Built and tested here

| Part | What it does | How it was tested |
|---|---|---|
| Rules of the ten studies | Sizes, comparators, safety stops and bars, taken from the plan and chapter 17. Where neither names a bar, there is none | Every number against its source. A changed letter breaks the lock |
| Scoring | Works out each study, names whatever is missing, and gives no verdict without all runs. A safety stop beats every average | Published values for the intervals and for kappa, each bar exactly met and just missed, made-up records |
| Cases and holdout | Development and unseen cases share no issuer, template or source. The register holds digests only | Tests, and the Git check finds a sealed file under any name |
| Sheets and guides | Empty sheets in a fair order with hidden letters, and guides for study leader, graders and participants | Tests that every field is explained and every order is used equally often |
| Approvals study | Run on the app's own code after the lock | See below |
| Release check | `node scripts/release-check.ts` says what is met, open or failed. A proof counts only with a name and a day, and for exactly this code or APK. A security reviewer may not be from the team | 11 tests. Today it says "Not ready" |
| Release pages | [Release candidate](../release/release-candidate.md), [security review](../release/security-review.md), [privacy](../release/privacy.md), [public release](../release/public-release.md) | The permissions and addresses in the privacy page are compared with the code |

**The approvals study passed:** 32 cases, nothing opened after a change, nothing opened twice, and all 32 opened exactly once when nothing had changed. It ran on a PC with a stand-in for the mail app, and the cases were written by the same side that wrote the code. It is not independent, and it says nothing about a real mail app.

The rules have one amendment, made before any data of the studies it names: the label of one line in the result.

## PC checks on the last code

- App, core, store, evaluation and script tests: 946 run, 944 pass, 0 fail, 2 to-do (the same two as before; 893 tests then).
- Server tests: 208 pass.
- Types, 336 archived source files, Git check, bundle check of all three builds (it now also proves that nothing of the studies is in the app), Phase 7 server test and the Two Year Test: passed.
- **The Two Year Test failed once** on this day, before any code of this phase, while all other suites ran beside it: a request to the staff page on the PC was cut off ("other side closed"). It has passed every other time, also under heavy load. The cause was not found, and nothing was changed to hide it.

## 2. Built, not tested

| What | Why |
|---|---|
| The lines of the release check about a real APK | No Android tools and no signing file on this computer. The rules behind them are tested with made-up facts |
| A build with `UNFOLDIT_PUBLIC=1` as an APK | The same. Its JavaScript was built and searched, and has no proof screens |
| The guides with real people | Nobody has used them yet |

## 3. Not run, and who it needs

| What | Needs |
|---|---|
| Linking | 24 fresh papers, somebody who marks them first, access to an assistant |
| Whole case, the gate for "better than" | 120 families of documents, people who run the tools, two graders and a third person |
| Missing information, scope, broken chains, explanation | New notices and cases from somebody who does not work on the code |
| Photos | 90 real photos |
| Devices | Three phones, one week |
| Voice | Listeners for English and Hindi |
| Security review | A reviewer who does not work on the code |
| Signed build, clean install, update | The PC with the signing file, and phones |
| Release for everybody | A separate decision of the owner, and everything in [public-release.md](../release/public-release.md) |

The photo study with a community is deferred, because that feature is not pursued.

**So nobody may say that UnfoldIt is better than another tool, or that it was reviewed for security.**

## Phone checks of this phase, all open

Build on the PC with the signing file: `UNFOLDIT_PUBLIC=1 scripts/build-apk.sh pilot --clean`

1. `node scripts/release-check.ts build-output/unfoldit-pilot.apk`. Expected: every line about the APK says "met".
2. Install it on a phone that never had the app, in airplane mode, and open it. Expected: it opens and asks for no permission.
3. Open Settings. Expected: no "Checks for the pilot" and no "Open proof screen".
4. Run the Phase 3 demo in airplane mode. Expected: every step as before.
5. Add a paper, restart the phone, open the app. Expected: the paper is there.
6. Install it over the older app with `adb install -r`, on a phone with at least three cases. Expected: "Success", and all cases, plans and reminders are there. If Android refuses, do not remove the old app.
7. Office question to your own address: approve, change one word, press send. Expected: the mail app stays shut, and the app asks for a new approval.
8. Approve again and press send twice, quickly. Expected: the mail app opens once.
9. The Two Year Test in the self-test app, on the cable. Expected: both branches pass, as in Phase 8.
10. The open checks of the earlier phases, listed in [phase-12.md](phase-12.md).

Write what came out into `docs/release/open-items.json`, also if it failed.

## Deferred minor points

1. The sentence in Settings says that the checks are the only thing that uses the network. In a build with push hints Google also learns that the phone follows our common topic. To be changed before strangers get the app.
2. Closed reports about a public record stay on the server for good. How long they may stay is not decided.
3. The name of a reviewer is compared with the names of the team. A false name would pass. The check helps honest people, it does not stop others.
