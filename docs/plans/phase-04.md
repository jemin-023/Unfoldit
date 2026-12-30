# UnfoldIt Phase 4: voice explanation (F21, part of F10) (revision 2)

> Companion to [the master plan](../DEVELOPMENT_PLAN.md). These requirements apply to the six Phase 4 tasks. The build notes below include historical observations. Use the sign-off sheet for verified device outcomes.

## Context

Phase 3 is signed off and on GitHub (`ece1405`, tag `phase-03`). Phase 4 adds the feature you asked for at the start: the app **explains a document aloud**, in Hindi and English, and highlights each line as it is spoken.

| What is spoken | Voice |
|---|---|
| Your own case: answer, your date, your text | **The phone's own offline voice, but only if it passes the test in Task 2.** Otherwise text only |
| Public explanations: what a DU notice means, what an update says | **Sarvam recordings** you have listened to and approved |
| Your own case with Sarvam | Built on the server, tested with made-up text only, **switched off**. The app has no button for it |

**Not in this phase:** asking questions by voice, voice cloning, other languages, turning on private Sarvam voice, public hosting (Phase 7).

## What changed after your review

| Your finding | Change |
|---|---|
| Another app's traffic is outside UnfoldIt's own UID counters | Validate the USB observer with two controls from the intended speech UID. A missing row is inconclusive, including at the first control |
| Android can fall back to another engine | Verify the effective engine and selected installed voice before private playback. Keep text only whenever the evidence is insufficient |
| The vault's session number does not change on every exit | A playback ID of its own, new on **every** stop, for both players (Task 3) |
| The clear recording could play over the covered page | Each recording is tied to the exact page version and all its lines (Task 4) |
| The Updates screen mixes public and private words | Only the fixed release note can use a recording (Tasks 1, 4) |
| Master plan rules for live calls | One recorded amendment, below |

**Results are reported separately:** public recordings, private voice in Hindi, private voice in English, and the text fallback. Public recordings and text do not wait for the private voice.

**PC-only generation amendment accepted on 30 December 2026.** The [master plan](../DEVELOPMENT_PLAN.md) and [pre-call record](../../services/api/spend/before-first-call.json) record the owner's acceptance and separate confirmation of Model APIs “No retention”. The latter is owner-reported. Only a deliberate local operator command may start paid generation, under the ₹50 ceiling. The phone, review page and server routes cannot purchase audio. Keep installation identity and limits for the routes and require them before any future phone-triggered paid work.

## Readiness requirements (owner's review, 30 December 2026)

These requirements govern all later tasks and the build notes.

### Code review checkpoint at `4e24d86`

| Area | Evidence and outstanding work |
|---|---|
| Traffic observer | A synthetic missing opening row followed by a positive count produced “approved” for both languages. Fix `added()`, initial control handling and the settle timeout before relying on this run. Tests must reject missing baselines and failed settling. |
| Engine identity | The Kotlin guard checks the visible engine list and exact voice settings. It cannot directly attest the bound component through the proposed wrapper. Keep private speech unavailable whenever engine identity is uncertain. |
| Covered Listen | Source and late-callback tests pass. Retain the same date-free restriction across all navigation and verify on the signed app. |
| Billing | The client stops on exhausted credits, seat budget and timeout. Synthetic HTTP 500, 502 and 503 responses each caused three attempts even though the client counts the charge as uncertain. Suspend further paid generation until that path passes the single-attempt and restart checks. |
| Approval follow-up at `bbc1d1b` | Commit `8c0608c` records owner approval for all 48 public entries. All script references and MP3 digests matched across 34 distinct files. Both covered entries use only lines 15–16 with date-free wording. The device voice approval list was empty. Keep private narration text-only until qualified. Recheck at sign-off. |

The focused Windows run passed 38 Node and 37 Python tests. The observer and 5xx tests currently expect behavior that violates this plan. Passing those tests cannot qualify a voice or authorize another purchase.

**1. The traffic observer must be proven before it can approve a voice (Task 2)**
- Confirm the speech app’s UID, active user profile, boot, engine version and fresh counters before the first control. The “from” and “to” readings must both contain the target row in every interval. A missing reading must never be converted to zero. A measured zero is valid.
- Prove the observer sees a controlled synthetic request from the same UID before testing any language. Require successful completion and a measurable increase in both directions. If the UID first appears during a warm-up, discard that trial. Begin a new measured run only after settling and obtaining a real baseline. Stop as inconclusive on failed control or settle timeout. Repeat the control after the delayed window.
- Missing, old, reset or unclear counts are **inconclusive**. A rise is **traffic seen**. Neither approves private speech. Unexplained background traffic is never subtracted.
- Keep only totals and version details. A quiet test cannot prove that nothing is ever sent later.
- Prove how the exact speech app and installed voice are checked before any case text is handed over. Test refusal during start-up and after reconnecting, with made-up text. If in doubt, text only.
- This replaces the five steps in Task 2 where they differ.

**2. Covered page (Tasks 1, 3, 4)**
- Listen on the covered page plays **only** the approved explanation of lines 15 and 16, which has no date. Next, previous, language and resume stay inside it.
- The visible issue date and the rest of the notice stay readable on the screen. The hidden date is never rebuilt.
- Test: switch from the clear to the covered page while the clear recording is still being prepared, with a late callback.
- 48 entries: 40 for the clear pages, 2 for the covered one, 6 for the update notes. Page version, script digest and sound digest are three separate fields. Sharing a file never passes on an approval.

**3. Paid calls and retries (Task 4)**
- Only a command typed on this PC can make a recording. No app, server route or browser page can. The listening page only plays.
- One saved budget list. Each attempt that might cost money is reserved first, under an exclusive lock, samples included. A projected total above ₹50 is refused. The final text is counted before each call.
- Before the first call, samples included: your recorded yes to the amendment, and your confirmation that Model APIs is set to "No retention".
- **Single retry rule.** Stop on exhausted credit, `seat_budget_exhausted_error` including HTTP 429, credential or permission failures, and every uncertain charge. Retain the reservation as unresolved, stop the job and block automatic re-entry on restart. A fresh paid attempt requires an explicit operator decision. Only documented transient failures known to be uncharged may retry. Honor Retry-After or stop if the delay exceeds policy. Allow at most three attempts total. Treat 500, 502 and 503 as uncertain while the client cannot establish billing status. [Provider error codes](https://docs.sarvam.ai/api/getting-started/errors-troubleshooting)

## The main design choice

**Sarvam is called from this PC, never because someone pressed a button on a phone.** I generate each public line once, you listen and approve it, and that exact recording ships in the app.

- A recording you approved cannot change later. Sarvam can give a slightly different reading each time, so making it fresh for each listener would mean nobody had checked it.
- Approved bundled clips work in airplane mode. UnfoldIt makes no network request for playback.
- No phone action can start paid generation.
- Sarvam's licensing page allows this, including on free credits ([commercial licensing](https://docs.sarvam.ai/api/getting-started/commercial-licensing)).
- **Budget.** Count the final `spoken` fields. At the review checkpoint, 48 entries contained 3,695 characters, or 2,808 across 34 distinct language/text pairs. With the project’s 18% tax allowance, the latter would cost approximately ₹6.63 for Flash or ₹9.94 for v3 before reuse of audition files. Generating all 48 separately would be about ₹8.72 or ₹13.08 respectively. The earlier ₹9.59 estimate used unexpanded display text before tax. These are estimates, not charges or account balance. The ₹50 ceiling includes samples, retakes, uncertain charges and tax allowance. Check the local ledger before each purchase. [Pricing](https://docs.sarvam.ai/api/getting-started/pricing)
- The licence covers the audio. Whether the DU and ONS material itself may be published stays open for Phase 14.

## Sarvam contract to verify before generation

- `POST https://api.sarvam.ai/text-to-speech`, header `api-subscription-key`, at most 2,500 characters. The answer holds the audio as base64. MP3 is supported.
- Models `bulbul:v4-flash` (₹2 per 1,000 characters, recommended) and `bulbul:v3` (₹3), before GST. Voice names must match the model.
- Hindi words go in Devanagari and English words in Latin letters. Pace 0.5 to 2.0.
- 402 indicates exhausted credits. 403 can indicate bad credentials or forbidden access. Use the single retry rule in the readiness requirements, including the 429 budget exception.
- The default is model v3 and WAV, so model, speaker, language, pace and MP3 are always set by name.
- An owner can set Model APIs to “No retention”. The setting applies prospectively. Check the effective workspace policy again if the workspace, account or key scope changes. [Retention policy](https://docs.sarvam.ai/api/platform/data-retention)

## What I need from you

1. **Recorded before the first call.** The owner confirmed Model APIs “No retention” and accepted the PC-only amendment. Do not request the key in chat. Keep credentials in the ignored local API environment file.
2. **Choose the voice:** a page on this PC plays the same three lines in about four voices per language.
3. **Approve the recordings:** listen to every line in Hindi and English. Approve it or mark it wrong.
4. **The phone check** at the end.

Only approved public script inputs may go to Sarvam. Without a usable key or clear billing status, continue offline work and leave generation paused.

## Global rules

- Branch `phase-04` in `D:/UnfoldIt`, small commits. **No merge, tag or push until you say the phone check passed.**
- No new packages. The server uses Python's own web client. Ask before any download, including a voice on your phone. Build and temporary files stay on D (C has 3.6 GB free).
- The key is only in `.env`, which Git ignores. It is never in the app, a log or an error message.
- **Privacy is inherited:** anything from a case is private. Unknown counts as private.
- Code writes every spoken line. No AI writes them.
- No sound ever starts by itself.
- Testing stays light: affected tests while working, the full set once at the end, one scripted phone run. If something fails, it is fixed and that group is run again.
- One session, no separate agents.

## Files

| Where | What |
|---|---|
| `packages/core/src/` | new `speech.ts` (lines, order, public or private), `spoken.ts` (numbers, dates and money in words) |
| `packages/fixtures/speech/` | `public-script.json` (approved text), `recordings.json` (list with digests), `audio/*.mp3` |
| `services/api/app/` | new `sarvam.py` (one careful client), `speech.py` (public route, disabled private route) |
| `scripts/` | `voice-traffic.mjs` (the PC observer), `make-recordings.py`, `listen.mjs` and `listen.html` (choose and approve, on this PC only) |
| `apps/mobile/modules/vault/` | `Audio.kt` (one owner of all sound), `Voice.kt` (phone voice), `Player.kt` (recordings) |
| `apps/mobile/src/` | `listen-core.ts` (player states), `listen.tsx` (Listen bar), `i18n/*`, small changes in `case.tsx`, `page.tsx`, `updates.tsx` and `settings.tsx` |

Reused: `duCase`, `draftCase`, `du-explained.json`, the update notes in both languages, `translate`, the session lock and its generation number, and `Speech.kt` from the Phase 0 test module as the starting point.

## Tasks

### 1. What is said (`core`)
- `speechLines(view, language): SpeechLine[]`, with `SpeechLine { id, shown, spoken, language, origin: 'public' | 'private' }`. Order: result, reason, what is unsettled, next step.
- Shown and spoken words come from the **same structured fields**, never from reading the screen text back.
- `spoken(language, text): string | null` writes numbers, percents, dates and rupees as words. If a part cannot be read safely it gives `null`. The line is then **shown but not spoken**, and says so.
- Public means only: a line explanation of an exact page, or the fixed note of a release. Case titles, results and "looked at for this case" are private.
- Your own words are read in the language they are written in.
- **Tests, in both languages:**
  - amounts, names, what each date is for, "not", "or", "only" and "if" all match;
  - 18 December: 50% goes with the 10 December date, 100% with the 20 December date, and coverage is unknown. Never "50 to 100", never one answer. The national rule stays a separate, unsettled line;
  - covered Listen exposes only the reviewed, date-free lines 15–16. No deadline, date or percentage may appear in its spoken text, displayed explanation, accessibility label or controls. The visible notice retains its issue date on line 9;
  - 0 to 100, years, ₹ and all sample dates.

### 2. Phone voice for private lines
**Choosing the voice**
- Check the engine package, signing certificate, version, phone build, voice name, locale, local availability and installation against a per-language approval. Reject network-required and missing-data voices before selection.
- `Voice.kt` currently requires Google to be the sole visible speech engine. Repeat checks on startup, after reconnect and immediately before handing over text. Verify the selected voice after `setVoice`. An engine request, list of visible engines or default setting alone does not prove the effective connection. If the effective engine or voice cannot be verified with supported interfaces, keep text only. Test a second engine, fallback and an in-flight stop using synthetic text. [Android TTS fallback](https://android.googlesource.com/platform/frameworks/base/+/refs/heads/main/core/java/android/speech/tts/TextToSpeech.java#870)
- Voices that are not installed or need a network are left out before one is chosen.
- Private text is handed over only after the voice is ready and the playback ID is still current. Stopping cancels a start that is still waiting.

**The traffic test, seen from the PC**
1. Read fresh sent and received counts for the intended engine UID. If absent, the run is inconclusive. A synthetic warm-up may establish observability for a new run.
2. Run the first same-UID control, measure reporting delay, require successful settling, then take a fresh quiet baseline. Abort if any required evidence is missing.
3. With Wi-Fi on, speak only synthetic lines in separate English and Hindi intervals. Record the actual voices and ensure every expected line completed.
4. Repeat offline, reconnect and observe for at least ten minutes and long enough for measured reporting delay. Require fresh comparable readings throughout, including between intervals.
5. Run an independent final same-UID control. Both controls must pass. Keep their traffic outside the normal measurement window.

- Require complete observations from the same boot, profile, UID and version. Never subtract unexplained traffic. Record inconclusive runs without an approval.
- Recorded: phone, Android build, speech app version, signer, language, voice and its data version where available.
- Unexpected traffic, a missing count or a failed control means **not approved** for that language. The app is approved only for the exact version tested. After an update of the speech app it says "not verified" until tested again.
- A quiet interval establishes only the measured result. Even an embedded synthesizer would need separate validation.

**What the app says**

| State | Words |
|---|---|
| Recording | "Approved recording · plays from this app" |
| Approved phone voice | "Phone voice · the selected speech engine processes this text" |
| Not approved | "Private voice hasn't been verified on this phone. You can still read the text." |
| No Hindi voice installed | The same text, and an offer to open the phone's voice settings |

### 3. The Listen bar
- On Answer, Evidence, the notice page and Updates: play, pause, previous, next, speed and language. All text is always visible.
- **One owner for all sound**, so the phone voice and a recording can never play together.
- **A playback ID that changes on every stop.** Late sound, late "ready" and late "finished" messages with an old ID are ignored. Before each next line, the source and the session are checked again.
- A line is highlighted when its sound really starts, not when it is waiting.
- **It stops at once** when the phone locks, you leave the app (also with app lock off or in the one-minute grace period), the case changes, a source update arrives, another app takes the sound, or headphones are pulled out. It never goes on by itself: you press play again.
- Pause in the phone voice starts the same line again, because Android has no real pause. The button's hint says so.
- A short note before the first use: people near you can hear it.
- **Tests.** Stop while initializing, playing and between lines. Test lock off, the grace period, repeated taps and case changes. While clear audio is preparing, switch to covered and deliver the old callback. It must produce no sound, advance or highlight. Try Next, Previous, switching languages, pause/resume and returning from the background. Only the approved 15–16 summary for the selected language is eligible. Missing approval gives text only.

### 4. Public recordings
- **Script:** the DU line explanations and the update notes, which already exist in both languages. Each entry names its page version (clear or covered), digest, **all** its lines, language and script version. If any of these differ, it does not play. Changing one word needs a new recording and a new approval. The two made-up updates say in the recording that they are made up.
- `make-recordings.py` makes only missing lines. Before each call it saves the cost to a file, samples included, so a restart cannot lose count. It stops at ₹50. If it is unclear whether Sarvam finished, it stops and tells you. It never pays twice without asking.
- **Errors.** Apply the single retry rule under Readiness. Test 402, 403, exhausted-budget 429, ordinary confirmed uncharged rate limits, 500, 502, 503 and timeout using a fake transport. For every uncertain outcome assert exactly one attempt, a retained reservation and no implicit repurchase after restart.
- Two entries with the same words may share one sound file, but each is approved by itself.
- `listen.mjs` shows the text and plays the sound. Only lines you approved go into `recordings.json`, with the digest of the exact file. It also names the voice, model and speed.
- **On the phone:** a recording needs no speech app. It plays only if everything above matches and its source has not been withdrawn. Otherwise it stays as text.
- **Server route:** `GET /v1/releases/{id}/speech/{line}` gives the same approved files, with a limit per installation. Any other text, line or withdrawn release is refused. The app does not need it yet. It is ready for Phase 7.
- **Tests:** the clear recording is refused on the covered page; free text refused; withdrawn source stops the recording; wrong digest refused; the spending stop; no second call after a timeout. All with a stand-in for Sarvam, so tests cost nothing.

### 5. Private Sarvam voice, built and switched off
- `POST /v1/private-speech` always answers "disabled", **before reading the text**, also to direct calls. Only a test can switch it on, and only with the stand-in, never the real Sarvam.
- The consent record belongs to one installation, destination, language, exact text, revision and expiry. It is used once and holds no text, only a digest.
- It stays off until all three are true: you accept the change to chapters 7 and 13, "No retention" is confirmed, and an **independent** person has checked privacy.
- **Tests:** refused, expired, reused, cancelled or changed text sends nothing; with consent, exactly that text and nothing else reaches the stand-in; after a timeout there is no second try; the text is in no log, trace, queue, file, cache or backup.

### 6. Finish
- Settings: voice, speed, and what happens when you listen: recordings play from the app; the phone voice is handled by the phone's speech app.
- Specification: chapters 03, 13, 15 and 18 say that public recordings are made in advance and shipped.
- Full test set once. One scripted phone run on the self-test app: lines, highlight, stop on leaving, UnfoldIt's own traffic at zero, and the Phase 3 offline demo again. Bundle and Git checks: no key, no private route in the app.
- Pilot build over the Phase 3 app, so your cases stay. `docs/signoff/phase-04.md` with the four separate results and everything not tested. I stop for your check.

## Most likely to go wrong

| Input | Expected | Task |
|---|---|---|
| The speech app updates itself | "Not verified" until tested again. Text stays | 2 |
| No Hindi voice on the phone | Text stays, offer to open voice settings | 2 |
| Phone locked while speaking | Silence at once. Nothing continues after unlock | 3 |
| Sarvam says "10 December" or "not" wrongly | You mark it wrong. It is not shipped | 4 |
| Credits run out or the key is wrong | Clear message. What was made is kept | 4 |
| A figure the code cannot read aloud | Shown, not spoken, and said so | 1 |

## Your phone check

Airplane mode on, sound on.

1. **DU notice:** open the 15 December page and press Listen, in Hindi and then English. You hear the approved recording and the right line is highlighted.
2. **Your answer:** open the DU case for 18 December and press Listen. If the phone voice passed Task 2, you hear both answers, and can say which date goes with which. If not, the text stays with the "not verified" message. Both are correct results.
3. **Your own text:** listen to a case with your own paragraph. Sarvam is never offered.
4. **Controls:** pause, next, previous and speed work.
5. **Lock:** lock the phone while it speaks. It stops, and stays silent after you unlock.
6. **Leave:** open another app while it speaks. It stops.
7. **Update:** listen to the ONS update in both languages.
8. **Covered page.** Switch from clear to covered during preparation. Confirm only the date-free explanation is heard in each approved language. Test Next, Previous, language change and resume. Confirm the visible issue date remains readable and private content stays protected.

After you say it passed: merge to `main`, tag `phase-04`, push. Phase 5 starts only when you ask.

## How it will be built

Continue the six tasks on `phase-04`. Keep voice selection, approval of exact recordings and final phone sign-off with the owner.

---

# Build order and findings (approved 30 December 2026)

## Context

These build notes track the original implementation sequence. Follow the readiness requirements above for current checks. A historical observation does not qualify a voice or authorize spending.

**Target.** Explain documents aloud in Hindi and English, line by line. Use only approved public recordings or a qualified phone voice. Keep private text readable when no voice qualifies.

## Initial observations before implementation

- `main` is clean at `ece1405`, tag `phase-03`. C has 3.5 GB free, D 132 GB. `services/api/.env` is ignored by Git and does not exist yet.
- The five companion files are not in `docs/reviews/`. I will record them as not supplied.
- The phone is connected, with airplane mode on. Android's per-app traffic list is readable and has rows for other apps. The speech app (UID 10200, version code 210704080) still has **no row**, so nothing is proven yet.
- The script counts agree with the plan: 20 clear line explanations, 1 covered and 3 update notes, times two languages = 48.

## Found in the code, and how I will handle it

| Found | Handling |
|---|---|
| The covered page object mixes in explanations from the clear page, including the issue date | Listen does not use that list. It uses only the one covered entry (lines 15 and 16) |
| The Harbour note is itself about a withdrawal, so "withdrawn source stops the recording" would silence it | A **page** recording stops when its source is withdrawn. An **update note** stops only when that release itself is withdrawn. A made-up withdrawal never silences a real source |
| The made-up "21 December" notice page in the demo has no entry among the 48 | It has no recording and is treated as private |
| In Updates, each item is one large button | Listen goes beside it, not inside it. It is tied to the release, never to the case title |
| `updates.review` and `updates.check` change cases without telling any screen | They get one "something changed" signal, which stops the sound |
| The PC server passes on only GET requests, always as JSON | It will also pass on sound files. POST stays closed there, so the private route cannot be reached over the cable |
| Android's speech permission entry (`queries`) is only in the Phase 0 test module | It is also added to the vault module |
| The Phase 3 plan was never copied to `docs/plans/` | Outside this phase. I will only mention it in the report |

## Choices the plan left open

- **Stopping happens in Kotlin first,** then the screen is told. `Audio.kt` owns the sound, the playback ID, sound focus, the headphone event, screen lock (reusing `LockWatch`) and leaving the app. It does not depend on `Session.generation` or on app lock being on.
- **Speech app check.** The earlier `ContextWrapper` design was superseded. `Voice.kt` checks that Google is the only visible engine, validates its signer, version and phone build, and checks the selected installed voice. Record whether effective engine identity can be demonstrated on the target device. Apply Task 2’s text-only fallback when it cannot.
- **Voice approval** is a small file in the repo, one entry per language: phone build, speech app version and signer, voice name. The app compares all of them, so an Android update also returns it to "not verified". Whether voice **data** changed cannot always be seen; that goes into known limits.
- **MP3 files** ship as Android assets from `packages/fixtures/speech/audio`, the same way as the DU PDFs. The existing `digestAsset` checks the exact bytes before playing.
- **Spending list:** `services/api/spend/ledger.jsonl`, with entry ID, characters, cost and state, but no text and no key. Costs are counted **with 18% GST**, to be on the safe side. An open attempt after a crash counts as charged. If recordings exist but the list is missing, the script refuses to run.
- **Installation identity, limits and consent records** use Python's own SQLite, so "used once" survives a restart. The consent record holds a keyed digest, not the text.

## Working order

Small commits on `phase-04`. Affected tests run as I go, each written before its code.

**0. Start.** The implementation branch is `phase-04`. Keep this plan under `docs/plans/` and record review inputs under `docs/reviews/`.

**1. What is said** (Task 1). New `packages/core/src/spoken.ts` and `speech.ts`, built on `duCase`, `draftCase` and `parseDate`. New `packages/fixtures/speech/public-script.json`, with page version, script digest and sound digest as separate fields.

**2. Player and Listen bar** (Task 3). `Audio.kt`, `Player.kt` and `Voice.kt` (starting from the Phase 0 `Speech.kt`), `listen-core.ts`, `listen.tsx`, and small changes in `case.tsx`, `page.tsx`, `updates.tsx`, `settings.tsx`, `updates-core.ts` and `i18n/*`.

**3. Everything around the recordings that needs no key** (Tasks 4 and 5). `sarvam.py`, `speech.py`, the disabled private route, `make-recordings.py`, `listen.mjs` and `listen.html`. All tested with a stand-in, so nothing is paid. Sarvam's current pages are read first, and field names are taken from `openapi/apis.json`.

**4. Voice test on the phone** (Task 2). `scripts/voice-traffic.mjs` and a made-up-text screen in the **self-test app only**.
   1. Prove that another speech app is refused, at start-up and after reconnecting.
   2. Verify an actual starting count, then run a synthetic control through the verified engine UID. Require both counters to rise. Record the delay. A new row appearing during warm-up requires a fresh trial.
   3. If settling fails, stop as inconclusive. Otherwise take a fresh baseline, measure quiet, online and offline speech, reconnect and complete the delayed observation.
   4. A second control in its own interval.

   If an online voice causes no rise, I try other actions of the **same** app, such as playing a voice sample from its own settings. If none is counted, the result is **inconclusive** and private lines stay as text. The test is never loosened.

**5. Pre-call decisions recorded.** See `services/api/spend/before-first-call.json`. The owner confirmed retention and approved the amendment separately. No new confirmation is implied by this review.

**6. Recordings.** Samples in about four voices per language, and you choose. The 48 entries are made, and you approve or reject each one. The ₹50 stop covers everything.

**7. Finish** (Task 6). Settings, specification chapters 03, 13, 15 and 18, the recorded amendment, checks, builds and the sign-off sheet.

## When I need you

| Step | What |
|---|---|
| 4 | Leave the phone alone for about 30 minutes, once I say so. I switch airplane mode, or ask you to. If a voice is missing, I ask before any download |
| 5 | Already recorded. Recheck only if configuration or scope changes |
| 6 | Choose the voices, then listen to all 48 entries |
| 7 | The 8-step phone check |

## Verification

- **PC, once on the final source, independent groups side by side:** `pnpm test` (packages, sources, public bundle, Git), `pnpm typecheck`, and `uv run --offline pytest` in `services/api`. A failing group is fixed and run again.
- **New checks:** `check-public.mjs` and `check-apk.ps1` also look for the key name, Sarvam's address and the private route, which must be absent, and for all approved MP3 files with the right digests. `git-rules.ts` learns the Sarvam key format if it is documented.
- **Phone, self-test app, one scripted run:** `scripts/phase4-test.mjs`, built on `phone.mjs`. It covers lines and highlight, recordings in both languages, clear-to-covered switch, stop on leaving, UnfoldIt's own traffic at zero, and the Phase 3 offline demo again. Locking the phone while it speaks is in your check, because I never touch your PIN.
- **Pilot:** built with `build-apk.ps1 -Variant pilot`, checked with `check-apk.ps1`, and installed over the old one. Same first install time and data folder shows that nothing was wiped.
- **`docs/signoff/phase-04.md`:** four separate results (public recordings, private Hindi, private English, text fallback), failures, known limits and what was not tested.

Then I stop. Merge, tag and push happen only after you say the phone check passed. Phase 5 is not started.
