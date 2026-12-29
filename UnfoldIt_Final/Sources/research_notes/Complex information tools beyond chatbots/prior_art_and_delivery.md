# Prior art for less usual document mechanisms, and the PDF agent as a delivery channel

Checked 25 December 2026. Earlier files in `Making complex information actionable` are not repeated; they are cited where they change a verdict.

**Evidence tags**
- `[READ]` = page opened and extracted by a page-reading tool (automated, so check quotes before using them on a slide).
- `[SNIPPET]` = seen only in search results or a search summary. Not verified.
- `(vendor claim)` = the maker says so; no independent check found.
- **Rival searches** = web searches aimed at finding a product for that mechanism. Paper searches are counted separately. A low count is a weak negative. "None found in N searches" never means nobody does it.
- No product was installed or tested. "Alive" means only that the page opened on 25 December 2026.

---

## 1. Which less usual mechanisms already have products, papers or projects?

### Takeaway
None of the seven mechanisms is untouched. The thinnest consumer spaces are (a) checking what was promised outside the document against what is written, and (b) finding clashes between a person's different papers. Infographics, expiry reminders and multi-agent debate are not differentiators.

### Crowding map

| Mechanism | Crowding | Closest rival | Rival searches | What is left open |
|---|---|---|---|---|
| Playable "what happens if" model | Some rivals | [ClausePlay](https://clauseplay.vercel.app/), [FairPact AI](https://www.producthunt.com/posts/981051), [Living Contracts](https://arxiv.org/html/2602.01396v1) | 3 (one was a lookup of ClausePlay), plus 1 paper search | Events that play out over time, computed instead of narrated |
| Missing content inside one document | Enterprise crowded; consumer has some rivals | [ContractSafe India](https://contractsafe.pages.dev/), [SignSafe](https://signsafein.vercel.app/), [AI Lawyer](https://apps.apple.com/app/id6760469052) | 3 | Situations the document does not answer, beyond a clause checklist; documents that are not contracts |
| Promised versus written | Seller side has rivals; **no consumer tool found in 5** | [PromiseGuard](https://lablab.ai/u/@abdullahhabeel) (B2B sales) | 5 | The whole buyer-side job |
| Nearest path to yes | Credit scores: mainstream. Rules in documents: some rivals | [CIBIL Score Simulator](https://www.cibil.com/score-simulator), [Haqdaar](https://builder.aws.com/content/3Jax6ccztFjNq4Y83YVrriV1pr7/haqdaar-replacing-ai-guesswork-with-provable-welfare-eligibility-using-amazon-verified-permissions) | 3 | Cheapest path across several documents, with order and deadlines |
| Executable rules plus solver | Research and enterprise active; **no consumer product found in 2** | [P2T](https://arxiv.org/html/2512.04408v1), [Google Cloud's Gemini plus Z3 checker](https://cloud.google.com/blog/topics/developers-practitioners/from-lean-to-everyday-qa-formal-methods-for-technical-docs) | 2 | Consumer use, but translating prose to rules is unreliable |
| Living documents | Expiry vaults crowded; **consumer clash detection: none found in 3** | [DocuIntelli](https://apps.apple.com/us/app/docuintelli-ai/id6770092258); enterprise: [Sirion](https://www.sirion.ai/library/contract-insights/contract-intelligence-conflicting-terms-solutions/) | 3 | Conflicts between unrelated personal papers |
| Adversarial or multi-agent reading | Common hackathon pattern | [PactWarden](https://pact-warden.vercel.app/), [SpecGap](https://devpost.com/software/specgap) | 1 | Issuer-versus-you framing not found, but it is one prompt away |
| Infographics from a document | Crowded | [NotebookLM Infographics](https://support.google.com/notebooklm/answer/16758265?hl=en) | 2 | Only infographics drawn from facts the tool computed itself |

### Cited Findings

**Simulators**
- **Living Contracts** (CHI '26, arXiv February 2026) is the closest academic work, and it covers several of these mechanisms at once: comparing leases, comic and "explorable" scenarios (for example early or late move-in, with fee calculation), and an obligation and incident timeline. The probes are **not driven by a language model and use mock data**. The study had 18 US participants and used residential leases. 15 of 18 named vague language as a barrier. Its design session extended the idea to insurance, surgical and loan contracts and to handling several contracts together. The authors plan to open-source the probes `[READ]` — [arXiv 2602.01396](https://arxiv.org/html/2602.01396v1)
- **ClausePlay**: upload a contract, get risk flags, then pick a response in interactive "what if" scenarios and see the consequence. Free tier of one analysis a week, Pro $4.99 a month, "2,400+ contracts analyzed" `[SNIPPET]` (vendor claim). **The page returned 404 when opened on 25 December 2026**, so its status is unknown — [ClausePlay](https://clauseplay.vercel.app/)
- **FairPact AI** (launched 2025): "Realistic scenarios" of how clauses could backfire, a personalised focus, and generated questions to ask before signing. 136 upvotes and one review; no user count `[READ]` (vendor claim) — [Product Hunt](https://www.producthunt.com/posts/981051)
- A search for an Indian insurance or loan "what happens if" simulator based on an uploaded policy found only policy analysers such as COVER AI and Aliceblue `[SNIPPET]` — [Coverfox](https://www.coverfox.com/news/introducing-cover-ai/), [Aliceblue](https://aliceblueonline.com/insurance/policy-analyser)

**Missing content**
- **ContractSafe India**: 83 contract types and 23 document languages; two free scans, then ₹99 a scan; shows no user numbers `[READ]` (vendor claim). Search text says its report includes "missing protections" `[SNIPPET]` — [ContractSafe](https://contractsafe.pages.dev/)
- SignSafe also advertises "missing protections" `[SNIPPET]` (vendor claim) — [SignSafe](https://signsafein.vercel.app/). AI Lawyer (iOS) sells "Missing Clauses Detection" as a premium feature `[SNIPPET]` (vendor claim) — [App Store](https://apps.apple.com/app/id6760469052)
- Enterprise tools check contracts against a playbook of required clauses `[SNIPPET]` (vendor claim) — [Oneflow](https://oneflow.com/uk/blog/ai-contract-review/)
- **Does a chatbot do this badly?** AbsenceBench (June 2025; NeurIPS 2025) found models poor at naming what had been removed. Claude 3.7 Sonnet scored 69.6% F1 at about 5,000 tokens `[SNIPPET]` — [arXiv 2506.11440](https://arxiv.org/abs/2506.11440v1). **Limits:** the models are from 2025, the domains were number sequences, poetry and code changes, and models were given both versions. It does not show that December 2026 chatbots fail on contracts.
- The CLAUSE benchmark (November 2025, revised January 2026) altered over 7,500 contracts. Models "often miss subtle errors and struggle even more to justify them legally" `[READ, abstract only]` — [arXiv 2511.00340](https://arxiv.org/abs/2511.00340)

**Promised versus written**
- Seller-side tools exist. Vendors sell call auditing that checks what an agent said against scripts and product facts `[SNIPPET]` (vendor claim) — [Digiqt](https://digiqt.com/ai-agent/financial-services/customer-service-audit/sales-call-mis-selling-detection-ai-agent-for-customer-service-audit-in-financial-services/). The buyer does not get this output.
- **PromiseGuard** (hackathon) transcribes calls and tracks each commercial term through commitment states, for B2B sales `[SNIPPET]`; the page returned 410 when opened — [lablab.ai](https://lablab.ai/u/@abdullahhabeel)
- Other hackathon projects turn a spoken deal into a new contract, and do not check an existing one: Voctract `[SNIPPET]` — [Devpost](https://devpost.com/software/voctract); Antonio `[SNIPPET]` — [Devfolio](https://devfolio.co/projects/antonio-b6f1)
- **Acrobat AI Assistant** compares up to ten contracts and flags discrepancies `[READ]` (vendor claim) — [Adobe](https://news.adobe.com/news/2025/02/acrobat-ai-assistant-contracts). It is the nearest mainstream feature, but it is described for contracts, not for adverts, chats or voice notes.
- **Evidence of need:** an Indian law firm describes brochure-to-site mismatch complaints, and says promoters often put a disclaimer in the sale agreement that the brochure is not part of it `[SNIPPET]` — [Khurana & Khurana](https://www.khuranaandkhurana.com/when-the-brochure-lies-rera-complaints-over-brochure-to-site-mismatch). Another guide treats any gap between the salesperson, the regulator's portal and the agreement as a red flag `[SNIPPET]`; that page was one of several in the same search and the exact page was not confirmed.

**Nearest path to yes**
- The CIBIL Score Simulator lets a paying subscriber try "what-if" credit actions and see a simulated score, with no guarantee `[SNIPPET]` — [CIBIL](https://www.cibil.com/score-simulator)
- **Haqdaar** (September 2026) has a "What Would Change This Decision?" panel that "re-runs the policy engine live against a hypothetical change". The article does not say how the change is chosen `[READ]` (builder's claim) — [AWS Builder Center](https://builder.aws.com/content/3Jax6ccztFjNq4Y83YVrriV1pr7/haqdaar-replacing-ai-guesswork-with-provable-welfare-eligibility-using-amazon-verified-permissions)
- In a 2025 study, models' own "what would change your answer" explanations often did not agree with their own predictions `[SNIPPET]` — [arXiv 2502.18156](https://arxiv.org/html/2502.18156v1). Any suggested change should be re-run through fixed rules.

**Executable rules and solvers**
- A June 2026 preprint compared plain model answers with model-written Z3 (a logic solver) on contract questions. **The solver route was not clearly better.** For Claude Sonnet 4.6: plain 63.1%, model-only formal reasoning 83.0%, real Z3 74.5%. For the GPT, DeepSeek, Qwen and Llama models tested, Z3 scored below the plain prompt. Z3 programs still failed after up to three repairs in 25.5% (Claude) to 63.2% (Llama) of cases `[READ]` — [arXiv 2606.16118](https://arxiv.org/html/2606.16118)
- A 7 December 2026 article used Z3 on a fictional flight-delay policy to find inputs the policy leaves **undecided** or **contradictory**. It found an uncovered case (a 180-minute delay caused by crew scheduling). The rules were written by hand. The author notes the solver cannot tell whether the result matches the intended policy `[READ]` — [Classmethod](https://dev.classmethod.jp/articles/finding-gaps-and-conflicts-in-insurance-rules-with-smt/)
- P2T turns policy documents into machine-readable rules with an optional consistency check, and has public code `[SNIPPET]` — [arXiv 2512.04408](https://arxiv.org/html/2512.04408v1). A Google Cloud team paired Gemini with Z3 to catch contradictions in technical documents `[SNIPPET]` — [Google Cloud](https://cloud.google.com/blog/topics/developers-practitioners/from-lean-to-everyday-qa-formal-methods-for-technical-docs)

**Living documents**
- At least ten vault and expiry-reminder apps appeared in one search. Most track dates only: [DocStow](https://play.google.com/store/apps/details?id=com.docstow.app), [Expiro](https://apps.apple.com/app/id6758278098), [DocDue](https://apps.apple.com/in/app/docdue/id6760433928) `[SNIPPET]` (vendor claims)
- DocuIntelli answers questions across a person's documents with the source page cited `[SNIPPET]` (vendor claim) — [App Store](https://apps.apple.com/us/app/docuintelli-ai/id6770092258). NeuVault is reported to scan a vault for expiry, renewal and follow-up dates `[SNIPPET]` — [Quicken](https://www.quicken.com/blog/top-apps-and-tools-for-household-document-and-renewal-reminders-2026/) (page blocked)
- Conflict detection exists for companies: Sirion on overlapping obligations and mismatched dates `[SNIPPET]` (vendor claim) — [Sirion](https://www.sirion.ai/library/contract-insights/contract-intelligence-conflicting-terms-solutions/). Consumer reviewers such as NYU's ContractNerd read one contract at a time `[SNIPPET]` — [The Brighter Side](https://www.thebrighterside.news/post/contractnerd-new-ai-tool-helps-you-spot-hidden-risks-in-business-and-job-contracts-before-you-sign)

**Adversarial readings**
- PactWarden (© 2026): compliance, finance and operations agents debate a contract and return Proceed, Negotiate or Reject. All counters on its page read zero `[READ]` — [PactWarden](https://pact-warden.vercel.app/)
- SpecGap: three role agents run a three-round consensus; the builders say early versions simply agreed with the contract `[SNIPPET]` — [Devpost](https://devpost.com/software/specgap)
- LegalHalluLens (June 2026) pairs a Skeptic with a Supporter that may only quote the contract `[SNIPPET]` — [arXiv 2606.18021](https://arxiv.org/pdf/2606.18021)

**Infographics**
- NotebookLM turns uploaded sources into infographics, with a choice of output language, detail, orientation, style and custom prompt, including on mobile. Google warns they "may contain visual or factual inaccuracies" `[READ]` — [NotebookLM Help](https://support.google.com/notebooklm/answer/16758265?hl=en). Whether Hindi is on the infographic language list was not confirmed.
- Enterprise "visual contracts" exist from Icertis and Sirion `[SNIPPET]` (vendor claim) — [Icertis](https://www.icertis.com/research/blog/how-to-build-visual-contracts-that-convey-commercial-value-and-make-people-smile/), [Sirion](https://www.sirion.ai/library/contracts/visual-contract/)

### Inferences

**The pattern.** Almost every tool found, and a normal chatbot prompt, reads what is **on** the page. The thin spaces concern what is **not** on the page: what was promised elsewhere, what the person's other papers say, and what the document leaves unanswered. That is a clearer point of difference than "asks questions", "explains" or "multi-agent". It is not a moat: ChatGPT or Gemini could attempt each check if a user gathered every file and wrote a good prompt. The product's value is prompting for that evidence, keeping it, and checking it the same way every time.

**Concept test used below:** what does it hold or compute that one ChatGPT prompt with the PDF does not?

#### Concept 1. Said vs Signed (recommended lead)
- **What it does:** The person adds what they were told: an advert, a brochure photo, chat screenshots, a voice note, or their own spoken memory. The tool makes a list of promises and marks each one **Written**, **Contradicted**, **Weaker in writing** or **Not in the paper**, with both sources side by side. It then drafts one message: "Please confirm these three points in writing."
- **Passes the test because:** the key evidence is outside the PDF.
- **Document types:** flat brochure vs sale agreement; coaching or college advert vs enrolment and refund terms; insurance pitch vs policy; job chat vs offer letter; travel package vs booking terms.
- **Nearest rival:** PromiseGuard and seller-side call audits; Acrobat's contract comparison. None found for consumers in 5 searches.
- **Infographic:** a shareable two-column "Told / Written" card, drawn by code from the checked list, not by an image model.
- **Main risks:** users may have no record of the promise; speech errors hit names and numbers; disclaimers may make a brochure promise unenforceable, so the tool must not say "you are entitled". Recording other people needs legal advice, so start with adverts, chats and the user's own account.
- **Small test:** write 30 promise-and-document pairs with planted mismatches and count misses and false alarms. Run the same pairs through ChatGPT and Gemini with one plain prompt and with one strong prompt.

#### Concept 2. Clash (recommended second)
- **What it does:** Keeps a small table of duties, bans, dates and conditions from each paper a person holds. When a new paper arrives, it checks only one thing: does this clash with something you already agreed to?
- **Passes the test because:** it keeps state across papers. The new PDF alone cannot reveal the clash.
- **Document types (illustrative clashes):** job notice period or bond vs new joining date; "no other scholarship" condition vs a second award; rental lock-in vs transfer or course end; insurance waiting period vs planned surgery; internship rules vs college attendance rules.
- **Nearest rival:** Sirion for companies; DocuIntelli and expiry vaults for individuals. No consumer clash checker found in 3 searches.
- **Infographic:** one timeline with a lane per paper and red marks where lanes collide.
- **Main risks:** an empty product on day one, since it needs at least two papers; storing sensitive documents; frequency of real clashes is unknown. Keep only extracted facts, on the device where possible.
- **Small test:** ask 20 students or first-job workers to list their live papers and any past clash. Stop if few can name one.

#### Concept 3. Blank Spots
- **What it does:** Generates concrete situations for this document type and this person, then tests whether the document gives one answer, no answer, or two conflicting answers. Output: the situations it does not settle, turned into questions for the issuer.
- **Passes the test because:** it runs a maintained bank of situations and reports coverage, instead of summarising text.
- **Document types:** hostel or college rules, warranty terms, insurance, scholarship notices, rental agreements, society by-laws.
- **Nearest rival:** FairPact (questions to ask) and the "missing protections" features of ContractSafe and SignSafe. The solver idea is in the Classmethod article and P2T. **Some rivals**; the difference is testing situations, not ticking off clauses.
- **Overlap:** earlier seed 9, Rule Linter, does this for authors. This is the reader's version, and one engine could serve both.
- **Main risks:** rule extraction errors produce false gaps. The June 2026 results argue **against** advertising a "mathematically proven" answer. A person should confirm the extracted rules, and the solver should only pick test cases.
- **Small test:** plant 40 gaps and contradictions in ten documents; compare recall and false alarms with ChatGPT and Gemini.

#### Concept 4. Cheapest Yes
- **What it does:** For several opportunities at once, finds the smallest, cheapest or fastest set of changes that opens the most doors, in order and with dates. It separates "fixable this month" from "cannot be changed".
- **Passes the test because:** it searches across many rule sets and re-runs each suggested change.
- **Document types:** scholarships, job notices, admissions, tenders, visas, loans.
- **Nearest rival:** Haqdaar's panel and CIBIL's simulator. Overlaps with earlier seed 3, One Paper, Many Doors. **Some rivals.**
- **Main risks:** needs accurate rules for every opportunity; must not encourage false declarations.

#### Concept 5. Playable Paper (use as an interface, not the pitch)
- **What it does:** Drag an event such as "lose job in month 5" or "leave early" along a timeline and watch money, deadlines and rights change.
- **Document types:** rental, loan, education bond, insurance, gym or course membership.
- **Nearest rival:** ClausePlay, FairPact and Living Contracts. **Some rivals**, and an earlier note records that Google's generative UI builds custom simulations from a prompt.
- **Use:** as the demo screen for Concepts 1 to 3.

**Suggested combined pitch:** one engine that checks the paper against what you were **told** (Concept 1) and what you have already **signed** (Concept 2), then lists what it **leaves open** (Concept 3). Possible line: "Chatbots read the page. We check what the page doesn't tell you." Build Concept 1 first; it works with a single document on day one.

### Gaps
- Rival counts are small (1 to 5 each). The adversarial label rests on one search. Search results were US-based and in English, so Indian app-store-only tools may be missed.
- Devpost refused automated reading, so hackathon rivals may be closer than their snippets suggest.
- Whether current ChatGPT, Gemini or Claude already does Concepts 1 to 3 well was **not tested**. This is the most important experiment before committing.
- No figure was found for how often Indian consumers face a promise-versus-paper mismatch across document types.

---

## 2. Is an AI agent that works on PDFs on phones and laptops feasible and distinctive?

### Takeaway
It is feasible as a **channel** and weak as an **idea**. Share-to-app on Android and a web page on laptop cover the need. A floating agent over other apps' PDFs is risky under store rules, fully on-device reading does not suit mid-range Indian phones on the evidence found, and Google, Adobe and WPS already offer AI inside PDF tools.

### Cited Findings

**Getting the PDF on a phone**
- **Android app:** an app that declares the right intent filter appears in the share sheet and receives files; the guide lists `application/pdf` as a shareable type `[READ]` — [Android Developers](https://developer.android.com/training/sharing/receive)
- **Installed web app on Android:** Web Share Target can receive files through a form post handled by a service worker. It must be installed first. The page shows Chrome 76+ on Android and 89+ on desktop, and does not mention PDFs by name `[READ]` — [Chrome Developers](https://developer.chrome.com/docs/capabilities/web-apis/web-share-target)
- **iPhone web apps cannot receive shares.** The WebKit request has been open since February 2019 and is still NEW and unassigned (last changed 4 December 2026) `[READ]` — [WebKit bug 194593](https://bugs.webkit.org/show_bug.cgi?id=194593). iPhone users would need a file picker or a native app.
- **iPhone share extensions:** memory limits are "significantly lower" than for a full app, and slow launches are terminated. A background upload is allowed `[READ, archived Apple guide]` — [Apple](https://developer.apple.com/library/archive/documentation/General/Conceptual/ExtensibilityPG/ExtensionCreation.html). A widely repeated 120 MB figure was not confirmed.

**Floating over other apps**
- Google Play bars apps from using the Accessibility API to "autonomously initiate, plan, and execute actions or decisions". Assistants are listed among apps that are **not** accessibility tools. Fixed, rule-based automation is allowed. Apps outside the exemption need prominent disclosure, consent and a declaration `[READ]` — [Google Play policy](https://support.google.com/googleplay/android-developer/answer/10964491?hl=en)
- From early 2026, Android's Advanced Protection Mode reportedly limits accessibility services to real accessibility tools `[SNIPPET]` — [Malwarebytes](https://www.malwarebytes.com/blog/mobile/2026/03/google-cracks-down-on-android-apps-abusing-accessibility)
- A plain overlay window is a separate permission that lets an app draw on top of all others `[READ]` — [Android reference](https://developer.android.com/reference/android/Manifest.permission#SYSTEM_ALERT_WINDOW). It draws over a screen; it does not hand over the PDF file (my reading).

**Laptop**
- **New and useful:** from Chrome 151, an extension can register as the handler for `application/pdf`, including local files, without the user switching on file access. It can hand the file back to Chrome's own viewer. If several extensions register, the most recently installed wins `[READ]` — [Chrome mimeHandler](https://developer.chrome.com/docs/extensions/reference/api/mimeHandler.md)
- Without it, extensions generally cannot run inside the built-in PDF viewer, and workarounds are undocumented `[SNIPPET]` — [Chromium extensions group](https://groups.google.com/a/chromium.org/g/chromium-extensions/c/CNPumQ7X4qs)

**On-device models**
- **Chrome's built-in model is unavailable where most Indian users are.** The Prompt API does not support Chrome on Android or iOS. On desktop it needs 22 GB free storage and either more than 4 GB of video memory or 16 GB RAM. Languages are English, Japanese, Spanish, German and French, with **no Indian language** (updated 21 October 2026) `[READ]` — [Chrome Prompt API](https://developer.chrome.com/docs/ai/prompt-api)
- **Gemini Nano through ML Kit is mostly on premium phones.** For custom prompts the page lists only Galaxy S, Z and Tab S from Samsung, with **no A or M series**. It lists one Redmi (Turbo 5), realme GT models, and vivo X models plus the T4 Ultra. There are per-app quotas including a longer battery cap, and background use can be blocked. No language list is given `[READ]` — [ML Kit GenAI](https://developers.google.com/ml-kit/genai)
- **Gemma 4 E2B** can be bundled by any app but is a 2.58 GB file. The only Android phone in Google's table is the S26 Ultra, a flagship `[READ]` — [Google AI Edge](https://developers.google.com/edge/litert-lm/models/gemma-4). Reported S26 Ultra speeds conflict: about 47 tokens a second on one Google-linked page, 18 to 22 on another `[SNIPPET]` — [Hugging Face](https://huggingface.co/litert-community/gemma-4-E2B-it-litert-lm)
- For mid-range phones the only figure found was a blog's untested "2 to 5 tokens per second" `[SNIPPET]` — [DEV Community](https://dev.to/samdude/gemma-4-on-android-tricks-for-faster-on-device-inference-3kj5). Published phone tests used about 1,000 input tokens; none covered a long PDF `[SNIPPET]` — [Hugging Face](https://huggingface.co/litert-community/gemma-4-E2B-it-litert-lm)

**Scanned and Indian-language PDFs**
- **Cost is low.** Sarvam document digitisation is ₹0.50 a page excluding GST, with at most 10 pages per job `[SNIPPET of official docs]`; an older product page still says ₹1.50 — [Sarvam docs](https://docs.sarvam.ai/api/pricing). Google Cloud Vision: first 1,000 pages a month free, then $1.50 per 1,000; each PDF page counts as one unit `[READ]` — [Google Cloud](https://cloud.google.com/vision/pricing)
- **Accuracy varies by language and by scan.** On Sarvam's own benchmark, its first Vision model scored 95.91% word accuracy on Hindi and 93.42% on Tamil. Gemini 3 Pro scored 95.12% and 92.73%, and Google Cloud Vision 90.94% and 89.69% `[SNIPPET]` (vendor claim) — [Sarvam](https://www.sarvam.ai/blogs/sarvam-vision). Version 2.1 scored about 54% on Santhali and 80% on Odia `[SNIPPET]` — [Analytics Vidhya](https://www.analyticsvidhya.com/blog/2026/09/sarvam-vision-2-1-review/)
- **Clean demos mislead.** Earlier notes record a June 2026 preprint in which ten systems scored 91 to 98 on clean Hindi text, but the best reached only 86.3 on 300 real scans — [arXiv 2606.29213](https://arxiv.org/abs/2606.29213) (from the earlier notes; not reopened)

**What PDF viewers already do**

| Product | Already does | Limits seen |
|---|---|---|
| [Adobe Acrobat AI Assistant](https://news.adobe.com/news/2025/02/acrobat-ai-assistant-contracts) `[READ]` (vendor claim, Feb 2025) | Recognises contracts, **including scans**; overview, key terms, suggested questions, clickable citations; compares up to 10 contracts; desktop, web and mobile | $4.99 a month at launch; English at launch; Hindi not confirmed |
| [Google Drive with Gemini](https://support.google.com/drive/answer/15095275) `[READ]` | Auto-summary of a PDF, questions, combining with other Drive files | Needs an eligible plan or trusted-tester access; no contract feature listed |
| [Files by Google with Gemini](https://9to5google.com/2025/01/07/gemini-ask-about-pdf-rollout/) `[SNIPPET]` | "Ask about this PDF" overlay on Android | Coverage found is from late 2024 and 2025; current status not confirmed |
| [WPS Office](https://www.wps.com/feature/pdf-summarizer/) `[SNIPPET]` (vendor claim) | Summaries of PDFs including contracts, with source links and contract questions | Its pages conflict on whether files are uploaded |
| [Samsung Notes](https://www.samsung.com/us/support/answer/ANS10002404/) `[SNIPPET]` | Summarises and translates imported PDFs | 200 to 4,000 characters per use; device lists conflict; needs internet |
| Xiaomi | Nothing found in 2 searches that included Xiaomi | Gap, not evidence of absence |

### Inferences
- **Verdict.** "An agent that opens a PDF, finds hidden clauses, asks questions and suggests next steps" is close to what Acrobat, FairPact and SignSafe already advertise. It should not be the innovation claim.
- **Keep the user's instinct, change its role.** "Works where the document already is" is right for India, where the earlier notes put mobile at about 84% of web usage. Use sharing as the entry point to a stronger idea. Sharing suits Concept 1 well, because the advert, the chat screenshot, the voice note and the PDF can all be shared into the same case.
- **Recommended build for a student team:** one web app that works on both phone and laptop, installable on Android with share target; upload on iPhone. Add a small native Android app only if share target proves unreliable. Treat a Chrome extension using `mimeHandler` as an optional laptop extra.
- **Avoid:** Accessibility-service agents, floating bubbles over other apps, and any claim of "fully offline on any phone".
- **Processing:** OCR and reasoning in the cloud; strip ID numbers on the device first; store extracted facts, not files. A 20-page scan costs about ₹10 at Sarvam's list price before GST, and needs two jobs under the 10-page limit (own arithmetic).
- **Show the source line** beside every extracted number and name, since OCR errors on dates and amounts are the costly ones.

### Gaps
- No tested speed or memory result for a long PDF on a named mid-range Indian phone. A teammate could run Gemma 4 E2B on one Redmi or Galaxy A phone with a 10-page document in an afternoon.
- No neutral late-2026 benchmark compares Sarvam, Gemini and Google Vision on real Indian-language scans.
- Current plans, Hindi support and India pricing for Acrobat and Gemini PDF features were not confirmed.
- Sharing PDFs from WhatsApp into an installed web app was not tested on a real phone. Test this first, because the channel depends on it.
