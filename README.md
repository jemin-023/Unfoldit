<p align="center">
  <img src="apps/mobile/assets/logo.png" width="94" alt="UnfoldIt">
</p>

<h1 align="center">UnfoldIt</h1>
<p align="center"><strong>Which deadline applies to me?</strong><br>
An Android app that reads your documents, checks the details and shows the line behind each answer.</p>

<p align="center">
  <a href="https://github.com/jemin-023/Unfoldit/releases/download/v0.0.1/UnfoldIt-v0.0.1.apk"><strong>Download Android APK</strong></a> &nbsp;·&nbsp;
  <a href="https://jemin-023.github.io/Unfoldit/#/tour"><strong>Take the interactive tour</strong></a> &nbsp;·&nbsp;
  <a href="https://drive.google.com/file/d/1UA7MVpHW3JuSJzSEyCzXhdP-flRhB1Z0/view?usp=sharing"><strong>Watch the demo</strong></a> &nbsp;·&nbsp;
  <a href="https://unfoldit-eight.vercel.app/#/tests">See the tests</a>
</p>
<p align="center">
  <a href="deck/UnfoldIt_Round2.pdf">Round 2 slides (PDF)</a> &nbsp;·&nbsp;
  <a href="https://github.com/jemin-023/Unfoldit/raw/main/deck/UnfoldIt_Round2.pptx">PowerPoint</a> &nbsp;·&nbsp;
  <a href="https://unfoldit-eight.vercel.app/">Website</a> &nbsp;·&nbsp;
  <a href="https://jemin-023.github.io/Unfoldit/">Website mirror</a>
</p>

<p align="center">CodeSolstice Round 2 &nbsp;·&nbsp; Theme 03, Decode the Boring &nbsp;·&nbsp; Team Kernal Panic</p>

## One student, three notices

Riya wants to withdraw from a Delhi University Ph.D. programme on **18 December**. Her saved PDF says admissions closed on **25 November**. A second notice moves the deadline to **10 December**. A third extends it to **20 December** for a few departments, without naming them.

Which one covers Riya? UnfoldIt keeps both possible results visible, highlights the words that matter and drafts a request for the missing list.

| Check the answer | Compare the notices | Try another date | Ask the office |
|:---:|:---:|:---:|:---:|
| <img src="docs/screenshots/du.png" width="200" alt="DU sample shows 50% or 100% depending on department coverage"> | <img src="docs/screenshots/later.png" width="200" alt="Two extensions with different coverage"> | <img src="docs/screenshots/hypo.png" width="200" alt="Preview for 22 December gives 50% while keeping the saved date"> | <img src="docs/screenshots/draft.png" width="200" alt="An unsent draft asks the office for the list"> |

The dates come from the [16 November](packages/fixtures/raw/du/2026-11-16_extension.pdf), [27 November](packages/fixtures/raw/du/2026-11-27_extension.pdf) and [15 December](packages/fixtures/raw/du/2026-12-15_extension.pdf) notices. The percentages illustrate the demo’s assumed refund rules. Only the institution can confirm a real student’s eligibility.

### What the chatbots said

On 25 December 2026 we gave Riya's saved notice to ChatGPT, Gemini and Claude and asked for her last date, three times each. **None of the nine answers noticed that a newer notice existed.** Told to search the web, two of the three found the newest notice, but none got the refund fully right. This is one case, and chatbots do better on others. The [answers and screenshots](evidence) are in this repository and on the [Tests page](https://unfoldit-eight.vercel.app/#/tests).

## For judges

| Deliverable | Where |
|---|---|
| Final presentation | [PDF](deck/UnfoldIt_Round2.pdf) or [PowerPoint](https://github.com/jemin-023/Unfoldit/raw/main/deck/UnfoldIt_Round2.pptx) |
| Demo video | [Google Drive](https://drive.google.com/file/d/1UA7MVpHW3JuSJzSEyCzXhdP-flRhB1Z0/view?usp=sharing) or the [website](https://unfoldit-eight.vercel.app/#/video) |
| Code walkthrough | [Four checks, with links to the lines](#code-walkthrough) |
| Live project | [Website and tour](https://unfoldit-eight.vercel.app/), [Android app](https://github.com/jemin-023/Unfoldit/releases/tag/v0.0.1) |
| Contributions and AI use | [Who built what](#who-built-what) |

## Why an Android app and not a website?

The papers people worry about are private, and they are usually already on the phone: a photo, a PDF or a file someone shared.

| What people need | Why we built it as an app |
|---|---|
| **Keep papers private** | Text is read on the phone itself, and cases stay there in an encrypted database. Nothing goes to the AI until you approve it. A website would usually have to upload the paper first. |
| **Work without internet** | Saved papers, search, sums and date checks still work offline. |
| **Bring in a paper quickly** | Take a photo, or share a file to UnfoldIt from another app. |
| **Not miss the date** | Reminders are set on the phone, so they can arrive with the app closed and no internet. They can be a few minutes late. |

The cost is that you have to install it, and it is Android only for now. That is why the [website](https://unfoldit-eight.vercel.app/) has a full tour and the demo video, so you can see how it works without installing anything.

## Try it in 90 seconds

**No installation needed.** Open the [tour](https://jemin-023.github.io/Unfoldit/#/tour), choose **DU sample** and use Next to follow the case. Search for “office” or “correction” to jump to another feature. Watch the [demo video](https://drive.google.com/file/d/1UA7MVpHW3JuSJzSEyCzXhdP-flRhB1Z0/view?usp=sharing) (also on the [video page](https://unfoldit-eight.vercel.app/#/video), with a longer silent walkthrough of every screen).

**On Android**, install the [signed v0.0.1 release](https://github.com/jemin-023/Unfoldit/releases/tag/v0.0.1) on an ARM64 phone running Android 7 or later. No account is required.

1. Choose **Add new → DU withdrawal sample → Check it**. Review the three pages and save the sample.
2. In **Answer**, choose **I don’t know** if you have no official list. Look for the two outcomes on 18 December.
3. Open **Evidence** and compare the scope of the two extensions. Open the page to see the highlighted sentence.
4. In **Try another date**, enter **2026-12-22**. Both paths now give **50%**. Leave the preview without changing the saved date.
5. Select **Ask the office for the list**. Check the recipient, draft and attachment. Choose **Practice only** to finish without sending anything.

> **Before installing over a pilot build:** An earlier pilot uses a different signing key. Android may reject the update. Uninstalling removes local cases, so preserve any work you need first. Use only public samples with the online AI service.

## What you can check

| Bring a document | Ask a question | Check the arithmetic | Review a correction |
|:---:|:---:|:---:|:---:|
| <img src="docs/screenshots/imported.png" width="190" alt="PDF page review with rotation, crop and retake controls"> | <img src="docs/screenshots/answer.png" width="190" alt="Local search returns the deadline and a link to page 1, line 17"> | <img src="docs/screenshots/receipt.png" width="190" alt="The printed total is ₹140 but the line items add to ₹120"> | <img src="docs/screenshots/onsmore.png" width="190" alt="A proposed correction from 62% to 65% with accept and keep options"> |

- **Read a paper.** Scan a page, pick a PDF, import a photo, paste text or open a Word, Excel or PowerPoint file. Review the pages and choose whether to keep the original, pictures or words.
- **Find the evidence.** Search a saved paper offline. Try [the original DU PDF](evidence/inputs/du_phd_notice.pdf) and ask “last date”. The answer points to the date on that page. The three-notice sample above shows what later papers change.
- **Check an amount.** Two items cost ₹50 and ₹70. The receipt asks for ₹140. UnfoldIt flags the ₹20 difference so you can check whether a charge is missing.
- **Compare two documents.** Check a promise against a contract, an invoice against an order or a checklist against the material you have.
- **Review a changed figure.** In the ONS example, the supervisors’ figure changes from 62% to 65%. That crosses a 64% threshold. The word “majority” still holds and the overall figure stays at 62%. You approve each proposed edit.

| Compare papers | Listen in Hindi | Plan a follow-up | Review AI access |
|:---:|:---:|:---:|:---:|
| <img src="docs/screenshots/split.png" width="185" alt="Three comparison modes"> | <img src="docs/screenshots/hindi.png" width="185" alt="Hindi explanation with line-by-line playback"> | <img src="docs/screenshots/task.png" width="185" alt="Task form with a fixed date or days after receipt"> | <img src="docs/screenshots/consent.png" width="185" alt="Preview of the lines the AI service would receive"> |

**Keep working after the first answer.** Search saved cases by title, quote or date. Use Plan to compare deadlines, count from receipt or allow reminders. Review the draft and attachment before choosing a messaging app. History keeps the earlier case result available for comparison.

The images combine Android pilot captures with the receipt and AI consent screens from the team’s Round 2 tests. Controls vary by build.

## What works offline and what leaves the phone

| Feature | Availability and data use |
|---|---|
| Local reading and storage | The phone reads pages, finds matching lines and stores cases in an encrypted database. App lock is optional. Local reminders work offline. |
| Online AI | With internet and a configured gateway, ask in English or Hindi. Review the proposed text and tap lines to hide them before approving. The gateway forwards approved content to Sarvam AI. |
| Page images and voice | Enhanced reading sends the page image after a separate choice. Voice questions send audio for transcription. Online read-aloud sends the answer text. |
| Track changes | Pick the public web page a paper comes from. The app reads it again when you open it, at most every six hours, and shows which lines changed. It does not check while the app is closed, and PDFs and some sites cannot be watched. |
| Updates and backup | Sample updates are simulated. The signed notice feed and server backup are offline in this release. Keep your original documents. |

See [privacy and retention](docs/release/privacy.md) and the [security review](docs/release/security-review.md). Check consequential decisions with the issuer.

## How we tested it

On 31 December 2026 the team asked 80 questions about 20 made-up documents on an Android phone. Sixty questions had answers in the papers. Twenty tested whether the app would acknowledge missing evidence.

| Measure | Latest development run | Earlier run on unseen synthetic papers |
|---|---:|---:|
| Correct answers when the paper had an answer | **59 / 60** | 51 / 60 |
| Correctly declined questions with missing evidence | **20 / 20** | 14 / 20 |
| Correct arithmetic checks | **12 / 12** | 7 / 7 |

The development run recorded **zero invented values**. The arithmetic checks overlap with the questions. These runs used different builds and papers, so the columns cannot establish an improvement on unseen documents. A fresh unseen evaluation remains open.

- [Phone tests, failure cases and scoring](docs/signoff/phase-15.md)
- [47 withdrawal dates and the ONS correction](docs/signoff/phase-01.md)
- [Original comparison protocol and results](tests/RESULTS.md) and [screenshots from the comparison](https://jemin-023.github.io/Unfoldit/#/tests)
- [AI costs and assumptions](docs/release/ai-cost.md)

## How it works

The AI proposes an answer. Code on the phone checks numbers and quotations against the paper, performs arithmetic and keeps unsupported details out of the result. A sentence printed on a page cannot authorize an action.

### Code walkthrough

Four short pieces of code decide what a person gets to see.

| The question | What the code does | Read it |
|---|---|---|
| Did the AI write a number or date of its own? | Values must come from facts the code has checked. A loose number, date or web address rejects the answer. | [`checkWords`](https://github.com/jemin-023/Unfoldit/blob/d5e30fc/packages/core/src/agent/words.ts#L35-L43) |
| Is every part of the answer proved? | Each part must point to a checked fact or a line on the paper. No proof, no answer. | [`checkAnswer`](https://github.com/jemin-023/Unfoldit/blob/d5e30fc/packages/core/src/agent/answer.ts#L99-L148) |
| Do the amounts add up? | The AI only says which amounts belong together. Code adds them and compares the result with the printed total. | [`record.sums`](https://github.com/jemin-023/Unfoldit/blob/d5e30fc/packages/core/src/agent/record.ts#L129-L155) |
| Can a paper make the AI ask for a PIN? | The AI may ask the person a question, but one that asks for a PIN, OTP or password is refused, whatever the paper told it. | [`asksForSecret`](https://github.com/jemin-023/Unfoldit/blob/d5e30fc/packages/core/src/agent/words.ts#L45-L47) |

<details>
<summary><strong>Architecture and source map</strong></summary>

![Phone, optional AI gateway, public notice service and encrypted backup](docs/screenshots/architecture.png)

The diagram includes the notice and backup services tested during development. Both are offline in the public build.

| Component | Responsibility |
|---|---|
| [Android app](apps/mobile) | Expo, React Native and Kotlin screens, device reading, speech and reminders |
| [Core](packages/core) | Document rules, comparisons, evidence checks and planning |
| [Store](packages/store) | Encrypted case storage and backup logic |
| [FastAPI gateway](services/api) | Provider credentials, request validation, usage limits and public notice endpoints |
| [Review service](services/review) | Human review of proposed public changes |
| [Fixtures](packages/fixtures) and [evaluation](packages/evaluation) | Sample papers, regression cases and scoring |
| [Website source](https://github.com/jemin-023/Unfoldit/tree/website-unfoldit/website) | React tour, video, downloads and evidence gallery |

</details>

<details>
<summary><strong>Build and test locally</strong></summary>

Use Node.js 22.18+, pnpm 11, uv, JDK 17 and the Android SDK. Follow the [setup guide](docs/release/ai-setup.md) for Windows instructions, signing and gateway configuration. Keep all provider keys on the server.

~~~bash
git clone https://github.com/jemin-023/Unfoldit.git
cd Unfoldit
scripts/install.sh
cd services/api
cp .env.example .env
# Set SARVAM_API_KEY and AGENT_SIGNING_KEY in .env, then set AGENT_ON=on.
uv run --env-file .env python serve.py --agent
~~~

In a second terminal at the repository root, connect an Android phone with USB debugging enabled and configure signing as described in the setup guide.

~~~bash
UNFOLDIT_AGENT_HOST=http://127.0.0.1:8768 scripts/build-apk.sh selftest
adb install -r build-output/unfoldit-selftest.apk
adb reverse tcp:8768 tcp:8768
~~~

Run the checks from the repository root.

~~~bash
pnpm typecheck
pnpm test
cd services/api
uv run pytest
~~~

</details>

## What comes next

None of this is built yet. It is what we would do to turn UnfoldIt into a real product.

**First, make it ready for everyone**

- **Test it again on papers it has never seen,** then run a pilot with real students.
- **Turn on the notice server.** It is built but offline today. Once it runs, a phone can hear about a new notice without the person opening the app.
- **iPhone app.** The document rules, sums and answer checks are shared TypeScript, and the screens use React Native, so much of the work carries over. The camera, page reading, encrypted storage and reminders are written in Kotlin and need an iPhone version.
- **More Indian languages,** starting with the ones our pilot users ask for.

**Then, the bigger ideas**

| Idea | What it would do |
|---|---|
| **"This changed" alerts** | One student saves a notice. When the university replaces it, everyone who saved the old one is told, without us seeing their other papers. |
| **Forward it on WhatsApp** | Send a notice to a UnfoldIt number and get back the date, the line that proves it, and whether a newer notice exists. Only for public notices, because the paper leaves the phone. |
| **Point your camera at a notice board** | Old dates get crossed out on the screen, with the new date beside them. |
| **Family mode** | Help a parent with their bills and letters from your own phone. They choose which papers you can see. |
| **A deadline map** | See every date from all your papers in one place, and what each missed date would cost you. |
| **A stamp for official notices** | Colleges publish notices with a QR code. Scan it to see whether this is still the latest version. |
| **AI that never leaves the phone** | A small model on the phone answers questions, so even private papers need no internet. |

**How it could pay for itself.** Free for students and families. Colleges and offices would pay to publish notices that people can check, and to get fewer "is this still the last date?" calls.

## Who built what

We split the work by phase. This is taken from the commit history, where each part can be checked.

| Tarun Ahuja | Jemin Morabiya |
|---|---|
| **Research and specification:** the first research reports, the app specification and the development plan | **Research:** the agent research, and the live test of ChatGPT, Gemini and Claude |
| **Foundation (phases 0 to 3):** project setup, the refund rules, matching a draft to its sources, the encrypted vault, the first screens in English and Hindi, repairing a corrected figure, and questions to the office | **Reading papers (phase 5):** camera, PDF and shared files, on-device text recognition, page layout, and the paper screen |
| **Listening (phase 4):** read-aloud, voice recordings and voice checks | **Public updates (phases 7 and 8):** checking official pages, signed updates, two-person review, watches and alerts |
| **Comparing (phase 6):** Word files, added sources, two papers side by side, and invoice sums | **Plans and backup (phases 9 and 10):** plans, reminders, sending through the user's own apps, and encrypted backup |
| **Education checks (phase 11):** the Delhi University and UGC case, and the replay of the UK correction | **Questions, public status and evaluation (phases 12 and 14):** directed by Jemin, committed by Claude |
| **AI reading (phase 15):** the first gateway, the consent screen, and the tests on unseen papers | **AI reading (phase 15):** the agents, web search and cost work (directed by Jemin, committed by Claude), then the live phone run, voice, better page reading and the hosted gateway |
| **Design and website:** the app redesign, the guided tour, the website and the demo video | **Track changes and slides:** following a public web page, and the final slides (made with Claude) |

**AI tools we used.** Claude helped with research, planning, code, tests, reviews, design and the slides, and is named as co-author on most commits. Gemini helped with some of the code for reading papers. GPT, Gemini and Claude wrote or marked test drafts.

**Inside the app.** Sarvam AI, DeepSeek through Sarvam, and Tavily for web search. The main third-party parts are Expo, React Native, Google ML Kit, SQLCipher and FastAPI.

---

**Team Kernal Panic** · Tarun Ahuja and Jemin Morabiya<br>
[Round 2 presentation](deck/UnfoldIt_Round2.pdf) · [Download PowerPoint](https://github.com/jemin-023/Unfoldit/raw/main/deck/UnfoldIt_Round2.pptx) · [Android releases](https://github.com/jemin-023/Unfoldit/releases)
