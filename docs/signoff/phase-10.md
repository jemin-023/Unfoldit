# Phase 10 sign-off

**Status: built, and checked on one phone with two apps standing in for two phones.** vivo V2437, Android 16, 30 December 2026. Build `e291225817-202612302258` of UnfoldIt Test, SHA-256 `7da1acc99cc7017f88dd775f810d5b22006bb554effa7260da87a7eb21c0ee02`. Plan: [phase-10.md](../plans/phase-10.md). Hackathon scope: moderate tests.

## Built

- An encrypted backup that the server cannot read, opened only by its own 32-sign code. Three levels: links only, with the full text, with the original files.
- Coming back on a new phone: deletions first, everything checked before anything is written, the time of the backup is told, no approval stays valid, and each office case asks "did you send something after that?".
- Taking off a lost phone, which needs the code. A choice when two phones changed or deleted the same case. A trial of the code. Turning it off, with or without deleting it on the server.
- A case that came back without its text: the kept sentences are shown, and the same text brings the rest back.
- What takes up space, and one readable file with everything.

## PC checks, all passed on the last code

803 app tests pass, 0 fail, 2 to-do. 158 server tests pass. Types and `check-apk` for both apps pass. 21 of the app tests run the backup against the real server, one of them with a cut before and after every single request. The Two Year Test has a new step 8, "lose the phone", and passes both branches.

## Phone checks

Build `e291225817` unless marked. Rows with * were done with build `5968c3e5c1` or the one before it, and not repeated.

| What | Result |
|---|---|
| Native self-tests, with fixed values that the PC made | 38 of 38 |
| Installed over the Phase 9 app | Old cases kept |
| Turn on, type the code back, trial * | Passed. 26 parts, 0.6 MB. None of 7 marker words was found in the server's file |
| Case deleted after the backup * | Not brought back |
| A code that cannot be one, and a well-formed wrong code | Both named beside the button, nothing brought back |
| Bring 19 cases to the second app * | All back, with the picture of a photographed paper |
| Office question on a restored case * | Asks first. The old approval cannot be used |
| Old phone taken off, then tries to back up * | Refused, and says so |
| Server not reachable * | The last good backup stays shown, with the reason beside it. The next try worked |
| Sign in again on the old phone | Works, 18 of 19 cases matched without a question |
| Case changed on both phones; case deleted on the other phone | Both ask. The second question was still there after a restart of the app |
| Trial of the code | Passed |
| Readable copy | 18 cases, 36 texts, 4 files named as left out. The trial file was removed |
| Hindi | Reads well, nothing is cut off |
| Turn off and delete | The server holds no account, phone or object any more |

## Found and fixed

- On the phone: messages stood out of view on a long page; a phone that was taken off still said "Backup is on"; the code screen could be photographed; a return that failed left pictures behind.
- In a review by another model (Antigravity, read-only), 12 findings. Fixed, each with a test that failed first where the code can run on a PC: a phone took its own unconfirmed backup for another phone's; choices were shown only once; the code of another backup could delete that one; a swapped backup under the same number was accepted when bringing back; a locally deleted case left its picture; a level chosen on one phone made false conflicts on the other; the trial failed after a deleted case was gone from the server; a lost answer while turning on was a dead end; a failed trial was not noted; an unused account gave a server error. Fixed without a test, because they are in screens: a phone that was taken off says so on opening, and a failed export no longer repeats itself.

## Not done

- A real second phone. Two apps on one phone share the hardware.
- Everything with the app lock on: it needs the owner's PIN.
- A missed correction arriving after a return was checked on the PC only (tests and Two Year Test), not on the phone. The same for a "links only" backup and giving its text again.
- Turning off the network in the middle of an upload was done on the PC at every request; on the phone the server was only unreachable from the start.
- The server runs on this PC. It is not on the internet, so the phone needs the cable for a backup.
- The largest font on the backup screen.
- The planned script `phase10-test.mjs`. The phone steps were run one by one with a helper that is not in the repository, so they cannot be repeated with one command.

## Deferred minor points

1. A case that was edited on one phone while the level was changed on the other asks for a choice that was not needed.
2. An upload that was cut off sends some parts again. The leftovers go after a day.
3. If one stored part ever belonged to two deleted cases, it would stay until the account is deleted. No normal use leads there.
4. A lost answer while turning on leaves one extra entry in the list of phones.

## Left on the phone

UnfoldIt Test with demo cases, two fewer than before, and no backup. The second app was removed.
