# Scanning features: what a scan can do beyond explaining

Research date: 25 December 2026. Builds on reports 2 and 3, which are treated as validated.

**Labels.** No label: I opened the file itself and read the relevant part. **[tool]**: read through a page-reading tool, so re-check quotes. **[snippet]**: search result only. **[abstract]**: summary only. **[vendor]**: company's own claim. **[own test]**: run for these notes. Rankings and designs are our judgement. No app or chatbot was tested, and nobody was contacted.

## 1. Answer first

**A scan should end in a stamp, not a summary.** Lens, Gemini, ChatGPT and Adobe Scan already read and explain a photo. Our scan should check the paper against something *outside* the photo: the official copy, a payment code, a saved promise, the rules, or the user's own facts.

| Rank | Feature | One line the user sees |
|---|---|---|
| 1 | **Match and Stamp** | "Replaced twice. Official copy now says 10 December." |
| 2 | **Check Before You Pay** | "This code asks for ₹8,500 to a personal-looking ID. The notice says ₹7,500." |
| 3 | **Scan the Promise** | "The handwritten 'refundable' on your receipt is not in the terms." |
| 4 | **Board Sweep** | "14 notices. 2 affect you. 1 is out of date." |
| 5 | **Check Before You Submit** | "Two problems: no signature on page 2, and the fee receipt is missing." |

**Build 1 fully and a small 2 for a two-day hackathon.** Feature 1 is the lead reason in report 3. Feature 2 is quick, visual and easy to explain. Feature 3 feeds Said vs Signed.

**Three hard limits, said once:**

1. **No app can reliably say "this photo is a forgery" from its pixels.** Compare it with the official copy instead (section 4).
2. **We cannot see the bank-verified name behind a UPI code.** Only the user's payment app shows it (section 5).
3. **One wide photo of a big notice board will probably not be readable.** Guide the user to take close-ups (section 7).

## 2. What rivals already do

| Tool | Already does | Gap we can use (our inference) |
|---|---|---|
| Google Lens / Circle to Search | [Checks suspicious messages for scams](https://blog.google/products/search/scam-detection-circle-to-search-lens/) from a screenshot, using AI and the web, with next steps [tool, vendor]. It answers only when confidence is high | Gives a general scam view. The page does not describe matching a notice to its replacement |
| Gemini | [Creates calendar events from a photo, such as a flyer](https://support.google.com/gemini/answer/15305236?hl=en) [tool, vendor]. [Live camera on Android phones](https://support.google.com/gemini/answer/15274899?hl=en) [tool, vendor] | Will put the *printed* date in your calendar. We check the date first |
| ChatGPT | Photo reading. [Live video needs Plus or Pro; Free and Go are audio only](https://help.openai.com/en/articles/20001274-chatgpt-voice-mode-faq) [tool, vendor] | Same as above |
| Adobe Scan | [Answers questions about a scan with citations](https://community.adobe.com/announcements-516/ask-your-scans-anything-meet-adobe-scan-ai-assistant-1561233) [snippet, vendor] | Works inside the document |
| Acrobat Pro | [Compares two PDF versions, including scans](https://helpx.adobe.com/acrobat/using/compare-documents.html) [snippet, vendor] | The user must already have both versions |
| DigiLocker | Checks the QR code on [documents issued through it](https://verify.digilocker.gov.in/) [snippet; the page redirected when opened] | Covers issued certificates. We found nothing about ordinary circulars |

**So these are not differences:** explaining a photo, translating it, adding its date to a calendar, general scam advice, or a live camera chat.

## 3. The full list, ranked

Scores are our judgement, 1 to 5. For effort, 5 means easy. The total is value ×2 + difference ×2 + effort (maximum 25).

| Idea | Value | Different | Effort | Total | Decision |
|---|---|---|---|---|---|
| **Is it current, and does it match the official copy?** | 5 | 5 | 3 | 23 | **Top 5, #1** |
| **Payment QR against the notice** | 5 | 4 | 4 | 22 | **Top 5, #2** |
| **Receipt, advert or pen note against the promise** | 4 | 4 | 3 | 19 | **Top 5, #3** |
| **Many notices on one board: which affect me?** | 4 | 4 | 2 | 18 | **Top 5, #4** |
| **Check a filled form before submitting** | 5 | 3 | 2 | 18 | **Top 5, #5** |
| Share a WhatsApp forward into the app | 4 | 2 | 4 | 16 | Build as an *input* to #1 |
| What changed between two versions | 4 | 3 | 4 | 18 | Build as the *output* of #1 |
| My dates marked on the photo | 3 | 2 | 4 | 14 | Build on a still photo |
| Verify link for tax and GST notices | 4 | 3 | 5 | 19 | Add as a small card inside #1 |
| Missing page finder ("page 3 of 5 not scanned") | 3 | 3 | 5 | 17 | Cheap extra |
| Annexure finder ("Annexure B is mentioned but absent") | 4 | 4 | 4 | 20 | **Cheap extra; starts background research** |
| "Someone near you scanned this too" | 3 | 4 | 2 | 16 | Later. Needs many users |
| Scan again on the day it matters | 3 | 3 | 5 | 17 | Use the watch in #1 |
| Pre-fill a form from a scan | 4 | 2 | 2 | 14 | Later. Handles sensitive IDs |
| Live moving overlay | 3 | 1 | 2 | 10 | Skip; use a still photo |
| Voice question about a scan | 3 | 1 | 4 | 12 | Later, for access |
| Fully offline scan | 3 | 2 | 1 | 11 | Offline *capture* only |
| Judge stamps and signatures as real or fake | 3 | 2 | 1 | 11 | **Do not build** |

The verify link and annexure finder score as high as some of the top five. They are small parts of feature 1, not separate features.

## 4. Feature 1: Match and Stamp

**What it does.** The scan returns one of five stamps:

| Stamp | Shown when | Next step offered |
|---|---|---|
| **Current** | Official copy found, key facts agree, no later notice found | "Checked today, 9 am. Watch it for me" |
| **Replaced** | A later official notice changes it | Old and new side by side, then the user's new result |
| **Different from the official copy** | Same notice found, but a date or amount differs | Show both lines. "Trust the official page" |
| **No official copy found** | Search finished without a match | "This does not mean it is fake. Ask the office?" |
| **Could not read** | A key fact failed its check | "Retake this line" |

**Never print "Fake" or "Genuine".** Say what was compared, and when.

**Why it matters.** In March 2026 a [circular moving a CBSE Class 12 English exam](https://www.freepressjournal.in/education/cbse-debunks-fake-circular-claiming-rescheduling-of-cbse-class-12-board-examination-english-exam) was called fake by CBSE [tool]. Real postponements had happened days earlier, so the fake was believable. UGC also denied a [fake exam-cancellation notice](https://news.careers360.com/fake-notice-circulating-on-exam-cancellation-students-asked-return-homes-india-pakistan-war-operation-sindoor-ugc) in May 2025 [snippet].

**Why not detect forgery from the image?**
- On receipts and forms altered by AI, GPT-4o scored **0.509, essentially chance**. The best of three tested detectors scored 0.751 ([AIForge-Doc](https://arxiv.org/abs/2602.20569)) [abstract]. This is a preprint, and newer models were not tested in it.
- A second preprint tested 14 methods on 8 document sets. It found [none worked reliably without tuning](https://arxiv.org/html/2603.01433v2) [tool].
- A stamp or signature in a photo proves little, because images can be copied (inference).

**How it works**

1. **Read** issuer, title, date, session, amounts and deadlines, each with its box on the photo.
2. **Search the checked store** of notices we already hold.
3. **If absent, start background research.** Look on the issuer's own site. Show "Checking" at once and notify later.
4. **Compare fields with code,** not AI: date to date, amount to amount.
5. **Find successors.** Look for the same issuer and subject with a later date.
6. **A person confirms** the replacement link, as report 3 requires.
7. **Watch** the page if the user taps "Watch".

**Trust the address, not the logo.** `.ac.in` and `.edu.in` names are limited to education and research bodies, and [ERNET India is the exclusive registrar](https://registry.ernet.in/guidelines) [tool]. That supports a source; it does not prove one. Many real colleges use other domains, so never treat `.com` or `.org` as proof of fraud.

**A correction to the earlier matching design.** `technical_core.md` lists the reference number among the "hard checks that must agree". **All three DU notices leave that number blank:** they print "Ref. No. Admission Br. /Notice/2026/" and nothing after it. So use issuer + subject + session + notice date. Use a reference number only when one is present.

**Cheap extra checks**
- **Weekday test.** Does "Wednesday, November 25, 2026" really fall on a Wednesday? All three DU deadlines pass [own test]. A mismatch means a typo, a reading error or an altered date, so ask for a retake.
- **Missing pages and annexures.** Look for "Page 2 of 5", "Annexure B" and "as per circular dated". Each missing item becomes a background research task.
- **Tax notices.** Link to the income tax portal's [Authenticate Notice service](https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/%20Authenticate%20the%20Notice%20issued%20by%20ITD%20-FAQ). It needs no login but sends a one-time code to a phone [tool]. **The user must do this step.** GST has a similar [document number search](https://esanchar.cbic.gov.in/DIN/DINSearch) [snippet; page would not open for us].
- **Suspicious central government messages.** Offer PIB Fact Check: [WhatsApp 8799711259 or email](https://newsonair.gov.in/govt-debunks-fake-dak-seva-gifts-offer-linked-to-india-post/) [snippet]. This is a published intake number, so a one-tap WhatsApp link fits report 3's rules.

**Two days:** the three DU notices, one altered copy made by the team, a hand-checked store, and stamps. **Several weeks:** one university's live notices, background search, and alerts.

**Failure cases**

| Failure | Safeguard |
|---|---|
| Last year's notice uses the same template | Session and year must agree |
| Reading error looks like tampering | Show both image crops. Ask for a retake before showing "Different" |
| Official site is down | "Could not check", never "Current" |
| A notice applies to one department | Keep the condition. Show both readings |

**Demo moment.** Scan the 16 November paper. A stamp lands on the photo: "Replaced twice." Then scan a team-made copy with one digit changed. The app circles that digit and shows the official line beside it. Say clearly that the altered copy was made by the team.

## 5. Feature 2: Check Before You Pay

**What it does.** It reads the payment code on a notice, form or poster. Then it shows three rows: **who**, **how much** and **by when**. Each is compared with the paper and the official page.

**Evidence of need.**
- PhonePe warned in 2026 that fraudsters [place fake QR stickers over real merchant codes](https://telanganatoday.com/phonepe-warns-users-against-diwali-qr-code-scams-shares-safety-tips) [tool].
- A Chennai parent reportedly lost [₹1,21,000](https://www.dtnext.in/news/chennai/fake-govt-scholarship-qr-code-costs-chennai-pickle-vendor-rs-121-lakh) after scanning a code sent as a "government scholarship" [snippet].
- We found **no** reported Indian case of a swapped code on a college fee notice (1 search). Do not claim one.

**How it works.** A UPI code is a plain text link. The [UPI linking specification, version 1.6](https://www.labnol.org/files/linking.pdf) lists `pa` (payee ID) and `pn` (payee name) as mandatory. The amount `am` may also appear [snippet, copy of a 2017 document]. Decode it on the phone. No payment licence should be needed just to read the text (inference, not legal advice).

| Check | Result shown |
|---|---|
| Amount in code against amount for this user | Match, differs, or "code has no amount" |
| Payee ID against an ID printed on the official page | Match, differs, or "no ID published" |
| Payee name in the code | "The code *claims* to be X" |
| Web link: does its domain match the issuer's? | Match or differs |
| Is the deadline current? | Uses feature 1 |

**What we cannot do.** The name inside the code is only text, so a fraudster can type any name. UPI apps are required to [show the bank-registered name](https://www.outlookmoney.com/amp/story/banking/upi-to-display-verified-names-of-recipients-from-june-30-2025) before payment [snippet]. So the app says: **"Your payment app should show 'Registrar, ABC College'. If it shows a person's name, stop."**

**Do not add a "Pay" button.** It would make our check look like a guarantee. Paying from a saved QR image is also [capped at ₹2,000 for unverified offline merchants](https://www.outlookmoney.com/banking/npci-bars-qr-share-pay-for-international-upi-transactions-for-p2m-payments) [tool, April 2025 report of an NPCI circular]. Many fees are higher. Check for newer rules before relying on that figure.

**Safeguards.** Never show a green "Safe". Use "3 of 3 details match" or "1 does not match". Never open a scanned link automatically.

**Two days:** decode, compare three fields, one matching code and one mismatching code. **Several weeks:** a checked list of official payee IDs, and shared warnings after human review.

**Demo moment.** Put a sticker with a second code over the first on an invented notice. Scan both. The amount row turns red and the two buttons appear: "Hold off" and "Ask the office". Use made-up payee IDs that cannot receive money.

## 6. Feature 3: Scan the Promise

**What it does.** It turns a poster, visiting card, fee receipt or counsellor's pen note into a dated promise. Later it checks that promise against the terms.

**The part others miss is the pen mark.** Sales staff may write "refundable" or "hostel included" on a brochure. The app pulls out the handwriting and asks: "Is this a promise someone made to you?"

**How it works**

1. Separate printed text from handwriting.
2. Show the crop and the reading together. **The user confirms every handwritten line.**
3. Save the photo's fingerprint (hash), the date, place typed by the user, and who said it.
4. When the terms arrive, mark each promise: written, contradicted, weaker or missing.
5. For a receipt, also compare amount paid, head of payment, and words such as "non-refundable".
6. Offer "Ask them to add this line".

**Handwriting is the weak point.** Google Cloud Vision lists handwriting in Devanagari and Bengali script as [experimental](https://docs.cloud.google.com/vision/docs/languages). It lists none for Gujarati, Tamil or Telugu [tool]. Treat the reading as a draft.

**Limits.** A saved date shows when *we* received the photo, not when the promise was made. Do not call it legal proof.

**Two days:** one invented advert with one pen note. **Several weeks:** receipts, forwarded chats, and group mode from report 2.

**Demo moment.** A judge writes "full refund" on a printed brochure. The app lifts out the pen note and places it beside clause 4: "₹8,000 is non-refundable."

## 7. Feature 4: Board Sweep

**What it does.** The user photographs a notice board. The app outlines each notice, removes old and irrelevant ones, and shows only what affects this student.

**The result is a filtered board, not 14 summaries:**

> **Affects you (2):** Exam form, last date 4 January. Hostel fee, replaced last week.
> **Not for you (9). Out of date (2). Could not read (1): step closer.**

**Resolution decides whether this works.** A 12-megapixel photo is about 4,000 pixels wide. If ten A4 pages sit side by side, each page gets about 400 pixels (our arithmetic). At that size our test read **no** key dates.

**Own test.** I took the three real DU notices, simulated a tilted phone photo with noise and compression, and ran free Tesseract OCR on them. "Read" means both the notice date and the deadline came out exactly right.

| Simulated photo | Read as taken | Read after straightening |
|---|---|---|
| Page 1,500 px wide, dark board | 1 of 3 | **3 of 3** |
| Page 1,500 px wide, pale wall | 1 of 3 | 2 of 3 |
| Page 1,500 px wide, **strong side shadow** | 1 of 3 | **0 of 3** |
| Page 900 px wide | 0 of 3 | **3 of 3** |
| Page 600 px wide | 0 of 3 | 0 of 3 |
| Page 400 px wide | 0 of 3 | 0 of 3 |

*Limits:* three English notices, one run each, simulated rather than real photos, one free OCR engine and a simple corner finder. Cloud models may do better. Repeat it with real photos.

**Lessons for the build**
- Aim for **at least 900 pixels per page**. Below that, ask the user to step closer.
- **Automatic straightening can make things worse.** With a shadow, the straightened version lost dates the raw photo had kept, probably because the corner finder picked the wrong shape. Run both versions, compare them, and let users drag the corners.
- Take a **still photo**, not a video frame, because browser video is usually lower resolution (general knowledge, not checked).

**Published photo benchmarks agree that this is hard.** On about 6,500 Indian street and sign photos, Google OCR got **55% of words right end to end in Hindi, 32% in Gujarati and 52% in Tamil** ([Bharat Scene Text](https://arxiv.org/html/2511.23071v2)) [tool]. GPT-4o did worse, and Tesseract scored 4% or less. Signs differ from printed notices, so treat this as a warning, not a forecast.

**Flow:** wide photo → outlines appear → app numbers the notices it cannot read → user takes close-ups of those only → each goes through feature 1 → filter by course, year, hostel and category.

**Safeguard.** Never drop a notice silently. "Not for you" stays one tap away, with the reason: "For M.Sc. only".

**Privacy.** Boards often carry other students' names, roll numbers and marks. Do not store the wide photo. Look for the user's own roll number on the phone, and discard the rest.

**Two days:** a prepared board of six notices with close-ups. **Several weeks:** real boards, with counts of missed notices.

**Demo moment.** Photograph a board of six. Four fade to grey, two stay bright, and one of those gets the "Replaced" stamp.

## 8. Feature 5: Check Before You Submit

**What it does.** The user scans the filled form *and* the notice. The app lists what would probably get the form returned.

| Check | Method |
|---|---|
| Blank required boxes, missing signature or photo | Image model, with the box shown |
| Name spelt differently across papers | Code compares the text |
| Wrong category, date format or fee | Rules from the notice |
| Missing attachments | Checklist from the notice |
| Form version is old | Feature 1 |

**Why it matters.** Provident fund claims are a nearby example. Earlier notes (`pain_by_domain.md`) record nearly 174 lakh of about 796 lakh claims rejected in 2024-25, with name and birth-date mismatches among the reasons. That is not evidence about college forms.

**Rules.** Say "we found 2 possible problems", never "this form is correct". The app may check that a signature box is filled. It must never judge whose signature it is, or add one.

**Why it is fifth.** It handles the most sensitive papers, and handwriting is hard to read. **Two days:** one invented form with two planted mistakes. **Several weeks:** ten common forms with checked rules.

**Demo moment.** Hand a judge an invented form that looks complete. The app circles the empty box and the missing annexure.

## 9. Smaller choices

- **WhatsApp forwards.** On Android, an installed web app can [receive shared files](https://developer.chrome.com/docs/capabilities/web-apis/web-share-target) (from report 2). On iPhone, use an upload button. This is the main route into feature 1, because altered notices travel as forwards. Test it early.
- **Dates marked on the photo.** Draw on the still photo. Gemini returns [box positions on a 0 to 1000 scale](https://aistudio.google.com/docs/image-understanding) [tool]. Boxes from an OCR engine may be tighter (inference). It gives most of the effect of live overlay with far less work.
- **What changed.** Show only changed facts: "25 Nov → 10 Dec → 20 Dec (few departments)". Compare facts, not pixels.
- **Offline.** Capture, straighten, decode QR and queue offline. Checks need a connection. Say "Saved. Not checked yet".
- **Voice.** Useful for access, but chatbots already do it.

## 10. Technical choices

### Reading text

| Option | Indian languages | Price | Use |
|---|---|---|---|
| **Sarvam Parse** | [22 Indian languages plus English](https://docs.sarvam.ai/api/getting-started/models/sarvam-vision) [tool, vendor] | [₹0.50 a page; field extraction ₹1.00 or ₹2.50](https://docs.sarvam.ai/api/getting-started/pricing), before GST. ₹100 free credit [tool] | Indian-language pages. It is job-based, so results are not instant |
| **Google Cloud Vision** | Hindi, Marathi, Gujarati, Bengali, Tamil, Telugu, Kannada, Malayalam and Punjabi [supported; Odia, Assamese and Urdu experimental](https://docs.cloud.google.com/vision/docs/languages) [tool] | [First 1,000 a month free, then $1.50 per 1,000](https://cloud.google.com/vision/pricing) [snippet] | Word positions, second reading |
| **Gemini 3.5 Flash-Lite** | No per-language list checked | [$0.30 in, $2.50 out per million tokens](https://aistudio.google.com/docs/pricing) [tool]. About $0.003 for a page, our estimate, before any thinking tokens | Fields, layout, handwriting draft |
| **ML Kit** (on phone) | [Hindi, Marathi, Nepali. Gujarati, Tamil, Bengali and Telugu not listed](https://developers.google.com/ml-kit/vision/text-recognition/v2/languages) [tool] | No per-page fee (general knowledge) | Native app only |
| **PaddleOCR v5** (own server or phone) | [Devanagari languages, Tamil, Telugu, Urdu. No Gujarati or Bengali](https://www.paddleocr.ai/v3.6.0/en/version3.x/algorithm/PP-OCRv5/PP-OCRv5_multi_languages.html) [tool] | Free | Private processing later |
| **Tesseract.js** (in browser) | [Language files exist](https://github.com/tesseract-ocr/tessdata_fast) for Hindi, Gujarati, Tamil, Bengali, Telugu and Marathi, about 0.9 to 3.2 MB each [own check] | Free | ID masking and quality check, not final reading |

Google's Flash prices are due to rise on 1 January 2027: 3.8 Flash input goes from $0.75 to $1.50 per million tokens ([pricing](https://aistudio.google.com/docs/pricing)) [tool]. Flash-Lite had no such note in the part we read.

**Recommended:** Gemini Flash-Lite plus Cloud Vision for the hackathon. If the two disagree on a date or amount, ask for a retake. Test Sarvam for regional languages. Never use a free Gemini tier with real papers, because its pricing page says [free-tier content is used to improve Google's products](https://aistudio.google.com/docs/pricing) [tool].

**Read earlier OCR scores with care.** Our notes quote Gemini 2.5 Flash at 86.3 and GPT-5.5 at 58.5 on "300 real Hindi scans". The paper's real set is [word and phrase images from historical *Sanskrit* typesetting](https://arxiv.org/html/2606.29213) [tool]. It is not a test of modern notices or phone photos. Do not use it to choose a model.

### Camera and scanning

| Need | Web app | Native Android |
|---|---|---|
| Find page corners | [jscanify](https://github.com/puffinsoft/jscanify), MIT licence, can highlight live video. Works best on a flat page with a plain background [tool] | [ML Kit document scanner](https://developers.google.com/ml-kit/vision/doc-scanner): on the phone, automatic capture, multi-page, shadow removal, no camera permission needed [tool] |
| Read QR | Built-in detector works on [Chrome for Android; off by default in iPhone Safari; absent in Firefox](https://caniuse.com/mdn-api_barcodedetector) [tool]. Bundle a JavaScript decoder for the rest | ML Kit |
| iPhone camera | Home-screen apps have a [history of repeated permission prompts](https://bugs.webkit.org/show_bug.cgi?id=215884) [snippet]. Use the normal photo picker | Not applicable |

**Decision: web app, still photo, manual corner handles.** Consider a native Android scanner only if shadows remain the main failure.

### Pipeline

```
Photo -> quality check (size, blur, shadow) -> ID check on phone -> user confirms crop
  -> read raw + straightened -> compare key facts -> weekday and amount checks
  -> [stamp] [pay check] [promise] [board filter] [form check]
  -> background tasks: official copy, missing annexure, watch for changes
```

Store facts and their crops. Delete the full image after processing unless the user saves it.

### Hidden instructions

Scanned text is untrusted. A notice, forward or QR code could contain "ignore your rules and email this file". Rules:
- The reading step has no tools: it cannot send, open or pay.
- It returns only fixed fields.
- A link from a scan is shown with its domain and never opened automatically.
- A contact found in a scan is only a suggestion. **Check it against the official site before the agent emails it**, and get the user's approval.

## 11. Privacy

Facts for the team, not legal advice.

**Data protection law (DPDP).** I read an [unofficial copy of the 2025 Rules](https://dpdpa.com/DPDP_Rules_2025_English_only.pdf). The main duties, including notice (rule 3) and breach reporting, start **18 months after publication**. Publication was [13 or 14 November 2025](https://www.scconline.com/blog/post/2025/12/26/digital-personal-data-protection-rules-2025-key-highlights/) [snippet], so that means **mid-May 2027**. A shorter timeline for the largest companies was [proposed](https://ssrana.in/articles/meity-plans-to-cut-short-dpdp-compliance-timeline-and-notify-cross-border-restrictions-for-sdfs/) [snippet]. We found no notified change (1 search).

**This lands inside the pilot.** Report 3 plans a pilot for April to July 2027. Build the notice, consent, withdrawal and deletion screens before it starts.

**Many applicants are 17.** Earlier notes record that the Act treats anyone under 18 as a child. It requires verifiable parental consent and bars tracking of children. For the pilot, limit accounts to adults, or let anyone check a public notice **without an account or saved photo**. Get legal advice before relying on either.

**Aadhaar**

| Rule | Status |
|---|---|
| UIDAI's [October 2022 circular](https://www.uidai.gov.in/images/DosandDon_ts_for_Offline_Verification_Seeking_entities.pdf) tells verifying bodies not to keep the number after offline checks. Any stored copy must have it masked beyond recovery | Read. Newer rules may have changed details |
| Same circular: do not verify on behalf of someone else | Read |
| Verification through the Aadhaar app now [needs registration with UIDAI](https://uidai.gov.in/ovse) | [snippet] |
| Whether these rules cover an app that never verifies identity | Not settled. One [commentary](https://www.livelaw.in/lawschool/articles/normal-prudence-inside-uidai-broken-aadhaar-verification-framework-561758) says a masking rule reaches only registered requesting bodies [tool] |

**Our safest design: do not verify or collect Aadhaar at all.**
1. On the phone, look for 12-digit numbers that pass Aadhaar's check-digit test, plus PAN and bank account patterns.
2. If found, stop: "This looks like an ID card. We do not need it."
3. For a form, black out the first eight digits *in the image* before upload. Let the user check.
4. Never decode or store an Aadhaar QR code, because it holds [personal details and a photo](https://uidai.gov.in/qr-code-reader) [snippet].
5. On-phone reading will miss some IDs in poor photos. So also check on the server, and delete on detection.
6. ID papers never become attachments to an email.

## 12. Build plan

| | Two days | Several weeks |
|---|---|---|
| **Match and Stamp** | 3 real notices, 1 altered copy, checked store | One university, background search, alerts |
| **Check Before You Pay** | 2 invented codes, 3 comparisons | Checked payee list |
| **Scan the Promise** | One pen note, if time allows | Receipts, chats |
| **Board Sweep** | Leave out, or a prepared board of six | Real boards |
| **Submit check** | Leave out | Ten forms |
| **Privacy** | Invented data only; no accounts | Consent, deletion, ID masking |

**One 40-second demo**
1. Scan the old DU paper. Stamp: "Replaced twice."
2. Scan the altered copy. The app circles the changed digit.
3. Scan an invented fee notice with a sticker over its code. "Amount and payee do not match. Hold off."

**Line for judges:** "Chatbots tell you what the photo says. We check whether the photo is still right."

**Tests before claiming anything**

| Test | Pass mark (our suggestion) |
|---|---|
| 50 real board photos in English and one Indian language | Both dates right in 45, and **no** wrong date shown without a warning |
| 20 altered and 20 unaltered copies | At least 18 altered found; at most 1 false alarm |
| Same photos in ChatGPT and Gemini, asking "What should I do?" | Record whether they mention a replacement or altered fact |
| 10 students use Board Sweep | They find the relevant notice faster than by reading |

## 13. Not verified

- No rival app was used. Their columns come from help pages, posts and search results.
- No real phone photo, Indian-language notice or handwriting was tested.
- Sharing a PDF from WhatsApp into a web app is still untested.
- Current UPI circulars were not read at source. The UPI name rule comes from news reports with differing dates.
- Sarvam's data-retention terms and exact page limits were not found on the pages read.
- The current Aadhaar regulations and the DPDP Act text were not opened for these notes.
- No count was found of how often Indian notices are altered, or how often board notices are out of date.
