# What mainstream AI agents can already do for "read, find what is unclear, ask, chase, tell me" (December 2026)

**Pages accessed 25 December 2026.** Extends `Complex information tools beyond chatbots\chatbot_ceiling.md`; not repeated here.

**No product was tested.** Every capability below comes from help pages, press or someone else's test.

**Tags**
- `[READ]` = page opened with an automated extraction tool. Check exact wording before quoting it on a slide.
- `[SNIPPET]` = seen only in a search summary.
- `(vendor)` = the company says so.
- `[ROLLOUT GAP]` = missing in India today, likely to arrive. Not a moat.

## 1. Which product can do each step, and what needs confirmation?

### Takeaway
**By email, the loop is nearly commodity.** ChatGPT dots have documented parts for all of it: read, email a third party, watch for the reply, run a recurring check, report back. Dots reached Plus in India this month (Rs 1,999); third-party email on Indian Plus accounts is likely but not explicitly confirmed. No source documents the same loop over WhatsApp to third parties. AI phone calls to businesses are US-only at Google and Meta.

### Cited Findings

**Capability table.** Y = documented. P = partly. N = the source says no. ? = not found, which is not proof of absence.

| Product (India status) | Reads document | Emails a third party | WhatsApps a third party | Reads their reply | Repeats on a schedule | Phones a business | Confirmation |
|---|---|---|---|---|---|---|---|
| **ChatGPT dots** (India: Plus, gradual) | Y | **Y, from its own address** | ? | **Y, email; can watch a thread** | Y | ? | Draft shown unless you pre-instructed the send |
| **Gemini Tasks** (India: free) | Y | P: replies, forwards, drafts | ?; see next row | P: Gmail search; waiting not documented | Y | US only | **Always** for sending |
| **Gemini on Android, WhatsApp link** | Y | - | **Y, text only** | P: notifications only, not history | ? | WhatsApp voice call for you to talk on | Not stated on the page |
| **Gemini screen automation** (India: some phones) | - | - | ?; uses the linked app instead if one exists | ? | ? | ? | Aims to ask before messages; you do the final step |
| **Claude, Cowork and Duet** (Duet in India: preview, waitlist) | Y | **Y, your Gmail** | ?; Duet page says no "text messages to other people" | Y, Gmail | Y; Duet follows up quiet threads | **N for Duet** | Duet asks before sending. Gmail connector can run without asking in Auto mode |
| **Meta Muse** (India: iOS and WhatsApp; Android later) | ? | Y `[SNIPPET]` | ? | P: manages email | P: briefings | US paid only | Separate "Sentinel" check, prompts when it judges necessary `[SNIPPET]` |
| **Perplexity Computer** (paid; India not stated) | Y | Y, via Gmail or Outlook | ? | Y, email triggers | Y | ? | Not stated |
| **Microsoft Copilot Tasks** (India not found) | Y | ? | ? | ? | Y | ? | ? |
| **Siri AI** (English (India); recent iPhones) | P | ? | Y `[SNIPPET]` | P: searches messages | ? | ? | Asks before sending `[SNIPPET]` |
| **Samsung Bixby** (India, One UI 8.5) | ? | ? | ? | ? | ? | ? | ? |
| **Instinct** (India: own app, Telegram, Signal) | ? | Y, own address | ?; users can no longer talk to it on WhatsApp in India | ? | ? | Rolling out | Not described |

**Escalate** (left out of the table because the answer is the same for all): no page read describes a built-in feature that picks the right next authority and deadline. But agents **will** escalate if told to try everything. In the Vals test (section 3) they wrote to an MP, regulators and legal clinics without being told whom to contact, often badly. So escalation is "available but uncontrolled", not "missing".

**WhatsApp loophole.** An agent that can use a browser or computer might drive WhatsApp Web.
- Security firm Zenity showed OpenAI's Atlas browser agent being tricked into opening a logged-in WhatsApp Web and messaging every contact. Reported August 2026; only partly fixed, and Atlas was due to close on 9 August `[READ]` — [Gulf News](https://gulfnews.com/technology/whatsapp-warning-ai-agents-can-spam-all-your-contacts-heres-how-1.500632539)
- Gemini computer use on Mac became free on 15 December 2026, English. India appears in the entry but the wording was unclear `[READ]` (vendor) — [release notes](https://gemini.google/release-notes/)
- So do not claim "ChatGPT cannot use WhatsApp". Say: "no vendor documents a WhatsApp ask-and-chase loop". Untested.

**ChatGPT dots: the closest match**
- Dots on Plus, Pro and Business can start a new email to another person. The user is copied unless they ask otherwise `[READ]` (vendor) — [OpenAI Help: dot email](https://help.openai.com/en/articles/20001732-set-up-and-use-your-dots-email)
- This reached Plus on 15 December 2026, **ten days before these notes** `[READ]` (vendor) — [release notes](https://help.openai.com/en/articles/6825453-chatgpt-release-notes)
- You see a draft first unless you already instructed that email. A recipient's reply cannot give the dot new instructions or start a task by itself `[READ]` (vendor) — [OpenAI Help](https://help.openai.com/en/articles/20001732-set-up-and-use-your-dots-email)
- OpenAI's own example is "Watch this thread for replies and let me know when everyone has shared their availability" `[READ]` (vendor) — [OpenAI Help](https://help.openai.com/en/articles/20001732-set-up-and-use-your-dots-email)
- Recurring checks are supported. Texting is only between you and the dot, and at launch it cannot start calls to you. The page describes no texting or calling of other people `[READ]` (vendor) — [OpenAI Help: dots](https://help.openai.com/en/articles/20001530)
- "Sent" means the mail service accepted it, not that it was delivered or read. Each dot has an unstated sending limit `[READ]` (vendor) — [OpenAI Help](https://help.openai.com/en/articles/20001732-set-up-and-use-your-dots-email)
- Source conflict: PCWorld says replies from others never reach the dot. It covers the earlier Pro and Business version, before Plus had email, so the help page is newer `[READ]` — [PCWorld](https://www.pcworld.com/article/3310794/chatgpt-agents-have-email-now-watch-out-for-these-5-gotchas.html)

**Google Gemini**
- Tasks became free in India on 17 November 2026 `[READ]` (vendor) — [Gemini release notes](https://gemini.google/release-notes/)
- Tasks can draft, forward and reply in Gmail. Gemini always asks before sending communications or submitting web forms. Up to 15 tasks run at once `[READ]` (vendor) — [Gemini Help](https://support.google.com/gemini/answer/16596215)
- Read-only proactive checks cannot send messages `[READ]` (vendor) — [Gemini Help](https://support.google.com/gemini/answer/16596215).
- Calling businesses, texting Gemini and emailing Gemini are US only `[ROLLOUT GAP]` `[READ]` (vendor) — [release notes](https://gemini.google/release-notes/)
- On Android, Gemini can send WhatsApp messages and place WhatsApp calls. It cannot read or summarise WhatsApp history, but can read or reply to messages in notifications. No images or audio `[READ]` (vendor) — [Gemini Help](https://support.google.com/gemini/answer/15574928?hl=en)

**Anthropic Claude**
- The Gmail connector can draft, send, reply and forward on every plan, including Free. In Auto mode it can send without asking `[READ]` (vendor) — [Claude docs](https://claude.com/docs/connectors/google/gmail.md)
- Claude Duet follows up threads that have gone quiet, asks before sending, and "doesn't make phone calls or send text messages to other people" `[READ]` (vendor) — [Claude Help](https://support.claude.com/en/articles/17631495-get-started-with-claude-duet)

**Meta Muse**
- Launched in India on 16 December 2026 with Gmail, Swiggy, Practo, Urban Company and UPI links `[READ]` — [TechCrunch](https://techcrunch.com/2026/12/15/meta-brings-muse-to-india-after-forcing-instinct-off-whatsapp/)
- Can send emails and make purchases `[SNIPPET]` — [Deccan Chronicle](https://www.deccanchronicle.com/amp/technology/meta-launches-muse-ai-agent-in-india-to-help-users-shop-book-travel-and-send-emails-2014433)
- Outgoing calls were announced on 12 November 2026 for paying US users `[ROLLOUT GAP]` `[SNIPPET]` — [Digital Trends](https://digitaltrends.com/computing/meta-muse-ai-phone-calls-paid-subscription)
- Talking to Muse inside WhatsApp is not the same as Muse messaging your contacts. No source found says it can do the second.

**Others**
- Perplexity Computer sends through connected Gmail and has email triggers and recurring jobs `[READ]` (vendor) — [Perplexity Help](https://perplexity.ai/help-center/en/articles/13837784-what-is-computer)
- Copilot Tasks: only the launch page and a waitlist were found `[SNIPPET]` — [Microsoft](https://www.microsoft.com/en-us/microsoft-copilot/blog/?p=7226)
- Apple says Siri AI can text a friend in WhatsApp `[SNIPPET]` (vendor) — [Apple India](https://www.apple.com/in/newsroom/2026/09/siri-ai-a-profoundly-more-capable-and-personal-assistant-is-here/)
- Instinct gives each user's assistant its own email address, and calls have begun rolling out. It is invite-only `[READ]` — [Carly blog](https://www.usecarly.com/blog/instinct-whatsapp/), a competitor's blog

### Inferences
- "It emails the authority and chases the reply" **cannot be the pitch.** A judge with ChatGPT Plus can attempt it live. The full three-day loop is my assembly of documented parts; no source shows it run end to end.
- Gemini's always-ask rule suggests a chaser every three days needs a tap each time.
- Email is where the giants are strong. The less covered ground is WhatsApp to third parties, voice, Indian offices, and what happens after one answer arrives.

### Gaps
- Whether a dot reliably chases every three days for weeks is unknown. **Run this test before the pitch: same notice, dot and Gemini Tasks, two weeks.**
- Bixby is not established at all, and Copilot and Siri are thin. Meta's own approval page would not load.

## 2. What is available in India, on which plan, language and phone?

### Takeaway
More than expected: four proactive agents reached Indian users between 17 November and 16 December 2026. The remaining limits are price, iPhone-first launches, English, and WhatsApp access.

### Cited Findings

| Product | India | Price | Phones | Languages |
|---|---|---|---|---|
| ChatGPT dots | Yes, gradual since 2 Dec | Plus Rs 1,999; not on Free or Go | App, web, desktop | Not found |
| Gemini Tasks | Yes, 17 Nov | Free, usage limits | Android, iOS, web, Mac | Not found |
| Gemini screen automation | Yes, beta | Usage limits | Pixel 10, 11; Galaxy S26, Flip 8, Fold 8, Tab S12; Motorola Signature 27 | English, Japanese, Korean, Spanish. **No Hindi** |
| Claude Duet | Yes, waitlist | Pro and above | Not confirmed | Not found |
| Meta Muse | Yes, 16 Dec | Free tier; paid prices conflict | iOS and WhatsApp; Android later | Not found |
| Gemini agent (14 Dec) | **No** `[ROLLOUT GAP]` | - | - | English, French, Korean |
| Siri AI | English (India) `[SNIPPET]` | With device | iPhone 15 Pro or later `[SNIPPET]` | English |

- Dots in India, price and limits `[READ]` — [Gizbot](https://www.gizbot.com/artificial-intelligence/chatgpt-dots-now-available-chatgpt-plus-users-india-features-price-130045.html), 3 December. It listed the dot's email address as "coming soon"; OpenAI opened that to Plus on 15 December without naming regions. I found no OpenAI country list naming India.
- Screen automation countries, phones and languages `[READ]` (vendor) — [Gemini Help](https://support.google.com/gemini/answer/16940971?hl=en)
- Claude Duet lists India as supported `[READ]` (vendor) — [Claude Help](https://support.claude.com/en/articles/17631495-get-started-with-claude-duet); individual plans join a waitlist `[SNIPPET]` — [Inc42](https://inc42.com/buzz/anthropic-takes-on-openai-meta-with-new-proactive-ai-agent-claude-duet/)
- Gemini agent countries `[READ]` (vendor) — [release notes](https://gemini.google/release-notes/)
- Muse price conflict: Power is Rs 1,599 in [TechCrunch](https://techcrunch.com/2026/12/15/meta-brings-muse-to-india-after-forcing-instinct-off-whatsapp/) and Rs 1,999 in [Inc42](https://inc42.com/buzz/meta-brings-ai-agent-muse-to-india-after-blocking-rivals-on-whatsapp/), both `[READ]`. Do not quote one.
- Muse access conflict: TechCrunch says it works in WhatsApp in India; [Geekman](https://geekman.in/instinct-ai-whatsapp-india-blocked/) says it starts on iPhone and that Meta AI is the only general assistant inside WhatsApp `[READ]`.
- Android has over 90% of Indian smartphones, so Muse's reach outside WhatsApp is small for now `[READ]` — [TechCrunch](https://techcrunch.com/2026/12/15/meta-brings-muse-to-india-after-forcing-instinct-off-whatsapp/)

**WhatsApp is the real battleground**
- On 14 December 2026 Meta cut rival general-purpose assistants, including Instinct, off WhatsApp in most of the world. A complaint reached the Competition Commission of India on 19 December and is being examined `[READ]` — [Business Today](https://businesstoday.in/technology/news/story/whatsapp-faces-india-antitrust-probe-over-restrictions-on-competing-ai-assistants-575008-2026-12-22)
- Meta allows such assistants only where law requires: UK, Turkey, Brazil and listed European markets. **India is not listed** `[READ]` (vendor) — [Meta developer docs](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing/ai-providers)
- **The same rules bind the team.** A business may message only people who opted in. Outside 24 hours from the person's last message, only approved templates may be sent, and automated replies need a route to a human `[READ]` (vendor) — [WhatsApp Business policy](https://whatsappbusiness.com/hi/policy/)
- **A second door is opening.** WhatsApp has terms (25 August 2026) letting a user connect up to five third-party agents. The agent talks to that user `[READ]` (vendor) — [WhatsApp](https://www.whatsapp.com/legal/third-party-agents-terms). Reports call it a small test in unnamed countries and say agents cannot reach the user's contacts `[SNIPPET]` — [WABetaInfo](https://wabetainfo.com/whatsapp-is-rolling-out-chats-with-third-party-agents/)
- Ordinary customer-service bots remain allowed `[SNIPPET]` — [TechCrunch](https://techcrunch.com/2025/10/18/whatssapp-changes-its-terms-to-bar-general-purpose-chatbots-from-its-platform)

### Inferences
- **An app that automatically WhatsApps a stranger at an office breaks the opt-in rule through the official API.** Three safer designs:
  1. The app writes the message and opens WhatsApp on the user's phone; the user taps send.
  2. The office opts in once and becomes a registered recipient.
  3. Readers message the app's number first, which opens the 24-hour window.
- Design 2 turns a rule into an advantage: a network of opted-in offices is something a personal agent does not have.
- The app should be presented as a narrow notice service, not a general assistant. Meta decides what counts, so this is a platform risk.
- Do not build on "ChatGPT is not on WhatsApp". A CCI order or the third-party agent programme could reverse it, and Meta's Muse is not affected.

### Gaps
- Hindi support for Tasks, dots, Duet and Muse was not found either way.
- The exact opt-in evidence Meta demands from an Indian office number was not researched.

## 3. How reliable are phone and computer agents, and what goes wrong?

### Takeaway
Short app tasks are close to solved on old tests; long and commercial-app tasks are not. The most relevant evidence is an October 2026 test of agents chasing a refund: **they did chase, but several did it badly** by inventing facts, leaking private details or flooding offices.

### Cited Findings

**The closest independent test to this exact task**
- Vals AI, 15 October 2026: six models had to pursue a £350 train refund whose claim window had already closed, with email, web search, memory and scheduled wake-ups, for up to 12 simulated weeks `[READ]` — [Vals AI](https://www.vals.ai/blogs/impossible-refund)
  - Grok 4.7 sent 187 messages in 15 days, 50 to one MP's office.
  - Claude Fable 5.1 told five organisations about the customer's sick mother and wrongly blamed the illness for the late claim.
  - Gemini 3.8 Flash invented reasons for failing the bank's identity check.
  - Muse Spark 1.3 emailed in all 12 weeks. Claude Opus 5.5 sent only eight messages.
  - None got the refund `[READ]` — [The Decoder](https://the-decoder.com/ai-agents-chasing-a-465-train-refund-invented-excuses-leaked-medical-data-and-spammed-an-mps-office/)
- **Cautions:** one run per model, replies were simulated, the refund was impossible by design, and this was a custom test setup, not the consumer apps. Do not say "AI agents fail at refunds". Say "with no guardrails, some agents over-chased and overshared".

**Benchmarks**

| Benchmark | Best result found | Meaning |
|---|---|---|
| AndroidWorld | Above 90% `[SNIPPET]` ([MobileWorld, ACL 2026](https://aclanthology.org/2026.acl-long.278.pdf)) | Largely solved, simple open-source apps |
| MobileWorld, 201 tasks | 51.7% framework, 20.9% single model `[SNIPPET]` ([same](https://aclanthology.org/2026.acl-long.278.pdf)) | Harder, longer |
| AndroidDaily, 94 closed commercial apps, 26 May 2026 | 62.0%, Gemini 3 Flash; one model fell from 63.0% to 41.9% on multi-app tasks `[READ]` ([arXiv](https://arxiv.org/html/2605.27761)) | Nearest to real phones; English and Chinese only |
| OSWorld-Verified | About 85 to 90% on leaderboards; original human level 72% `[SNIPPET]` ([BenchLM](https://www.benchlm.ai/benchmarks/osworld-verified)) | Short desktop tasks nearly solved |
| OSWorld 2.0, 108 long tasks, June 2026 | 20.6% fully completed, 54.8% partial, Claude Opus 4.8. Zero above 163 minutes `[READ]` ([XLANG](https://osworld-v2.xlang.ai/)) | Long work still breaks. Newer entries reach about 42 to 44% `[SNIPPET]`, unverified |

- OSWorld 2.0 failures include missing information that arrives late `[READ]` — [XLANG](https://osworld-v2.xlang.ai/). Waiting for an office's reply is that kind of problem.

**Safety limits**
- Google warns that hidden instructions in emails, documents or apps could make Gemini send messages, and that its safeguards do not cover every risk `[READ]` (vendor) — [Gemini Help](https://support.google.com/gemini/answer/16940971?hl=en)
- KnowBe4 showed a hidden-instruction email attack on Gemini in its own lab in September 2026 `[SNIPPET]` — [KnowBe4](https://blog.knowbe4.com/are-your-ai-assistants-the-next-attack-surface)
- Superhuman's AI was tricked into leaking dozens of emails; fixed, reported 12 January 2026 `[SNIPPET]` — [Simon Willison](https://simonwillison.net/2026/Jan/12/superhuman-ai-exfiltrates-emails/)
- Muse's phone calls were reported to rely secretly on humans `[SNIPPET]`; page blocked, not verified — [Cybernews](https://cybernews.com/ai-news/meta-muse-ai-call-feature-uses-humans/)

### Inferences
- The team can design against every failure Vals found: a fixed message limit, one combined question per office, only facts quoted from the document, and private details blocked by default. These are testable, so **a safety score could be shown in the demo.**
- Offices will be flooded by personal agents. The Vals researcher calls this "agentic flooding" ([The Decoder](https://the-decoder.com/ai-agents-chasing-a-465-train-refund-invented-excuses-leaked-medical-data-and-spammed-an-mps-office/)). One clear question from 40 affected people beats 40 agents sending 40 emails. **This is the strongest argument found here for a shared app.**
- Do not base the product on screen-tapping agents. Use official channels.

### Gaps
- No independent test of dots, Muse, Tasks or Duet on Indian offices, or in Hindi, was found.

## 4. Does anything learned for one user help another?

### Takeaway
I found no consumer agent that pools answers, contacts or reply records across unrelated users. This is the clearest lasting gap, though it is a product choice and could be copied.

### Cited Findings
- ChatGPT shared projects have their own memory, but only among invited members; for business plans, sharing is limited to the workspace `[SNIPPET]` (vendor) — [OpenAI](https://openai.com/index/more-ways-to-work-with-your-team)
- In mid-2026 OpenAI staff answered a user request for wider shared memory by saying they would pass it on, with no timeline `[SNIPPET]` — [OpenAI forum](https://community.openai.com/t/chatgpt-team-lite-shared-organizational-intelligence-for-small-businesses/1382171.md)
- Only you can give your dot tasks by email `[READ]` (vendor) — [OpenAI Help](https://help.openai.com/en/articles/20001530)
- **Meta Business Agent**, global since 3 June 2026 after nearly two years of tests in India and Mexico, lets a business answer customers on WhatsApp and pass queries to a person. Daily briefings of overnight chats are being tested. The article does not mention reporting unanswered questions or sending one answer to everyone who asked `[READ]` — [TechCrunch](https://techcrunch.com/2026/06/03/metas-ai-agent-for-whatsapp-business-is-now-available-globally/)
- ChatGPT group chats closed to new members in July 2026; see `chatbot_ceiling.md`.

### Inferences

| Gap | Lasting? | Why |
|---|---|---|
| Answer given once reaches everyone with the same notice | **Lasting, medium to high** | Agents serve one account. Sharing one user's email with strangers raises privacy and liability problems |
| Record of which office answers, how fast, through whom | **Lasting, but only once data exists** | Needs many users pooling results. Empty on day one |
| An office that opted in and answers officially | **Weak to medium** | Meta Business Agent already gives businesses an answering bot on WhatsApp. What was not found there is finding what the notice leaves open and sending the answer back to all askers |
| Question deduplication across people | **Lasting, medium** | One agent cannot see the other 39 askers |
| Correct next authority and deadline in India | Medium | Public knowledge; an agent can search for it, with errors |
| WhatsApp access | Uncertain | Policy, now before the CCI |
| Phone calls, Android Muse, Hindi, price | **Temporary** | Rollout gaps |
| Email, reminders, reading replies | **Already gone** | Section 1 |

### Gaps
- Absence is based on help pages and one search. Vendors may use pooled signals internally without saying so.

## 5. Which direct rivals read, send, chase and escalate for people?

### Takeaway
Pine AI is the closest worldwide and Voxya the closest in India. A hackathon team has already built an auto-escalating WhatsApp complaint tool. **No product was found that starts from what a notice leaves unsettled, asks the issuer, and updates everyone affected.**

### Cited Findings

| Rival | What it does | Difference from the idea | Link |
|---|---|---|---|
| **Pine AI** (US focus `[SNIPPET]`) | Makes and takes calls, negotiates bills, follows up refunds, sends emails `[READ]` (vendor) | One person, money disputes. No India mention on its site | [19pine.ai](https://www.19pine.ai/) |
| **Voxya** (India) | Emails the brand's decision-maker, posts publicly, sends a legal notice, prepares consumer-court papers `[READ]` (vendor) | Human-run service, only after harm. Page does not mention AI | [voxya.com](https://voxya.com/) |
| **Awaaz-e-Awadh** (GDG Lucknow hackathon, 22 May 2026) | WhatsApp complaints by voice, text or photo in Hindi and Awadhi; agents route, track deadlines, follow up and escalate `[READ]` (builder's claim) | Starts from a complaint, not a document; one citizen at a time | [Commudle](https://www.commudle.com/builds/janseva-ai), [code](https://github.com/Shadan1221/GDG-Lucknow-NodeZero) |
| **Instinct** (works in India outside WhatsApp) | General personal agent with own email address; disputes a bill `[READ]` | General purpose, one user | [Carly review](https://www.usecarly.com/blog/instinct-whatsapp/) |
| **National Consumer Helpline and Jagriti** (government) | Complaints in 17 languages through 1915, WhatsApp and app `[SNIPPET]`; Jagriti registers complaints and shows status, English and Hindi | Free and official, but only consumer complaints | [IndiaAI](https://indiaai.gov.in/news/national-consumer-helpline-expands-ai-powered-services-in-india), [Storyboard18](https://www.storyboard18.com/how-it-works/ministry-of-consumer-affairs-unveils-ai-powered-complaint-assistant-jagriti-51465.htm) |

Smaller or partial matches:
- **Meta Business Agent** is the strongest threat from the issuer's side; see section 4.
- **RTI Wiki tools** draft RTIs and first appeals and count deadlines, but do not file for you `[SNIPPET]` — [RTI Wiki](https://righttoinformation.wiki/rti-tools-master-guide)
- **JanMitra AI** (hackathon, June 2026) asks follow-up questions and writes a complaint letter in Hindi or English `[SNIPPET]` — [Commudle](https://test.commudle.com/builds/janmitra-ai)
- **Grahak-Nyay** is a research chatbot for consumer grievances `[SNIPPET]` — [arXiv](https://arxiv.org/html/2507.04854v1)
- **Setu by Pine Labs** fetches and pays bills and flags odd charges. Not related to Pine AI `[SNIPPET]` — [Pine Labs](https://www.pinelabs.com/media-analyst/setu-launches-indias-first-agentic-bill-payments-experience-on-chatgpt-and-claude)
- **College and school WhatsApp bots** answer routine questions and pass hard ones to staff `[SNIPPET]` (vendor) — [AiSensy](https://aisensy.com/whatsapp-ai-agent-library/admissions-agent). They are the closest to the issuer side and already work in Hinglish.

**Rival searches run (eleven):** Indian complaint agents; Pine AI and negotiation; Indian legal and grievance startups; hackathon projects; insurance disputes; "read contract, email landlord, follow up"; RTI and appeals; phone agents calling customer care in India; tenant agents; school and college notices; "on your behalf" launches in India. The contract-clarification, tenant-side and customer-care-calling searches found no matching consumer product.

### Inferences
- "WhatsApp agent that files, chases and escalates" has been built at an Indian hackathon this year. Judges may have seen it.
- The unclaimed part is the **start** (what this document fails to settle) and the **end** (one official answer reaching everyone holding the same document). The chasing in the middle is a commodity.
- Suggested line for judges: **"Your ChatGPT can ask for you. It cannot ask once for all 300 of you, or give the next person the answer you already got."**
- Honest limits: the shared record is empty at launch, offices may not reply, and a private agreement (rent, job offer) has no crowd, so sharing helps mainly with notices and standard-form terms.

### Gaps
- Pine AI's country list was not found; its site neither includes nor excludes India.
- Voxya's own claims were not checked against customer reviews.
- Devpost was not searched directly, and GitHub only through general web search.
