# Switching on the AI, step by step

The app and the gateway work without any key. The app then says that AI is not set up, and the basic reading goes on. This page is for the person who adds the keys. **A key belongs only in `services/api/.env` on that computer, or in the settings of the host.** Never put one in a chat, a commit, a screenshot or the app.

## 1. Get the code

```
git clone https://github.com/jemin-023/Unfoldit.git
cd Unfoldit
```

If it is there already: `git switch main` and `git pull`. Needed: Git, Node 22.18 or newer, [uv](https://docs.astral.sh/uv/), and for building the app JDK 17 with the Android SDK, as for every earlier phase.

Install the project's own locked packages with `scripts/install.sh` (Linux or macOS) or `scripts\install.ps1` (Windows).

## 2. Put the keys in their places

Linux or macOS:

```
cd services/api
cp .env.example .env
python3 -c "import secrets; print(secrets.token_hex(32))"
```

Windows (PowerShell):

```
cd services\api
Copy-Item .env.example .env
uv run python -c "import secrets; print(secrets.token_hex(32))"
```

Open `.env` in an editor and fill in:

| Line | What goes there |
|---|---|
| `SARVAM_API_KEY=` | The key from the Sarvam dashboard. **Needed** |
| `SARVAM_READING_KEY=` | A second Sarvam key, if there is one. See below |
| `AGENT_SIGNING_KEY=` | The 64 characters that the command above printed. **Needed.** It is your own secret and comes from nobody |
| `AGENT_ON=` | `on` |
| `TAVILY_API_KEY=` | The key from Tavily. Without it nothing is searched on the web, and all the rest works |
| `TAVILY_SPARE_KEY=` | A second Tavily key, or empty. It is asked when the first one has no credit left or is turned away |
| `AGENT_PRIVATE=` | Leave `off`, or see step 6 |

**Two keys.** The first pays for the answers: Conductor, Writer, Researcher and Checker. The second pays for reading and voice: page pictures (Sarvam Vision, ₹0.50 a page), the Reader, the spoken question (Saaras, ₹0.49 a minute) and "Read aloud" (Bulbul, ₹2 for 1,000 characters), all before GST. When one key has no credit left, the other one takes over until the gateway is started again. With one key, that one does everything. The ceilings count both together.

The other lines have working values. The first ceilings are ₹300 in total, ₹100 a day, ₹15 a day for one phone and ₹2 for one question.

## 3. Start the gateway

In `services/api`:

```
uv run --env-file .env python serve.py --agent
```

It prints `AI gateway: http://127.0.0.1:8768`, whether private papers are allowed and whether web search is on. If something is missing it says which line, never its value. If Sarvam does not accept the key later, this window says so too, and nothing is counted as spent for that. Leave the window open.

## 4. See that the key works, without the phone

In a second window, from the top folder of the project. This sends three made-up papers and costs a few paise:

```
node scripts/agent-live-smoke.ts http://127.0.0.1:8768
```

## 5. Build the app and connect the phone

The self-test app may use the gateway over the USB cable. It is a separate app, so the installed one keeps its papers. A signing file is needed, as before (`scripts\new-pilot-key.ps1` makes one on Windows).

Linux or macOS:

```
UNFOLDIT_AGENT_HOST=http://127.0.0.1:8768 scripts/build-apk.sh selftest
adb install -r build-output/unfoldit-selftest.apk
adb reverse tcp:8768 tcp:8768
```

Windows (PowerShell):

```
$env:UNFOLDIT_AGENT_HOST = 'http://127.0.0.1:8768'
scripts\build-apk.ps1 selftest
adb install -r build-output\unfoldit-selftest.apk
adb reverse tcp:8768 tcp:8768
```

`adb reverse` has to be given again after the cable was out. Then add a **made-up** paper, open it, and use the card "Ask AI about this paper". With `AGENT_PRIVATE=off` choose "This paper is public. Read it". If the card says that AI is not set up, look at the window of step 3 and at the `adb reverse` line.

## 6. What `AGENT_PRIVATE` does

- **off** (as delivered): the gateway refuses every paper that the user has not called public. Nothing of a private paper reaches Sarvam.
- **on**: a private paper is read too, but only after the user has seen the exact text and said yes to that one paper. There is no way to say yes for all papers.

Before it is switched on for other people, settle this with Sarvam: their page describes a setting that keeps nothing for "Model APIs", and it does not say whether that covers the chat models and the Checker used here. Phone numbers, e-mails and long numbers are replaced on the phone first. Names and addresses are not, unless the user hides the line.

## 7. Public notices, read once for everybody

The ordinary server (`uv run python serve.py`, without `--agent`) can let AI read what changed in a public notice, once, as a help for the person who writes the update. It is off unless that server gets the same settings: `uv run --env-file .env python serve.py`. It then spends from the same ceilings as the phones.

## 8. A gateway for people without a cable

It runs at Vercel, in the project `unfoldit-ai`, since 31 December 2026. In `services/api`:

```
npx vercel link --project unfoldit-ai
npx vercel env add SARVAM_API_KEY production      # and the other lines of .env in the same way
npx vercel deploy --prod
UNFOLDIT_AGENT_HOST=https://unfoldit-ai.vercel.app ../../scripts/build-apk.sh pilot
```

There are two ways to run it:

| | Settings |
|---|---|
| **For the hackathon, as it runs now** | `AGENT_NO_LIMITS=on`, no access code, `AGENT_PRIVATE=off`. Nothing counts or limits the spending: whoever has the app or finds the address can use up the credit of both Sarvam keys |
| **For longer** | `AGENT_NO_LIMITS` empty, ceilings of your own, and an Upstash Redis database for the counters (`UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`). `AGENT_DEMO_TOKEN` can be a word that people enter under Settings |

Without the Upstash lines and without `AGENT_NO_LIMITS` a hosted gateway stays off, because its limits would have no memory.

**After the hackathon:** delete both keys in the Sarvam dashboard, then the project `unfoldit-ai` at Vercel. The app goes on without AI.

## 9. Two things to measure with the key

The prompts changed after the live test of 31 December, so two figures are open. Both runs use the 20 development papers in the repository, all made up, and need the gateway of step 3, with `AGENT_DEMO_TOKEN` empty. One pass should cost between ₹2 and ₹10.

```
node scripts/score-agent.ts --live packages/fixtures/agents/dev/papers.json http://127.0.0.1:8768 first-run.json
```

- **"I don't know":** `abstained` should be 20 of 20, as with the old rules. On 31 December it was 15 of 20 here and 14 of 20 on unseen papers. The old rules may go only if a pass over **unseen** papers, which are kept outside the repository, reaches it too, and the owner agrees.
- **The cheaper reading:** set `AGENT_READER=compact`, start the gateway again, and run the same line with another file name. If `correct` and `actualSums` are no lower, keep it. It roughly halves the price of reading a paper.
