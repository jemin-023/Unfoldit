# Phase 1 sign-off

**Status: signed off by the user on 30 December 2026, with the unseen test recorded as failed and its bar moved to Phase 6.**

## Build

| Item | Self-test app | Pilot app |
|---|---|---|
| App ID | `com.unfoldit.app.selftest` | `com.unfoldit.app.pilot` |
| Source commit | `cb4cf2be3d` | `cb4cf2be3d` |
| Build ID | `cb4cf2be3d-202612300326` | `cb4cf2be3d-202612300328` |
| APK SHA-256 | `d29f863dc6b92c21153cf8c3da79fd685ea634727c7377932ec984b3b185e854` | `a4635c0a1c5e72f3302b9516c685bde0ee9a63927456cce19c3cda694efbc422` |
| Certificate SHA-256 | `61e87509db3af57cada1e6488c51f0be18758652b566f521b31e5bbc8546bd89` | the same |

The pilot app was built after removing all installed packages and installing again from the lock files. On that source, typecheck, 174 JavaScript tests, 2 API tests, the 336 file source check, the Git check, the public bundle check and both APK checks passed.

## What was built

- **DU withdrawal:** the saved notices drive the answer. All 47 dates from 25 November to 10 January match the worked example. Moving only the extended cutoff to 21 December changes exactly two dates: **21 December** becomes 50% / 100% and **5 January** becomes 0% / 50%, and both now ask about coverage.
- **ONS correction, from plain text:**

| Passage | Result |
|---|---|
| "Supervisors rated **62%** of staff management time as very important" | Change to 65% |
| "That is **below** our 64% cutoff" | Change to "above". The 64% stays yours |
| "It is still **a majority**" | Same words, new evidence |
| "Overall, **62%** of staff management time" | Kept |
| "The October 2024 release printed “… 62% …”" | Kept, with its words, edition and old reference |
| A lone "**62%**" | Question for you |
| "**62%** of its librarians", from another survey | Untouched |

- **Suggest and confirm:** when the linker is not sure, the check screen asks "Is it this figure?". "Yes" links it, "No" offers the next one.
- **Controller contract:** states and refusals only. Nothing is sent.

## Unseen test: failed

The bar was fixed before the first round and was never changed. Every round was run once, and every report is kept beside this file.

| Round | Wrong links (0) | Clear uses linked (at least 70%) | Linked, or right figure offered first |
|---|---|---|---|
| 1 | 0 of 111 | 19 of 60 (31%) | 49 of 60 (81%) |
| 3 | 1 of 109 | 8 of 71 (11%) | 57 of 71 (80%) |
| 4 | 3 of 102 | 20 of 27 (74%) | 24 of 27 (88%) |
| 5 | 0 of 92 | 15 of 49 (30%) | 39 of 49 (79%) |
| 6 | 0 of 95 | 40 of 59 (67%) | 51 of 59 (86%) |
| 7 | 0 of 87 | 28 of 53 (52%) | 42 of 53 (79%) |
| 8 | 0 of 87 | 15 of 45 (33%) | 33 of 45 (73%) |
| 9 | 0 of 86 | 18 of 39 (46%) | 33 of 39 (84%) |
| All | 4 of 769 | 163 of 403 (40%) | 328 of 403 (81%) |

- **The linker in this build is the one tested in round 9**, frozen at `4a36b588b5`. Its files have not changed since. Its own result is the round 9 row; the "All" row mixes earlier versions.
- Rounds 1, 3, 4 and 5 also missed other parts of the bar; see their reports. Round 2 was discarded before it was marked, because its writer had been shown the round 1 answers.
- **The last column was not part of the bar.** It was worked out afterwards from the saved reports (`scripts/suggestions.ts`), once the bar had failed.
- **Decision by the user, 30 December 2026:** the app suggests and the user confirms. The 70% bar moves to Phase 6.

## Weaknesses of that test

- **No person marked rounds 7 to 9.** Three AIs voted. Round 1 was marked by one unnamed AI, rounds 3 and 4 by ChatGPT, rounds 5 and 6 by two AIs with the user deciding the differences, and the user later said those marks may be wrong. Details in [phase-01-unseen-notes.md](phase-01-unseen-notes.md).
- Markers did not always agree on what counts as naming a group or a source. That affects the scores in both directions.
- Seven of the eight sources are made up, and the linker's author wrote them. Drafts were unseen, sources were not.
- After each failed round the linker was changed using that round's drafts, so no earlier round says anything about today's version.

## Proofs on the phone

Self-test app, run by script in airplane mode on a Redmi Note 14 5G, 30 December 2026.

| Check | Result |
|---|---|
| 18 and 22 December, 5 January, the made-up cutoff on and off, "I don't know" | Pass |
| ONS correction counts | Pass |
| "Is it this figure?" and "Yes" | Pass |
| Pasted text gone after closing, from the screen, the app's own files and the phone log | Pass |
| Four tabs and the Phase 0 proof screen still open | Pass |

## Not tested, or known limits

- The keyboard's own memory, the clipboard history and the recent-apps picture cannot be seen by a script.
- The confirm step was tested by script and by unit tests. How well people judge the suggestions was not measured.
- A sentence with no source of its own can be linked when the draft names the source elsewhere and only one source fits completely. The plan's line "no source named is at most not sure" is read as "named nowhere in the draft".
- Comparisons made only in words, such as "cycling has grown", are shown as "not sure" and never linked.
- A mainly Hindi sentence is answered with "not supported yet".
- The former ONS figure of 62% is known only from the correction notice. The earlier edition is not archived.
- DU amounts are a test example with stated assumptions, not refund advice.
- One phone model was tested.

## Phone check by the user

Airplane mode on, open UnfoldIt, then Settings, Engine check.

1. **18 December:** "50% or 100%", and it asks about official coverage. A department name changes nothing. "I don't know" keeps both answers.
2. **22 December:** 50%, no question.
3. **5 January:** 0%, no question. Made-up date on: "0% or 50%" and it asks. Off: 0% again.
4. **ONS correction:** 2 changes, 1 with new evidence, 2 kept, 1 question, 1 untouched, each with a reason.
5. **Your own paragraph:** each number shows a link, "not sure" or "no link", with a reason. When it asks "Is it this figure?", try Yes and No. Close the app completely and reopen it: the text is gone.

## User sign-off

Name and date: Tarun Ahuja, 30 December 2026

Result: Phone check on the pilot app passed, as reported by the user. Given in chat: "Yes, passed", after being told that the 70% test had failed in all eight rounds and that AIs marked the last three.
