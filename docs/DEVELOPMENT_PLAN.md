# UnfoldIt development plan (revision 2.1)

## Context

The specification in `UnfoldIt_Final/` (20 chapters; the PDF has the same content) is complete, but no app code exists. This plan builds all of it in 15 phases (0 to 14) and adds the missing feature, **voice explanation using Sarvam**. Revision 2 applied your first review. Revision 2.1 adds the acceptance criteria from `UnfoldIt_Development_Plan_Review_R2.md`; the 15 phases are unchanged.

**Your decisions**
- Build everything. No time limit, so phases follow risk and dependency.
- You check each phase on your own Android phone, then it goes to GitHub, then the next phase starts.
- Voice for private documents: phone voice by default. Sarvam asks each time, and following your review it also stays **switched off** until its privacy checks pass and you accept the change to chapters 7 and 13.

**What must be proven above all:** a paper saved once is still watched, matched and correctly repaired two years later, without uploading it again. That is the Two Year Test below. Phases can pass alone and the product can still fail, so this test decides.

**This is the master plan.** Each phase starts with its own task list in `docs/plans/phase-NN.md` (files, signatures, tests), then is built test-first.

## What changed from revision 1

| Review point | Change |
|---|---|
| Main differentiator not guaranteed | Two Year Test added, built up through Phases 1, 3, 6, 7, required in 8, repeated in 10 |
| Private documents understood too narrowly | Three levels of understanding, replacing "dates and amounts only" (Phase 5) |
| Private Sarvam voice conflicts with privacy | Separate release decision, off by default. The contradictory privacy test is fixed |
| Recovery designed too late | Recoverable vault key from the first database (Phase 2). Phase 10 only adds the backup features |
| Evaluation cut short | All chapter 17 studies and thresholds restored (Phase 14) |
| Linker tested only on known cases | Unseen drafts from Phase 1, with "no link" as a valid answer |
| Smaller gaps | Controller states, background rules, staff roles, format safety, handoff limits, resource limits, public release milestone |
| Second review | What a locked phone can tell the user, four kinds of Two Year evidence, recovery by last backup, stricter sign-off per phase |

## How every phase ends

1. I build on branch `phase-NN`, run all automated tests, and install a **standalone** build on your phone.
2. I give you the phone check with expected results, and list anything failed or not tested.
3. You check. Problems are fixed in the same phase. `docs/signoff/phase-NN.md` records build ID, test results, phone model and your sign-off.
4. **Only after you say it passes:** merge to `main`, tag `phase-NN`, push to GitHub. Phases 12a to 12d have their own branches and tags.
5. The offline demo from Phase 3 must keep working in every later phase.

Your check does not replace automated tests, other devices, a security review or the measured comparison. All are needed before release.

## The Two Year Test

**Two starting files, each with its own answer key, neither marked up:**
- **Correction draft:** supervisor 62%, overall 62%, a comparison with 64%, a majority statement, a quotation of what the earlier edition printed, a citation, one unlabelled fragment and one unrelated series.
- **Later-year draft:** one historical sentence and one saying "currently". A separate variant changes the survey method.

| Step | Must happen |
|---|---|
| 1. Import once | Links are found, not preloaded. Automatic, confirmed, rejected and "not sure" are counted separately |
| 2. Watch | The citation resolves to publisher, series and region. The user picks corrections, new releases or both. If it cannot resolve: "monitoring unavailable" |
| 3. Forget | App closed, one push dropped, test clock moved two years. The publisher changes an attachment at the same address. Nobody inserts an event by hand |
| 4. Detect | The service fetches and verifies the new version, keeps the old one, and names the changed group, period, denominator and method |
| 5. Catch up | Private data stays closed while locked. After unlock, missed events apply in order with one update. Replaying them adds nothing |
| 6A. Same figure corrected | **Two proposed changes:** supervisors 65%, and the 64% comparison. **New evidence, same words:** majority. **Kept:** overall 62% and the quotation. **Asks:** the fragment. **Untouched:** the unrelated series |
| 6B. New year published | The 2024 statement stays. Only "currently" wording is flagged. A changed method blocks any trend claim |
| 7. Decide | One edit accepted into a copy, reopened, protected text unchanged. One rejected, and it does not return without new evidence. If the draft was moved or edited elsewhere, its version is checked first; otherwise the app offers a patch list or reconnection |
| 8. Lose the phone | Result follows the last backup, see the recovery table below. No old approval survives and the old phone cannot sync |

6A uses the real ONS correction. 6B is synthetic and labelled so. The existing `reports/UnfoldIt_Global_Lab/replay.py` is typed in by hand, so porting it proves only the arithmetic.

**Four kinds of evidence, never mixed**

| Test | What it proves | When needed |
|---|---|---|
| Controlled publisher | The whole chain, from raw files through fetch, review and phone. Also with an expired cursor, a changed signing key and an upgraded database | Every run from Phase 8 |
| Historical replay | The real adapter handles archived before and after files on an unfamiliar draft. Rebuilt files are labelled synthetic | Phase 8 |
| Live connection | The real source can be read, rechecked, and its failures shown. **An unchanged page proves polling only** | Phase 8 |
| Natural change | A real new publication is detected and delivered, with staff help recorded | Before we ever claim live change detection. Until then: "not yet observed". Other work continues |

A clock jump does not prove two years of reliable running, and we will not say it does.

**What the user is promised**

> UnfoldIt checks supported sources while the app is closed. You can receive a general notice that updates are available. When you unlock UnfoldIt, it checks your saved work and shows which statements may need attention. You do not need to upload the paper again.

- Two people follow one feed and only A cites the changed series. Locked: neither phone reveals anything personal. Unlocked: A gets one update, B gets none.
- Someone who never returns, or blocks notifications, is promised no personal alert. They catch up at the next unlock, and any gap is shown.
- Several missed versions apply in order, including reversals, and become one review.
- If the vault locks midway, the app keeps a complete checkpoint or retries from the last one.
- Five delays are measured separately: publisher to detection, to reviewed release, to phone, to private match, to user review. Cases never unlocked are counted too.

**Recovery depends on what was backed up**

| What survived | Required result |
|---|---|
| Backup from before the correction, never processed | One new case review |
| Decision made and synced | Decision restored. No repeat patch or prompt |
| **Decision made offline, phone lost before syncing** | The app shows the backup cutoff and says later decisions are unknown. It checks any surviving file or receipt, never guesses, never repeats an outside action |
| Backup older than a synced deletion | Deletion applied before anything is shown |
| Index only, or original missing | Watches and evidence return. Editing needs the file reconnected |

**Research track, private background matching (Phase 8R):** the forgotten-paper vision wants a more useful alert before unlock. Idea to test: an optional on-phone list of public series IDs only, under its own key, so a locked phone could say "one of your saved papers may be affected" without a name or value. It would still reveal followed topics to someone who breaks into the phone. It is a separate experiment after Phase 8 and ships only if you approve it.

## Architecture

| Part | Choice | Notes |
|---|---|---|
| `packages/core` | Pure TypeScript | Facts, linker, rules, controller, repair, approvals, voice script. The same code runs in tests, phone and release tool |
| `packages/fixtures` | JSON and source files | DU and ONS cases, 24 development cases, development drafts only. The final holdout never enters the repo, app or CI |
| `apps/mobile` | React Native with Expo | Development profile for coding, standalone APK for every check. Kotlin modules for OCR, PDF, share, background work, voice, vault key |
| Local data | SQLite with SQLCipher, full-text search | Key design below |
| `services/api` | FastAPI (Python 3.13 via uv), PostgreSQL | Sources, signed events, Sarvam proxy, encrypted backup. One Postgres job table |
| `services/review` | Staff web page | Never shows private cases |

**Controller:** `IMPORT → CLASSIFY → READ → VERIFY → LINK → EVALUATE → PRESENT`, plus the change and action sequences and the failure states in chapter 6. Every job carries case revision, source versions, purpose, allowed operations, permission state, cancel token, model and schema versions, and work limits. A late result after an edit, deletion or revoked permission is rejected.

**Time and evidence:** published, observed, effective, known and action times are separate. Exceptions and replacements are stored per field. "Unknown" is a real state, never zero or blank.

**Vault key, from the first database:** a random vault key encrypts the data. An Android Keystore key protects it on this phone. An optional recovery key can protect the same vault key, so Phase 10 needs no redesign. Local-only users get a clear warning that a lost phone means lost data.

**Rules for all phases**
- AI proposes, code decides. Document text is data and can never set the goal or trigger an action.
- No automatic payment, signing, one-time codes, terms acceptance or form submission.
- Numbers, dates and results come from checked state, never from model text.
- No private text in logs, crash reports or notifications. No provider key in the app.
- **Privacy is inherited:** anything built from a private source is private, even with no user facts in it. Unknown counts as private.
- English and Hindi string files, large text and screen reader support from Phase 2. Status uses icon and text, not colour alone. Design follows `Assets/*.png`.

## How UnfoldIt explains a document

| Level | What the user gets | Available for |
|---|---|---|
| 1. Find | Text, tables, values, groups, conditions and exceptions, each tied to its place on the page | Every readable document |
| 2. Explain | Plain meaning of a section: terms, how statements relate, exceptions, missing conditions | Supported sections, using checked local logic, or a local model that passed testing |
| 3. Decide | A computed answer such as a refund | Only with a reviewed domain pack |

- Every sentence links to its source. Anything else says "I could not explain this part" and offers the original text.
- Private documents are handled on the phone. Remote processing is never required for an explanation.
- **Local model:** Google's on-device models (ML Kit GenAI) run only on certain newer phones and have usage limits, and the ones that could explain text work only while the app is open, and the page I read does not confirm Hindi. So Level 2 starts with local logic, and a model is an optional improvement that ships only if it passes the Phase 5 test. Depth will vary by phone, and the app says so.

## Voice explanation (F21, Sarvam)

**What the user sees:** Listen on the Answer, Evidence and Update views. It speaks the result, reason, what is unsettled and the next step, highlighting each line. Play, pause, previous, next, speed and language. Full text always visible.

| Content | Voice | Status |
|---|---|---|
| Approved public explanation | Sarvam, no prompt. App sends only release ID and line ID. The server speaks only a current, approved, impersonal script | Ships in Phase 4 |
| Private, or any mix with the user's facts | Trusted offline phone voice | Ships in Phase 4 |
| Private with Sarvam | Shows exact text and says it passes through our server and Sarvam. One clip, one consent | Built and tested in Phase 4 with made-up data, **switched off** until the gate below |

**Gate for private Sarvam voice:** you accept the chapter 7 and 13 change; Sarvam workspace retention for Model APIs is confirmed as "No retention"; the independent privacy check passes. Refusing it never blocks anything else.

**Rules**
- **Phone voice:** Android's "needs network" flag says only whether a connection is required, not that nothing is sent. So we keep a list of voice engines whose network behaviour we tested. No trusted voice: show text and offer to install one.
- **Script:** code writes it. "50% or 100%" stays split, dates and rupees are in words, Hindi is in Devanagari with English words in Latin letters. Numbers, negations, conditions and names must match across screen, script and both languages. A bilingual person also checks the actual recordings.
- **Consent record** is created by the server and tied to installation, destination, language, exact text, revision and expiry. It is used once, and the server itself refuses the route while it is disabled. A text hash alone is not proof of consent. The record holds no raw private text. Each paid request has one operation ID. If it is unclear whether Sarvam processed a private clip, there is no retry: the app falls back to phone voice or text.
- **Before any live call:** installation identity for users without accounts, per-device limits and a total spending ceiling.
  - **Amendment, accepted by the user on 30 December 2026 ("Yes, I accept it"):** in Phase 4 only this PC calls Sarvam, so the ₹50 ceiling is what must exist before the first live call. Identity and per-device limits are built for the server routes, and are required before any phone can ever cause a paid call.
- **Public audio cache** is keyed by script version, language, model, speaker, speed, pronunciation settings and format, and cleared when a release is withdrawn.
- Playback stops on phone lock, withdrawn permission or newer evidence.
- One clip per line, because Sarvam's docs show no word timings.

**Sarvam facts, checked 29 December** ([API](https://docs.sarvam.ai/api-reference-docs/text-to-speech/convert), [models](https://docs.sarvam.ai/api-reference-docs/getting-started/models/bulbul), [pricing](https://docs.sarvam.ai/api-reference-docs/getting-started/pricing), [retention](https://docs.sarvam.ai/api/platform/data-retention)): 2,500 characters per request; Hindi, English and 9 more Indian languages; `bulbul:v4-flash` ₹2 and `bulbul:v3` ₹3 per 1,000 characters before GST; ₹100 free credit. Prices stay in configuration. For public clips, retry only 429, 500, 502 and 503. **Data is kept indefinitely by default, and changing this does not affect old data.**

## This PC: fix before coding

| Found | Fix in Phase 0 |
|---|---|
| Drive C has only 0.3 to 0.5 GB free, and it moves up and down | Build from `D:\UnfoldIt` with SDK, Gradle, pnpm, uv and temp folders on D (20 GB free). Phone ABI only. **Please free at least 5 GB on C.** The Windows Temp folder holds about 7 GB and `.unsloth` about 6 GB; Windows Settings, Storage, Temporary files is the safe way to clear the first. I will not delete your files. Phase 0 also checks what still writes to C |
| Android SDK is on C with platforms 36 and 36.1, NDK 27.1, CMake 3.22.1. Expo SDK 58 lists compile SDK **37** | Set up an SDK on D and add platform 37 there. I ask before each download |
| `JAVA_HOME` points to a missing folder | Install the JDK version the chosen Expo SDK needs, on D |
| Repo is inside OneDrive | The D clone avoids sync locks. Your OneDrive copy changes only when you pull |
| No `.gitignore`, two large untracked zips | Ignore zips, `.env*`, keys and build output. Files stay on disk |

Keep the GitHub repo private. The spec treats the source archive as internal.

---

## Part A: the demo

### Phase 0 · Setup and compatibility proof
- **Build:** the fixes above, monorepo, test commands, four-tab app, and a **native proof screen** that opens an encrypted database, renders a PDF page, receives a share, runs a background job and lists offline voices. Pin versions only after this works. SDK 58 (React Native 0.88) is first choice.
- **Specification:** add F21, the three levels and the voice routes to chapters 02, 03, 05, 07, 13, 15, 17, 18. Private Sarvam voice is written as "proposed, disabled". Mark the PDF as "edition 1.0". Save this plan and your review in `docs/`. Keep the source hash check.
- **Fixtures, with your OK:** download the 27 Nov and 15 Dec DU notices and the ONS correction. Use labelled "seeded" copies if a link is dead. Seed the national-rule comparison as "unresolved".
- **You provide:** Android phone with USB debugging, its model and Android version, space on C.
- **Your phone check:** 1) Install, turn on airplane mode *before* first opening, unplug the cable: the app opens. 2) All tabs work. 3) Encrypted database, PDF page, share and background job all show **pass**, and the job's result is there after closing the app. Any failure blocks the phase. Offline voice may show "unavailable" only if the text fallback works.

### Phase 1 · Linking and rules engine (F05, F06, F07, F11)
- **Build in `core`:** three-pass linker (exact, context, then ask) with an explicit "no link" result and saved rejections; typed rules with no code execution; possible-outcome check; question picker; change propagation; controller job contract.
- **Unseen test:** several plain drafts, each with two plausible sources, labelled by a person before the linker runs. Report wrong links, missed links and "not sure" separately. A minimum share of correct automatic links on clear cases is fixed first, so a linker that always says "not sure" fails.
- **ONS test:** Two Year Test step 6A. Blind replacement must fail.
- **DU test**, both sides of every boundary:

| Withdrawal date | General / extended | Ask about coverage? |
|---|---|---|
| up to 10 Dec | 100% / 100% | No |
| 11 to 20 Dec | 50% / 100% | Yes |
| 21 to 25 Dec | 50% / 50% | No |
| 26 Dec to 4 Jan | 0% / 50% | Yes |
| from 5 Jan | 0% / 0% | No |

- **Also:** a department name without an official list settles nothing (IN03); "I don't know" works; two questions that only help together; a limit on repeated questions; one of two supports withdrawn (SYS04); a missing phase is not a universal rule.
- **Your phone check:** 1) 18 Dec shows "50% or 100%" and asks for official coverage. 2) 22 Dec shows 50%, no question. 3) 5 Jan shows 0%. 4) ONS shows two changes, one refreshed evidence, two kept, one question and one untouched. 5) Paste a paragraph of your own: links, "not sure" or "no link" each show a reason.

### Phase 2 · Recoverable vault and full case experience (F01 to F07 sample version, F19 and F20 groundwork)
- **Build:** encrypted tables with migrations and fixed revisions, vault key design, Home, Cases with search, case screen (Answer, Evidence, Plan, History), source highlighting, line ledger, "try another date" as hypothetical, English and Hindi, app lock, hidden recent-apps preview.
- **Before the first table:** separate public staging from private records, and fix what a locked worker may touch (public data only). Backup-ready records include receipts, confirmed and rejected links, patch decisions, applied events, deletions and last confirmed backup.
- **First screen always shows** result, source line, as-of date, one action and any uncertainty.
- **Sample intake:** example case, pasted text, goal buttons separate from the document, cancel, page review with one unread region.
- **Encrypted too:** originals, crops, search index, thumbnails, audio, journal files, export and temporary files. Cloud backup **and** phone-to-phone transfer exclude them.
- **Tests:** the SQLCipher version is confirmed at start-up (without it, setting a key silently does nothing); wrong key fails; marker text absent from raw files; process killed; low disk; deletion; locked access denied. A filled Phase 2 database is saved as the upgrade test for Phase 10.
- **Your phone check:** 1) Change the date, force close, reopen: the case is kept. 2) Tap the result to see the exact line. 3) Hindi keeps the same numbers. 4) Largest font reads well. 5) National rule shows "unresolved". 6) Paste, cancel: nothing saved. 7) A rejected link stays rejected after restart. 8) The lost-phone warning is clear.

### Phase 3 · Repair, approval and controlled update feed (F11, F13, F16, F17) → **prepared demo complete**
- **Build:** patches with reason, source and protected neighbours; accept, reject, undo, three-way view, export copy; office question draft; approval tied to exact content; simulated send; receipts. A **test publisher with its own clock** produces updates, so the app receives changes instead of having them typed in.
- **Tests:** any change to recipient, text, attachment or evidence cancels approval (SYS01); timeout is "unknown effect" with no blind retry (SYS02); wrong-case receipt (CA02); manual edits kept (SYS05); withdrawn evidence is flagged even when wording stays the same.
- **Your phone check:** 1) With the update already downloaded, airplane mode on and no PC: the app works out the 6A result itself. The connected publisher is checked separately. 2) Accept one, export, reopen: protected text and original unchanged. 3) Undo. 4) Approve the DU draft, change one word: approval gone. 5) Send says "simulated". 6) Run the 90-second demo in chapter 18.

### Phase 4 · Voice explanation (F21, part of F10)
- **Build:** phone voice and approved public Sarvam voice first, with identity, limits and spending ceiling in place before the first live call. Then the private Sarvam route, tested with made-up data and left off. First read Sarvam's Voices and pronunciation pages. The phone reaches the PC by USB (`adb reverse`) until hosting exists.
- **Tests:** public route rejects free text and withdrawn releases; private or unknown content never reaches it; consent refused, expired, reused, cancelled or text changed; no second paid request after timeout; direct calls to the disabled route refused; every Sarvam error handled; untrusted phone voice refused.
- **Privacy test:** without consent, zero private requests. With made-up consented text, only that exact text reaches the named services, checked from the actual request fields, and nothing remains in logs, traces, queues, backups or shared cache.
- **You provide:** Sarvam key, typed by you into `services/api/.env`; retention set to "No retention"; one Hindi and English listener.
- **Your phone check:** 1) DU notice in Hindi and English, correct line highlighted. 2) Dates, "not" and "50% or 100%" are spoken correctly. 3) With your own date, only the phone voice is offered. 4) Lock the phone: speech stops. 5) Airplane mode: private text speaks, or offers a voice install. 6) Choose the voice and model.

---

## Part B: real documents and live updates

### Phase 5 · Real capture and private understanding (F01, F02, F04)
- **Capture:** camera, files, share menu, paste. One page in memory at a time. ML Kit OCR for Latin and Devanagari. Blur, crop, order, weekday and missing-annex checks. After two failed retakes, manual entry. Limits on size, type and pages. The stored DU PDFs contain bad hidden text ("hercby", "30q" for 309), so hidden text is always compared with the page image.
- **Private reader:** turns page regions into typed claims with exact locations, keeps layout, finds missing conditions, and provides Levels 1 and 2.
- **Reader test on unseen papers:** prose, two columns, tables, footnotes, mixed scripts, ranges, exceptions, unlabelled values and papers with no numbers. Any local model must keep every exception and invent nothing, or it does not ship. Answerable sections are marked before testing, and both correctness and coverage are scored by document type and language. A reader that declines everything fails.
- **Resource limits start here:** memory, storage, battery and heat. Optional work pauses first, pending work is protected.
- **Tests:** hidden instructions do nothing (SYS06); clipped 62% asks for its label (UK02); misaligned table asks for the deciding region; cancelled share leaves no case, permission or file.
- **You provide:** about ten varied documents you are allowed to use. These are development examples, not the final test.
- **Your phone check:** 1) Photograph a notice: values show their place. 2) Cover part: the app names what is unread. 3) Share a PDF from another app. 4) Open a contract or paper: one paragraph is explained **with its exception**, and unsupported parts say so. 5) Cancel: nothing saved.

### Phase 6 · Automatic linking on real drafts, and comparison (F08, F11, F13)
- **Build:** import with stable anchors and link suggestions; compare promise, invoice, contract, form or checklist, separating mismatch, silence, exception and prohibition.
- **Each format declares read, anchor and write support separately:**

| Format | Must preserve | Until proven |
|---|---|---|
| DOCX | Formatting, references, tracked changes after reopening | Patch list |
| XLSX | Formula, shown value, sheet and cell | Patch list |
| PPTX | Shape and chart references | Patch list |
| PDF | Page geometry | Annotated copy |

- Macros never run and external links are never opened.
- **Moved here from Phase 1 (decided by the user, 30 December 2026):** the bar of at least 70% of clear uses linked automatically with no wrong link, on unseen drafts. Rules alone reached 40% over eight rounds, and 81% counting the first suggestion. Until the bar is met, the app suggests and the user confirms.
- **Benchmark:** exact rules, then context, then local similarity, on unseen drafts. Similarity ships only if it helps. **If unrelated claims get edited, we stop and fix.**
- **You provide:** real drafts, with true and false links confirmed by a person.
- **Your phone check:** 1) Import a Word draft: links appear without help. 2) An unrelated 62% is not linked. 3) Invoice with 10.00 prepaid: due 90.04 shows a 0.02 difference, 90.02 clears it. 4) The exported file opens in Word with formatting intact. This **blocks** the phase, because DOCX export is part of the pilot. Other formats may ship with patch lists, recorded as "native export missing".

### Phase 7 · Public sources and discovery (F12, F14, F20 foundation)
- **Two working adapters before more domains:** one statistics publisher and one notice issuer, first on recorded responses, then live. They poll feeds, pages **and attachments**, and catch silent changes at the same address. Updates to an article and to the dataset it cites are tracked separately, since a DOI watch alone would miss the ONS case.
- **Watch enrolment:** handles missing citation, renamed address, duplicate series and unreachable issuer. Shows exact or approximate coverage, last success, last failure, next try and reconnect. Private addresses and draft text are never used in a search.
- **Service:** registry, leased jobs, version history, field differences, signed releases and events (`GET /v1/bundles/{id}/events`, `GET /v1/releases/{id}`), hosting, device tokens. Public-only reader adapters: Sarvam for Indian languages, a global model for English.
- **Controls:** staff sign-in with separate author, reviewer and publisher; independent review for important rules; last good release; signing key change and revocation; rate limits. A maximum review delay per source type, with a named stand-in when a reviewer is away. "Overdue" looks different from "checked, no change". Separate monitoring of fetch failures, review backlog, release delay and private evaluation delay.
- **Tests:** broken page never replaces a good version; unsigned, rolled-back or gapped events rejected (SYS03); two-account isolation; a document cannot make the server fetch an address.
- **You provide:** hosting choice (costs shown first) and named author and reviewer.
- **Your phone check:** 1) Change a test attachment at the same address: it is detected and, after review, reaches the phone. 2) A broken source says "unable to check". 3) An unknown source says "monitoring unavailable". 4) Works on mobile data.

### Phase 8 · Watches, sync and alerts (F09, F12, F14, F20) → **Two Year Test must pass**
- **Build:** corrections and new releases as separate choices, pause with a catch-up choice on resume, local matching, both cursors, one transaction for result, cursor and alert, six-hour catch-up plus push hints, four separate times, privacy and resource settings, photo match.
- **Background rule:** a native worker fetches and verifies *public* events while the app is closed. Private matching runs only with an unlocked vault. Until then the user sees at most "Updates available to check". A personal alert before unlock would need a separate security design and is not assumed.
- **Tests:** missed, reordered, duplicate and expired events; chapter 12 interruptions; unrecoverable gaps are shown; cosmetic edits stay quiet. Normal background, killed process and force stop are tested separately. Android timing is never promised as exact.
- **Gate:** Two Year Test steps 1 to 7 pass with the controlled publisher and in historical replay, and the live connection test passes. A natural change is recorded when one happens. **No new domain packs before this.**
- **You provide:** a Firebase project.
- **Your phone check:** 1) Run the Two Year Test yourself. 2) Leave the app in the background: a generic alert arrives **without** refreshing. 3) Force stop, publish two changes, reopen: both appear in order, once. 4) Notifications show no case details. 5) Photograph a known, altered and unknown notice: matched, difference shown, "unknown".

---

## Part C: acting and recovering

### Phase 9 · Plans, reminders, handoff and receipts (F07, F15, F16, F17)
- **Build:** steps with owner, proof and due time; official deadline, latest safe start and personal target kept apart; working days, time zones and impossible paths; reminders and calendar; replies, returns and rejections; one follow-up draft. **You** press send in your own email or dialler.
- **Handoff limit:** approval is rechecked just before handoff. After that UnfoldIt cannot recall the draft, and says so. If something changes later, it warns about the copy already handed over. Contacts need an official source line.
- **Tests:** 20 changed approvals plus revoked consent give zero stale handoffs; partial answer; "handed off", "user says sent" and "issuer confirmed" stay three different states; extension keeps your personal date.
- **Your phone check:** 1) Extend a deadline: your date stays. 2) Hand a draft to your own email, then change the source: a warning appears. 3) Return without sending: the app asks. 4) Add a rejection: the right steps reopen. 5) A reminder arrives.

### Phase 10 · Backup, lost phone, export and deletion (F19, F20)
- **Build:** recovery key or trusted second device added to the Phase 2 vault; backup manifest with versions and restore checkpoint; index only, evidence or originals; account sign-in for backup only; device revocation; storage view; export; deletion markers with a 30-day purge that is checked and visible.
- **Two devices:** backup only at first. Conflicting offline edits go to manual review, never overwritten.
- **Tests:** upgrade the saved Phase 2 database; interrupted upload keeps the last good backup; old phone's uploads refused; index-only restore separate from full restore; deleted items stay deleted; server data unreadable without the key. All on throwaway vaults. The app states that an offline stolen phone cannot be erased for certain.
- **Gate:** every row of the recovery table passes, including the old phone reconnecting after revocation.
- **You provide:** a second phone. Reinstalling on one phone can test restore, but not that the old phone is refused; without a second phone I use a separate test client and record that limit.
- **Your phone check:** 1) Restore on the other phone: cases and links return. 2) Wrong key fails clearly. 3) The missed correction appears once. 4) A deleted case stays gone. 5) An old approval is invalid. 6) The old phone can no longer sync.

---

## Part D: wider use

### Phase 11 · Domain packs (chapter 16)
- Each pack names its owner, reviewer, jurisdiction, supported operation, inputs, sources, expiry, tests and off switch. **No named owner and reviewer: it ships off.** Each is labelled reviewed decision, comparison only, or test only.
- **Order:** DU and UGC education (all six checks and the separate grievance clocks), statistics, research papers and retractions, invoices, forms, contracts, complaints, manuals and recalls. Excluded ideas in chapter 19 stay out.
- **Your phone check:** one worked case per enabled pack with its expected result, one overlapping-scope case, and one unsupported document that gets no verdict.

Each expansion in Phases 11 to 13 declares its supported source, language, format and action combinations. Merging a phase is not the same as releasing it to users.

### Phase 12 · Expansion (F10, F18), four separate releases
*Built and tested on a PC only, 31 December 2026, on one branch. The phone checks are open, and Drive, assistants, labels and Gujarati are off: [phase-12.md](signoff/phase-12.md).*

- **12a:** follow-up question citing a real region; timeline with table alternative. With unread pages it says "I couldn't verify this in the pages I could read". Labelled as "found in your document" or "explained".
- **12b:** public status link and QR with no private data and an expiring offline copy. Reports open a review only.
- **12c:** more languages, each reviewed by a speaker. Gujarati scans need a separate OCR test.
- **12d:** Google Drive with minimum access, handling expired permission, moved files and disconnection; read-only assistant (MCP) access to public records, separate from private state. The private remote model stays off until every chapter 13 condition is met.
- **You provide:** domain name, Google sign-in app, language reviewers.
- **Your phone check:** a) an unanswerable question on a partly unread paper gives the wording above; b) another phone scans the QR and sees status, never your result; c) a reviewer approves text and speech; d) disconnect Drive and access stops.

### Phase 13 · iPhone
*Skipped on the owner's word, 31 December 2026: the build is for the hackathon and Android is enough. No Swift was written, and nothing below was done.*

- Swift modules with the same `core` and tests, plus iOS tests for lifecycle, storage, repair in each format, calendar, privacy and recovery.
- **You provide:** Apple Developer account, iPhone, and a Mac or cloud build. If these are missing, the Android release continues without it.
- **Your phone check:** repeat every applicable check from Phases 1 to 12.

### Phase 14 · Evaluation and release (chapter 17)
*Android only. The definitions, tools and materials are built, the studies that need people are not run: [phase-14.md](signoff/phase-14.md).*

Definitions, the six comparators, safety stops, scoring and thresholds are locked **before** collecting data. The final holdout stays outside the repo, app package and CI logs. Any case used for debugging becomes development data. All failed and abstained cases are reported. People run these studies; I prepare materials and calculate results.

| Study | Size and threshold |
|---|---|
| Linking | 24 fresh papers × 6 configurations × 3 repeats = 432 runs, reported per paper |
| Whole case | 120 families, 30 in each of four types: 40 for development, 80 unseen, split by issuer and template, two independent graders |
| Missing information | 30 new notices × 2 applicants = 60 pairs |
| Scope | 40 cases, 20 bounded: keep at least 18, invent at most 2 |
| Broken chains | 24 chains, 8 links removed, 3 seeds: zero false certainty, resolve at least 65% of intact chains |
| Photos | 30 real, 30 edited, 30 unseen: accept at least 40% of known, 95% correct when accepted, at most 1 unseen accepted |
| Approvals | 20 changes plus revocation and unknown effects: zero stale or duplicate actions |
| Devices | One week, matched idle and active, on low, middle and high memory phones |
| Voice | After listening, people repeat the answer, group, open condition and next step, scored per language |

- **Fair comparison:** other tools get the same sources, feed, memory, time and budget.
- **Benefit gate:** at least 10 points better whole-case success than the best alternative, or 20% less median active time with no drop in success. Passing never excuses a safety failure. Negative results are reported.
- The community photo study runs only if that feature is pursued; otherwise it is recorded as deferred.
- **14a, release candidate:** independent security review, signed build, clean install and upgrade test.
- **14b, public release, a separate decision by you:** signing continuity, privacy disclosures, support and deletion channels, staged rollout, rollback, incident owner. I will not submit to any store without your instruction.
- **Your phone check:** install the release build on a clean phone, then rerun every earlier check and the Two Year Test.

---

### Phase 15 · AI document reading

Built and merged, and off until somebody adds the keys: reading any paper, questions, web search, reminders, drafts, and one shared reading of a changed public notice. The old rules stay, because the AI said "I don't know" too rarely on unseen papers. Open: a live score of the new prompts, keeping answers on disk, a hosted gateway and the phone checks. See the [sign-off](signoff/phase-15.md), [how to add the keys](release/ai-setup.md) and [what it costs](release/ai-cost.md).

## Coverage

The review's proof for each feature (its section 3) becomes a named test in the phase shown.

| Feature | Phase | Feature | Phase |
|---|---|---|---|
| F01 intake | 2, 5 | F12 watch | 7, 8 |
| F02 page review | 2, 5 | F13 repair | 3, 6 |
| F03 first result | 2 | F14 alerts and history | 7, 8 |
| F04 explanation | 2, 5, 12a | F15 plan and reminders | 9 |
| F05 which papers apply | 1, 2, 11 | F16 office question | 3, 9 |
| F06 deciding question | 1, 2 | F17 receipts | 3, 9 |
| F07 what-if | 1, 2, 9 | F18 status link, QR | 12b |
| F08 compare | 6, 11 | F19 recovery, deletion | 2, 10 |
| F09 photo match | 8 | F20 freshness, route, resources | 2, 5, 7, 8, 10 |
| F10 follow-up, listen, timeline | 4, 12a | **F21 voice (new)** | **4** |
| F11 links | 1, 3, 6 | 24 development cases | in the phase owning each feature, all by 11 |

## Choices I made where sources disagree

- **Private Sarvam voice:** you first chose "ask each time"; your review asks for it to be off until verified. Both hold: it asks each time, and it cannot be switched on before the gate.
- **Private documents on our server:** Jemin's note allows it with placeholders. Chapters 5, 7 and 13 disable it at launch. I follow the chapters.
- **Android SDK:** the review could not confirm it. It is on drive C with platform 36, but Expo SDK 58 lists 37, so revision 1's "matches platform 36" was wrong and is corrected above.
- **DU refund amounts** are a test example with stated assumptions, not refund advice.

- **Alert before unlock:** the first release keeps the locked-vault limit, as your second review recommends. Better alerts are the Phase 8R research track.

## Verification

- Every phase: `pnpm test`, `pnpm typecheck` and `uv run pytest` in parallel, then the phone check on a standalone build.
- From Phase 3: offline demo rerun. From Phase 4: privacy test rerun. From Phase 8: controlled Two Year Test rerun, both branches.

## First step after approval

Phase 0 only. I ask before each download, then stop for your check before Phase 1.
