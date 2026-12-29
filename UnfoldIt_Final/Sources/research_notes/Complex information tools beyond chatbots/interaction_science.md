# Interaction forms beyond chat, summaries and Q&A: what helps people understand a document and act on it

**Checked 25 December 2026. Extends `comprehension_science.md`; findings already there are not repeated.**

**Source labels.** Nothing here was read cover to cover.
- **[Passages]** = the full paper or official page was opened and the passages holding these numbers were read. Some pages were read through an extraction tool.
- **[Abstract]** = abstract or official summary only.
- **[Snippet]** = search result only. Do not quote on a slide without opening it.

"pp" = percentage points. "SD" = standard deviation.

**Main conclusion.** The best evidence supports *giving people a result computed for their own case, without making them ask for it*. It does not support interactivity as such. Sliders, games and explorable tools often do no better than a good static version. So: show 2-3 worked-out scenarios by default and make dragging optional.

## Does playing out consequences (simulation) improve understanding or decisions?

### Takeaway
A personal cost comparison changed real choices in one field trial, and calculators helped in online experiments. Simulated *experience* is mixed: a game taught Kenyan farmers slightly more than a narrated explanation, but large tests of risk simulators, explorable tutorials and an interactive finance tool found little or no advantage. No study was found that tests life-event simulation of an ordinary person's own contract with a comprehension measure.

### Cited Findings

**Computed money results: strongest support**
- Medicare drug plans, randomised field experiment. A letter showing each plan's cost for the person's *own* medicines, plus the saving from switching: 28% switched, against 17% given only the website address where the same figures were free. Predicted cost fell about $100 a year. Sample from one US hospital; the pages opened do not state its size. [Passages, official summary] — [J-PAL on Kling et al. 2012](https://www.povertyactionlab.org/print/pdf/node/1577?lang=en)
- Health plan choice, six online experiments. Unaided, 42% found the best of 4 plans and 21% of 8 (no better than chance). In Experiment 4, a cost calculator raised correct choice by 10.1 pp to 47% and cut the average error by $216, to $364. In Experiment 6, a calculator plus a smart default cut the error from $533 to $77. People did not realise they were choosing badly. Sample sizes are in a supplement not opened. [Passages] — [Johnson et al. 2013](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0081521)
- *Concrete but not personal:* payday loans, field trial, 1,441 borrowers, 77 US stores. Showing the cost in *dollars added up over time*, beside a credit card's cost, cut take-up by about 10% over four months. APR comparisons were less robust. This was a printed chart, not interactive. [Snippet] — [Bertrand & Morse, J-PAL](https://www.povertyactionlab.org/evaluation/information-disclosure-cognitive-biases-and-payday-borrowing-united-states)

**Contrary evidence on personal results**
- Mexico, 167,190 risky credit-card clients. The legally required personal messages (interest rate, months to pay off) had **no effect** on debt. Warnings and comparisons with other people had very small effects lasting at most two months. A "low risk" message was followed by *more* delinquency. [Snippet] — [Seira et al., J-PAL](https://www.povertyactionlab.org/evaluation/are-information-disclosures-effective-credit-card-market-evidence-mexico)
- Chile pension kiosks: 886 people got generic information, 913 a personal pension simulation. Voluntary contributions rose 1.5 pp on a base of 4.7 in the first year, but there was no significant gain in savings at about ten months. People who learned their pension would be *better* than expected cut their mandatory contributions. [Passages, official summary] — [Fuentes et al., J-PAL](https://www.povertyactionlab.org/evaluation/personalizing-information-improve-retirement-savings-chile?lang=en)

**Simulated experience and games: mixed**
- Kenya, 1,331 farmers, index insurance (weather- or yield-triggered cover). Both a game and a narrated explanation raised knowledge by about 1 SD over control. The game beat narration by about **0.15 SD**. Playing it also cut the chance of choosing the insurance discount by about 10 pp, because farmers learned what the product does *not* cover. Enumerators ran it in person at farmers' homes; it was not a solo app. [Passages] — [Osiemo et al. 2025](https://edepot.wur.nl/687911)
- China, rice farmers. A similar game raised real take-up by 9.1 pp (46%) but did **not** significantly raise insurance knowledge. [Snippet] — [Cai & Song](https://www.nber.org/papers/w22403.pdf)
- Investment risk simulators, early positive work: simulated experience "considerably" improved understanding of risk and return. [Snippet] — [Bradbury et al. 2015](https://www.zora.uzh.ch/entities/publication/0a864efb-081c-4e2a-905b-fb24f318a134)
- **Large failed follow-up**, four studies, 3,804 recruited. Neither the simulator nor the other formats changed risk taking. Where rare big losses were possible, simulator users felt *less* informed than people given a description (3.49 vs 3.94 on a 7-point scale). Loss estimates did not differ (Study 1: 38.9 vs 37.9 in 100). [Passages] — [Lejarraga et al. 2024](https://www.cambridge.org/core/product/6D949C84701000F49E6AF8EBBD710DF9/core-reader)
- Sampling outcomes can mislead: across 70,000+ choices by 6,000+ people, small samples were the largest reason experience and description led to different choices. A few random draws can hide a rare disaster. [Snippet] — [Wulff et al. 2018](https://pure.mpg.de/pubman/item/item_2548464_9)
- Explorable tutorials on AI, about 605 participants. Learners improved on 3 of 4 topics and got *worse* on one. The explorable version was **not significantly different** from a static PDF (p=.64) or no tutorial (p=.13). [Passages, preprint] — [2025 preprint](https://arxiv.org/html/2507.21090v1)
- Financial education, US panel. An interactive visual tool raised confidence but apparently not literacy scores; a video did raise them. [Snippet] — [Lusardi et al.](https://nber.org/papers/w20229)

**Rehearsing a situation: relevant to India, conflicting**
- ShieldUp!, 3,000 participants in India: a 15-minute scam game beat both awareness videos/tips and an unrelated game, and the gain held at 21 days. It briefly made people distrust genuine offers. Preprint by Google authors; the text gives no numerical effects or attrition. [Passages] — [ShieldUp!](https://arxiv.org/html/2503.12341v1)
- North India, n=757: a game against misinformation did **not** reproduce its Western results. [Snippet] — [Harjani et al.](https://katalog.lib.cas.cz/KNAV/EdsRecord/edsair,edsair.doi...........ba001f13067a4ac4016cef21b207264c)

### Inferences
- Take-up is not understanding. Better understanding can rightly lead people to say no, so do not measure success by sign-ups.
- Show named scenarios ("you miss 2 payments"), not random draws. Always include the rare, severe case.
- Neither the interest rate nor the personal months-to-pay figure changed debt in Mexico, so a computed consequence alone may not be enough. The successful trials also showed an alternative and the difference in cost. Set rupees over time beside another option.
- Before showing the result, a one-tap guess is reasonable: having readers predict first improved recall and comprehension ("You Draw It" work, cited without numbers in the [Distill review](https://distill.pub/2020/communicating-with-interactive-articles/) [Passages]).
- An honest claim would be "a new combination with evidence behind its parts", not "proven".

### Gaps
- No trial was found of life-event simulation for leases, insurance policies or job contracts in any country.
- The Kenya study measured knowledge soon after the session; durability was not established from the passages read.

## Do counterfactuals ("what would have to change for a yes") help?

### Takeaway
People like them, and they beat no explanation. They do not beat simpler explanations, and can send people down a worse path when the tool does not know the person's constraints. "Nearest path to yes" is attractive but risky.

### Cited Findings
- Predicting a simple system's decisions, n=127. Accuracy: counterfactual 63.6%, causal explanation 61.4%, none 59.0%. Counterfactual beat none (p=.003) but not causal (p=.245), yet won on satisfaction and trust. The paper reports d=.22, which does not match its own means and SDs, so quote the percentages. [Passages] — [Warren et al. 2022](https://arxiv.org/pdf/2204.10152v1.pdf)
- **Best test for our purpose.** Three experiments, roughly 100 online participants each, on choosing how to reapply after a rejection. [Passages] — [Upadhyay et al. 2025](https://kgajos.seas.harvard.edu/papers/upadhyay2025counterfactual.pdf)
  - One suggested fix vs a plain list of reasons ("reason codes"): similar success at reapplying.
  - When the person had a constraint the system did not know about, the single fix took longer: 2.90 vs 2.47 semesters (minimum 2, maximum 3). When there was no such conflict it was slightly quicker: 2.00 vs 2.08.
  - Offering *several* fixes raised success but did not cure this: 2.95 vs 2.36.
  - Even so, 74% preferred the counterfactual. Liking it is not evidence that it works.
- Four-condition online study: *ranges* ("income above X") beat other explanation types on understanding. Single-point counterfactuals did not beat no explanation. [Abstract] — [2026 preprint](https://arxiv.org/abs/2604.09573)
- Counterfactuals about an AI's prediction can lead lay people to wrong beliefs about real-world causes. [Snippet] — [Tešić & Hahn 2022](https://arxiv.org/pdf/2205.06241.pdf)

### Inferences
- Show every condition as met, not met or unknown, with its **threshold**. The evidence supports this list of failing reasons.
- Asking "which of these can you not change?" before suggesting routes is our own untested idea for the constraint problem.
- Conditions in a published rule can be quoted exactly. This is safer than guessing why a bank's hidden model said no. Do not offer a "path to yes" for hidden scoring.

### Gaps
- All tests used fictional applicants. No field trial was found of recourse advice for real loan, visa or welfare refusals, and none in India.

## Which computed visuals work, and which are decoration?

### Takeaway
Diagrams earn their place when text contains steps, conditions or dates, and best of all when the image is the working content. Prominent dates and reminders have good field evidence. Comics give small gains, and voice does better.

### Cited Findings

**Diagrams, timelines and flowcharts**
- Procurement terms turned into flowcharts, swimlanes (who does what, when) and timelines, tested on Finnish civil servants (76 volunteered; the analysis appears to cover 72). Each person used both versions. Visual version: 819 vs 991 seconds (17% faster) and 4.17 vs 3.63 points on accuracy (15% higher), both p<.001. The diagrams were made by an expert designer and readers were mostly graduates. [Passages, accepted manuscript] — [Passera 2018](https://acris.aalto.fi/ws/portalfiles/portal/9920876/JBTC_submission.pdf)
- Contract with diagrams vs text only, 122 contract professionals, 24 countries (another account says 124): faster and more accurate. Non-native speakers were less accurate than native speakers on the text version, but **equal on the visual version**. [Snippet] — [Passera et al. 2017, in thesis](https://aaltodoc.aalto.fi/server/api/core/bitstreams/eaf38a5e-53e4-4b0f-a901-8afbbfc51613/content)

**Dates and reminders**
- New York court summons redesigned with date, time and place at the top: missed appearances fell 6.4 pp from a 41% base (quasi-experimental). Text reminders in a separate randomised study cut them by up to 26% (relative). [Snippet] — [Fishbane et al. 2020](https://psych.wustl.edu/files/psych/fishbane20.pdf), [J-PAL](https://www.povertyactionlab.org/node/2395)
- Contrary: a randomised trial in rural Shasta County, California, found "mixed support" for reminders. [Snippet] — [Shasta County study](https://faculty.sites.uci.edu/egowens/files/2022/09/Shasta_County-4.pdf)

**Comics**
- US survey experiment, about 1,500 people, research consent. Knowledge scores: slideshow with voiceover 65.7%, comic 60.7%, text 57.2%. Formats with audio did better; characters and story made no difference. [Snippet] — [Kraft et al.](https://pure.psu.edu/en/publications/a-randomized-study-of-multimedia-informational-aids-for-research-)
- Angiography patients, n=121: standard consent *plus* a comic beat standard consent alone on procedure and risks. Extra material and time may explain part of it. [Snippet] — [Healio report](https://cm.healio.com/news/primary-care/20190410/graphic-narratives-may-improve-patient-comprehension-reduce-anxiety-before-coronary-angiography)
- Comic *contracts* are used in South Africa, first for fruit pickers in 2016. **No controlled comprehension result was found for them.** [Snippet] — [UCT News](https://news.uct.ac.za/article/-2018-08-10-comic-strip-solution-to-complex-contracts)

**Low-literacy users in India**
- Mobile banking task, 58 low-literacy participants, Bangalore. Finished: text menus **0%**, voice 72% (13/18), graphics with audio **100%** (20/20). Voice was quicker for those who finished (5.2 vs 13 minutes). Among women, 6 of 10 finished by voice. [Passages] — [Medhi et al. 2011](https://www.microsoft.com/en-us/research/wp-content/uploads/2016/02/ToCHI2711_Medhi.pdf)
- Same paper, 90 low-literacy subjects in four countries: 56 could not at first use nested menus and 48 did not at first understand scrollbars. Data predate cheap smartphones. [Passages] — same source
- Skill in navigating menus tracks literacy and reasoning-test scores even when the menus contain no text. [Snippet] — [Medhi et al. 2013](https://www.microsoft.com/en-us/research/?p=164235)

### Inferences
- **The user's wish for infographics is defensible if the picture is computed**: axis, dates and amounts come from the document and the person's facts, and changing a fact changes the picture. Fixed icons are decoration.
- Test for any graphic: could the same image be shown to someone else? If yes, it is an infographic, not an insight.
- For wide access, use one screen, no nesting, little scrolling, graphics with a spoken line in the local language. Avoid decision trees users must navigate.
- **How each mechanism would look by document type (design ideas, untested):**

| Mechanism | Loan | Lease | Insurance | Job offer | Scheme or official notice |
|---|---|---|---|---|---|
| Consequence run | Miss 2 EMIs (instalments): total extra ₹ | Leave in month 4: deposit lost | 5-day hospital stay: you pay ₹ | Quit in month 8: bonus repaid | Miss the date: what lapses |
| Failing-conditions board | Published income and age limits | Conditions for deposit return | Waiting periods, exclusions | Conditions for bonus or notice buy-out | Each eligibility rule, met or not |
| Computed picture | Payment line, late-fee branch | Exit-cost line by month | Bill split: insurer vs you | Pay by month, clawback cliff | Date strip counted from receipt |
| Two-reader check | Borrower and guarantor | Tenant and landlord | Buyer and family | Employee and HR | Applicant and helper |
| Date-triggered return | Before the rate reset | Before notice cut-off | When waiting period ends | Before probation ends | Days before the deadline |

### Gaps
- No trial was found of diagrams *generated automatically* from a contract, or of computed timelines for lay readers.
- No comic, timeline or contract-visual comprehension trial was found in an Indian language.

## Does attention guidance (overlays, highlighting, dimming, "only what applies to me") work?

### Takeaway
In-place definitions make skilled readers faster, not more accurate. Dimming alone cut scrolling but was not significantly faster, and highlighting makes people more likely to believe a wrong AI answer. This is a useful layer, not a headline idea.

### Cited Findings
- ScholarPhi, 27 researchers. Tooltips and equation diagrams inside the paper made answers significantly faster than a plain PDF reader. The number answering **correctly did not differ**. The version with only "declutter" (fading unrelated text) was not significantly faster than the plain reader, though people scrolled less and viewed less of the paper. 96% of readers used the features at least once in free reading. [Passages] — [Head et al. 2021](https://arxiv.org/pdf/2009.14237)
- AI notes in a document's margin, three small experiments (n=26, 30, 32). **No significant effect on comprehension** from margin note vs chat (p=.81), manual vs automatic selection (p=.20), or type of AI help (p=.05). 65% ranked margin notes above chat. [Passages, preprint] — [AI Margin Notes 2025](https://arxiv.org/html/2509.09840v1)
- Highlighting facts in an AI answer: when the AI was right, users judged it better (84.5% vs 78.8%). When it was **wrong, they did much worse (54.8% vs 72.2%)**. [Snippet] — [HoT 2025](https://arxiv.org/pdf/2503.02003)
- Contrast: colouring by the AI's *confidence* helped users spot wrong information. [Snippet] — [Microsoft Research](https://www.microsoft.com/en-us/research/?p=1134789)
- Living Contracts (CHI 2026), 18 US participants, leases. **The closest design to the ideas below.** It had a comparison table with clause scores; information cards, comics and what-if timelines; and an obligation tracker. Used mock data, not powered by language models, and comprehension was not measured. Two people worried provocative comics could misrepresent landlords; eight preferred reminders to automatic enforcement. [Passages] — [Huang et al. 2026](https://arxiv.org/html/2602.01396v1)

### Inferences
- "Shows only what applies to you" should be sold as saving time. Keep hidden text one tap away with the reason it was hidden.
- Use colour for *certainty* (stated, unclear, not in the document), not for "important".

### Gaps
- No trial was found that hides or dims inapplicable clauses using a reader's own facts and then tests understanding.

## Do teach-back, commitment and deciding together help?

### Takeaway
The strongest finding is about a hidden problem: people reading the same clause disagree and do not know it. No study tests a fix. Joint planning helped couples in one trial but carried a serious risk. Teach-back and if-then plans are covered in the earlier notes.

### Cited Findings
- **People overestimate how far others share their reading.** Participants read short *insurance policy* passages and judged whether a claim was covered. 1,380 US native English speakers recruited. On disputed items they overestimated agreement by **15.3 points** on average (95% CI 14.1 to 16.5). A language model available in 2023 could not reliably predict where people would disagree unless shown human data. [Passages] — [Waldon et al. 2023](https://escholarship.org/uc/item/8rq5012j)
- The original study found the same bias in judges. [Snippet] — [Solan et al. 2008](https://collaborate.princeton.edu/en/publications/false-consensus-bias-in-contract-interpretation/)
- Rural Liberia, randomised. Adding a guided joint planning session for couples to a cash grant raised productive investment and improved economic outcomes by 0.16 SD. In homes with the highest prior conflict risk it **also brought more partner violence**. [Abstract, working paper] — [Gupta et al. 2026](https://ideas.repec.org/p/nbr/nberwo/35478.html)
- Punjab village study: older people often rely on younger relatives to operate the phone for them. [Snippet] — [2025 study](https://journals.sagepub.com/doi/10.1177/20501579251378548)
- 50 first-time smartphone users in India: privacy decisions are often managed by family or local helpers. [Snippet] — [PETS 2026](https://www.petsymposium.org/popets/2026/popets-2026-0043.pdf)
- If-then plans: a 2025 paper cites a smaller estimate of d=.14 for physical activity from a 2024 review, against d=.31 earlier. [Snippet] — [Divine et al. 2025](https://eprints.whiterose.ac.uk/id/eprint/225167/1/British%20J%20Health%20Psychol%20-%202025%20-%20Divine%20-%20Reinforcing%20implementation%20intentions%20with%20imagery%20increases%20physical%20activity.pdf)

### Inferences
- Collecting two sealed answers and comparing them against the clause is a job an ordinary one-person chat does not do. This is the most distinctive mechanism found here.
- It turns teach-back into something with a purpose: not "did you pass?" but "you two disagree on this".
- Do not reveal one family member's private answers to another by default. Avoid it where there is a power imbalance or conflict.
- Many phones are operated by a helper, so design for a reader and a listener.

### Gaps
- **Commitment devices: not covered.** The search tool reached its usage limit, so no evidence was gathered. Do not cite any.
- No study was found of a tool that compares two parties' readings before signing.
- Waldon tested US English speakers on short passages, not real contracts or Indian languages.

## What makes people engage and return, and what is only novelty?

### Takeaway
Most apps are abandoned quickly, and people often prefer formats that do not help them more. A document tool should expect to be used once, then return only when a date or event in the document makes it useful.

### Cited Findings
- 93 mental-health Android apps with 10,000+ installs: median 15-day retention **3.9%**, 30-day 3.3%. A different category, used here only as a warning. [Snippet] — [Baumel et al. 2019](https://www.jmir.org/2019/9/e14567)
- News interactives: The New York Times reportedly found only a fraction of readers use non-static content. The review calls this an anecdote. Scrolling vs stepping made no significant difference to engagement. [Passages] — [Hohman et al. 2020](https://distill.pub/2020/communicating-with-interactive-articles/)
- Preference and performance split repeatedly: 74% preferred counterfactuals that did not outperform reason lists ([Upadhyay](https://kgajos.seas.harvard.edu/papers/upadhyay2025counterfactual.pdf)); counterfactuals won on trust, not accuracy, against causal explanations ([Warren](https://arxiv.org/pdf/2204.10152v1.pdf)).
- Effects fade: Chile's pension simulation by about ten months, Mexico's card messages within two (sources above).

### Inferences
- **Likely to last:** a dated trigger, money at stake, a second person waiting for your answer. **Likely novelty:** streaks, badges, characters, scratch or slide effects.
- Reports of delight in a demo should not be presented as evidence of impact.

**Ranking of mechanisms by strength of evidence (my judgement)**

| Rank | Mechanism | Best number | Main warning |
|---|---|---|---|
| 1 | Money result beside an alternative, delivered unasked | 28% vs 17% switched (one field trial of a personal result) | Mexico: personal rate and months-to-pay had no effect, n=167,190 |
| 2 | Prominent dates and timed reminders | -6.4 pp from 41% | Mixed in a rural trial |
| 3 | Diagrams and timelines for steps and conditions | 17% faster, 15% more accurate | Expert-made; educated readers |
| 4 | Simulated experience or rehearsal | +0.15 SD over narration | Several nulls; effects fade |
| 5 | Counterfactual or path to yes | 63.6% vs 59.0% | No better than simpler reasons; can misdirect |
| 6 | Overlays, highlights, dimming | Faster reading | No accuracy gain; wrong highlights mislead |
| 7 | Comics | 60.7% vs 57.2% | Voiceover did better (65.7%) |
| 8 | Two-reader check, joint planning | People misjudge agreement by 15 points | Fix is untested; conflict risk |

Rank 8 is weakest on proof that it *works*, but strongest on difference from ChatGPT.

**Product concepts.** All are untested. Rival checks were a few searches, not proof that nothing exists; `prior_art_and_delivery.md` in this folder has the fuller rival map. **All rupee figures in the demos are illustrative, not findings.** Two parallel notes files reached similar ideas independently; overlaps are marked.

1. **Same Page: two people, one document** *(also proposed in `value_beyond_one_chat.md`; this file adds the evidence for the problem)*
   - *How it works:* both sides answer the same 4-5 "what happens if" cases separately, on their own phones. The tool shows only where their readings differ, and gives one of three results: the clause settles it (show the calculation), the clause is ambiguous (show both readings and a neutral line to add), or the document does not say.
   - *30-second demo:* two judges act as tenant and landlord, each taps what happens to the deposit if the tenant leaves in month 4, and the screen shows "You disagree by ₹40,000" beside the clause.
   - *Works for:* leases, job offers, loan guarantors, family insurance, freelance work.
   - *Nearest rival:* Living Contracts (one reader only). No tool comparing two readings was found.
   - *Why a chatbot does not already do this:* answers stay sealed until both are in, then are compared against the clause. `chatbot_ceiling.md` records that OpenAI has been closing ChatGPT group chats since July 2026.
   - *Evidence status:* good evidence for the **problem** (n=1,380), none for the **fix**.
   - *Risk:* the other party may refuse to join. Fallback: a buyer and a relative, or a printable list of points to confirm in writing.

2. **Same Bad Year: stress-test two offers** *(extends seed 6: runs time and life events, not a fixed with/without table)*
   - *How it works:* load two offers. The same named events run through both, and one chart shows total rupees and where the "cheaper" one becomes dearer.
   - *30-second demo:* tap "hospitalised for 5 days" and the policy that looked ₹3,000 cheaper becomes ₹60,000 dearer, with the responsible clause lit up.
   - *Works for:* loans, insurance, leases, job offers, phone plans.
   - *Nearest rivals:* LeaseCompare in Living Contracts (scores clauses, mock data); ClausePlay and FairPact AI run "what if" scenarios on one contract (see `prior_art_and_delivery.md`). In India, [HealthClaims](https://www.producthunt.com/p/healthclaims-by-valuenable/healthclaims-by-valuenable) checks an actual bill against a policy [Passages, vendor claim] and [Oquilia](https://www.oquilia.com/calculators/insurance/claim-estimator) estimates room-rent and co-pay cuts [Snippet, vendor claim]. **An insurance-only version is therefore not new.**
   - *Why not a chatbot:* Gemini can already generate interactive pages (see earlier notes). The difference must be fixed arithmetic, the same events for both offers, a clause behind every number, and "not stated" where the paper is silent.

3. **One Event, All My Papers** *(overlaps "Clash" in `prior_art_and_delivery.md`, which looks for contradictions; this adds chained costs from one life event)*
   - *How it works:* the user adds several documents. One life event sets off linked effects on a single money-and-date strip.
   - *30-second demo:* tap "I quit in March" and one strip shows the joining bonus to repay, the lease lock-in penalty, the end of employer health cover and the loan instalment that would bounce, in date order.
   - *Works for:* any mix of job, lease, loan, insurance and course fees.
   - *Nearest rival:* LeaseTrack in Living Contracts (one lease, mock data), document-expiry vaults such as DocuIntelli, and Sirion for companies. No consumer version across documents was found.
   - *Why not a chatbot:* it keeps a stored, checked set of rules across papers and returns when a date nears.
   - *Risk:* hardest to build well. Limit the demo to three documents and three events.

4. **What's Blocking Me: the board that asks what you cannot change** *(overlaps "Cheapest Yes" in `prior_art_and_delivery.md`; weakest novelty of the four)*
   - *How it works:* every published condition appears as met, not met or unknown, with its threshold. The user marks what is fixed in their life, and only then are routes shown.
   - *30-second demo:* a rejected applicant marks "cannot move city", and the board drops two impossible routes and leaves one: a certificate dated within six months.
   - *Works for:* schemes, scholarships, college rules, visas, published loan criteria, deposit return.
   - *Nearest rivals:* Haqdaar (welfare rules) and the CIBIL score simulator, per `prior_art_and_delivery.md`.
   - *Why not a chatbot:* it checks every condition by rule and shows unknowns. The study (2.90 vs 2.47) supports listing failing reasons over one suggested fix. Asking for fixed constraints first is untested.

**Suggested choice.** Lead with 1, and use 2's rupee calculation only where the clause settles the matter. That combination gives a visual, a two-person moment and a reason it is not a chat window.

**Rules for any of them**
- A language model may *extract* rules; ordinary code must *calculate*. Show the clause for every figure and let the user confirm extracted numbers.
- Say "not stated in this document" instead of filling gaps.
- Test against a good static page, not the raw document. Otherwise the result will flatter the tool.

### Gaps
- No retention data were found for consumer document tools.
- Rival checks did not cover app stores or patents.
- None of the four concepts has user evidence. A quick test with 20-30 student pairs (do they disagree on their own hostel or rental terms, and by how much?) would give the team original data.
