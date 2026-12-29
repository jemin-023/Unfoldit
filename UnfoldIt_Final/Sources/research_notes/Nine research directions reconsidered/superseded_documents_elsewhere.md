# How other fields stop people acting on outdated, withdrawn or fake documents

Researched 28 December 2026. Labels: **[opened]** = I read the source itself. **[abstract]** = abstract only. **[snippet]** = search summary only, not opened. **[own count]** = I opened the documents and counted.

## Key question 1: How does each mechanism work, and does it work?

### Takeaway
Proving a document genuine is technically solved where the issuer signs it, but a signature does not show that it is still *current*. The better results come from recalls sent directly to buyers and from software alerts that bring the fix with them; both are observational. Separately, one natural experiment found that third-party publicity (Retraction Watch) reduced use of withdrawn papers. In the largest trial found, emailing past citers did not measurably reduce new citations to retracted articles.

### Cited Findings

**Research papers: retraction notices, Crossmark, alerts**
- Retraction barely changes how papers are cited. Of 13,252 post-retraction citation contexts, only 722 (5.4%) acknowledged the retraction. The study covered 7,813 retracted PubMed papers, 1960 to 2020; peer reviewed, 2021. [abstract] — [Hsiao and Schneider](https://consensus.app/papers/details/w:838c9fef-1867-46ff-90c7-51195682b23e/?utm_source=claude_code)
- **The strongest negative result.** The RetractoBot randomised trial (Oxford) randomised 7,958 retracted articles to author emails and 7,963 to no emails, and 246,749 emails were deliverable. After one year there was no significant effect: difference in mean citation rate −0.007 (95% CI −0.055 to 0.041). Congress abstract, 2025; funded by the Arnold Foundation and Elsevier. [abstract] — [DeVito et al.](https://consensus.app/papers/details/w:c785b5b6-100e-4d74-a44b-367d86471c11/?utm_source=claude_code)
- In the same trial, 80.6% (12,631 of 15,667 replies) said they had not known about any of the retractions. Replies equal only about 6% of emails, so this is a self-selected group. The outcome was new citations by *anyone*, while emails went only to people who had already cited the article, so the trial does not show that notified people ignored the warning. [abstract] — [DeVito et al.](https://consensus.app/papers/details/w:c785b5b6-100e-4d74-a44b-367d86471c11/?utm_source=claude_code)
- A smaller trial emailed authors of 88 reviews and guidelines that cited 27 retracted trials. 51% (44 of 86) replied, but only 9 had published a notification after a year. Peer reviewed, 2022. [abstract] — [Avenell et al.](https://consensus.app/papers/details/w:6731ab13-a055-4390-87a1-8cf8fd4a762b/?utm_source=claude_code)
- **A positive result for an outsider.** A natural experiment around the launch of Retraction Watch, an unofficial site, found that its reports significantly reduced later citations. This held for biomedical articles that were *not* retracted swiftly. The abstract gives no effect size. Peer reviewed, 2023. [abstract] — [Xu et al., Research Policy](https://consensus.app/papers/details/w:4ee7bafe-df6a-425e-8d57-854429ef52c4/?utm_source=claude_code)
- Crossmark puts a button on web pages and inside PDFs, so a reader can check for changes "months or even years after it's been downloaded". This is the closest existing match to a status check on a saved PDF. [opened] — [Crossref documentation](https://www.crossref.org/documentation/crossmark/)
- Crossmark is little used. Crossref says only a minority of members use it and that it lacks recognition with readers (2024; 94 survey responses, 8 interviews). [opened] — [Crossref consultation](https://www.crossref.org/blog/crossmark-community-consultation-what-did-we-learn/). In 2021 it said low usage suggests the service is not visible enough or "has low utility". [opened] — [Crossref statistics page](https://www.crossref.org/services/crossmark/crossmark-stats-deprecation/)
- Zotero checks a user's library against Retraction Watch and warns when they try to cite a flagged paper, so the check happens at the moment of use. I found no study measuring its effect. [abstract] — [Suelzer et al., 2020](https://consensus.app/papers/details/w:fefdb620-4209-4ad9-9f65-631d415086a8/?utm_source=claude_code)

**Law: citators (Shepard's, KeyCite)**
- A citator records how later documents treated an earlier judgment, including negative treatment. It is run by commercial research companies, not by the courts. [abstract] — [Kirschenfeld, 2015](https://consensus.app/papers/details/w:c2a2985d-89d1-4f39-9eed-69f33a56f354/?utm_source=claude_code)
- Even paid citators err often. Of 357 citing relationships that at least one citator marked negative, Shepard's and KeyCite each missed or mislabelled about one third, and BCite over two thirds. Law Library Journal, 2018. Errors missed by all three are invisible to this design, so true miss rates may be higher. [abstract] — [Hellyer](https://scholarship.law.wm.edu/libpubs/131/)
- The UK's legislation.gov.uk shows an honest status box: either up to date with changes known by a stated date, or a list of changes not yet applied. [snippet] — [legislation.gov.uk help](https://legislation.gov.uk/help)

**Web certificates: CRL, OCSP, short-lived certificates**
- In 2015, 8% of certificates being served had been revoked, and mobile browsers "uniformly never check". Chrome's built-in list covered 0.35% of revocations. 74 IPv4 scans, 30 browser and OS combinations; peer reviewed. [abstract] — [Liu et al., IMC 2015](https://consensus.app/papers/details/w:d11d075d-a28a-4f31-b979-9f9bc18b185a/?utm_source=claude_code)
- By 2023 about 83% of observed clients still ignored certificate status, and every browser studied carried on silently when the check failed ("soft fail"). Peer reviewed. [abstract] — [Frieß et al.](https://consensus.app/papers/details/w:81e6d439-8c23-4a30-b615-345fbdb752b6/?utm_source=claude_code)
- Let's Encrypt shut its OCSP service on 6 August 2025. Its stated reasons were user privacy and simpler infrastructure, not that revocation had failed. [opened] — [Let's Encrypt](https://letsencrypt.org/2025/08/06/ocsp-service-has-reached-end-of-life.html)
- Its six-day certificates carry no revocation link; they simply expire. [snippet] — [Let's Encrypt](https://letsencrypt.org/2025/02/20/first-short-lived-cert-issued/)

**Product and food recalls**
- US consumer agency data: consumers corrected 50% of products under direct-notice "Recall Alerts" and 6% under press releases. [opened, slide text] — [CPSC slides](https://www.slideshare.net/slideshow/cpsc-recall-effectiveness-workshop-recall-data/78744492). The workshop report calls direct notice the most effective kind of recall. [opened] — [CPSC 2018 report](https://www.cpsc.gov/s3fs-public/Recall_Effectiveness_Workshop_Report-2018.pdf)
  - Not causal: firms can send direct notice only when they already know the buyers. The base is 865 closed cases; the report says FY2014 to 2016, the slides FY2013 to 2016. The often-quoted 65% overall rate includes manufacturers and shops, not just consumers.
- In a 2008 random US phone survey, about 6 in 10 had ever looked for recalled food at home, and 10% had ever found any. Many thought recalls mattered to others, not to them. [abstract] — [Hallman et al.](https://consensus.app/papers/details/w:601e25f5-b44a-443f-98ab-9883b729ddd7/?utm_source=claude_code)

**Aviation notices (NOTAMs)**
- In the 2017 San Francisco near miss, the notice of the closed runway was on page 8 of a 27-page pack, in bold with a red "NEW" tag, and also in a cockpit message. The crew still missed it. The NTSB concluded that the presentation did not convey its importance. One incident. [opened] — [NTSB AIR-18/01](https://www.ntsb.gov/investigations/AccidentReports/Reports/AIR1801.pdf)
- NOTAMs have an explicit replace type. "A1234/06 NOTAMR A1212/06" means notice A1234 replaces A1212. [opened, secondary] — [Wikipedia](https://en.wikipedia.org/wiki/NOTAM)

**Software dependencies**
- Projects with automated update pull requests upgraded 1.6 times as often as projects with no tool; passive status badges gave 1.4 times. 7,470 GitHub projects, observational, peer reviewed, NSF funded. [opened] — [Mirhosseini and Parnin, 2017](https://par.nsf.gov/servlets/purl/10057926)
- The cost: only about a third of those pull requests were merged, and developers reported notification fatigue. [opened] — [same paper](https://par.nsf.gov/servlets/purl/10057926)

**Clinical guidelines**
- Of 113 recommendations in 4 Spanish guidelines, 92% were still valid after 1 year and 77.8% after 4 years. About 1 in 5 was out of date after 3 years. Peer reviewed, 2014. [abstract] — [García-Domínguez et al., CMAJ](https://consensus.app/papers/details/w:65aaa430-8f70-4062-a1a7-a39db6590bd2/?utm_source=claude_code)
- "Living" guidelines remain rare: a 2024 search found 12 German and 26 international ones. [abstract] — [Nothacker et al., 2025](https://consensus.app/papers/details/w:b5cbcc14-0699-4380-848a-a8410761b614/?utm_source=claude_code)

### Inferences
- The contrast between RetractoBot (no effect) and update pull requests (1.6 times) suggests a warning works better when it arrives while the person can still act and carries the exact change to make. No study tested this directly.
- Useful output is therefore not "this notice is outdated" but "your last date moved from 30 June to 12 July; your plan is updated".

### Gaps
- No effectiveness figure for drug recalls. Query tried: "consumer response to food or drug recall notices proportion who checked or discarded recalled product".
- No measured outcome for short-lived certificates or living guidelines. Queries: "Let's Encrypt ending OCSP support 2025 short-lived certificates…"; "clinical guidelines out of date proportion recommendations outdated after years living guidelines".
- No evaluation of Zotero's warning. Query: "Zotero or reference manager retraction alerts effect on citations…".

## Key question 2: Why did some fail, and what design lesson follows?

### Takeaway
The evidence shows four repeatable failures: the status never reached the copy in the reader's hand, failed checks were silent, there were too many alerts, or the key change was buried. A fifth, warning too late, is our inference. Each gives a concrete app rule.

### Cited Findings

| Failure | Evidence | Rule for the app |
|---|---|---|
| Status does not travel with copies | 59% (27 of 46) of retracted Covid-19 papers stayed online unmarked [abstract] — [Frampton et al., 2021](https://consensus.app/papers/details/w:2c34b031-5e3e-44ea-91fb-977a9e4e5015/?utm_source=claude_code). Under 5% of 441 retracted public health papers were flagged everywhere they appeared [abstract] — [Bakker et al., 2024](https://consensus.app/papers/details/w:676d7f86-ec81-4ae6-8fef-799ed6b4ca76/?utm_source=claude_code) | Check from the copy the student holds, not from the issuer's page |
| Failed check is silent | All studied browsers soft-fail [abstract] — [Frieß et al., 2023](https://consensus.app/papers/details/w:81e6d439-8c23-4a30-b615-345fbdb752b6/?utm_source=claude_code) | Say "could not check" plainly; never show a tick by default |
| Warning comes after the decision (our inference; the trial did not test timing) | RetractoBot: no measurable drop in new citations [abstract] — [DeVito et al., 2025](https://consensus.app/papers/details/w:c785b5b6-100e-4d74-a44b-367d86471c11/?utm_source=claude_code) | Check at scan time and again just before each deadline |
| Too many alerts | Doctors overrode 90% of drug interaction alerts (95% CI 85 to 95; 16 studies, very high variation) [abstract] — [Felisberto et al., 2024](https://consensus.app/papers/details/w:e8e54f50-803d-4d7b-acde-c6b50547da4b/?utm_source=claude_code) | Alert only if a fact in *this person's* plan changed |
| Important change buried | Closed runway on page 8 of 27 [opened] — [NTSB](https://www.ntsb.gov/investigations/AccidentReports/Reports/AIR1801.pdf) | Lead with the one changed fact, old value beside new |

- Many overrides are reasonable, so a high override rate is not all failure. Across 23 studies, 29.4% to 100% of overrides were judged appropriate. [abstract] — [Poly et al., 2020](https://consensus.app/papers/details/w:a907c94e-d3bf-4693-9b08-d7b6a7905aaf/?utm_source=claude_code)
- An NTSB board member wrote that the system lists every possible notice because of "concerns about legal liability rather than operational necessity". [opened] — [NTSB AIR-18/01, concurring statement](https://www.ntsb.gov/investigations/AccidentReports/Reports/AIR1801.pdf)
- "Treat every change as fake" fails too. In March 2026 CBSE really did postpone Class 12 exams in parts of the Middle East, while a fake circular about rescheduling the English exam spread at the same time. [opened] — [Gulf News, 12 March 2026](https://gulfnews.com/uae/education/cbse-refutes-online-circular-claiming-class-xii-exam-reschedule-in-uae-1.500471698)

### Inferences
- The app needs three honest answers: **"Replaced: see what changed"**, **"No later notice found on [page], checked [time]"**, and **"Could not check"**. It should never say "valid". Two leading citators missed or mislabelled about a third of negative treatments, so a student tool must not promise completeness.
- Status should attach to each *fact* (a deadline, a fee), not the whole document, because Indian corrigenda often change one item and keep the rest (see question 4).

### Gaps
- No study found of people misled by outdated paper or PDF notices in India. This run did not search for that directly.

## Key question 3: Which signing, QR and credential schemes exist, and can they show "superseded"?

### Takeaway
International standards can express "superseded" or "update available". The documentation I read for Indian notice-checking services describes confirming that a document was *issued*; none of it mentions a replaced or withdrawn status. That is the opening: **genuine is not the same as current**.

### Cited Findings

| Scheme | Proves genuine? | What it can say about replacement |
|---|---|---|
| Web certificate standard | Yes | Has a reason code "superseded (4)" [opened] — [RFC 5280](https://www.rfc-editor.org/rfc/rfc5280.txt) |
| OpenAttestation revocation responder (open-source document attestation) | Yes | Reason code "superseded = 4"; the documented response has no link to the replacement [opened] — [README](https://github.com/Open-Attestation/ocsp-responder) |
| W3C status list for verifiable credentials (Recommendation, May 2025) | Yes | A "refresh" status signals that an updated credential exists, but does *not* invalidate the old one [opened] — [W3C](https://www.w3.org/TR/vc-bitstring-status-list/) |
| Version links for web pages | No | Defines `successor-version` and `latest-version` links [snippet] — [RFC 5829](https://www.rfc-editor.org/rfc/rfc5829.html) |
| DigiLocker certificate XML | Yes, issuer signed | Optional status: Active, Expired, Revoked, Suspended; default is Active. Optional `prevNumber` points backward only; no field points to a successor [opened] — [API Setu](https://docs.apisetu.gov.in/document-central/dl-xml-format/XML%20Format.html) |
| Income Tax "Authenticate notice/order" | Confirms issue | Returns document number and issue date, or "No record found". Superseded status not mentioned. No login, but needs a mobile OTP [opened] — [Income Tax manual](https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/authenticate-noticeorder-issued-itd-UM?mobile-app=1) |
| CBIC (indirect tax) eOffice check, Circular 23/2025-Customs, 23 September 2025 | Confirms issue | Shows issue number, file number, date, type, office and masked recipient. Superseded status not mentioned [opened, secondary] — [TaxGuru](https://taxguru.in/custom-duty/eoffice-issue-number-recognized-din-valid-communication.html) |
| Aadhaar secure QR | Yes, signed, works offline | Identity data, not notices [snippet] — [UIDAI](https://uidai.gov.in/en/qr-code-reader) |

- Punjab's eOffice had a public "Verify Document" page searchable by file or issue number [snippet], but it returned 404 when I opened it on 28 December 2026. — [Punjab eOffice](https://eofficeportal.punjab.gov.in/verify_doc.aspx)
- A November 2026 guide to spotting fake CBSE circulars offers only manual checks: visit cbse.gov.in and match circular number, date and subject. It mentions no QR code or verification tool. [opened] — [Careerindia](https://www.careerindia.com/features/cbse-fake-exam-circulars-how-to-verify-official-notices-and-spot-forgeries-2026-011-68897.html)
- People will act on a malicious QR code. In a 173-person study using a malicious QR code as the pretext, 67% were willing to sign up with Google or Facebook credentials. Preprint, 2022. [abstract] — [Sharevski et al.](https://consensus.app/papers/details/w:f8fb5406-b920-4225-8050-ed8d319d3fd1/?utm_source=claude_code)

### Inferences
- A signed, QR-verified notice can be perfectly genuine and still give last month's deadline. A "verified" tick could make that worse.
- Do not pitch a new signing or blockchain scheme. The standards exist; adoption by issuers is what is missing.

### Gaps
- "Not mentioned in documentation" does not prove the live portals lack it. I did not submit any document to them.
- Whether DigiLocker uses W3C status lists is unknown. Query: "DigiLocker verifiable credentials W3C revocation status list NeGD OR MeitY…".
- No Indian board or university found putting a QR code on *notices* rather than certificates. Queries: "India university OR board notification "QR code" on circular scan to verify authenticity…"; "India government QR code verify office memorandum OR notice authenticity NIC eOffice OR CBSE OR UGC…"; "CDSCO OR PIB fake circular public notice QR code verification…". This does not show that none exists.
- France's 2D-Doc and Singapore's TradeTrust were searched for but no usable documentation was found.

## Key question 4: What could two to four students demonstrate without issuer cooperation?

### Takeaway
Build a citator for notices: a third party that works out which later notice changes the one in your hand. My own check of 15 real extension notices shows why this is hard and worth doing: **12 of 15 never identify the notice they change**, so a simple number lookup would fail.

### Cited Findings

**A small check of real notices [own count]**

I ran one neutral search ("extension of last date notice 2026 university admission pdf") and opened all 15 Indian official PDFs it returned, from 7 issuers.

| Question | Count |
|---|---|
| Identifies the earlier notice by number or date | 3 of 15 |
| States the old deadline being replaced | 3 of 15 |
| Does neither | 11 of 15 |

- Identify the earlier notice: [Haryana 2 June](https://www.highereduhry.ac.in/Notices/Notice202606051720494809.pdf), [Haryana 2 July](https://www.highereduhry.ac.in/Notices/Notice202607031404244431.pdf), [Kashmir 24 February](https://uok.edu.in/events/10519.pdf). State the old deadline: both Haryana letters and [Delhi University SOL](https://sol.du.ac.in/uploads/Notice_For_MBA.pdf).
- Do neither: Ambedkar University Delhi [UG](https://aud.delhi.gov.in/sites/default/files/admissions/2026/last_date_july_20_ug.pdf) and [PhD](https://aud.delhi.gov.in/sites/default/files/admissions/2026/last_date_july_31_phd.pdf); Delhi University [March](https://admission.uod.ac.in/userfiles/downloads/2026/24032026_Extension-PhD_PhaseII.pdf), [April](https://admission.uod.ac.in/userfiles/downloads/2026/23042026_Extension-PhD-PhaseII-admissions.pdf) and [November](https://www.du.ac.in/uploads/new-web/17112026_Extension-of-lastdate-of-admission-to-PhD-Programme.pdf); [Central University of Rajasthan](https://curaj.ac.in/sites/default/files/Notification%20-%20Extension%20of%20Last%20Date%20for%20Submission%20of%20Academic%20Fee.pdf); [BHU](https://storage.bhu.ac.in/strapi-media/uploads/BHU_PG_Registration_Date_Extention_2026_260604_191717_e299e6ae58.pdf); [Central University of Jammu](https://cujammu.ac.in/static/homepage/admissions/2026_27/PG/extension2.pdf); Kashmir [10605](https://uok.edu.in/events/10605.pdf), [10762](https://www.kashmiruniversity.net/events/10762.pdf) and [10817](https://kashmiruniversity.net/events/10817.pdf) (the last mentions "the main notification" without identifying it).
- **Reference numbers are unreliable.** The three Delhi University Admission Branch notices leave the serial number blank ("Ref. No. Admission Br. /Notice/2026/"). Haryana used the same memo number, KW 1/3-2025 IT (1), on letters of 21 May, 2 June, 22 June and 2 July 2026. — [Delhi University](https://www.du.ac.in/uploads/new-web/17112026_Extension-of-lastdate-of-admission-to-PhD-Programme.pdf), [Haryana](https://www.highereduhry.ac.in/Notices/Notice202607031404244431.pdf)
- **One deadline moved repeatedly.** Haryana's UG registration date went from 31 May to 15 June, was later fixed as 30 June, then moved to 12 July. — [2 June letter](https://www.highereduhry.ac.in/Notices/Notice202606051720494809.pdf), [2 July letter](https://www.highereduhry.ac.in/Notices/Notice202607031404244431.pdf)
- **The hidden text inside a PDF can contradict the page.** In the 2 July Haryana letter the page clearly shows 30.**06**.2026, but the embedded text says 30.**05**.2026. In Delhi University's April notice the page says Phase-II, but the embedded text says Phase-I in the heading. In the 2 June Haryana letter the copy-forwarding date reads 02.06.2026 on the page but 07.06.2026 in the text. I compared page image and text for 4 of the 15 PDFs; 3 had an error in a date or phase. I picked those 4 because their extracted text looked garbled or a date needed checking, so this is not a rate. — [Haryana](https://www.highereduhry.ac.in/Notices/Notice202607031404244431.pdf), [Delhi University April](https://admission.uod.ac.in/userfiles/downloads/2026/23042026_Extension-PhD-PhaseII-admissions.pdf)
- **An AI search summary got a deadline wrong during this work.** It said Delhi University extended PhD admissions to 16 November 2026. That is the notice's issue date; the notice extends to 25 November. One observed error, not a rate, and the tool was not ChatGPT or Gemini. — [the notice](https://www.du.ac.in/uploads/new-web/17112026_Extension-of-lastdate-of-admission-to-PhD-Programme.pdf)
- Some issuers do link properly. Outside the count (found with queries that favoured linking phrases): NTA wrote "in continuation to the Public Notice dated the 20 April 2024" — [NTA, May 2024](https://www.sanskrit.nic.in/uploads/2024_05_16_NTA_Public_Notice_vva.pdf); EFLU wrote "in partial modification of the Public Notice dated 21.07.2026" and kept all other terms — [EFLU, July 2026](https://www.efluniversity.ac.in/uploads/exams/1784726494_75a2c7f54b47725000e5.pdf)

**Precedents for doing it without issuers**
- Retraction Watch and legal citators are both third parties, and the first has a measured effect (question 1). — [Xu et al., 2023](https://consensus.app/papers/details/w:4ee7bafe-df6a-425e-8d57-854429ef52c4/?utm_source=claude_code)

### Inferences

**Recommended demonstration (my proposal, not tested)**
1. Scan a notice. Extract issuer, programme, session, type of event (registration, fee, exam) and each date.
2. Read the page image *and* the embedded text. If dates disagree, show both and ask the user.
3. Collect notices from 5 to 7 public issuer pages, chosen in advance.
4. Match by issuer + programme + session + event, since numbers fail. Classify each pair as replaces, changes part, or unrelated.
5. Show one of the three honest answers from question 2, with old and new values side by side and a link to the later notice.
6. Recheck shortly before each saved deadline; alert only if that person's fact changed.

**Live moment for judges:** scan Haryana's 2 June letter (deadline 15 June). It is genuine. The app answers "Found on the issuer's site. Replaced: latest letter found (2 July) says 12 July. Checked [time]" and shows the chain of letters. I did not check for any extension after 2 July; do so before the demo.

**How to prove it:** hand-label about 100 notice pairs, then report how many true replacements were found and how many false alarms were raised. Compare with ChatGPT and Gemini on the same scans. This number would impress engineers more than a claim.

**Extension:** when a student forwards a notice, forward a link that shows live status, so status travels with the copy. This is Crossmark without the issuer. Low Crossmark usage suggests people do not click status badges unprompted, so put the changed fact in the message itself.

**The case against this idea**
- Emailing past citers did not measurably reduce new citations in the best trial. The claim that warning *before* action works better is inference.
- Free ChatGPT accounts can schedule checks for changes, and a list of notices alone is not new (project brief). The defensible parts are the matching when no reference exists, the honest "could not check", and a published accuracy figure.
- Gemini has caught a nationally publicised date change unprompted (project brief). Test on low-publicity college notices, where a general assistant is more likely to struggle; that is a guess until tested.
- If no later notice is online, or it exists only on a noticeboard or WhatsApp, the app cannot know.
- **Stop condition:** if ChatGPT or Gemini finds the correct replacement as often as the matcher on the labelled set, drop this as the main point of difference.

### Gaps
- The 15-notice sample is one search, 7 issuers, only extension notices, and Kashmir supplies 4. Treat 12 of 15 as a signal, not a national rate.
- I did not test ChatGPT or Gemini on these notices, and the matcher does not exist yet.
- No evidence found on whether Indian students would check a notice's status unprompted.

**Consensus sign-up notice, copied as shown:** Create or connect a free Consensus account to return more than 3 results per search in Claude Code.: https://consensus.app/sign-up/?utm_source=claude_code&auth=claude_code
