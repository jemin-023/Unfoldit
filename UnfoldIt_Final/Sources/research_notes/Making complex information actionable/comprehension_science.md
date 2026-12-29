# The science of comprehension: what helps people understand and act on complex information

**How to read the tags**
- **[Read at source: full-text passage]** = the passage with this number was read in the paper or report itself.
- **[Read at source: abstract]** = read at source, abstract or official summary page only. Methods and moderators were not checked.
- **[Snippet only]** = seen in search results, not opened. Do not present as verified.
- **Grade**: Strong = large or replicated randomised evidence; Moderate = one good RCT, or reviews with caveats; Weak = small, indirect, observational or unpublished.
- Outcomes are labelled: *comprehension* (right after reading), *retention* (later), *decision quality*, *behaviour*. Evidence for one does not carry over to another.
- "pp" = percentage points. "Relative %" = change relative to the control score.

**Five findings that should shape the product**
1. Structure beats "pretty". Absolute-number tables, Q&A, and showing the key terms without a click have good support. Icons, emoji, sliders, animation and click-to-expand are mixed, null or harmful.
2. Simplified text raises confidence more reliably than it raises understanding. Any product should measure understanding, not satisfaction.
3. LLMs simplify well on readability but drop caveats and omit content. Telling a model "be accurate" made overgeneralisation worse in the best test available.
4. Questions that check understanding and trigger a correction are promising, but no trial found isolates the quiz from the video, visuals or re-reading bundled with it. Evidence that personalisation alone helps comprehension is weak, and in decision aids it was associated with smaller gains.
5. Information alone has mixed effects on action: it raised food-aid enrolment in one large US trial and did nothing in another with a million observations. Hands-on help added more in the US trial. In Delhi it raised applications, but not enrolment detectably beyond information.

## 1. What do trials and reviews show about plain language, layered or visual summaries, and structured formats?

### Takeaway
Structured content (benefit/harm tables, Q&A, decision aids, documents revised through user testing) has the best evidence. Decoration, layering and generic "simplification" are inconsistent, and several large trials found no effect.

### Cited Findings

**Decision aids and fact tables (strongest evidence)**
- Cochrane review, 209 RCTs, 107,698 participants. Versus usual care, decision aids improved knowledge by 11.90 points out of 100 (95% CI 10.60 to 13.19; 107 studies, n=25,492), accurate risk perception (RR 1.94, 1.61 to 2.34; 25 studies, n=7,796), and informed values-congruent choice (RR 1.75, 1.44 to 2.13; 21 studies, n=9,377; moderate certainty). No difference in decision regret. *Comparator is usual care, not a good static summary.* The review says effects on adherence still need study. Grade: Strong. [Read at source: abstract] — [Stacey 2024](https://pubmed.ncbi.nlm.nih.gov/38284415/)
- Drug facts box, two RCTs (n=231 and n=219). It replaced the small-print summary in real drug ads with a table of outcomes with and without the drug. 72% vs 9% correctly quantified a statin's benefit; 68% vs 31% chose the better heartburn drug. *Comprehension and decision quality.* Limitation: only 4 ads, about 46-49% response rate. Grade: Moderate to strong. [Read at source: abstract] — [Schwartz 2009](https://pubmed.ncbi.nlm.nih.gov/19221371/)
- Package leaflets, RCT, n=397. With the standard leaflet only 1.9% to 2.8% correctly judged whether a more-frequent side effect was caused by the drug, vs 55.0% to 81.9% with formats showing rates with and without the drug. No alternative format was clearly best, so the *comparison content* seems to matter more than the layout. Grade: Moderate. [Read at source: abstract] — [Mühlbauer 2018](https://pubmed.ncbi.nlm.nih.gov/30212555/)

**Plain-language and structured rewriting**
- New Cochrane plain-language summary format (narrative plus table of absolute numbers and evidence quality) vs the then-current format, RCT, n=143, five countries: 53% vs 18% understood benefits, harms and evidence quality; median 3 vs 1 of 5 questions correct. Independent of education level. Grade: Moderate. [Read at source: abstract] — [Santesso 2015](https://pubmed.ncbi.nlm.nih.gov/25034199/)
- Document revised through three rounds of *user testing* (50 people), then an RCT (n=123): 66% vs 15% showed understanding of all aspects (OR 11.2). The revision came from iterative testing on real readers plus expert rewriting, not a one-shot rewrite. Grade: Moderate. [Read at source: abstract] — [Knapp 2011](https://pubmed.ncbi.nlm.nih.gov/21777435/)
- UK Behavioural Insights Team, six online RCTs on terms and privacy policies, 2018. All percentages are relative to control, participants were paid for right answers. Grade: Strong for these contexts. [Read at source: full-text passage] — [BIT technical report](https://assets.publishing.service.gov.uk/media/5d3038f0e5274a14f41d289d/improving-consumer-comprehension-online-contractual-terms-technical-report.pdf)
  - Exp 1 (n=3,644, short retail terms): Q&A summary +36.0%, icon summary +33.9%, full terms in a scroll box +26.3%. On the terms the summaries highlighted, +80.7%. The control hid the terms behind a link, so part of the gain comes from simply making text visible.
  - Exp 2 (n=3,644): saying how long the policy takes to read ("cost cue") doubled opening, from about 16% to about 33%.
  - Exp 3 (n=1,867): just-in-time notes +8.9%, icon summary +6.8% (but it lowered trust and interest). The click-to-expand **layered** version was 4.2% *lower* (not significant). The authors blame the clicks: seven were needed to see all points.
  - Exp 4 (n=1,867): nothing helped. Illustrative icons *reduced* comprehension by 7.7%.
  - Exp 5 (n=2,442): halving the length, adding emoji, or adding a summary table gave no significant overall gain. The summary table raised scores on the terms it listed (+7.3%), lowered them on the rest (-6.9%), and still raised trust. All three versions *raised confidence without raising overall understanding*.
  - Exp 6 (n=2,442): no overall gain. An interactive slider had no effect. Concrete examples helped only the points they covered (+9.6%).

**Contrary evidence**
- Best-practice privacy simplification and warning boxes had "little or no effect" on comprehension, sharing or expectations. Sample size not given in abstract. Grade: Moderate. [Read at source: abstract] — [Ben-Shahar & Chilton 2016](https://chicagounbound.uchicago.edu/jls/vol45/iss3/3)
- Infographic vs plain-language text, three RCTs (171 students, 99 consumers, 64 doctors): **no difference in knowledge**, though people preferred the infographic (reading experience d=0.48). Preference is not evidence of understanding. Grade: Moderate. [Read at source: abstract] — [Buljan 2018](https://pubmed.ncbi.nlm.nih.gov/29269021/)
- Frequencies vs percentages (n=245) and positive vs negative framing (n=91): no significant comprehension difference. [Read at source: abstract] — [Buljan 2020](https://pubmed.ncbi.nlm.nih.gov/32375659/)
- Partly conflicting review of 91 studies: icon arrays and bar graphs improved understanding of probabilities, absolute risk beat relative risk, and "number needed to treat" made understanding worse. Frequencies vs percentages was inconclusive. *Reconciliation: graphics help with probabilities specifically, not with text in general.* Grade: Moderate. [Read at source: abstract] — [Zipkin 2014](https://pubmed.ncbi.nlm.nih.gov/25133362/)
- Easy Read for people with intellectual disabilities, 29 studies: people value it, but evidence that it works is limited and mostly low quality. Some "Easy Read" material was still too hard. Many wanted a person to go through it with them. Grade: Weak base. [Read at source: abstract] — [Wilson 2026](https://pubmed.ncbi.nlm.nih.gov/41672899/)
- Eye-tracking study of privacy layouts: interface structure shifted attention but "did not uniformly improve comprehension"; sustained attention mattered more. Exploratory. [Read at source: abstract] — [Xiao 2026](https://arxiv.org/abs/2603.13747)

**Checklists**
- WHO surgical checklist, 20 systematic reviews: associated with better results on most outcomes it targeted and not on ones it did not. Underlying studies were observational, and users were professionals. It supports checklists for *execution*, not for lay comprehension. Grade: Weak for our purpose. [Read at source: abstract] — [Sotto 2021](https://pubmed.ncbi.nlm.nih.gov/34592406/)

### Inferences
- Summaries move attention. What gets highlighted is learned better, and what is left out may be learned worse (BIT Exp 5). Choosing what to highlight is therefore a safety decision.
- Gains were large for short documents or very poor originals, and small or absent for long policies. Expect smaller effects than the headline trials.
- Default to key points visible without clicks, with numbers shown as "with vs without" or "if you do vs if you don't".

### Gaps
- No RCT was found on checklists for lay readers of legal, benefits or financial documents.
- Almost no trials cover Indian languages or low-literacy smartphone users.

## 2. How good are LLMs at simplifying text, and how do they fail?

### Takeaway
LLM rewrites give real but usually modest comprehension gains, largest for hard medical text. The measured failures are omissions, lost caveats, overgeneralisation, wrong examples and inflated reader confidence.

### Cited Findings

**Gains**
- Google preprint, randomised, n=4,563, 31 texts. Accuracy rose 3.9 pp overall (44.3% to 48.2%; 95% CI 1.6 to 6.3): biomedical +14.6 pp, finance +5.5, aerospace/computing +3.8, legal +3.5. Even after simplification, readers got under half right. Confidence rose significantly in more topics than accuracy did, and the authors warn that confidence "is not a good proxy for comprehension". Authors are from the vendor. Grade: Moderate to strong. [Read at source: full-text passage] — [Guidroz 2025](https://arxiv.org/abs/2505.01980)
- Radiology reports simplified with ChatGPT-4, n=2,000 US adults: comprehension 68.0% vs 58.0%, correct follow-up 64.5% vs 58.4%; higher confidence, lower anxiety. Larger gains for people over 44 and without a college degree. Yet **60% preferred the original**. Vignettes, not own reports. Grade: Moderate to strong. [Read at source: abstract] — [Chen 2025](https://doi.org/10.1093/jamia/ocaf187)
- ChatGPT-written consent forms, RCT, n=122: 82.9% vs 77.3% (p=0.04). Greatest benefit at lower education. Grade: Weak to moderate. [Read at source: abstract] — [Koç 2026](https://pubmed.ncbi.nlm.nih.gov/41483678/)
- LLM-written stories explaining legal concepts, RCTs on 10 concepts: better comprehension and retention *among non-native speakers*, compared with definitions alone. Grade: Weak to moderate. [Read at source: abstract] — [LegalStories 2024](https://arxiv.org/abs/2402.17019)

**Failures**
- *Overgeneralisation.* 4,900 summaries from 10 models. DeepSeek, ChatGPT-4o and LLaMA 3.3 70B overgeneralised in 26% to 73% of cases. LLM summaries had higher odds of broad generalisation than human ones (OR 4.85, 3.06 to 7.70; an odds ratio, not "five times as often"). Grade: Strong for science text. [Read at source: abstract for the headline, full preprint passage for the sub-points] — [Peters & Chin-Yee 2025](https://pubmed.ncbi.nlm.nih.gov/40309181/), [preprint](https://arxiv.org/abs/2504.00025)
  - An "avoid inaccuracies" prompt **raised** the odds (OR 1.90, 1.11 to 3.26). Temperature 0 cut them by 76% vs 0.7.
  - Not universal: the Claude models tested and GPT-3.5 Turbo did not differ significantly from the original abstracts.
- *Omissions and hallucinations.* 50 hospital discharge summaries rewritten by an LLM: reading grade 11.0 to 6.2, understandability 13% to 81%, but only 56 of 100 physician reviews rated them entirely complete, and 18 of 100 raised safety concerns, mostly omissions. Grade: Moderate. [Read at source: abstract] — [Zaretsky 2024](https://pubmed.ncbi.nlm.nih.gov/38466307/)
- *Looks fine, understood less.* Crowdsourced study, 150 raters: LLM and human summaries were rated about equally, but readers of **human** summaries scored higher on comprehension questions. Summaries told to maximise simplicity scored lowest on simplicity. Ratings did predict comprehension, but weakly (coefficients about 0.04 to 0.05). Grade: Moderate, preprint. [Read at source: full-text passage] — [2025 preprint](https://arxiv.org/abs/2505.10409)
- *Legal reasoning.* 60 Vietnamese legal articles, four LLMs: the most common errors were incorrect examples and misinterpretation, hidden behind high accuracy scores. Directly relevant to generating "for example, are you over 18?" questions from rules. Grade: Weak to moderate, preprint. [Read at source: abstract] — [2026 preprint](https://arxiv.org/abs/2604.16270)
- *Metrics miss errors.* Simplification errors, including unsupported insertions and omissions, are often not captured by standard metrics. [Read at source: abstract] — [Devaraj 2022](https://arxiv.org/abs/2204.07562), [error taxonomy 2025](https://arxiv.org/abs/2505.16392)
- *Human plus AI is not the same as AI alone.* RCT, n=1,298, ten medical scenarios. LLMs alone identified conditions in 94.9% of cases; people using them did so in under 34.5%, **no better than controls** using their own sources. Correct next step: under 44.2%, also no better. A publisher correction (May 2026) exists; its text was not read, so recheck figures before quoting. Grade: Strong. [Read at source: abstract] — [Bean 2026](https://pubmed.ncbi.nlm.nih.gov/41663592/)
- *Benefits eligibility.* Randomised experiment with Los Angeles caseworkers: 49% accurate unaided; chatbots that were 96-100% accurate added 27 pp; **wrong suggestions cut accuracy by two-thirds on easy questions**. Even trained staff follow wrong answers. Grade: Moderate to strong, preprint. [Read at source: abstract] — [2026 preprint](https://arxiv.org/abs/2603.11213)

**Closest existing design**
- Closest existing design to the candidate idea: TermSight, a contract-reading interface with plain-language snippets, definitions and scenarios that always foregrounds the original text. In a 20-person within-subjects study it made terms significantly easier to read and navigate. The abstract reports no objective comprehension gain. Grade: Weak. [Read at source: abstract] — [TermSight 2025](https://arxiv.org/abs/2506.12332)

**Illusion of understanding**
- After popularised science articles, laypeople agreed more with claims and were more confident in their judgements than after expert articles ("easiness effect"). Grade: Moderate; sample size not in abstract. [Read at source: abstract] — [Scharrer 2017](https://pubmed.ncbi.nlm.nih.gov/27899471/)
- Seven experiments, n=10,462: people who learned from LLM syntheses reported shallower knowledge than web-search users and wrote sparser, less original advice that others were less likely to adopt, even when the core facts matched. Grade: Moderate to strong. [Read at source: abstract] — [Melumad & Yun 2025](https://pubmed.ncbi.nlm.nih.gov/41163786/)

### Inferences
- Useful safeguards: link every simplified claim to its source sentence, list "conditions and exceptions we kept", use low temperature, say "not stated in the document" instead of guessing, and encode eligibility as checkable rules rather than free-form chat.
- A wrong "you are not eligible" may be the costliest error, because users stop. Say "likely / unclear / check this" and route unclear cases to a person.

### Gaps
- No study was found measuring both hallucination and reader comprehension for LLM summaries of contracts or government schemes.
- Model versions tested are older than current ones. Rates will differ, so test the chosen model.

## 3. Do questions and interactive personalisation beat static summaries?

### Takeaway
Bundled designs that include a quiz with feedback look better than passive reading, and decision aids beat usual care. No study here isolates the quiz itself. But head-to-head tests of interactivity against good static formats are often null or negative, so interactivity should earn its place.

### Cited Findings

**For**
- Informed consent review, 52 studies: share of interventions with significant comprehension gains was 85% for interactive digital (11/13), 100% for discussion with test/feedback or teach-back (3/3), 56% audiovisual (15/27), 43% written (6/14). *This counts significant results, not effect sizes; the comparator was standard consent; 44% of studies had high risk of bias.* Grade: Moderate. [Read at source: abstract] — [Glaser 2020](https://pubmed.ncbi.nlm.nih.gov/31948345/)
- iPad consent (video, form, quiz with feedback) vs paper: patients scored 75% vs 58% (n=55 patients), taking 22.7 vs 13.2 minutes. Commercial ties. Grade: Weak to moderate. [Read at source: abstract] — [Rowbotham 2013](https://pubmed.ncbi.nlm.nih.gov/23484041/)
- Computer consent with visuals and quiz pages vs paper, n=60: 82% vs 73%. [Read at source: abstract] — [Karunaratne 2010](https://pubmed.ncbi.nlm.nih.gov/20367586/)
- Privacy consent experiment, 293 parents, six designs. Pass rate (80% threshold): 41.7% for a timed slide recap after the policy vs 17.4% plain text, but **not significant against plain text after correction**. Of those who re-read and retook the quiz, 66.4% improved, but there was no comparison group for retakes, so this may be practice or regression to the mean. Without a check, 97.3% of people below the threshold consented anyway. Self-reported understanding was 85.4%. Grade: Moderate, preprint. [Read at source: full-text passage] — [Ma 2026](https://arxiv.org/abs/2604.09518)
- Retrieval practice, 122 experiments, n=10,382: transfer effect d=0.40 (0.31 to 0.50) vs re-exposure. Stronger for application questions, weakest for material that was not quizzed. After bias correction, often no transfer without helpful conditions. *Mostly learning and retention, not one-off decisions.* Grade: Strong for learning, indirect here. [Read at source: abstract] — [Pan & Rickard 2018](https://pubmed.ncbi.nlm.nih.gov/29733621/)

**Mixed: help action or question-asking, not knowledge**
- Question prompts before consultations, 33 RCTs, n=8,244: more questions asked (SMD 0.27, 0.19 to 0.36), slightly higher satisfaction (0.09). **No significant change in knowledge or anxiety**; authors call benefits "limited". Grade: Strong for question-asking. [Read at source: abstract] — [Kinnersley 2007](https://pubmed.ncbi.nlm.nih.gov/17636767/)
- Teach-back, 18 RCTs, n=1,985: no clear effect on knowledge (very low certainty), better self-reported short-term adherence (SMD 1.04, 0.45 to 1.64; low certainty). Grade: Weak to moderate. [Read at source: abstract] — [Vick 2026](https://pubmed.ncbi.nlm.nih.gov/42693371/)

**Against**
- "Cool but counterproductive", n=3,371. Interactive fill-in risk graphics vs static ones: fewer people picked the clearly better treatment (61.6% vs 73.8%) and fewer finished (65.5% vs 79.3%). **The closest analogue found to a playful interaction on high-stakes information**, though it tested filling in pictographs, not revealing text. Grade: Strong single trial, indirect for scratchcards; older Flash technology. [Read at source: abstract] — [Zikmund-Fisher 2011](https://pubmed.ncbi.nlm.nih.gov/21868349/)
- 2024 secondary analysis of a large systematic review: interactive or animated graphics show no strong evidence of beating static ones for comprehension, risk perception or behaviour. Grade: Moderate. [Read at source: abstract] — [Ancker 2024](https://pubmed.ncbi.nlm.nih.gov/38904366/)
- Computer decision aids, 26 RCTs. Aids letting users control content did better (knowledge SMD 0.59 vs 0.23). **Aids with tailoring did worse (0.40 vs 0.71)**, as did those with patient stories (0.43 vs 0.65). Between-study subgroups, so not causal. Grade: Weak to moderate. [Read at source: abstract] — [Syrowatka 2016](https://pubmed.ncbi.nlm.nih.gov/26813512/)

### Inferences
- Three kinds of question need separate treatment: (a) *screening* ("are you over 18?") personalises the output; (b) *checking* ("what happens if you miss the date?") tests understanding; (c) *prompting* ("ask the bank this") drives action. Evidence is promising for (b), and shows (c) raises question-asking but not knowledge. The case for (a) is practical: it removes irrelevant rules. It has not been tested.
- A screening question does not test understanding. "Are you over 18?" teaches little on its own.
- Best-supported pattern: static key facts first, then 2-4 application questions with corrective feedback linked to the source clause.

### Gaps
- No trial was found comparing an eligibility questionnaire against a static eligibility summary for comprehension or successful application. This is a testable, novel contribution for the team.

## 4. Gamification, scratchcards, flashcards and reveal interactions: evidence for and against

### Takeaway
Gamification can help motivation and learning, mostly in education and fitness. No study found tests hiding high-stakes facts behind a scratch. The nearby evidence is indirect, and mostly null or negative. Uncertain rewards add gambling-related concerns with no demonstrated comprehension benefit.

### Verdict on each part of the candidate idea

| Component | Verdict | Why |
|---|---|---|
| Select text on any page | Untested | A delivery convenience. The Google authors suggest highlight-to-simplify, but did not test it. |
| Simplify the text | Supported, with safeguards | +3.9 pp overall, +14.6 pp biomedical; omission and overgeneralisation risks. |
| Eligibility-style questions | Plausible, untested | Useful for filtering rules. Wrong answers mislead even professionals. |
| Comprehension questions with feedback | Promising, effect not isolated | Consent studies bundle quizzes with video or visuals; retrieval practice mostly concerns learning. |
| Cards or flashcards | Mixed | Good for facts needed *later*; weak rationale for a one-off decision. |
| Scratch or tap to reveal | Unsupported, possibly harmful | Never tested directly. Indirect evidence from layered and interactive formats is null or negative. |
| Random or prize reward | Avoid | No comprehension benefit found; gambling association; poor fit with minors and vulnerable users. |
| Personalisation | Mixed | Small behaviour gains; smaller knowledge gains in tailored decision aids. |

### Cited Findings

**For**
- Gamified learning meta-analysis: cognitive g=0.49 (0.30 to 0.69; k=19, n=1,686), motivational g=0.36, behavioural g=0.25. The cognitive effect held in rigorous studies; the other two were less stable. Grade: Moderate, education settings. [Read at source: abstract] — [Sailer & Homner 2020](https://doi.org/10.1007/s10648-019-09498-w)
- A later meta-analysis reports a larger effect (g=0.822; 41 studies, over 5,071 participants), which shows how unstable the estimates are. [Read at source: abstract] — [Li 2023](https://pubmed.ncbi.nlm.nih.gov/37876838/)
- Physical activity, 16 RCTs, n=2,407: g=0.42 overall, but 0.23 vs non-gamified active controls and 0.15 at follow-up averaging 14 weeks. Grade: Moderate. [Read at source: abstract] — [Mazeas 2022](https://pubmed.ncbi.nlm.nih.gov/34982715/)
- Closest to a high-stakes topic: games for advance care planning improved knowledge, readiness and self-efficacy, but 7 of 8 quantitative studies were low quality. These games start *conversations*; they do not hide facts. Grade: Weak. [Read at source: abstract] — [Liu 2021](https://pubmed.ncbi.nlm.nih.gov/33775174/)
- Picture flashcards for British Asian patients with diabetes, RCT, n=201: identification of food values rose from 57% to 71% (adjusted difference +11.8%). Cards were used **one-to-one with an educator**, so this is not evidence for solo digital cards. Grade: Weak to moderate. [Read at source: abstract] — [Hawthorne 1997](https://pubmed.ncbi.nlm.nih.gov/9219407/)

**Against or null**
- Progressive disclosure, dimming, highlighting and full display of text: no significant learning differences. Doctoral dissertation, 2019. Tested how text appears in electronic slides, not learners tapping to reveal. Grade: Weak and indirect. [Read at source: abstract] — [Hilder 2019](https://vtechworks.lib.vt.edu/bitstreams/c35d9bf0-a93f-46fb-a64d-c8ec70654bd7/download)
- Click-to-expand summary 4.2% lower than control (not significant), slider no effect, illustrative icons -7.7%. [Read at source: full-text passage] — [BIT report](https://assets.publishing.service.gov.uk/media/5d3038f0e5274a14f41d289d/improving-consumer-comprehension-online-contractual-terms-technical-report.pdf)
- Interactive fill-in graphics: worse choices and more drop-out (see section 3). [Read at source: abstract] — [Zikmund-Fisher 2011](https://pubmed.ncbi.nlm.nih.gov/21868349/)
- Attention-grabbing extras ("seductive details"): an eye-tracking study (n=56) linked attention to them with poorer recall and comprehension. [Read at source: abstract] — [Chang & Choi 2014](https://pubmed.ncbi.nlm.nih.gov/24445112/). A meta-analysis of 58 studies with over 7,500 students found lower learning. [Snippet only] — [WSU release](https://news.wsu.edu/press-release/2020/03/19/seductive-details-inhibit-learning)

**Reward uncertainty and gambling-like mechanics**
- Loot box spending correlates with problem-gambling symptoms: r=0.26 (15 studies). [Read at source: abstract] — [Garea 2021](https://doi.org/10.1080/14459795.2021.1914705). A second review found r=0.27, with 12 of 13 publications positive. [Read at source: abstract] — [Spicer 2021](https://www.open-access.bcu.ac.uk/14466/1/Spicer_Loot_Boxes_Problem_Gambling_2021.pdf). Mostly cross-sectional: association, not proof of cause.
- Six-month follow-up in Canada, ages 19-25 (83 non-gamblers, 43 gamblers): loot box spending predicted later gambling spend. It predicted *starting* to gamble only in a Bayesian model with informed priors. Direct (non-random) purchases did not predict starting, which points to the *random* reward. Small sample. Grade: Weak to moderate. [Read at source: abstract] — [Palmer 2025](https://pubmed.ncbi.nlm.nih.gov/40307922/)
- Scratch cards in payment apps, 385 users, 2x2 experiment: cash rewards were more useful when uncertainty was high (scratch card). This is about *marketing response*, not understanding. Grade: Weak. [Read at source: abstract] — [AJIS 2021](https://aisel.aisnet.org/ajis/vol25/iss1/26)
- Trial leaflet wording, 73 raters: people *understood* but **disliked** gambling comparisons (coin toss, lottery, dice). Suggests gambling imagery feels wrong in serious contexts. Grade: Weak. [Read at source: abstract] — [Shiely 2024](https://pubmed.ncbi.nlm.nih.gov/38890748/)
- Uncertain vs fixed rewards in gamified teaching (elementary pupils): no significant difference in learning. [Snippet only] — [DOAJ 2024](https://doaj.org/article/db41f4d50504453b8eb9c02d44432ea1)

### Inferences
- The scratchcard bundles three things: hiding, self-testing and chance reward. Only self-testing has promising support. A reveal is defensible *after* the user commits an answer, because then it is feedback.
- A scratch visual with no prize is not gambling. The concern is association and habit cues, and it grows if prizes, streaks or minors are involved. This is a judgement, not a measured harm.
- Scratch gestures may also exclude screen-reader, keyboard and motor-impaired users, an accessibility issue for a challenge about "inaccessible information". Not researched here.

### Gaps
- No study was found testing scratch-to-reveal on comprehension of any high-stakes content. Absence of evidence, not proof of harm.

## 5. Tailoring and personalisation: when it helps and when it backfires

### Takeaway
Tailoring reliably produces *small* behaviour effects. It works better when updated over time, and can stop helping when it feels intrusive. Harm from wrong assumptions about the user is plausible, but no direct trial was found.

### Cited Findings
- Tailored web interventions, 40 studies, n=20,180: d=0.139 at post-test and 0.158 at follow-up vs controls. Grade: Strong for a small effect. [Read at source: abstract] — [Lustria 2013](https://pubmed.ncbi.nlm.nih.gov/23750972/)
- Tailored print, 57 studies, n=58,454: r=0.074. [Read at source: abstract] — [Noar 2007](https://pubmed.ncbi.nlm.nih.gov/17592961/)
- 88 computer-tailored interventions: effects faded after the programme ended, but dynamic tailoring (reassessed over time) held up better than one-off tailoring. One author founded a company selling such programmes. Grade: Moderate. [Read at source: abstract] — [Krebs 2010](https://pubmed.ncbi.nlm.nih.gov/20558196/)
- **Backfire in decision aids:** tailoring associated with lower knowledge gains (SMD 0.40 vs 0.71). [Read at source: abstract] — [Syrowatka 2016](https://pubmed.ncbi.nlm.nih.gov/26813512/)
- **Backfire with privacy concern:** 360-person experiment. Once privacy worry was triggered, messages using personal identifiers did no better than generic ones and worse than moderate, contextual ones. Outcome was purchase intention. Grade: Weak to moderate. [Read at source: abstract] — [Kim & Han 2025](https://pubmed.ncbi.nlm.nih.gov/41153114/)
- **Contrary evidence on backfire:** a meta-analysis of 290 marketing studies (1,536 effects) found "negligible negative effects", with a J-shaped pattern and the strongest persuasion at the end of the personalisation spectrum. Persuasion is not understanding. [Read at source: abstract] — [Eisend et al., Journal of Marketing](https://doi.org/10.1177/00222429261460888)

### Inferences
- Tailor *which rules, dates and documents apply*, not tone or flattery. Ask for the minimum (age band, state, income band), explain why, and process on the device where possible.
- Always let the user open the full list and see what was filtered out and why. This matches the content-control finding and limits damage from a wrong profile.

### Gaps
- No direct trials were found on mis-tailoring (a wrong inferred profile) in legal or benefits settings.

## 6. From understanding to action (follow-through)

### Takeaway
Information alone sometimes works and sometimes does nothing. Simpler forms, showing the personal benefit, and asking for a specific date and time each helped in at least one large trial. Assistance added to information in the US food-aid trial. In Delhi it raised applications, not enrolment detectably beyond information.

### Cited Findings
- US food assistance, about 30,000 likely-eligible older adults: enrolment 6% control, 11% information only, 18% information plus application help. The added enrolees were less needy on average. Grade: Strong. [Read at source: abstract, May 2018 working paper] — [Finkelstein & Notowidigdo](https://faculty.wcas.northwestern.edu/noto/research/FN_maintext_May_18_2018.pdf)
- **India, Delhi widow pension**, 1,257 women. Information alone raised applications only among literate women. Basic help +6.2 pp (41%) and intensive help +10.6 pp (70%), from a base of 15%. Grade: Strong and most relevant locally. [Read at source: abstract] — [Gupta 2026](https://doi.org/10.1257/pol.20240212); [Read at source: summary page] — [J-PAL](https://www.povertyactionlab.org/evaluation/providing-information-and-application-assistance-improve-social-pension-enrollment-india)
  - Enrolment rose about 6.2 pp pooled, with no clear difference between arms. About 20% of participants were already enrolled, which reduced power. J-PAL's follow-up points to **obtaining supporting documents** as the main barrier, a step that got no extra help.
- US tax credit mailings, 35,050 non-claimants: simpler notice and worksheet raised response from 0.14 to 0.23; showing the benefit amount added about 0.08 more. Stating the time cost and reducing stigma did not help. Grade: Strong. [Read at source: full-text passage] — [Bhargava & Manoli 2015](https://www.cmu.edu/dietrich/sds/docs/bhargava/bhargava-aer-2015.pdf)
- **Contrary:** six preregistered trials, 1 million observations: no evidence that messages of any design raised tax filing or credit claiming among low-income non-filers. Grade: Strong null. [Read at source: abstract] — [Linos 2022](https://doi.org/10.1257/pol.20200603)
- Nudges at scale, 126 RCTs, 23 million people: +1.4 pp on average, vs +8.7 pp in journal papers. Selective publication explains about 70% of the gap. Grade: Strong. [Read at source: abstract] — [DellaVigna & Linos 2022](https://doi.org/10.3982/ECTA18709)
- Flu vaccination prompts: writing down date *and time* +4.2 pp over 33.1%; date only +1.5 pp (not significant). Grade: Moderate to strong. [Read at source: abstract] — [Milkman 2011](https://pubmed.ncbi.nlm.nih.gov/21670283/)
- Goal planning (mental contrasting with if-then plans), 24 effects, n=15,907: g=0.336, stronger with a person (0.465) than a document (0.277). Some publication bias. [Read at source: abstract] — [Wang 2021](https://pubmed.ncbi.nlm.nih.gov/34054628/)

### Inferences
- The best "actionable insight" is a finished step: a filled draft, a document list with where to get each item, a question to ask, a booked time.
- Plan for effects of a few percentage points, not transformations.

### Gaps
- No RCT was found of an AI assistant that helps people complete an application, measured on successful enrolment.

## Idea seeds

Thirteen ideas; ten are not browser extensions. None has been tested as a product. "Evidence" means the finding that motivates it. How novel each is in the market was not checked here.

1. **Document-gap finder** (WhatsApp or kiosk; not an extension)
   - User: a low-literacy pension or scholarship applicant. Trigger: hears about a scheme.
   - Output: a voice-led list of documents they have and lack, and where to get each.
   - Action: obtains the missing certificate before applying.
   - Evidence: documents were the main barrier in Delhi; information alone raised *applications* only among literate women (Gupta; J-PAL). Untested whether document help raises enrolment.

2. **Helper copilot for common service centres** (tablet app; not an extension)
   - User: a frontline worker or volunteer helping applicants. Trigger: a citizen sits down.
   - Output: eligibility rules with source clause, a confidence flag, and a pre-filled draft.
   - Action: a complete application submitted in one visit.
   - Evidence: application help beat information (18% vs 11%); accurate AI added 27 pp for caseworkers, wrong AI hurt, so flag uncertainty.

3. **Clause-to-consequence tester** (web app; not an extension)
   - User: a tenant or first-job employee. Trigger: about to sign.
   - Output: 3 scenario questions ("You leave in month 4. What do you owe?") with the answer tied to the clause.
   - Action: signs, or sends a drafted request to change a clause.
   - Evidence: 97.3% below the understanding threshold still agreed; 66.4% of retakers improved (no comparison group); examples helped the points they covered.

4. **Ask-this-next card** (printable or phone card; not an extension)
   - User: a patient or carer. Trigger: the night before an appointment.
   - Output: 3-5 prioritised questions from their own report, with space for answers.
   - Action: asks them in the consultation.
   - Evidence: question prompts raised question-asking (SMD 0.27); do not promise better knowledge.

5. **Discharge teach-back caller** (phone call in the local language; not an extension)
   - User: a recently discharged patient and family. Trigger: the first evening home.
   - Output: a call asking them to explain medicines and warning signs in their own words, correcting mistakes from a clinician-approved sheet.
   - Action: takes the right dose, books follow-up, or is passed to a nurse.
   - Evidence: teach-back improved adherence (low certainty); 18 of 100 physician reviews of LLM discharge summaries raised safety concerns, so keep clinician review.

6. **With-and-without fact box** (camera app; not an extension)
   - User: someone offered a loan, insurance or medicine. Trigger: photographs the brochure.
   - Output: one static table of "if you take it / if you don't" in absolute numbers and rupees, with "not stated" shown clearly.
   - Action: compares two offers and picks, or asks the seller for the missing number.
   - Evidence: drug facts box (72% vs 9%; 68% vs 31% better choice).

7. **Notice-to-calendar** (email or SMS forwarding; not an extension)
   - User: anyone receiving a tax, court or college notice. Trigger: the notice arrives.
   - Output: the deadline, the consequence, the one next step and a chosen date-and-time slot.
   - Action: a calendar entry and a drafted reply.
   - Evidence: date-and-time prompts +4.2 pp, date only not significant; simpler notices raised response from 0.14 to 0.23.

8. **Caveat keeper** (browser extension or API)
   - User: a student or journalist reading an AI summary. Trigger: about to reuse it.
   - Output: a side-by-side of qualifiers dropped ("in mice", "adults only", "may").
   - Action: corrects the claim before sharing.
   - Evidence: 26-73% overgeneralisation in some models; asking for accuracy did not fix it.

9. **Comprehension testing lab for public bodies** (organisational dashboard; not an extension)
   - User: a government or hospital communications officer. Trigger: before publishing a form.
   - Output: results from short tests with real readers, showing which sentences fail and candidate rewrites.
   - Action: publishes a version that passes a set threshold.
   - Evidence: user-tested sheet 66% vs 15%. Fixes the source for everyone.

10. **Benefit-amount-first scheme finder** (SMS, voice or WhatsApp; not an extension)
    - User: a household likely eligible for several schemes. Trigger: a life event such as a birth, a death or a job loss.
    - Output: likely schemes ranked by estimated amount, the reason for each match, and a booked helper slot.
    - Action: starts the highest-value application with help.
    - Evidence: showing the benefit added about 0.08 to response; messages alone failed in 1 million observations, so the helper slot is essential.

11. **Just-in-time form companion** (browser extension)
    - User: someone filling in a long online form. Trigger: focus lands on a confusing field.
    - Output: one line on what is wanted, why, and a valid example, always visible.
    - Action: completes the field correctly and finishes the form.
    - Evidence: just-in-time notes +8.9%; click-to-expand layers did not help.

12. **Answer-first cards** (evidence-fit version of the original idea; extension or mobile)
    - User: a reader checking a rule page. Trigger: selects text or uploads a document.
    - Output: key facts shown openly, then 2-4 questions; the card flips *after* an answer, showing the clause. No prizes, no scratching.
    - Action: an eligibility result (likely, unclear, unlikely) plus a document list and apply link.
    - Evidence: quiz-with-feedback consent studies (promising, bundled designs); interactive reveals and layering underperformed.

13. **Family decision table** (shared screen or printed mat; not an extension)
    - User: a family choosing treatment, a course or a loan. Trigger: they must decide together.
    - Output: options side by side, each person's priorities, and points of disagreement.
    - Action: a recorded choice, or a named open question for an expert.
    - Evidence: decision aids raised values-congruent choice (RR 1.75); care-planning games helped conversation (low-quality evidence).

**Suggested test for any of these.** Randomise users to (a) the original text, (b) a good static summary, (c) the product. Measure correct answers to application questions, confidence, and whether the next step was completed. Report the gap between confidence and accuracy. Arm (b) is essential, because most published studies compare only with poor originals or usual care.
