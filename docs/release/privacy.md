# What UnfoldIt keeps, sends and may use

**A draft made from the code. It is not legal advice and nobody has accepted it.** Before the app is given to strangers, the owner and somebody with legal knowledge have to check it, above all for children and students, and for the law of each country. A test compares the two tables below with the code, so a new permission or address cannot be forgotten here.

## What stays on the phone

Papers, photos, texts, cases, plans, reminders and receipts are kept in an encrypted store on the phone. The phone's own cloud backup never contains them. Photos of papers are read on the phone, unless somebody asks for the better reading below. There are no accounts, no advertising, no analytics and no crash reports.

## What leaves the phone

| When | Who gets it | What |
|---|---|---|
| "Check for updates", and the checks while the app is closed | Our server | The name of the public feed, the number of the last update, the names of public releases. As with every connection, also the network address and the time |
| Push hints, only in a build that has them, and only while the checks are on | Google | That this phone follows one topic common to everybody. The hint says only "look now" |
| Backup, only if somebody turns it on | Our server | Encrypted parts. The server sees sizes, counts, times and the network address, and cannot read the content |
| A public label, only if somebody opens it | Our server | The number of a public record. No case |
| A report on that page, only if somebody sends it | Our server | The words that were shown before sending |
| Optional AI reading, in a build and gateway that have it enabled, after the user approves a preview | UnfoldIt's agent gateway and Sarvam AI | The approved document lines, redacted question, and working evidence for that run. The preliminary redaction can miss names, addresses and identifiers. The user can hide more lines before sending |
| "Read it more exactly", only after a tap below the sentence that says so | UnfoldIt's agent gateway and Sarvam's Document AI | The picture of each page of that paper, cropped as shown, with everything on it. **Sarvam keeps uploaded documents for 45 days by default** ([its page](https://docs.sarvam.ai/doc-ai/resources/data-retention), read on 31 December 2026; another page of theirs says 8 days). Our gateway keeps nothing of it |
| A spoken question, only while the microphone button is on, at most 30 seconds, and only for a paper that AI may read | UnfoldIt's agent gateway and Sarvam's speech to text | The recording. It stays in memory on the phone and on our server. The words are shown before they are asked |
| "Read aloud" below an AI answer, only after a tap | UnfoldIt's agent gateway and Sarvam's text to speech | The words of that answer |
| "Track changes" on a saved paper, only after the user searched for or pasted a page and picked it | UnfoldIt's agent gateway, Tavily for the search, then the watched website | The search words that the user saw and could edit, and afterwards the address of the public page, again when the app is opened and at most every 6 hours. The page's text and what changed stay in the encrypted store of the phone. The website sees our server and not the phone |
| A web search of the AI, in a gateway that has a search key. For a private paper only after the user has seen the words and said yes | UnfoldIt's agent gateway and Tavily, then the websites whose pages are opened | One short question. Phone numbers, e-mails, long numbers and names found on the paper are refused. The websites see our server and not the phone |
| A message by WhatsApp, only after a tap on WhatsApp | WhatsApp, or the website `wa.me` in the browser if the app does not take the link | The subject and text of the message, and the phone number if there is one. Nothing goes to the other person until the user presses send in WhatsApp |
| A mail or a file that somebody hands on | The app and the person they chose | Exactly what they approved. Those can keep it |

The local paper question tool, linking and reading aloud need no network. The optional AI card uses the network only after approval. A phone voice is offered only if it was checked on that phone. An AI answer is sent to a voice service only by "Read aloud". The gateway takes page pictures, recordings and answers of a private paper only if private reading is switched on there.

The hosted AI gateway defaults to private reading off. Its public-paper option is for questions and documents that contain only public or made-up information. The gateway for the hackathon runs at Vercel in Mumbai with `AGENT_NO_LIMITS=on`, and then keeps no counters at all; Vercel sees the connection and its network address. With limits, the gateway retains counters and pseudonymous identifiers for enforcing them: a random name for the phone, and a keyed digest of the network address that changes every day. It does not persist the approved lines. Search results and pages found for a paper that the user called public are kept for one day and used for everybody. Nothing of a search for a private paper is kept.

On the phone the AI card keeps its answers in memory only. They are gone when the app is locked or closed. The encrypted store holds the choice under Settings, an access code if one was entered, and the random name. Sarvam describes configurable workspace retention and a no-retention option for Model APIs. The setting for the project's workspace and its coverage of the separate Checker calls still require confirmation. [Sarvam data retention](https://docs.sarvam.ai/api/platform/data-retention)

The separate web gateway routes send the approved query to Tavily and open a public result on request. Tavily's policy allows some query data to improve later results where the contract permits. [Tavily privacy policy](https://www.tavily.com/privacy)

## Addresses in the code of the app

| Address | Used for |
|---|---|
| `127.0.0.1:8765` | Our updates over the USB cable. A build for people gets an https address instead, given at the build |
| `127.0.0.1:8768` | The isolated agent gateway over the USB cable. A connected build for people requires an HTTPS origin supplied at build time |
| `wa.me` | WhatsApp's own link. Opens a chat with the number and the text already filled in, only after a tap |
| `example.com` | Only the self-test app, one empty request to show that its counter would notice traffic |
| `www.googleapis.com` | Reading picked Drive files. Not connected in any build, and in no bundle |
| `oauth2.googleapis.com` | Ending the access to Drive. The same |

Google's push library brings addresses of its own, which this table cannot show.

## Permissions

| Permission | Why |
|---|---|
| `android.permission.USE_BIOMETRIC` | App lock |
| `android.permission.INTERNET` | Updates, backup and optional AI reading |
| `android.permission.ACCESS_NETWORK_STATE` | To check only when there is a network |
| `android.permission.WAKE_LOCK` | To finish a check that has begun |
| `android.permission.RECEIVE_BOOT_COMPLETED` | Checks and reminders go on after a restart |
| `android.permission.FOREGROUND_SERVICE` | Brought by Android's library for background work |
| `android.permission.CAMERA` | Photos of papers, taken inside the app |
| `android.permission.RECORD_AUDIO` | A spoken question. Asked for on the first tap of the microphone button |
| `com.google.android.c2dm.permission.RECEIVE` | Push hints |
| `android.permission.POST_NOTIFICATIONS` | Notes about reminders and updates. The phone asks first |

## How long our server keeps things

| What | How long |
|---|---|
| Public records | For good, because old versions must stay provable |
| Backup | The last 3 versions. 30 days after a deletion the bytes are removed. The same for an account without any phone |
| Parts of an upload that was cut off | One day |
| Reports about a public record | **Not decided.** Today for good, also after a person has closed them |
| Network addresses | One minute, only in memory, to stop floods. The program writes no log of requests. A host in front of it may |
| Agent gateway | The gateway sends text to the model and stores budget and rate counters, on its own disk or in the Redis store of the host. Results of public searches stay for one day. It does not write a private document or question anywhere. Confirm the provider's retention settings before enabling private documents for anyone outside the test |

## To be settled before strangers use it

1. Who is responsible, with an address that somebody reads.
2. How to ask for deletion, also without the app and after losing the phone. Without its code nobody can tell which backup is whose, and the text must say so.
3. How long reports are kept.
4. Where the server stands and who can reach it.
5. The words about push. The settings page of the app says that the checks "are the only things that use the network". In a build with push hints Google also learns that the phone follows our common topic, and that sentence has to say so.
6. Rules for users who are not of age.
