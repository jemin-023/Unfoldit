# Phase 3 sign-off

**Status: waiting for the user's phone check.** Not merged to `main`, not tagged, not pushed.

## Build

@@BUILD@@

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

@@PC@@

## Proofs on the phone

Self-test app, Redmi Note 14 5G, Android 16, HyperOS 3, 30 December 2026. The pilot app was not opened by any script.

@@PHONE@@

## Failed on the way, and what changed

@@FAILED@@

## Known limits

- **The digest shows only that the files agree with each other.** Who published them is not proven until Phase 7.
- **The network reaches only `127.0.0.1:8765` on the phone,** which is the PC on the USB cable. There is no public server.
- The earlier ONS figure of 62% is known from the correction notice. The earlier edition itself is not archived.
- Event 1 is a real correction, replayed. Events 2 and 3 are made up and labelled.
- After a hand edit, the app asks again more often than strictly needed. That is on purpose.
- A bare number such as "62%" may bring a question after an update, but never a new number.
- If the phone stops the app after a place for a copy was chosen, an empty file can be left there.
- The keyboard, the clipboard, and the place chosen for a copy are outside the app's protection.
- Everything about sending is simulated. The app has no code that can send.

## Not tested

- **The locked app during a save of a copy**, by script. It needs a fingerprint or PIN.
- Whether a cloud service gives the copy back unchanged. If it cannot be read back, the app says "Copy unverified".
- Large text and TalkBack on the new screens. The Hindi was checked by the tests, not read by a second person.
- Other phones and other Android versions.
- The five companion files of the plan were not supplied, so nothing was compared with them. See [phase-03-inputs.md](../reviews/phase-03-inputs.md).
- The Phase 2 phone scripts were adjusted to the new demo, but not run again in full.

## User sign-off

Name and date:

Result:
