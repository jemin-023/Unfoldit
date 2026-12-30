# Phase 4 sign-off: voice explanation (F21)

**Status: signed off by the user on 30 December 2026.**

## Four separate results

| | Result |
|---|---|
| **Public recordings** | **Ready.** 48 entries approved by the user: 40 for the clear pages, 2 for the covered page, 6 for the update notes. 34 sound files, 2.7 MB |
| **Private voice, Hindi** | **Approved for this phone only**, with `hi-in-x-hia-local` |
| **Private voice, English** | **Approved for this phone only**, with `en-in-x-ena-local` |
| **Text fallback** | **Ready.** Every line is always on the screen. If anything about the voice changes, private lines are text only |

## Decisions of the user, 30 December 2026

- **Amendment to the master plan:** "Yes, I accept it". In Phase 4 only this PC calls Sarvam, so the ₹50 ceiling had to exist first. Identity and per-device limits are required before any phone can cause a paid call.
- **Model APIs set to "No retention":** "Yes, it is set". Claude did not see the setting.
- **Voices:** `shubh_en_numbers` and `shubh_hi_customer`, model `bulbul:v4-flash`.
- **Recordings:** "All 48 right, approve". **This was given in chat.** The page had saved none of the presses, most likely because its server had been restarted while an older tab was open. Ten of the 48 may have been heard only as samples, with the same words and the same sound file. The page now warns loudly when a press is not saved.

## Money

₹12.41 of ₹50 counted, with 18% GST: 24 samples and 28 lines. Six lines were identical to samples and were not bought again. No attempt failed or was unclear. This is my own count; what Sarvam charged is on your account page. The list is `services/api/spend/ledger.jsonl`.

## The phone voice test

Redmi Note 14 5G, Android 16, HyperOS 3, Google's speech app `20261123.02`. The full record is [phase-04-voice-traffic.json](phase-04-voice-traffic.json). Only made-up lines were spoken.

| Step | Added for the speech app |
|---|---|
| Control: 3 lines in an online voice | 46,945 bytes received, 5,938 sent. First seen after 3.4 seconds |
| Quiet, 2 minutes | 0 |
| 12 English and 12 Hindi lines, phone online | 0 |
| 12 English and 12 Hindi lines, airplane mode | 0 |
| Back online, 10 minutes | 0 |
| Second control | 63,137 received, 9,223 sent |

**What it does not prove:** that nothing is ever sent later, or that another Google app on the phone sends nothing on its behalf. Only the speech app's own traffic was counted.

## What is different from the plan

- **The planned way of checking the speech app does not work on this phone.** Android 16 connects to it in its own system service, where the app cannot watch. The replacement: Google's app must be the **only** speech app on the phone, with the tested version and signature. This is checked before connecting, after connecting and before every line. It was tested with a real second speech app inside the test app. That one was refused at the start, while connected and after a reconnect, and was given 0 lines. If you ever install another speech app, private lines go back to text.
- **Pause works the same for both voices:** Play starts the same line again.
- The line that is heard is also shown beside the controls, because in a long list it can be out of sight.

## Tests

- **PC, full set:** 373 app, core, store and script tests, source, bundle and Git checks, typecheck, 43 server tests: passed.
- **The real key** is in none of the tracked files, the new commits, the finished apps, the spending list or the build logs I could read.
- **Both apps** contain the 34 approved sounds with their exact bytes, and no address of Sarvam, no key name and no private route.

### Scripted run on the phone, with the self-test app

| Check | Result |
|---|---|
| Clear page, both languages: Android noted 8 of 8 sounds, right lines in order, silent on leaving and after coming back, pause, next, close | Passed |
| Covered page: no date and no percentage in the answer, only the one covered recording, also when switched from the clear page while its recording was being prepared | Passed |
| ONS update note, both languages | Passed |
| 18 December with the phone voice, both languages: 7 of 7 lines, 50% with 10 December, 100% with 20 December, silent on leaving | Passed |
| Own text: phone voice offered, Sarvam not | Passed |
| UnfoldIt's own traffic while listening to the page and the case | None |
| Phase 3 offline demo again: airplane mode, Wi-Fi off, PC publisher stopped | The seven results and exactly one review. **The cable stayed in this time**, so the script's own check "no cable" failed. In Phase 3 it was out |

## Failed on the way, and what changed

- The first voice test said "nothing seen" wrongly: my reader stopped at a row with a negative number in Android's list. Now a list that it cannot read fully is "inconclusive".
- Android did not know that a recording was playing, although it could be heard. Fixed in the player.
- The first scripted run failed on 4 checks because the script read the screen too slowly. It now also counts the sounds that Android noted.
- Three server tests failed after the approval, because they used the real recordings folder. The spending guard had stopped them, as it should. The tests now have their own folder.
- An old test said that the private route must not exist. The plan now says that it exists and always answers "disabled", so the test checks that.

## Known limits

- The approval ends with any update of Android or of Google's speech app. The app then says "not verified" until the voice is tested again.
- Whether the **voice data** itself changed cannot be seen.
- Numbers, dates and money are said only in forms the app is sure of. Lines with web addresses, ranges such as "5-10" or codes such as "A4" are shown and not spoken.
- Private Sarvam voice is built on the server, tested with a stand-in and switched off. The app has no button for it.
- Android older than 9 has no sound, only text.
- Rights in the DU and ONS material itself stay open for Phase 14.

## Not tested

- **Locking the phone while it speaks**, pulling out headphones, a call or another app taking the sound: only on the PC, with a stand-in. Locking is in your check.
- TalkBack and very large text on the Listen bar.
- Other phones and other Android versions.
- A second listener for the Hindi.
- The companion files of the plan were not supplied. See [phase-04-inputs.md](../reviews/phase-04-inputs.md).

## Builds

| Item | Self-test app | Pilot app |
|---|---|---|
| Build ID | `367bf36c0b-202612301404` | `f6c7a11b86-202612301411` |
| APK SHA-256 | `5953b4f5d5faeba956a29e7d7fcc715ab3b43096d3629e1a62753c1ec4e1f664` | `b7d7bd273e7b5d122b6e7798cf53f8333fad3c625baeda5f5684607c790e03fb` |

Both have the same app code: the self-test app was built just before that code was committed as `f6c7a11`. After the pilot, only tests and documents changed. The pilot was installed over the Phase 3 pilot. Android shows the same first install time (29 December, 22:46:24) and the same data folder. It was not opened.

## Your phone check

Airplane mode on, sound on. Use the app **UnfoldIt** (not "UnfoldIt Test").

| | Do | You should get |
|---|---|---|
| 1 | Open a DU case, Evidence, the notice of 15 December. Press Listen, Play. Then Hindi | "Approved recording". You hear 8 lines and the right one is marked |
| 2 | The DU case for 18 December, Answer, Listen, in both languages | "Phone voice". 50% goes with 10 December, 100% with 20 December |
| 3 | A case with your own paragraph, Evidence, Listen | The phone voice reads it. Sarvam is never offered |
| 4 | Pause, next, previous, speed | Each works. Play after a pause starts the same line again |
| 5 | Lock the phone while it speaks, then unlock | Silence at once, and it stays silent |
| 6 | Open another app while it speaks | It stops |
| 7 | Updates, the ONS update, Listen, both languages. If it is not there, use "Try the demo" and load the next update | 62% corrected to 65% |
| 8 | Add the DU example with the covered page. Listen on Answer and on the page | Never a date or a percentage |

If the phone voice says "not verified", the phone or its speech app was updated since the test. The text staying is then the correct result.

## User sign-off

Name and date: Tarun Ahuja, 30 December 2026

Result: The 8-step phone check on the pilot app passed, as reported by the user. Given in chat: "All 8 passed", after being told the four results, the known limits and what was not tested.
