# New product ideas a free chatbot with a good prompt could not easily match

Research date: 28 December 2026. "Read" means the primary text was opened. "Snippet" means only a search summary was seen. "Inference" and "Design" mean our own reasoning.

Test applied to every idea: *could one person upload one notice to a chatbot that can run code and get this?* If yes, it is demoted. None of the ideas below was run against a live chatbot in this pass, so every "a chatbot cannot match it" statement is an argument, not a measurement.

## Ranking and recommendation

### Takeaway
Recommended, on condition that it passes the chatbot test below: **the shut-out check**. The app turns a notice into a small rule file, adds how long each certificate takes to get, and shows which kinds of eligible people would be rejected, whether you are one of them, and the exact question to send the office. The best evidence is a real exam where people with genuine certificates were rejected because the certificate carried the wrong date.

### Cited Findings
| Rank | Idea | What survives against a chatbot | Main weakness | Verdict |
|---|---|---|---|---|
| 1 | Shut-out check | Searches all applicant types, not one; uses a maintained table of certificate times | A well-prompted chatbot can do the date sum for one person | **Lead** |
| 2 | Notice that answers offline (signed QR) | Works with no internet, no account, same answer on every phone, tamper-evident | Needs the issuer, or a trusted desk, to make the QR | **Best second act and best visual demo** |
| 3 | One question that matters | Finds the exact person on whom two readings of a clause differ | Close published method exists; shared errors stay hidden | Use inside idea 1 |
| 4 | Same notice, many holders | Data from other people that one chat does not hold | Empty on day one | Use as the growth story |
| 5 | Check before publishing (issuer side) | Same engine, placed before harm happens | Hard to get offices to adopt; AWS sells the general tool | Use as the "who pays" answer |
| 6 | What the notice forgot | Compares against a fixed checklist and similar notices | A chatbot can do much of this | Feature only |
| 7 | Papers that disagree | Checks form answers against certificates before submission | A chatbot can do it if papers are uploaded | Feature only |

- Evidence for each row is in the sections below. The table itself is our judgement, not a sourced fact.

### Inferences
- Ideas 1, 3 and 5 are one engine with three audiences. Idea 2 is a way to carry its output. A small team can build 1, show 2, and describe 4 and 5 as next steps.
- One-line pitch (design): "ChatGPT tells you what the notice says. We test whether the notice can be obeyed, and by whom."
- The pitch must not be "our solver is more accurate than a chatbot". The evidence below argues against that.
- Go or no-go test before committing: give 10 real notices to free ChatGPT and Gemini with a strong prompt such as "find every type of eligible applicant who cannot comply, considering certificate issue times". Score both against a hand-made answer key. If the chatbots find most of the same cases, drop the claim and keep the feature.

### Gaps
- No live chatbot comparison was run for any idea here.
- No measured rate exists for how many Indian notices contain a shut-out of this kind. We have strong cases and one exam's figure (28 of 408), not a general rate.

## Idea 1 (recommended): the shut-out check

### Takeaway
**The user gets:** "Here is whether you can still meet every condition in time, who else this notice shuts out, and the question to send the office." The problem is documented in court records, and a tiny hand-coded prototype reproduced it.

### Cited Findings
**The problem is real**
- The 2023 and 2024 rules for the Central Armed Police Forces (Assistant Commandant) exam required an OBC non-creamy-layer certificate issued between 1 April and the closing date: 16 May 2023 and 14 May 2024. The rules were published on 26 April 2023 and 24 April 2024, after the window had already opened. Read — [Raghvendra Singh v UPSC, Delhi High Court, 2025:DHC:11105-DB, paras 4 to 6](https://rawlaw.in/wp-content/uploads/2025/12/RAGHVENDRA.pdf)
- The petitioners had passed the written exam. They lost candidature, appointment, interview or merit list places, or were moved to the general category. Read — [same judgment, paras 3 and 9](https://rawlaw.in/wp-content/uploads/2025/12/RAGHVENDRA.pdf)
- The court found that "only 20 days were effectively granted" and held the cut-off arbitrary. Read — [same judgment, paras 72 to 75](https://rawlaw.in/wp-content/uploads/2025/12/RAGHVENDRA.pdf); summary with date — [SCC Online, 17 December 2025](https://www.scconline.com/blog/?p=369997)
- **What tripped people was mostly a wrong-dated certificate.** The petitioners' certificate dates in the judgment's table are largely either before 1 April or after the closing date. The table came out scrambled, so no exact split is given. Read — [same judgment, para 10](https://rawlaw.in/wp-content/uploads/2025/12/RAGHVENDRA.pdf)
- **The sharpest single case:** one 2024 candidate said she held a certificate dated 30 April 2024, inside the window, but uploaded an older one dated 16 January 2024. She was moved to the general category and scored 310. The general cut-off was 311 and the OBC cut-off was 308. This is her account as recorded by the court. Read — [same judgment, paras 12.11 to 12.15](https://rawlaw.in/wp-content/uploads/2025/12/RAGHVENDRA.pdf)
- Maharashtra's notified time limit for a non-creamy-layer certificate is 21 days, and for an income certificate 15 days. The auditor found 35% of non-creamy-layer applications (216,547 of 622,259) and 57% of income certificate applications (3,077,356 of 5,400,888) finished late in 2018-19. Lateness fell to 8% and 0.3% in 2019-20, then income certificates rose to 5% in 2020-21. Read — [CAG Report 1 of 2023, Maharashtra, Appendix 2.4](https://cag.gov.in/uploads/download_audit_report/2023/Report-No.-1-of-2023-PA-on-DPS-English-hyperlimked-0642151c79caa69.45874680.pdf)
- A candidate with all-India rank 208 was denied his seat. He held certificates from February 2023 and February 2024. His lawyer said Karnataka policy did not allow a second certificate within a year, so he could not get one inside the window. The court ruled for him on 3 February 2026. Read; the Karnataka policy is counsel's statement and was not verified — [Delhi High Court, W.P.(C) 3404/2025](https://delhihighcourt.nic.in/app/showFileJudgment/VKR03022026CW34042025_120501.txt)
- A certificate-date rejection, not a short-window case: AIIMS rejected a driver candidate ranked 5th because his certificate was dated after a window that ran a full year. AIIMS had itself given him 15 more days to produce one. The court dismissed AIIMS's petition on 29 September 2026, citing that extension and COVID. Read — [AIIMS v Girdhari Lal Jakhar, W.P.(C) 14452/2026](https://www.livelaw.in/pdf_upload/2026/10/03/chs29092026cw144522026130554-704122.pdf)
- Effort matters for real applications. In a randomised trial with eligible poor women in Delhi, basic and intensive application help raised application rates by 41% and 70%. Information alone helped only literate women. Peer reviewed; abstract only — [Gupta 2026, AEJ: Economic Policy](https://consensus.app/papers/details/w:8e4128a3-be3e-4f7e-b182-28905d1e17db/?utm_source=claude_code)

**Evidence that cuts the other way**
- **Most candidates managed.** UPSC's side told the court that 380 of 408 medically fit OBC candidates produced a certificate as required, and that 52 candidates in Maharashtra did so within the window. That leaves 28 of 408, about 7%. The 7% is our arithmetic on the respondents' figures. Read — [Raghvendra Singh, para 26](https://rawlaw.in/wp-content/uploads/2025/12/RAGHVENDRA.pdf)
- UPSC's side also said its yearly calendar gave the notification and closing dates almost a year ahead. Read — [same judgment, para 25](https://rawlaw.in/wp-content/uploads/2025/12/RAGHVENDRA.pdf)
- The court described taking part as a "Hobson's choice", so some candidates may have known of the problem and had no way out. A warning would not have helped them. Read — [same judgment, para 74](https://rawlaw.in/wp-content/uploads/2025/12/RAGHVENDRA.pdf)
- UPSC told the court it intended to challenge the Raghvendra Singh ruling in the Supreme Court. There was no stay as of 3 February 2026. Read — [W.P.(C) 3404/2025, para 6](https://delhihighcourt.nic.in/app/showFileJudgment/VKR03022026CW34042025_120501.txt)
- The official window was 43 to 45 days counted from 1 April. The 20-day figure counts from publication. Read — [Raghvendra Singh, para 6](https://rawlaw.in/wp-content/uploads/2025/12/RAGHVENDRA.pdf)
- Frontier chatbots are already good at ordinary eligibility. Models scored 100% on 43 multi-route English-language scenarios. The smallest model scored only 21 of 43, so free tiers may do worse. Some earlier failures disappeared within weeks and one finding was withdrawn. The authors' own engine beat three frontier models on 949 LegalBench cases, but they sell that engine. Preprint, read in part — [Simpson et al., arXiv 2607.23386](https://arxiv.org/pdf/2607.23386)

**Closest existing work**
- Amazon Bedrock's Automated Reasoning checks turn a written policy into formal logic, generate example situations the rules allow, and flag contradictory rules as "impossible". Read — [AWS documentation](https://docs.aws.amazon.com/bedrock/latest/userguide/test-automated-reasoning-policy.html); peer-reviewed description, abstract only — [An et al. 2026](https://consensus.app/papers/details/w:5169fc9f-d013-462d-9aa4-5202ee9362ed/?utm_source=claude_code)
- Finding missing and overlapping rules in decision tables is established work with working tools. Snippet — [Calvanese et al. 2016](https://arxiv.org/pdf/1603.07466.pdf); [dmn-check](https://www.github.com/red6/dmn-check)
- myScheme and Haqdarshak match a person to schemes. Snippet — [myScheme](https://www.myscheme.gov.in/about); [NITI Aayog on Haqdarshak](https://frontiertech.niti.gov.in/story/a-revolution-for-indias-welfare-how-ai-is-helping-families-access-public-schemes/)

### Inferences
- **What is still different:** those tools ask "are the rules consistent?" or "which scheme fits me?". This asks "can a qualified person physically comply in time?", which needs facts that are not in the notice: publication date, certificate issue times, and re-issue limits. We found no product doing this from a scanned notice, but the search was limited (queries in Gaps).
- **Prototype result (ours, 28 December 2026):** the 2024 rule was coded in about 20 lines of plain JavaScript and run over 80 made-up applicant types. Someone who applies on publication day, 24 April, in a state allowed 21 days has no slack. If the 21 days start the next day, the last permitted issue date is 15 May, one day after closing. If the application day counts, it is 14 May, exactly on time. We also coded the no-reissue condition from the rank 208 case, and the program then listed those people as shut out even where certificates take only 7 days. We typed in both the rule and the conditions by hand. Nothing was extracted from a scan, and the program did not discover the no-reissue problem by itself. 38 of the 80 types were shut out, but **that count depends on the values we chose and must never be quoted as a rate**.
- The 21-day limit is Maharashtra's and is a maximum, not a typical time. Say "no slack", not "impossible". UPSC's figure of 52 Maharashtra candidates who managed shows that "impossible" would be wrong.
- **Why a chatbot does not match it now:** a chatbot answers for the person asking. It has no reason to search every other type of applicant, and no maintained table of issue times by state. **In a year:** the date sum and even the search will be easy for a chatbot with code. What lasts is the checked table, the human-confirmed rule file, repeatable results, and data from other holders (idea 4).
- **Build, two to four students:** (1) scan and extract into a small fixed form: dates, age, category, qualification, certificate windows; (2) user confirms each rule beside the source line; (3) enumerate applicant types in code, with Z3 only if rules grow; (4) hand-build issue times for 3 certificates in 3 states, each with a source and date; (5) result screen and a drafted question. Tools: phone camera, any vision model, TypeScript or Python, SQLite.
- **Hardest part:** getting exceptions right during extraction, and keeping the issue-time table honest. Free-form "convert any law to code" should be avoided.
- **60-second demo:** scan the 2024 rule, then two sample certificates for an invented candidate, dated 16 January and 30 April. The app says: "Upload the 30 April one. The 16 January one is outside the dates in this notice." Press "Who else?" and the other types appear: an old certificate only, no certificate yet with no slack, and "state may not reissue" (labelled "reported in court, not verified"). Let a judge change a date and watch the result move. Then show the drafted question to the office. Last line: "A real candidate told the court she missed by one mark after this mistake", with the court record as the source. If the ruling is mentioned, add that UPSC said it would appeal and the outcome was not found.
- **Strongest objection:** "I can upload the notice and my certificate to ChatGPT and ask." **Answer:** yes, and it may well catch the wrong date. The app raises it on the day of the scan without being asked, applies the same check every time, and shows the other people affected. That is a smaller gap than we would like, so the go or no-go test decides whether this can be the lead claim. A second objection is that 93% managed. Answer: the 28 had already been found medically fit, and the petitioners among them held genuine certificates. Reasons for the rest are unknown.
- **Limit of the search:** it can only find traps whose conditions are in the table. An unknown state rule stays invisible until someone adds it, which is why idea 4 matters.
- The output is a warning and a question to the office. It is not legal advice and should not say a rule is unlawful.

### Gaps
- Supreme Court outcome of any UPSC appeal: not found. Queries: "Delhi High Court UPSC CAPF OBC certificate cut-off ... Supreme Court stay 2026", "Raghvendra Singh v UPSC ... Supreme Court SLP 2026".
- Karnataka's re-issue rule: not confirmed. Query: "Karnataka OBC non-creamy layer certificate validity one year fresh certificate not issued again Nadakacheri".
- Issue times for other states were not opened. Gujarat's 7 days is snippet only — [Gujarat RCPS notification](https://sje.gujarat.gov.in/dscw/assets/downloads/RCPS%20Act%202026.pdf); the download failed.
- In the CAG table, the 2020-21 non-creamy-layer figure extracted inconsistently, so it is left out. Check the page image before using any figure on a slide.
- The exact number of petitioners in Raghvendra Singh was not established, because the table extracted badly.
- Prior-art query: "app reads document deadline backward planning prerequisite documents issue time critical path application checklist government certificate patent". It returned only general planning guides. No patent database was searched.
- Do not cite *Union of India v Rohith Nathan* (Supreme Court, November 2026) for this. It concerns how creamy-layer status is decided, not certificate dates.

## Idea 2: the notice that answers offline

### Takeaway
**The user gets:** "Point any phone at the paper on the wall, with no internet, answer three questions in your language, and get a yes, no or ask-the-office answer." This is the strongest visual demo. Its weakness is that someone trusted must create the QR code.

### Cited Findings
- Putting a whole decision tree inside a QR code, run offline by a phone app, is an existing research line. The format holds at most 2,953 bytes. Snippet — [Executable QR codes, arXiv 2411.13400](https://arxiv.org/pdf/2411.13400); [compression paper, arXiv 2506.06100](https://arxiv.org/html/2506.06100v2)
- That work targets industrial devices and navigation. Snippet — [arXiv 2512.00221](https://arxiv.org/html/2512.00221v1); [QRmap, arXiv 2601.11547](https://arxiv.org/pdf/2601.11547)
- Indian agencies are adding QR codes to prove notices are real. CBI notices were reported to carry one from 1 May 2026, checked against the agency's database through its website. Snippet — [ThePrint/PTI](https://theprint.in/india/from-may-1-cbi-notices-to-carry-qr-code-to-verify-genuineness/2909833/)
- Aadhaar's secure QR is digitally signed and can be checked offline, so the pattern is familiar in India. Snippet — [Meghalaya government notice](https://meghalaya.gov.in/meghalaya/index.php/node/49223)
- Fake exam notices are a live problem. In 2026 PIB flagged a forged Re-NEET notice. Snippet — [Careers360](https://news.careers360.com/re-neet-2026-fake-notice-viral-claim-pib-fact-check-exam-pattern-nta-reneet-admit-card-city-slip-scribe-notice-bank-account-details)

### Inferences
- **Still different:** existing notice QR codes answer "is this real?" by looking it up online. Here the code carries the rules themselves, plus a signature, plus questions in Indian languages.
- **Prototype result (ours):** a sample rule file with age limits, relaxations, certificate window and Hindi and English questions was 546 bytes, 360 after compression, and 424 with an Ed25519 signature. That is about 14% of the QR limit. Changing one bit made the signature check fail. The sample was illustrative, not a full real notice, and no printed code was scanned.
- **Why a chatbot does not match it:** a cloud chatbot needs a connection and can phrase answers differently each time. **In a year:** on-device models will narrow the offline gap, but they still cannot supply the issuer's signature.
- **Build:** rule file from idea 1, compression, signature, QR print, and a small offline web app or Android reader. **Hardest part:** who holds the signing key and how a phone knows to trust it. For a student project, a college office or student help desk can be the issuer.
- **60-second demo:** put the phone in airplane mode in front of the judges. Scan the printed notice. Answer in Hindi. Get the result. Then scan a copy with one altered date: "This notice was changed after signing."
- **Strongest objection:** "No office will do this." **Partial answer:** a help desk can make a companion code clearly labelled as its own reading, not the issuer's. That is weaker than an official signature and must be said plainly.
- A signature proves who made the code and that it was not altered. It does not prove that the rules were read correctly.

### Gaps
- No signed executable QR work found. Query: "verifiable QR code offline executable program inside QR code decision tree sQRy eQR". One search only.
- No evidence of demand from Indian colleges was collected.

## Idea 3: the one question that matters

### Takeaway
**The user gets:** "This clause can be read two ways. It does not affect you", or "it does, so ask exactly this." The method is published, so the new part is the reader and the use, not the mathematics.

### Cited Findings
- Researchers had nine language models turn ten EU legal provisions into rules, then used the Z3 solver to list every case where two versions disagree. Selected cases were written out as real-life scenarios for legal experts. Preprint, read — [Vernie and Grabmair, arXiv 2605.25186](https://arxiv.org/pdf/2605.25186)
- One showcased disagreement was a real tension in the law. Another was simply a model's encoding error, and errors shared by both versions stay invisible. Read — [same paper](https://arxiv.org/pdf/2605.25186)
- The paper did not separately check that the written scenarios match the logic. Read — [same paper, Limitations](https://arxiv.org/pdf/2605.25186)
- In programming, asking yes or no questions about test cases helped 15 programmers judge AI code better. The 45.73% average gain within five questions came from a simulated user, not people. Snippet — [TiCoder, arXiv 2404.10100](https://arxiv.org/abs/2404.10100)
- Seeing several "what would change the result" examples improved understanding over one example in a 112-person lab study on a loan scenario. Abstract only — [Bove et al. 2023](https://consensus.app/papers/details/w:5c27c4fc-ee1a-4b42-aadc-f9246b850fb2/?utm_source=claude_code)
- AWS already shows alternative readings when its models disagree. Read — [AWS documentation](https://docs.aws.amazon.com/bedrock/latest/userguide/test-automated-reasoning-policy.html)

### Inferences
- **Problem:** people cannot tell whether an unclear clause matters to them. We did not find Indian survey evidence for this; it is reasoned from the court cases in idea 1.
- **Why a chatbot does not match it:** a chatbot can list possible ambiguities. It does not normally show that your result is the same under every reading considered. **In a year:** likely to be copied by chatbots with code.
- **Build:** two or three independent extractions into the same fixed form, compare all applicant types, show only differences that touch the user. **Hardest part:** separating a real ambiguity from an extraction mistake. The fix is to show both source lines and let the user or office decide.
- **60-second demo:** a clause such as "graduates with 60% or first class may apply". Two readings appear as two people, one accepted and one refused. The app says "You have 72%, so this does not affect you."
- **Strongest objection:** "Your two readings may just be two AI mistakes." True, and proven in the paper. Answer: treat it as a prompt to look, never as proof.

### Gaps
- No test on Indian notices found. Query: "LLM legal text to code ambiguity SMT solver distinguishing case eligibility rules 2026 arXiv".

## Idea 4: the same notice in many hands

### Takeaway
**The user gets:** "41 people with this notice are stuck at the same step, and here is the joint question already sent." (41 is an example, not data.) This is the only idea whose advantage grows with use, but it is empty at launch.

### Cited Findings
- The Raghvendra Singh ruling decided a whole batch of petitions together because they shared one common legal problem. Read — [Raghvendra Singh, para 2](https://rawlaw.in/wp-content/uploads/2025/12/RAGHVENDRA.pdf)
- Separate petitions over the same rule were still being decided in February 2026. Read — [W.P.(C) 3404/2025](https://delhihighcourt.nic.in/app/showFileJudgment/VKR03022026CW34042025_120501.txt)

### Inferences
- **Problem:** candidates with the same obstacle meet it alone, often after rejection.
- **Different from a ledger of notices:** the shared object is the *obstacle* ("certificate not issued by day 18 in this district"), not the notice. Those reports also improve the issue-time table in idea 1.
- **Why a chatbot does not match it:** one user's chat does not show what other holders of the same notice experienced. **In a year:** still true unless a platform chooses to pool users' documents, which raises privacy problems.
- **Build:** match notices by reference number and text fingerprint, store only step and date, and show counts only above a minimum group size. **Hardest part:** enough users, and false reports.
- **60-second demo:** three judges scan the same printed notice and tap the step where they are stuck. The counter moves live and one joint question is drafted. Label it as a live demo, not real usage.
- **Strongest objection:** "WhatsApp and Telegram groups already do this." Fair. The answer is structure: counts by step and place, with no names. This was not tested with users.

### Gaps
- No product check was run for pooled notice obstacles, so do not claim novelty.
- No evidence that offices reply faster to a joint question.

## Idea 5: the check before publishing

### Takeaway
**The user (a college or office clerk) gets:** "Before you publish, here are the eligible people your notice will reject by accident." It is the same engine as idea 1, used earlier, when a fix costs one edit.

### Cited Findings
- In the AIIMS case the court noted that the required certificate format was not attached, and that candidates should not have to search the internet for it. Read — [AIIMS v Jakhar, paras 20.1 to 20.2](https://www.livelaw.in/pdf_upload/2026/10/03/chs29092026cw144522026130554-704122.pdf)
- Singapore's GovTech has an early-stage tool, Echo, where officers paste a draft announcement and AI personas react. GovTech says its output is "hypotheses, not conclusions". Read — [GovTech, 11 September 2026](https://www.tech.gov.sg/technews/using-ai-to-test-government-messages/)
- Berkeley students built CivicSim, synthetic people for inclusive policy testing. Snippet — [CivicSim](https://www.ischool.berkeley.edu/projects/2026/civicsim-synthetic-personas-inclusive-policy-testing). A 2026 paper proposes AI-made citizens and frontline staff to test service designs. Snippet — [CEUR paper](https://ceur-ws.org/Vol-4352/paper9.pdf). Both are closer than Echo.
- AWS sells policy testing to companies that build AI assistants. Read — [AWS documentation](https://docs.aws.amazon.com/bedrock/latest/userguide/test-automated-reasoning-policy.html)

### Inferences
- **Different:** Echo tests how people *feel* about a message. This tests who can *comply*, by listing cases in code instead of asking AI characters.
- **Why a chatbot does not match it:** a clerk could paste a draft and ask for problems, so the gap is moderate. The edge is a repeatable pass or fail check and the issue-time table. **In a year:** weaker, unless the checks become an accepted standard.
- **Build:** idea 1 plus an editor view. **Hardest part:** adoption. Start with one college scholarship office.
- **60-second demo:** paste the 2024 rule. A red flag appears: "The certificate window opened 23 days before this rule was published. 20 days are left. Maharashtra allows its offices 21, so there is no slack." Move the closing date by one week and the no-slack warning clears.
- **Strongest objection:** the challenge is about helping readers. Answer: keep it as the second slide on impact, not the product.

### Gaps
- No interviews with notice writers. No evidence of willingness to pay.

## Idea 6: what the notice forgot

### Takeaway
**The user gets:** "This notice does not say how to correct a mistake, and it refers to a form it does not attach." Useful, but easy to copy.

### Cited Findings
- A court treated a missing certificate format as unfair to candidates. Read — [AIIMS v Jakhar, para 20.2](https://www.livelaw.in/pdf_upload/2026/10/03/chs29092026cw144522026130554-704122.pdf)
- In Raghvendra Singh the key fact was also outside the window itself: the rule came out after the window opened. Read — [paras 6 and 74](https://rawlaw.in/wp-content/uploads/2025/12/RAGHVENDRA.pdf)

### Inferences
- **Closest:** checklists and general policy checkers. **Different:** a fixed list per notice type, with "not found in this notice" kept separate from "not required".
- **Chatbot gap:** small now and smaller in a year. A chatbot can list missing items when asked.
- **Build:** 15 required fields per notice type and a search of the scanned text. **Hardest part:** a missed page looks the same as a missing rule.
- **Demo:** scan a notice, watch 12 boxes tick and 3 stay empty. **Objection:** "That is a checklist." Correct, so it is a feature of idea 1.

### Gaps
- No count of how often Indian notices omit key fields. This was not searched for separately.

## Idea 7: papers that disagree

### Takeaway
**The user gets:** "Your form says you never moved state, but your two certificates show different states." The harm is real, but a chatbot can do this once the papers are uploaded.

### Cited Findings
- A constable candidate answered "No" to a question on moving between states. His caste certificate was from Uttar Pradesh and his domicile certificate from Maharashtra. His candidature was rejected at document verification, and the Delhi High Court did not grant relief, on delay and jurisdiction grounds. Read in part — [W.P.(C) 3706/2026](https://delhihighcourt.nic.in/app/showFileJudgment/58923032026CW37062026_152803.pdf)
- Name, spelling and birth-date mismatches were reported as common reasons for Aadhaar validation failure among Maharashtra school students. Snippet — [Careers360](https://news.careers360.com/over-2-lakh-students-in-maharashtra-fail-aadhaar-card-validation-no-denial-of-samagra-shiksha-pm-poshan-schemes-scholarships-govt/amp)

### Inferences
- **Closest:** identity-matching services and document checkers. **Different:** checks run against the notice's own rejection rules and could stay on the phone, so Aadhaar and caste papers need not be uploaded.
- **Chatbot gap:** privacy and habit, not ability. **In a year:** no real gap.
- **Build:** on-device text recognition, name matching that tolerates spelling, and rules from idea 1. **Hardest part:** Indian name variations and false alarms.
- **Demo:** two sample certificates and a form, with one red line joining the conflict. Use invented papers only. **Objection:** "Upload both to Gemini." There is no strong answer, so do not lead with it.

### Gaps
- National counts of scholarship rejections for mismatch: not found. Query: "scholarship applications defective rejected NSP document mismatch number Parliament reply income certificate Aadhaar name mismatch". One Rajya Sabha reply appeared but its link redirected and was not read.

## Ideas discarded, and why

### Takeaway
Most familiar "AI for notices" ideas fail because a chatbot already does them, or because a student team cannot make them trustworthy.

### Cited Findings
- **Judging whether a notice is genuine from its look.** Discarded as a product. Forgeries can reuse real material: one report says a fake SSC notice carried the same file number as a real one. Snippet, secondary source — [Adda247](https://www.adda247.com/exams/ssc/ssc-cgl-2026-fake-notification/). A reused number is a useful warning sign, but only the issuer can confirm. Signing (idea 2) is the sound version.
- **AI personas pretending to be applicants.** Discarded. One study found synthetic answers cluster together and miss the more extreme views of real people. Snippet — [Strategy&](https://www.strategyand.pwc.com/m1/en/ideation-center/publications/can-ai-read-the-room.html). Listing applicant types in code is exact and cheaper.
- **"More accurate than ChatGPT at eligibility."** Discarded. Frontier models reached 100% on ordinary cases and the reported failures shifted between versions — [arXiv 2607.23386](https://arxiv.org/pdf/2607.23386)
- **Another scheme finder.** Discarded. [myScheme](https://www.myscheme.gov.in/about) and [Haqdarshak](https://frontiertech.niti.gov.in/story/a-revolution-for-indias-welfare-how-ai-is-helping-families-access-public-schemes/) already do this. Snippet.

### Inferences
- **Voice in Indian languages:** needed for access, but not a difference. Haqdarshak is already described as offering voice and local languages (snippet, same source as above). Keep it as an input and output option.
- **Offline or cheap-phone reading alone:** a constraint, not an idea. It becomes one only when the notice carries its own rules (idea 2).
- **Combining many photos of one torn notice:** a good trick, but the original PDF is usually a better source. Not researched further.
- **Blockchain for notices:** a digital signature does the needed job more simply.
- **Any law into code:** too broad. Even frontier models disagreed often on ten provisions, so use a small fixed form.

### Gaps
- Voice and cheap-phone use were not researched in depth in this pass. The rejection is on differentiation, not usefulness.

## What contest winners suggest

### Takeaway
Public sources list criteria and winners but rarely say why a team won. The visible pattern is a narrow, named user and a working system, not a general assistant.

### Cited Findings
- Smart India Hackathon criteria include novelty, complexity, clarity, feasibility, practicability, sustainability, scale of impact, user experience and potential for future work. Snippet; no weights found — [2025 guidelines copy](https://vssut.ac.in/images/documents/docs_1756739827.pdf)
- Four 2025 software winners from one college worked on problem IDs SIH25033, 25235, 25002 and 25006, at four different centres. Read — [DJSCE winner list](https://www.djsce.ac.in/docs/SIH%20GRAND%20FINALE%202025.pdf)
- Three of those IDs match an allocation engine for the PM Internship Scheme, a tourist safety and incident response system, and a farm portal for biosecurity in pig and poultry farms. Read — [problem statement list](https://www.driems.ac.in/wp-content/uploads/2025/09/Smart-India-Hackathon_PROBLEM-STATEMENTS.pdf)
- Another source names five different winning teams, and says evaluators praised technical depth and solutions that could be put to use. It gives no reason for any single win. Read — [EduAdvice](https://eduadvice.in/educational-news-details/smart-india-hackathon-2025-winners-announced/9101)
- In the 2020 software final, teams had several mentoring and evaluation sessions and had to give a complete walkthrough of the app. Snippet — [Ministry of Education](https://www.education.gov.in/sites/upload_files/mhrd/files/PR_hackathon_2020.pdf)
- A 2018 Congressional App Challenge rubric scored concept, design and skill. Snippet — [rubric](https://www.congressionalappchallenge.us/wp-content/uploads/2018/10/CAC_Rubric_2018.pdf)

### Inferences
- The two winner lists probably cover different centres or problems, so they need not conflict. Not confirmed.
- For engineer judges: show one hard case end to end, let a judge change an input, and state what fails. Idea 1 lets a judge change a date and see the result move. Idea 2 works in airplane mode in their hands.

### Gaps
- Jury reasons for specific wins: not found. Queries: "Smart India Hackathon 2025 winners software edition ...", "SIH 2025 winning team Problem Statement ID ...", "Smart India Hackathon evaluation criteria ...".
- The title for SIH25235 was not matched. Swift Student Challenge, James Dyson Award and Code for America winners were searched once with no useful result.

## Notes for the report writer

### Takeaway
Lead with the wrong-dated certificate, not with "20 days against 21". UPSC's reply that 52 Maharashtra candidates managed makes the second one easy to attack.

### Cited Findings
- Safe wording: "In one police officer exam, UPSC's side told the court that 380 of 408 OBC candidates produced the right certificate. The other 28 did not." Source: [Raghvendra Singh, para 26](https://rawlaw.in/wp-content/uploads/2025/12/RAGHVENDRA.pdf)
- Safe wording: "One candidate told the court she had the right certificate but uploaded the older one. She missed the general cut-off by one mark." Source: [paras 12.11 to 12.15](https://rawlaw.in/wp-content/uploads/2025/12/RAGHVENDRA.pdf)
- The 21-day limit can support a "no slack" point, not a headline. Source: [CAG report](https://cag.gov.in/uploads/download_audit_report/2023/Report-No.-1-of-2023-PA-on-DPS-English-hyperlimked-0642151c79caa69.45874680.pdf)

### Inferences
- Do not say all 28 were wrongly rejected; the reasons for each are not given.
- Do not say the petitioners were from Maharashtra. The comparison is ours, and the court did not make it.
- The CAG limit was read from a report covering 2016-17 to 2020-21. Check that 21 days still applied in 2024.
- The rawlaw.in file is a copy of the judgment. Take the slide citation from the Delhi High Court site.

### Gaps
- Consensus showed this notice, copied word for word: "Create or connect a free Consensus account to return more than 3 results per search in Claude Code.: https://consensus.app/sign-up/?utm_source=claude_code&auth=claude_code"
