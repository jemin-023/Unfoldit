# Phase 12 sign-off

**Status: built and tested on a PC. No phone was connected, so every phone check below is open.** 31 December 2026. Plan: [phase-12.md](../plans/phase-12.md). Merged on the owner's word before the phone checks. Merging is not a release.

No new package, no native change and no change of the vault. No APK was built: this computer has no Android SDK.

## 1. Built and tested here

| Part | What it does | How it was tested |
|---|---|---|
| 12a, ask a paper | One question to a saved paper, answered with its own words and their place on the page. Fixed rules, no model, no network. With an unread part it says "I couldn't verify this in the pages I could read." | 14 tests on made-up pages |
| 12a, dates in order | The dates of a paper and its plan as a line or as a table with the same words | 10 tests, and the words in both languages |
| 12b, status record | One number for each version of a public source, the same on every phone. It never says "current" | 18 shared cases, run by the app's code and by the server's |
| 12b, public page | Page in English and Hindi without scripts or cookies, a copy that runs out after 7 days, and a report that is shown before it is sent | Server tests. The page was not looked at in a real browser |
| 12b, reports | Mail addresses, long numbers and codes are taken out. A person closes each one. A report changes nothing public | Server tests |
| 12b, QR code | Written by our own code | Equal to an independent writer for versions 1 to 10. An independent reader on the PC read real label addresses |
| 12c, gate | A language is offered only after a named speaker approved exactly these words | Tests with a changed word and a missing sentence |
| 12c, Gujarati | Digits in typed lines are read. A scanned Gujarati line stays unread and is never spoken | Tests. A reading trial on the PC is in [languages.md](../languages.md) |
| 12d, Drive | Only picked files, read only. Tells apart changed, moved, renamed, binned, deleted and closed files. Disconnecting ends the access at once | 15 tests against a stand-in, not against Google |
| 12d, assistants | Four read-only questions about public records on 127.0.0.1:8767, only with `serve.py --assistant` | 13 tests, and the official MCP client for Python connected in both forms of the protocol |

New addresses, added after edition 1.0 of the specification: `GET /v1/status/{record}`, `GET /s/{record}`, `GET /s/{record}/copy`, `POST /s/{record}/report` on the public port, and `GET /staff/reports`, `POST /staff/reports/{id}/close` for staff.

## PC checks on the last code

- App, core, store and script tests: 893 run, 891 pass, 0 fail, 2 to-do (the same two as before this phase, 812 tests then).
- Server tests: 206 pass, 158 before this phase.
- Types, 336 archived source files, Git check, bundle check of all three builds, Phase 7 server test and the Two Year Test: passed.
- The bundle check now also proves that Drive is in no build, that draft words can be chosen only in the self-test app, and that a label address goes only into the build it was given to.

## 2. Built, not tested

| What | Why |
|---|---|
| Every new screen: ask, dates, label, table of languages | Needs a phone. The rules behind them are tested, the drawing and touching are not |
| TalkBack, the largest font and Hindi on these screens | Needs a phone and a reader |
| A camera reading the label from a phone's screen or from paper | Needs two phones |
| Android's share window for the link | Needs a phone |
| The label in a real build | Needs a domain with https. Without `UNFOLDIT_STATUS_HOST` the app shows no label |
| The words in Hindi, and the Gujarati draft | Nobody who speaks the language has read them for this phase |
| Drive with a real Google account | Needs an app registered with Google, and Google's own library |
| The page from outside this PC, and in a browser | It has no public address yet |

## 3. Not built

- The way into Drive on Android, and its screen. Google no longer allows custom addresses or loopback for this, so it needs Google's library, which is a new package.
- 1067 sentences in Gujarati, reading Gujarati from pictures, and a Gujarati voice.
- Questions over several papers, a model for questions, wallet passes, hosting, and any remote reading of private papers.

## Phone checks of this phase, all open

1. Open a saved paper, ask "When is the last date?" under "Ask this paper". Expected: the paper's own sentence with page and line. A tap opens that line.
2. Cover part of a page, photograph it and ask about the covered part. Expected: exactly "I couldn't verify this in the pages I could read.", and a button to the unread part.
3. Open the Plan of the same paper. Expected: "Dates in order" with today in its place. "Table" shows the same dates and words.
4. Switch to Hindi, then to the largest font, then turn on TalkBack, and repeat 1 and 3. Expected: nothing is cut off, and every row is read as one sentence.
5. Settings, Language, "What works in which language". Expected: Gujarati stands at "Not yet" or "Partly", and cannot be chosen in the normal app.
6. In the self-test app choose ગુજરાતી. Expected: a note that no speaker has checked it, and English wherever a sentence is missing.
7. After a domain exists and the app is built with it: Updates, a source, "Show the public label". Scan it with another phone. Expected: the status of the source and nothing about you.
8. Keep the copy from that page, set the phone's date 8 days ahead and open it. Expected: "This copy has run out."
9. After Google's sign-in exists: connect Drive, pick one file, disconnect. Expected: the app can no longer open it, and the saved paper stays.
10. The Phase 3 demo with airplane mode on. Expected: every step as before.

## Phone checks still open from earlier phases

- **3:** saving a copy, the three-way choice and editing by hand; whether a cloud service gives a copy back unchanged.
- **4:** another app or a call taking the sound, headphones pulled out, TalkBack and very large text on the Listen bar.
- **5:** a PDF or photo shared from another app; the app lock while a file is chosen or read; a PDF of 40 pages; Android 11 to 15; a real paper in good light.
- **7:** a real Word program with a copy made by the app; confirming an added source.
- **8:** swiping the app away; restart of the phone; autostart on and off; airplane mode.
- **9:** lock while in the mail app; restart, and a reminder on a locked phone; what Gmail shows inside; the calendar's new event; and the owner's checks of the plan.
- **10:** a real second phone; everything with the app lock on; a missed correction after a return; a "links only" backup; the network off during an upload; the largest font on the backup screen.
- **11:** the ONS replay with the real vault open. The self-test vault reported an error on opening.

## Still open in Phase 11

It is in `main`. The education pack ships off because it has no named owner and reviewer, its switch is not in the app, no pack has a release candidate, and there is no sign-off file. Phase 12 changed none of this.

## Deferred minor points

1. A question in quite different words than the paper finds nothing. The app then says so and shows what is near.
2. A name in a report cannot be found by a rule. The page asks the sender to look before sending.
3. The label shows names of groups from the source in English, also in Hindi.
