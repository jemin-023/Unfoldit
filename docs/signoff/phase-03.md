# Phase 3 sign-off

**Status: signed off by the user on 30 December 2026.**

## Build

| Item | Self-test app | Pilot app |
|---|---|---|
| App ID | `com.unfoldit.app.selftest` | `com.unfoldit.app.pilot` |
| Build ID | `a56c1ec9d5-202612300630` | `773d09a3e5-202612300643` |
| APK SHA-256 | `a903976f5d8b8e279aa9fdbc01c90735ced2e687279539c831afb1027d5f2d19` | `46ff7bda69963a6a3c4de17cad918773409e2af96ffa6cfb540880d8ebb12fc9` |
| Certificate SHA-256 | `61e87509db3af57cada1e6488c51f0be18758652b566f521b31e5bbc8546bd89` | the same key |

The two builds have the same app code. Between them, and after the pilot, only phone scripts and documents changed. Both passed the APK check, which now also reads the network limit from the finished file: plain HTTP is allowed for `127.0.0.1` only, and the fixed address is in the native code.

The pilot was installed over the Phase 2 pilot. Android shows the same first install time and the same data folder. **It was not opened, and event 1 was not loaded into it.**

## What was built

- **A better linker (practice version).** It goes into this phase only. See the score below.
- **Updates arrive from a test publisher** on the PC, over the USB cable. Each page is checked whole: feed, order, event type, release, size, form and digest. A bad page changes nothing.
- **Your own text gets one review**, whether it was saved before the update, saved in Phase 2, or pasted after it. Your Yes and No answers are checked against both the earlier and the corrected edition first.
- **Repair.** Accept or decline one change at a time, undo exactly one, edit by hand, choose between three versions, and save a copy.
- **Question to the office.** An approval is for one exact recipient, text, file, set of papers and case version, for 24 hours. Any change ends it for good.
- **Simulated send.** The attempt is saved first. While nobody knows what happened to it, the same question cannot be approved or sent again.
- **"Try the demo"** makes three labelled cases with their own position in the replay. Made-up updates never reach other cases.

## Practice score, not a test result

| | Result |
|---|---|
| 80 practice drafts, clear uses linked correctly | 353 of 503 |
| Wrong automatic links on them | 0 |
| Unseen rounds 10 and 11, run on older versions | **Failed**: 28 of 42 and 33 of 58 |
| This version on unseen drafts | **Not tested** |

These drafts were used to improve the linker. **It does not pass the Phase 1 bar.** That stays open for Phase 6.

## Tests on the PC

- 325 app, core, store and script tests, the source, bundle and Git checks, typecheck, and 5 API tests: all passed.
- Your ONS paragraph saved before the update, upgraded from cases written by the real Phase 2 code, and pasted after it: one review each, the seven expected results, none after a restart.
- A rejected correction proposes neither 65% nor "above". A later yes opens one review.
- A save that fails at any of eight steps leaves the old version whole.
- Each part of an approval, changed once, ends it with its own reason. An update that waits unread ends it too.

## Proofs on the phone

Self-test app, Redmi Note 14 5G, Android 16, HyperOS 3, 30 December 2026. The pilot app was not opened by any script.

| Check | Result |
|---|---|
| Database, keys, and the Phase 2 sample vault upgraded, with its old receipt and event kept apart | Passed (11 of 11, 21 of 21, 4 cases) |
| **Connected:** own text saved first, no correction shown, update over USB, seven results, second check finds nothing | Passed |
| Publisher cut off: "Unable to check", last good check stays | Passed |
| Accept 65%, warning about both passages, undo, decline, restart, History | Passed |
| Demo: correction, DU 18 December, approve, one letter changed, unknown send, block, restart, "did not arrive", new approval, made-up update ends it | Passed |
| **Disconnected:** update received with review paused, app closed. Then airplane mode on, Wi-Fi off, cable out. A script on the phone opened the app twice and wrote down the screen | Passed on the second run. **Before the cable came out:** one version, no result anywhere on the page. **Alone, 07:04:30 to 07:06:34:** first opening, Updates says "Looked at for this case"; second opening, the seven results. **Afterwards:** History has the text and exactly one review |

The ONS text was put in by a button of the self-test app, not pasted by hand. Pasting is in the user's check.

## Failed on the way, and what changed

- **Three phone checks stopped part way**, because the script lost its place: it did not scroll back up, its swipe was swallowed by a text field, and one tap landed on a tab. The scripts were changed, not the app, and those parts were run again and passed.
- **The first offline run proved nothing, although it looked right.** The test app still had the update from the connected run, so the text had been compared with it before the cable came out. History showed it: one version instead of two. The set-up now clears the test app and checks the whole page and History before the cable comes out.
- **My commits first went onto the local `main` by mistake,** because the command that makes the branch had stopped early. Nothing was pushed. They are on `phase-03` now, and local `main` is back at the signed-off `c9db2ae`.
- In the counted offline run, the first opening landed on Updates and not on the case page, through a stray tap by the script or a touch. So the seven results were seen on the second opening only.
- One set-up was cut short because my own trial script was still running on the phone. It was done again.
- In a test, an approval and an update that arrive together end with "a source changed". That is the safe order, so the test was corrected, not the app.
- The planned web server package was not installed. The publisher uses Python's own server in front of the same API, so nothing was added.

## Known limits

- **The digest shows only that the files agree with each other.** Who published them is not proven until Phase 7.
- **The network reaches only `127.0.0.1:8765` on the phone,** which is the PC on the USB cable. There is no public server.
- The earlier ONS figure of 62% is known from the correction notice. The earlier edition itself is not archived.
- Event 1 is a real correction, replayed. Events 2 and 3 are made up and labelled.
- After a hand edit, the app asks again more often than strictly needed. That is on purpose.
- A bare number such as "62%" may bring a question after an update, but never a new number.
- If the phone stops the app after a place for a copy was chosen, an empty file can be left there.
- The update reaches the phone only while `scripts/publisher.ps1` runs on the PC and the cable is in.
- **A case that is opened in the first moment after the app starts may still show the state before a waiting update.** Opening it again shows the update. Accepting from such a page is refused, never done wrongly.
- The keyboard, the clipboard, and the place chosen for a copy are outside the app's protection.
- Everything about sending is simulated. The app has no code that can send.

## Not tested

- **The locked app during a save of a copy**, by script. It needs a fingerprint or PIN.
- Whether a cloud service gives the copy back unchanged. If it cannot be read back, the app says "Copy unverified".
- Saving a copy, the three-way choice, editing by hand and event 3 on the phone. They were tested on the PC, except Android's own save window.
- DU on 22 December in the new demo, by script.
- Large text and TalkBack on the new screens. The Hindi was checked by the tests, not read by a second person.
- Other phones and other Android versions.
- The five companion files of the plan were not supplied, so nothing was compared with them. See [phase-03-inputs.md](../reviews/phase-03-inputs.md).
- The Phase 2 phone scripts were adjusted to the new demo, but not run again in full.

## User sign-off

Name and date: Tarun Ahuja, 30 December 2026

Result: The 9-step phone check on the pilot app passed, as reported by the user. Given in chat: "Yes, all passed", after being told the practice score, the known limit and what was not tested.
