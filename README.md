<p align="center"><img src="apps/mobile/assets/logo.png" width="120" alt="UnfoldIt logo: an opened paper with a tick"></p>
<h1 align="center">UnfoldIt</h1>
<p align="center"><b>Papers, made simple.</b><br>An Android app that reads a bill, notice or letter, checks it, and tells you what to do.</p>

## What it does

Take a photo of a paper. UnfoldIt then

- **checks the sums.** A bill whose parts come to ₹120 but that says ₹140 gets a warning
- **finds the dates**, and saves a reminder with one tap
- **answers questions** in English or Hindi, typed or spoken, and shows the line of the paper that proves the answer
- **says "I didn't find this"** when the paper does not say it
- **writes a message** that you can check and send yourself
- **watches public notices** and shows how a later correction changes your case

## Why it is not a chatbot

The AI only proposes. Ordinary code then checks every number, date and quote against the paper, does the arithmetic, and leaves out what it cannot confirm. Words printed on a paper are never followed as instructions: a paper that asked for a UPI PIN changed nothing in our test.

| Live test on 31 December 2026: 20 made-up development papers, 80 questions | |
|---|---|
| Right answers | 59 of 60 |
| "I don't know" where the paper has no answer | 20 of 20 |
| Sums checked rightly | 12 of 12 |
| Invented values | 0 |

These are the papers we developed with. The final version has not been scored on unseen papers yet. Details are in the [sign-off sheet](docs/signoff/phase-15.md).

## Privacy

- Papers are kept in an encrypted store on the phone. There are no accounts, no ads and no analytics.
- The app shows the text before AI reads a paper, and sends it only after a yes. Any line can be hidden.
- The server for the judges takes only papers that the user calls public. **Please use a sample paper and not a private one.**
- [What is kept, sent and allowed](docs/release/privacy.md)

## How it is built

```
Phone (Expo, React Native, Kotlin)            AI gateway (FastAPI)          Sarvam AI
  photo, on-device reading, encrypted   -->     holds the keys,       -->     answers, Hindi page reading,
  store, checks, reminders, screens     <--     checks the shape      <--     checking, voice in and out
```

Small agents share the work: a Reader takes the facts from the paper, a Conductor plans, a Writer drafts, a Researcher can search the web if a search key is set (off at the moment), and a Checker tests each sentence. The loop and all its rules run on the phone.

| Folder | What is in it |
|---|---|
| `apps/mobile` | The Android app and its Kotlin modules (camera, reading, encryption, voice) |
| `packages/core` | The rules: understanding papers, checks, plans, the agent loop |
| `packages/store` | The encrypted store and backup |
| `services/api` | The AI gateway and the server for public notices |
| `services/review` | The tool with which a person approves public updates |
| `packages/fixtures`, `packages/evaluation` | Made-up papers and the scoring |
| `docs`, `UnfoldIt_Final` | Plans, results of every phase, and the specification |

## Run it yourself

Needed: Node 22.18 or newer, pnpm 11, [uv](https://docs.astral.sh/uv/), JDK 17, the Android SDK, and a Sarvam key.

```
scripts/install.sh
cd services/api && cp .env.example .env      # fill in SARVAM_API_KEY and AGENT_SIGNING_KEY, set AGENT_ON=on
uv run --env-file .env python serve.py --agent
```

In a second window, with the phone on the USB cable:

```
UNFOLDIT_AGENT_HOST=http://127.0.0.1:8768 scripts/build-apk.sh selftest
adb install -r build-output/unfoldit-selftest.apk && adb reverse tcp:8768 tcp:8768
```

A signing file is needed for the build. [All steps, also for Windows and for hosting the gateway](docs/release/ai-setup.md). No key is in this repository or in the app.

Tests: `pnpm typecheck`, `pnpm test`, and `uv run pytest` in `services/api`.

## Known limits

- Android only, on 64-bit ARM phones. AI answers are in English and Hindi.
- AI needs the internet. Without it the app still reads the paper on the phone and finds lines in it.
- "Check for updates" and backup need our second server, which is not online. In the submitted app they say that they cannot connect.
- It is not legal or financial advice. Check important things on the paper itself.
