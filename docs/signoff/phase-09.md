# Phase 9 sign-off

**Status: built and checked on the test phone. Three checks need the owner's finger or PIN and are listed below.** vivo V2437, Android 16, 30 December 2026. Build `07b251fa06-202612302209` of UnfoldIt Test, SHA-256 `aec859b0f9bb91f2c20c564cd5f43bca87b4d2cf3aa4f58d732c400dd2aa8fa8`. Plan: [phase-09.md](../plans/phase-09.md). Hackathon scope: moderate tests.

## Built

The plan of a case, working days and latest start dates, the Plan screen, reminders, opening the user's own email app, dialler and calendar, "Did you send it?", replies, follow-up, and the next step on Home. One review ran; its Critical and Important findings are fixed.

## PC checks, all passed on the last code

771 app tests pass, 0 fail, 2 to-do. 146 server tests pass. Types, Git, 336 source files, bundle checks and `check-apk` pass. The Two Year Test passes both branches.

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
| Hindi, and the largest font | Home, case and Plan read well, nothing is cut off |
| Font size changed while the app was open | **Was broken**: Home stayed empty with "This could not be done". Fixed and tried again |
| Follow-up | One polite reminder, marked as a follow-up, no address filled in |
| Time zone changed to Tokyo and back | The reminders were set again, still 9:00 on the phone's own clock |
| Notifications refused | The Plan says that it cannot remind, and shows the dates |
| Phase 3 demo without any network for the app | All steps passed |

## Reminders can be late on this phone

| Trial | Result |
|---|---|
| App in the background | vivo removes the alarm ("frozen") within seconds. The backup job delivered it 5 minutes late |
| Second trial | About 2 and a half minutes late. The job was held under "Restricted due to: vpt_thermal" |
| Third trial, app in the background | On the minute |
| App removed from the recent apps, process gone | 1 minute 49 seconds late |

The notice showed only general words. A reminder can be late by as long as the phone holds jobs back, so it is a help and not a promise. The owner should be told this in the app or the demo.

## Found and fixed while finishing

Android makes the screen again when the font size changes, while the app's code keeps running. The vault was then opened a second time beside the first, and the two blocked each other. With the app lock on, the first one also stayed open behind the locked screen. Now it is opened once, and an open vault with a lock is locked.

## Not done

These need the owner's finger or PIN:
- Lock while in the email app.
- A restart of the phone, and a reminder on a locked phone.

Also not seen: what Gmail shows inside, because its own app lock hid it. The self-test proves only that the attached file is the packed notice, byte for byte. The network was cut for the app alone and not with airplane mode, because the phone's hotspot was on.

## Left on the phone

UnfoldIt Test with demo cases and its plan reminders. Font size, time zone and the notification permission were changed for the trials and put back. Worth a look: Gmail drafts, for one named "UnfoldIt self-test" or "Question about the Ph.D. admission notice". None was seen being made.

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
