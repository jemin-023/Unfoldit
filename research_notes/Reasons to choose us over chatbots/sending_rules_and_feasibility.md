# Sending rules and feasibility: WhatsApp, email, SMS, calls and forms (India, Android and iPhone)

Checked 25 December 2026. Facts, not legal advice. The earlier file `prior_art_and_delivery.md` (part 2) is not repeated.

**Tags**
- `[READ]` = page opened. Text taken by a page tool, or read directly where marked `[READ, exact text]`.
- `[SNIPPET]` = seen only in a search result or search summary. Check before using on a slide.
- `(vendor)` = the seller of a competing or related service says so.
- "Inference" sections are my reasoning, not sourced facts.
- Nothing was installed, sent or tested.

---

## 0. The route table

### Takeaway
Silent WhatsApp messaging of an office is not allowed by any official route found. Email can be sent automatically once the user has connected an account or approved a send. The honest promise is "you approve once; we send, track, chase and read the reply" for email, and "one tap" for WhatsApp.

### Cited Findings

**Sending**

| Route | Verdict | Rule | Cost | Student feasibility |
|---|---|---|---|---|
| WhatsApp: app's own business number messages an office first | **Not allowed** unless that office opted in | Recipient must have given their number and opted in; first message must be an approved template — [WhatsApp Business policy](https://whatsappbusiness.com/policy/) `[READ]` | India about ₹0.115 (utility) or ₹0.8631 (marketing) plus GST `[SNIPPET]` | Demo only, to team phones |
| WhatsApp: bot replies to **our own user** who wrote first | **Fully automatic** for 24 hours, *if* AI is not the main product | 24-hour window — [policy](https://whatsappbusiness.com/policy/); AI rule — [Meta terms 4.7](https://www.facebook.com/legal/Meta-Terms-for-WhatsApp-Business-Platform) `[READ]` | 1,000 service messages a month free per number, then charged — [Meta pricing](https://developers.facebook.com/docs/whatsapp/pricing) `[READ]` | Easy on a test number; policy risk at launch |
| WhatsApp: click-to-chat link with text filled in | **One tap each time** (tap link, then Send) | Text "will automatically appear in the text field" — [WhatsApp](https://faq.whatsapp.com/5913398998672934/) `[READ, exact text]` | Free | Hours. Works on Android, iPhone and WhatsApp Web |
| WhatsApp: Android share sheet or intent with file | **One tap each time** (pick chat, Send) | Standard Android sharing; **not confirmed by a WhatsApp page** (see section 1) | Free | Easy; test on a real phone |
| WhatsApp: unofficial libraries (Baileys, whatsapp-web.js) | **Not allowed** | Unofficial connection methods break the terms; account can be banned — [WhatsApp](https://faq.whatsapp.com/1217634902127718/) `[READ, exact text]` | Free, but costs the user's number | Technically easy; do not use |
| WhatsApp: new "Agents" setting (user's own agent by API key) | Automatic **to the owner only**; cannot message an office | "Only you can chat with your agent and it can't be added to or access other chats" — [WhatsApp](https://faq.whatsapp.com/1022679690578731/) `[READ, exact text]` | No fee found | Limited countries; India not confirmed |
| Email: from the user's Gmail through the API (`gmail.send`) | **Automatic after one approval** | Sensitive scope; Google verification needed for public use — [Gmail scopes](https://developers.google.com/workspace/gmail/api/auth/scopes) `[READ]` | API free today at this scale | Good. Up to 100 test users without verification |
| Email: from the app's own domain | **Fully automatic is technically possible; use one approval** | No platform approval needed; must authenticate the domain — [Google sender rules](https://support.google.com/a/answer/81126?hl=en) `[READ]` | [Resend](https://resend.com/pricing) free plan: 3,000 a month, 100 a day, sent and received combined `[SNIPPET]` | Best for the demo and for reply tracking |
| Email: `mailto:` link, or Apple's mail sheet | **One tap each time** | Apple: presented "for user approval" — [Apple](https://developer.apple.com/documentation/messageui/mfmailcomposeviewcontroller) `[READ, exact text]` | Free | Trivial; good fallback |
| SMS from an Android app, silently | **Not allowed** on Google Play for this app type | SMS permission only for the default SMS, phone or assistant app — [Google Play](https://support.google.com/googleplay/android-developer/answer/16558241) `[READ]` | – | Use the compose screen instead (one tap) |
| SMS from a server or gateway | **Not allowed** without sender registration, on the evidence seen | Commercial messages must use registered headers or number series, not ordinary 10-digit numbers `[SNIPPET]` — [TRAI, February 2025](https://cms.trai.gov.in/sites/default/files/2025-02/PR_No.11of2025.pdf). Whether a personal query counts as commercial was not confirmed | Not checked | Skip; use the compose screen |
| Phone call by the user | **One tap each time** | Dialler opens with the number filled in | Call charge | Easy; supply a script |
| Automated or AI voice call | **Not allowed** without prior declaration | Every entity using app-made or artificial-voice calls must pre-declare to its telecom provider, or calls count as spam (notified 18 Sep 2026; start date not confirmed) — [TRAI](https://www.trai.gov.in/sites/default/files/2026-09/PR_No119of2026.pdf) `[READ, exact text]` | Per-minute | Skip |
| Government web form (CPGRAMS and similar) | **One tap each time** (user logs in and submits) | Citizens log in to file; no third-party filing API found — [India services portal](https://services.india.gov.in/service/detail/track-the-status-of-complaints-on-cpgrams) `[SNIPPET]` | Free | Copy-ready text and a deep link only |
| Android agent that taps through WhatsApp by accessibility | **Not allowed** | See section 4 | – | Do not use |
| iPhone app that drives WhatsApp | **Not allowed** (no route found for our app) | See section 4 | – | Use click-to-chat |

**Receiving the reply**

| Route | Verdict | Basis |
|---|---|---|
| Email reply to a unique address on our domain | **Fully automatic** | Receiving by webhook on [Resend's](https://resend.com/pricing) free plan `[SNIPPET]`; [Cloudflare](https://developers.cloudflare.com/email-routing/limits/) can pass inbound mail to code, up to 25 MiB `[READ]` |
| Reading the user's Gmail inbox | **Automatic after approval**, but heavy | `gmail.readonly` is restricted; storing or sending that data on a server needs a yearly security assessment — [Gmail scopes](https://developers.google.com/workspace/gmail/api/auth/scopes), [Google](https://support.google.com/cloud/answer/13465431) `[READ]` |
| WhatsApp reply on Android: user shares screenshot, text or exported chat into our app | **One tap each time** | User-driven; safest route. Needs a native app or an *installed* web app. Sharing from WhatsApp was not tested |
| WhatsApp reply on iPhone: same | **A few taps each time** | iPhone web apps cannot receive shares (earlier file, [WebKit bug 194593](https://bugs.webkit.org/show_bug.cgi?id=194593)), so the user uploads a screenshot or pastes text. A native share extension would restore sharing |
| WhatsApp reply: user forwards it to our business bot | **One tap each time**, then automatic | User-to-business messages are free — [Meta pricing](https://developers.facebook.com/docs/whatsapp/pricing) `[READ]`; AI rule applies |
| WhatsApp reply: Android notification access | Technically **automatic after one approval**; not recommended | WhatsApp warns against "any automated extraction" for "unpermitted purposes" — [WhatsApp](https://faq.whatsapp.com/361005896189245/) `[READ, exact text]` |
| WhatsApp reply on iPhone, read automatically | **No route found** | See gaps |

### Inferences
- "After one approval" should mean the user approved that recipient and that text, or a named rule such as "chase this same office after 7 days, at most twice". It should not mean a blanket permission to write to anyone.

### Gaps
- No row was tested on a device. The share-sheet and dialler rows rest on standard platform behaviour, not a page that names WhatsApp.

---

## 1. WhatsApp: what may be sent, and can the reply be read?

### Takeaway
The earlier note is confirmed: Meta bars AI providers from the Business Platform when AI is the primary function, and India is not on its list of open markets. But that is not the main blocker here. Even a non-AI business may not message an office that has not opted in.

### Cited Findings

**The AI provider rule**
- Section 4.7 (terms last modified 23 September 2026) says AI providers "are strictly prohibited from accessing or using the WhatsApp Business Platform, whether directly or indirectly" when AI is "the primary (rather than incidental or ancillary) functionality", "as determined by Meta in its sole discretion". An exception covers "certain countries". A business may still hire an AI provider as its solution provider `[READ, exact text]` — [Meta terms](https://www.facebook.com/legal/Meta-Terms-for-WhatsApp-Business-Platform)
- Meta's open-markets page lists Italy, 29 other European countries, Brazil, Türkiye (from 15 October 2026) and the UK (from 15 December 2026). **India is not listed** `[READ]` — [Meta: AI providers](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing/ai-providers.md)
- **This is moving now.** On 18 December 2026 India's IT minister said Meta would be called in over the restriction `[READ]` — [Open magazine](https://openthemagazine.com/india/why-is-india-questioning-meta-over-whatsapps-restrictions-on-chatgpt-and-other-ai-assistants). A non-profit filed a complaint with the competition regulator on 19 December, asking for interim relief; no finding or order was reported `[SNIPPET]` — [Business Today](https://businesstoday.in/technology/news/story/whatsapp-faces-india-antitrust-probe-over-restrictions-on-competing-ai-assistants-575008-2026-12-22)
- Press explanation: AI that supports a wider service (a bank's enquiry bot) is allowed; a general assistant as the main product is not `[READ]` — [Open magazine](https://openthemagazine.com/india/why-is-india-questioning-meta-over-whatsapps-restrictions-on-chatgpt-and-other-ai-assistants)

**Who may be messaged first**
- A business may contact only people who gave their number and opted in. It may start only with an approved template. After a user writes, free-form replies are allowed for 24 hours, and each new user message resets the clock. Automated replies must offer a clear path to a human. Page updated 1 January 2026 `[READ]` — [WhatsApp Business policy](https://whatsappbusiness.com/policy/)

**Does it help if our user messages the bot first?**
- It opens the window **with that user only**. Opt-in belongs to each recipient — [same policy](https://whatsappbusiness.com/policy/). The office is a different person, so nothing changes for it (inference from the rule).

**Price in India**
- Charges are per delivered message. Since 1 October 2026, utility templates are charged even inside the 24-hour window, and service replies beyond 1,000 a month per number are charged. User-to-business messages are free. Indian accounts must move to rupee billing by 31 December 2026 `[READ]` — [Meta pricing](https://developers.facebook.com/docs/whatsapp/pricing)
- Marketing ₹0.8631; utility and authentication ₹0.115; all before 18% GST. One reseller shows ₹0.145 for utility, so sources conflict `[SNIPPET]` — [Whautomate](https://whautomate.com/whatsapp-business-api-pricing-india), [MyOperator](https://myoperator.com/blog/whatsapp-business-api-pricing-india-2026)

**Test numbers**
- Meta's test number sends free messages to up to 5 chosen recipients `[SNIPPET of official docs]` — [Meta get started](https://developers.facebook.com/docs/whatsapp/cloud-api/get-started/). Other recipients return an error `[SNIPPET]` — [Meta changelog](https://developers.facebook.com/documentation/business-messaging/whatsapp/changelog/)

**Click-to-chat**
- `https://wa.me/<number>?text=<encoded text>` opens a chat with the text in the field. Without a number, the user picks a contact. It works on phones and WhatsApp Web `[READ, exact text]` — [WhatsApp](https://faq.whatsapp.com/5913398998672934/). The page describes text only, with no attachment option.
- WhatsApp's page on linking from another app says, for Android, "This feature isn't available on the Android app" `[READ, exact text]` — [WhatsApp](https://faq.whatsapp.com/425247423114725/?cms_platform=android). It probably concerns that page's own iPhone link method and not Android sharing, but this was not confirmed.
- WhatsApp's responsible-use page says to message only people who "contacted you first or have requested you contact them" `[READ, exact text]` — [WhatsApp](https://faq.whatsapp.com/361005896189245/). So even one-tap messages should go only to numbers an office publishes for enquiries.

**Unofficial libraries**
- "Don't bulk message, auto-message, or auto-dial using WhatsApp." WhatsApp uses machine learning and user reports to detect and ban accounts `[READ, exact text]` — [WhatsApp](https://faq.whatsapp.com/361005896189245/)
- Linking an account through unofficial apps or "connection methods" can bring a temporary or permanent ban `[READ, exact text]` — [WhatsApp](https://faq.whatsapp.com/1217634902127718/). The page does not name Baileys or whatsapp-web.js.
- WhatsApp says it takes legal action against those "engaged in or assisting others" in automated or bulk messaging, including on the basis of a company's public claims `[READ, exact text]` — [WhatsApp](https://faq.whatsapp.com/5957850900902049/). A pitch that boasts "we auto-WhatsApp the authority" is itself a risk.

**New in 2026: the "Agents" setting**
- A user can connect up to five third-party agents by API key under Settings > Agents, in "limited countries". The agent sees only its own chat with the owner. These chats are not end-to-end encrypted `[READ, exact text]` — [WhatsApp](https://faq.whatsapp.com/1022679690578731/)
- The developer manual (25 August 2026) gives send, receive and media calls. The `to` field accepts only an identifier in the form `user:<id>`, described as "the agent's creator". A bare phone number is rejected. The limit is 12 sends a minute `[READ, exact text]` — [Agent Platform manual](https://www.whatsapp.com/developer/WhatsApp-Agent-Platform-Developer-Manual.pdf)
- **Conflict:** a vendor blog says that on 15 December 2026 the help page stated adding agents "is no longer supported" — [Spur](https://www.spurnow.com/en/blogs/whatsapp-third-party-ai-agents) `[READ]` (vendor). The help page I opened on 25 December still showed the steps to add one. Treat its future as uncertain.

**What rivals do**
- Meta's own agent, Muse, launched in India on 15 December 2026, on iOS and WhatsApp, for ages 18 and over. It is free for most everyday use. It can send emails, but "asks for your confirmation" before significant actions such as sending an email `[READ]` — [Meta](https://about.fb.com/news/2026/12/muse-is-now-available-in-india-the-worlds-first-personal-ai-agent-built-for-everyone/). It sees only the user's chat with it, not other chats `[READ]` — [WhatsApp](https://faq.whatsapp.com/1131618509041969)
- Gemini can send a WhatsApp message to a contact on request, but cannot read WhatsApp history `[SNIPPET]` — [Google](https://support.google.com/gemini/answer/15574928?hl=en)

### Inferences
- **Is our app an "AI provider"?** A bot whose job is "send a document, get an AI reading" looks close to AI-as-primary-function, and Meta alone decides. A bot that only relays case status and accepts forwarded replies has a stronger argument. Do not make a WhatsApp bot the core of the product.
- **Auto-sending is not a moat.** Muse and Gemini already send messages on request. What they were not found to do is hold a case: which clause was unclear, who must answer, what came back, and whether the answer settles the gap.
- The Agents setting could become a neat channel for reminders to the user, never for contacting offices.

### Gaps
- India's status in the Agents setting was not found.
- No official text naming Baileys or whatsapp-web.js was found.
- No ban-rate data was found.

---

## 2. Email: the route that can really be automated

### Takeaway
Send from the app's own domain with a unique reply address for the demo. Offer "send from my Gmail" with the send-only permission as the serious version. Avoid reading the user's inbox.

### Cited Findings

**Gmail API**
- `gmail.send` is **sensitive**. `gmail.compose`, `gmail.readonly`, `gmail.modify` and full IMAP/SMTP access are **restricted**. Restricted data stored on or sent through servers needs a security assessment `[READ]` — [Gmail scopes](https://developers.google.com/workspace/gmail/api/auth/scopes)
- **Creating drafts is stricter than sending.** `gmail.compose`, which covers drafts, is restricted while `gmail.send` is not — [same page](https://developers.google.com/workspace/gmail/api/auth/scopes)
- **Testing mode:** up to 100 listed test users, and their consent expires after seven days `[READ]` — [Google](https://support.google.com/cloud/answer/15549945?hl=en)
- **Unverified apps:** 100 new users in total over the project's life, with a warning screen; the cap cannot be reset `[READ]` — [same page](https://support.google.com/cloud/answer/15549945?hl=en). Small apps may skip verification under that cap `[READ]` — [Google](https://support.google.com/cloud/answer/13464323?hl=en)
- **The security assessment is annual** `[READ]` — [Google](https://support.google.com/cloud/answer/13465431). A Google page for its Health API gives $500 to $4,500 and 2 to 6 weeks; the Gmail price was not confirmed `[SNIPPET]` — [Google Health API](https://developers.google.com/health/app-verification)
- **Quota:** one send costs 100 units against 6,000 per user per minute. Charges for the higher "Scaled Tier" begin 1 April 2027 `[READ]` — [Gmail quota](https://developers.google.com/workspace/gmail/api/reference/quota)
- A vendor claims Google has disabled Gmail accounts used by other agent platforms `[SNIPPET]` (vendor, sells a rival product) — [AgentMail](https://www.agentmail.to/blog/muse-gmail-vs-agentmail)

**Own domain and reply tracking**
- Senders to Gmail must set up SPF or DKIM, use TLS and keep the spam rate below 0.3%. Over 5,000 messages a day also needs DMARC `[READ]` — [Google](https://support.google.com/a/answer/81126?hl=en)
- Resend's free plan includes receiving by webhook, counted in the 3,000 a month and 100 a day `[SNIPPET of official page]` — [Resend](https://resend.com/pricing)
- Postmark's inbound processing starts on the $16.50 a month plan; its free plan is 100 emails a month without inbound `[READ]` — [Postmark](https://postmarkapp.com/pricing)
- Cloudflare can route inbound mail to code; on its free plan, sending is limited to verified addresses `[READ]` — [Cloudflare](https://developers.cloudflare.com/email-routing/limits/)

**Reaching .gov.in and .ac.in**
- The government mail help page says its filter checks sender reputation, SPF, DKIM and user policy `[SNIPPET]` — [NICeMail help](https://www.mgovcloud.in/mail/help/user-spam-control.html). Government mail is being moved to a system run by Zoho `[SNIPPET]` — [PIB, December 2025](https://negd.gov.in/wp-content/uploads/2025/12/Press-Release_Press-Information-Bureau6.pdf)

### Inferences
- **Recommended header design:** From: `Asha Verma via AppName <case-7f3k@mail.ourdomain>`. Reply-To: **both** the case address and the user's own address. CC: the user. The body's first line says "I am writing about my own application no. X. This email was sent through AppName with my approval." The office sees a real person. A CC alone is not enough: a plain Reply goes only to the Reply-To addresses, so list both, and also have the webhook forward every captured reply to the user.
- With `gmail.send`, set Reply-To to the case address plus the user's own address. This captures replies without inbox access. Some officers will reply only to the visible From address, so keep a "share the reply" button.
- A new domain has no reputation. Send low volumes, from a dedicated subdomain, and never the same text to many offices.
- Attach as little as possible. Quote the unclear line and page number instead of attaching the full document.
- Treat every inbound email as untrusted. An email can contain text that tries to instruct the AI, so the reply reader must never be able to trigger a send.

### Gaps
- **No data was found on delivery rates or reply rates from .gov.in or .ac.in.** This is the largest unknown. Test it with real, individually relevant queries from team members to their own college offices.
- No official rule was found on whether offices will act on mail sent through a third-party address.

---

## 3. SMS, phone calls and web grievance forms

### Takeaway
Prepare everything and let the user send, dial or submit. Automating any of the three brings a store, telecom or portal problem.

### Cited Findings
- **SMS:** Google Play allows SMS permissions only for the active default SMS, phone or assistant handler, with a declaration `[READ]` — [Google Play](https://support.google.com/googleplay/android-developer/answer/16558241)
- **Compose instead:** Android documents an intent that opens a messaging app with the recipient and text supplied `[READ]` — [Android](https://developer.android.com/guide/components/intents-common)
- **Automated calls:** TRAI's Third Amendment (18 September 2026) defines application-to-person calls to include autodialling and "pre-recorded/artificial voice". Every entity must pre-declare use and the numbers to its telecom provider; undeclared calls are treated as spam. The press release gives no start date `[READ, exact text]` — [TRAI](https://www.trai.gov.in/sites/default/files/2026-09/PR_No119of2026.pdf). A Fourth Amendment on 4 November 2026 deferred Regulation 35A, on call-labelling apps `[SNIPPET]` — [TRAI](https://www.trai.gov.in/sites/default/files/2026-11/Regulation_TCCCPR_04112026.pdf)
- **CPGRAMS** (the central grievance portal): citizens log in to file and track `[SNIPPET]` — [India services portal](https://services.india.gov.in/service/detail/track-the-status-of-complaints-on-cpgrams). No public API for citizens or third-party apps was found in one search; a search summary mentions API links with some state and ministry portals, but the exact source was not confirmed.
- CPGRAMS does not take RTI matters, court cases, or personal and family disputes `[READ]` — [CPGRAMS FAQ](https://pgportal.gov.in/Home/Faq)
- **Some offices do accept WhatsApp.** The National Consumer Helpline takes complaints at 8800001915 by chatbot `[SNIPPET]` — [Lok Sabha reply, 2025](https://fcainfoweb.nic.in/PMS/writereaddata/2025_LS_B_2110.pdf). WhatsApp filing was planned for "NextGen CPGRAMS", due 1 July 2025; no launch was confirmed `[READ, exact text]` — [PIB, December 2024](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2024/dec/doc20241230478501.pdf)

### Inferences
- The most reliable ladder is: the office's published enquiry email, then its published WhatsApp or phone, then its formal portal. The app can escalate the **draft** automatically, while the user confirms each new recipient.
- Do not script a portal login, OTP or CAPTCHA.

### Gaps
- CPGRAMS and RTI terms of use on automated filing were not found.
- Sender-registration (DLT) steps and costs for SMS gateways were not checked.

---

## 4. Can the app act like a phone agent on Android or iPhone?

### Takeaway
Not as a third-party student app. The earlier Google Play finding is confirmed, and Android's new official agent route is closed to ordinary callers. The app can **offer** its functions to Gemini or Siri, which is a different and more realistic idea.

### Cited Findings
- **Accessibility:** using it to "autonomously initiate, plan, and execute actions or decisions is strictly prohibited". Fixed "if X, do Y" rules are not prohibited by that clause. General automation apps do not count as accessibility tools `[READ]` — [Google Play](https://support.google.com/googleplay/android-developer/answer/10964491?hl=en)
- Android 17's Advanced Protection mode removes accessibility access from apps not labelled accessibility tools `[SNIPPET]` — [Google](https://blog.google/security/whats-new-in-android-security-privacy-2026/)
- **App Functions** (experimental, Android 16 and later): an app can call its own functions. Calling another app's needs a privileged permission "which Android grants only to authorized system assistants" `[READ, exact text]` — [Android](https://developer.android.com/ai/appfunctions)
- An app can **expose** functions to Gemini through a developer preview, for listed testers until published `[READ, exact text]` — [same page](https://developer.android.com/ai/appfunctions)
- **Notification access:** a declared service can read notifications after the user grants access. It gets none on low-memory phones running Android 10 or below `[READ, part of page]` — [Android](https://developer.android.com/reference/android/service/notification/NotificationListenerService). Android 15 hides one-time codes from ordinary listeners `[SNIPPET]` — [Android Authority](https://www.androidauthority.com/android-15-sensitive-notifications-3416414)
- **iPhone mail:** the app can fill in the mail sheet, but the person sends it, and the app cannot confirm delivery `[READ, exact text]` — [Apple](https://developer.apple.com/documentation/messageui/mfmailcomposeviewcontroller)
- **iPhone Shortcuts:** guides describe a user-built automation that sends WhatsApp messages without asking, but report that the action goes missing on some iOS 26 builds and fails with WhatsApp's screen lock on `[SNIPPET]` — [MakeUseOf](https://www.makeuseof.com/how-to-schedule-whatsapp-messages-on-iphone/), [iTechHacks](https://itechhacks.com/whatsapp-action-missing-iphone-shortcuts/)
- **Siri:** App Intents is reported as the supported way for Siri to call an app; wider third-party access was in the iOS 27.3 beta `[SNIPPET]` — [Digital Trends](https://digitaltrends.com/computing/apple-opens-siri-ai-to-all-developers-allowing-more-advanced-third-party-app-controls)

### Inferences
- "Like today's agents do" describes products with deals or system rights (Gemini, Siri, Muse). A store-approved student app does not have them.
- Notification access shows only what appears in a notification, so long messages, files and muted chats may be missed. It would also expose every other private message. Poor trade.
- Replying automatically through a WhatsApp notification is possible in Android, but it is still auto-messaging under WhatsApp's rules.
- Later idea: expose "check this document" and "what is still unanswered?" to Gemini or Siri.

### Gaps
- No Google Play rule specific to notification access was found.
- iOS 27 behaviour for sending WhatsApp from Shortcuts was not confirmed.
- One Android 17 agent article refused automated reading, so a role for third-party agents may exist that is not captured here.

---

## 5. Law: consent, spam, impersonation and sharing replies

### Takeaway
Nothing found forbids a user from having an app send their own query with their approval. The risks come from the app's own duties over personal data, from pretending to be the user or an official, and from publishing named officers' replies.

### Cited Findings

**DPDP Act 2023 and Rules 2025**
- The Rules were notified on 14 November 2025 with an 18-month phase-in. The notice must be separate, clear and state the purpose. Penalties run up to ₹250 crore for poor security. A child's data needs verifiable parental consent, with exceptions `[READ, exact text]` — [PIB](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc20251117695301.pdf)
- Law-firm summaries put the main duties, including notice, at **13 May 2027**. The Board rules applied at once and consent managers from November 2026 `[SNIPPET]` — [Mondaq](https://www.mondaq.com/india/data-protection/1708164/digital-personal-data-protection-rules-2025-notified). Firms date the gazette 13 November and PIB says 14 November. No 2026 change was found in one search.
- The Act does not apply to data "processed by an individual for any personal or domestic purpose". Consent must be "free, specific, informed, unconditional and unambiguous" and can be withdrawn at any time `[READ, unofficial copy]` — [DPDP Act text](https://www.dpdpa.com/dpdpa-bare-act.html). The official site refused automated reading.

**Spam rules (TRAI)**
- The telecom rules target unsolicited **commercial** communication over calls and SMS. A follow-up based on a customer's enquiry is allowed for seven days, with verifiable records `[READ, exact text]` — [TRAI, 18 September 2026](https://www.trai.gov.in/sites/default/files/2026-09/PR_No119of2026.pdf)

**IT Act 2000**
- Section 66C covers identity theft, and 66D covers cheating by personation using a computer resource, with up to three years' imprisonment and a fine up to ₹1 lakh for 66D `[SNIPPET]` — [IT Act text, PRS](https://PRSINDIA.org/files/bills_acts/bills_parliament/2021/IT%20Act,%202000.pdf); the penalty figure comes from [Wikipedia](https://en.wikipedia.com/wiki/IT_Act)
- Section 66A (offensive or annoying messages) was struck down on 24 March 2015 `[SNIPPET]` — [Shreya Singhal v. Union of India](https://en.wikipedia.com/wiki/Shreya_Singhal_v._Union_of_India)

### Inferences
- **Roles:** the user is likely covered by the personal-use exclusion. The **app** probably is not, since it processes data as a service. Build to the 2027 standard now.
- **Sending on someone's behalf:** use the user's true name, say the app sent it, keep the approval record, and never use "To whom it may concern, on behalf of [office]" or a look-alike address. Cheating needs deception; open disclosure is the protection.
- **One user, one issue:** a personal query is not advertising, so the telecom spam rules look like a poor fit. The app promoting itself inside those messages would change that. Add no marketing footer beyond the sender disclosure.
- **"One notice, one answer":** share the **fact** (question, answer, date, office), not the raw email. Remove the officer's name, phone and signature, the user's name and application number, and any other applicant's details. Label it "reply received by a user on [date]; not an official clarification", and link the official notice. Ask the user before sharing.
- **Ages:** many applicants are 17. Either restrict sending to 18 and over, or add verified parental consent before May 2027.

### Gaps
- No case or official guidance was found on an app sending queries to public offices for a user, or on republishing an office's email reply.
- The exact TRAI definition of commercial communication was not read.

---

## 6. Best build for a student team

### Takeaway
Build the "case", not the "auto-messenger". Email runs by itself after approval. WhatsApp is one tap. Both feed one record that decides whether the reply actually closed the gap.

### Cited Findings
- The limits that shape the demo: 5 test recipients on WhatsApp `[SNIPPET]` — [Meta](https://developers.facebook.com/docs/whatsapp/cloud-api/get-started/); 100 Gmail test users with seven-day consent `[READ]` — [Google](https://support.google.com/cloud/answer/15549945?hl=en); 100 emails a day on Resend's free plan `[SNIPPET]` — [Resend](https://resend.com/pricing)

### Inferences

**Two-day demo**
1. Upload or photograph a notice. The app shows the gaps, each with the source line.
2. It proposes the contact **printed in the document**, showing where it was found. The user can edit it.
3. One approval screen: recipient, exact text, attachments, and "chase after 7 days, at most twice".
4. The email goes from the app's domain with both the case address and the user's address in Reply-To, and a CC to the user. Use a teammate's inbox as the "office".
5. The teammate replies. The webhook catches it, forwards a copy to the user, and the app marks each question **Answered**, **Partly answered** or **Dodged**, quoting the reply.
6. A "Send on WhatsApp" button opens click-to-chat with the text ready. The reply comes back by sharing a screenshot.
7. A shareable, de-identified "one notice, one answer" card.

Say on stage that the office is simulated. Do not send test mail to a real authority.

**Several weeks**
- Send from the user's Gmail (send-only), then apply for Google verification.
- A checked directory of official contacts, with the source page and date checked.
- An Android app or installable web app with share target, for WhatsApp replies.
- Matching so that many users with the same gap in the same notice see one existing answer instead of sending many emails.
- Consent records, deletion, redaction, rate limits, and a block list for offices that say stop.
- A 20-query delivery trial. Decide by reply rate whether outreach is the lead feature.

**Leave out:** Baileys or similar libraries, accessibility agents, notification reading, inbox reading, robot calls, automated portal login.

**What the user must approve**

| Action | Approval |
|---|---|
| First message to any recipient | Every time, showing recipient, text and attachments |
| Follow-up to the same recipient on the same case | Once, with a limit on number and dates |
| New recipient or escalation | Every time |
| Attaching the document or an ID | Every time, off by default |
| WhatsApp, SMS, call, portal form | The user presses the final button |
| Adding an answer to the shared pool | Separate, optional consent |
| Accepting an answer as settling the issue | The user confirms |

**Top risks**
1. **No reply.** Unmeasured, and it could make the feature look useless. Show value before any reply arrives: the exact gap, the right contact, the dated proof of asking.
2. **Wrong recipient.** A guessed address could leak a document. Use only addresses in the document or on an official page.
3. **WhatsApp ban or policy change** if the core depends on Meta.
4. **Flooding offices** with near-identical queries. Pool answers first.
5. **Fake replies or hostile text** in inbound mail. Check the sender's domain, show the original, and never let a reply trigger an action.
6. **Privacy breach** through stored documents or shared replies.
7. **Rivals.** Muse and Gemini can already send. The case record and shared answers are the difference, not the sending.

### Gaps
- Whether ChatGPT, Gemini or Muse already runs the full loop (find gap, ask, chase, judge the reply) was not tested. Test this before pitching it as unique.
