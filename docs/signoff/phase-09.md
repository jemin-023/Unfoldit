# Phase 9 progress

**Status: stopped on the owner's word on 30 December 2026. Built; phone checks not finished. Not signed off and not merged into `main`.**

Branch `phase-09` (from `main` at `79b631a`), pushed to GitHub. Test phone: vivo V2437, Android 16. Installed build of UnfoldIt Test: SHA-256 `ced351c4a1d04dcb60bef26562ab390b3c92000e7400936605a8dd4fd54d95da`, built from the last code commit (`7f293b7`). Plan: [phase-09.md](../plans/phase-09.md). Hackathon scope: moderate tests.

## Built

The plan of a case, working days and latest start dates, the Plan screen, reminders, opening the user's own email app, dialler and calendar, "Did you send it?", replies, follow-up, and the next step on Home. One review ran; its Critical and Important findings are fixed.

## PC checks, all passed on the last code

769 tests pass, 0 fail, 2 to-do. 146 server tests pass. Types (five projects), Git, 336 source files and bundle checks pass. The Two Year Test passed both branches before the last email fix; it was not rerun after it. `check-apk` passed before the last email fix; rerun it, because the fix added a `<queries>` entry to both manifests.

## Phone checks done

| What | Result |
|---|---|
| Installed over the older app | Old cases kept |
| Native self-tests | Keys 35 of 35, database 11 of 11, files 5 of 5 |
| Plan of the DU case | Next step, latest start marked as an estimate, closed ways, source lines |
| "Open in my email app" | **Was broken** (no email app opened). Fixed. It now reaches Gmail's app-lock screen |
| "Did you send it?" after coming back | Asked, also on Home. "Yes" is stored as "you say you sent it" |
| A source changes after the handoff | Warning on the case. The official date moved; the owner's own day did not, and the screen says why |
| A rejection reply | Label suggested; the sending step is open again |
| Made-up deadline, moved 3 days later | Official date moved; own day stayed |
| Force stop | No reminder stays set; 16 are set again on opening |
| Dialler | Opened; nothing dialled |
| Calendar | The calendar app opened, then asked to switch account. Cancelled, so the new-event screen was not seen |

## Reminders are late on this phone

| Trial | Result |
|---|---|
| App in the background | vivo removes the alarm ("frozen") within seconds. The backup job delivered it 5 minutes late |
| Second trial | About 2 and a half minutes late. The job was held under "Restricted due to: vpt_thermal" |

The notice showed only general words. A reminder can be late by as long as the phone holds jobs back, so it is a help and not a promise. The owner should be told this in the app or the demo.

## Not done

- Reminder with the app swiped away from recents. The first swipe missed (the app stayed in recents), so it says nothing.
- Follow-up on the phone.
- Time zone change.
- Notifications refused.
- The airplane mode Phase 3 demo after the office screen changed (read `scripts/phase3-test.mjs` first: some modes may delete data).
- Hindi and the largest font on the new screens.
- Lock while in the email app.
- Restart, and a reminder on a locked phone (last, because the phone will then ask for its PIN).
- What Gmail shows inside: the app lock hid it. The self-test only proves the attached file is the packed notice, byte for byte.
- Rerun tests, `check-apk` and the Two Year Test; finish this note; merge into `main`; tag.

## Left on the phone

UnfoldIt Test with demo cases, its plan reminders, and at most one "Reminder in 2 minutes" trial. No system setting was changed; the notification permission is allowed. Worth a look: Gmail drafts, for one named "UnfoldIt self-test" or "Question about the Ph.D. admission notice". None was seen being made.

## Decisions taken without the owner, with the cost if wrong

1. Merge after my own tests, without the owner's phone check (the owner asked). A fix lands as a later commit.
2. "Waiting time unknown" shows on both steps of the DU chain. One label too many.
3. The DU plan has a "send the question" step, so a rejection has a step to reopen.
4. Reminder IDs are list positions, not random. The plan's word "random" is not met; they carry nothing.
5. "Did you send it?" also shows on Home and on the case. One card too many.
6. Adding a reply counts as "you say you sent it". A step may be marked done that the owner did not mean.
7. The practice deadline is a made-up step on the DU case's Plan tab, not a separate case. The owner may look for it elsewhere.
8. Small choices with no real cost: type names `PlanStep` and `ReplyLabel`; older drafts read as simulated; approval stays "unresolved" until a handoff is answered; `apk-rules.ts` unchanged.

## Deferred minor points

- "Delete everything" leaves the general reminder sentence in the reminder file.
- The own-step form says "That is not a date." for any missing field.
- The size of an attached notice is found by reading the whole file.
- The late-reminder rules in Kotlin have no unit test.

## The owner's five checks, after the rest is done

1. Extend a deadline: your own day stays.
2. Hand a draft to your own email, then change the source: a warning appears.
3. Come back without sending: the app asks.
4. Add a rejection: the right steps open again.
5. Set "Reminder in 2 minutes", close the app: the reminder arrives, perhaps minutes late.
