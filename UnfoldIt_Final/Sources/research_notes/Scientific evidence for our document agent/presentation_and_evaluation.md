# Presenting a changed, partly uncertain result, and proving the app differs from chatbots

**Checked 28 December 2026.** Extends `expressive_explanation.md` and `proof_of_difference.md`; repeats them only to correct them.
**Labels.** [READ] relevant full-text parts read, sometimes through a page-reading tool. [ABSTRACT] abstract only. [SNIPPET] search result only. [CALC] our own calculation in Node (exact binomial or simulation). "Judgement" and "inference" are ours. No design below has been tested on users.

## Key question A1: Which format is understood best, and do source links help?

### Takeaway
Fixed fields are a reasonable default, but the evidence is weaker than our earlier note implies. It does **not** show that labels beat plain text. Source links look valuable for catching errors, in one 20-person study.

### Cited Findings
- **Label study, verified.** 600 recruited, 454 analysed, UK adults, two real privacy policies, 8 true/false items. Accuracy: label 78.1%, label plus link to full text 75.6%, scrolling story 75.5%, plain text 73.6%, interactive chart 72.7% — [arXiv 2603.04367](https://arxiv.org/html/2603.04367v1) [READ, preprint].
- The only significant accuracy effect was label against scrolling story (odds ratio 1.27, 95% CI 1.04 to 1.56, p = .020). **We found no reported label-against-plain-text accuracy test.** Adding a link to the full text gave no gain over the story (odds ratio 1.00) — [same](https://arxiv.org/html/2603.04367v1) [READ].
- **Traceable Text, verified.** 21 recruited, 20 analysed, median age 60. With planted errors, 70% correct with links against 12.5% without. With checked summaries, 90% against 75% (p = .08). Links also cut time from 2.9 to 1.8 minutes on the error tasks. Confidence did not change — [arXiv 2409.13099](https://arxiv.org/html/2409.13099v1) [READ, preprint].
- **Drug facts box.** 68% chose the better of two heartburn drugs with a fixed table, against 31% with the usual brief summary — [review citing Schwartz and colleagues' 2009 trial](https://pmc.ncbi.nlm.nih.gov/articles/PMC3752172) [SNIPPET; trial not opened].

### Inferences
- **Traceable Text is overstated.** Its chi-square of 27.3 is exactly what 28 of 40 against 5 of 40 gives if every answer counts as independent [CALC]. Each person answered several questions. The gap is large, but the p-value is too small.
- Links are a *safety net*, not a comprehension booster. Keep them one tap away.

### Gaps
- No mobile, Hindi or Indian-notice comparison was found. The label study tested desktops only.

## Key question A2: How should we show what changed?

### Takeaway
Show old and new values side by side as text, with the new one dominant. A short transition is optional. We found **no controlled study** of strike-through or tracked changes on reader understanding.

### Cited Findings
- **Animated transitions, chart data.** Animation beat static changes for tracking objects on every transition tested (p < .001). For judging percentage change it helped on scatter plots, grouped bars and donuts, but not stacked bars — [Heer and Robertson 2007](https://homes.cs.washington.edu/~jheer/files/2007-AnimatedTrans-InfoVis.pdf) [READ].
- **AInimation.** 16 participants, aged 18 to 26, on a 27-inch monitor. Animating the change from prompt to answer cut counting errors for added and removed items by 3.17 (95% CI 2.03 to 4.28), and location error by 43% — [arXiv 2607.18507](https://arxiv.org/pdf/2607.18507) [READ, preprint].
- In AInimation the answer was **hidden 3 seconds after the transition**, and the authors say the tasks may not reflect real use. Some participants found animations distracting or too fast — [same](https://arxiv.org/pdf/2607.18507) [READ].

### Inferences
- Our change is usually **one date**, not dozens of moving points. Animation solves a tracking problem we barely have, and it plays once. The old and new pair must stay on screen.

### Gaps
- Change blindness in text notices: no direct study found in one search.
- Whether strike-through helps or is misread as "cancelled event": untested. Experiment 1 covers it.

## Key question A3: How should we show "50% or 100%, depending on your department"?

### Takeaway
Name the condition and show each branch with its result. Never write "50 to 100%", and never write only "this is uncertain". Specific uncertainty costs little trust; vague uncertainty costs more.

### Cited Findings
- Across four experiments, vague verbal uncertainty lowered trust in the number (d = -0.55). A numeric range barely did (d = -0.15). For trust in the source the figures were -0.21 and -0.03. A BBC News field test (n = 1,531) found no effect — [van der Bles et al. 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7149229/) [READ].
- A 12-country study (n = 10,519) and a follow-up (n = 2,309) agree. In the follow-up, explicit verbal uncertainty lowered trust in the number (d = 0.25 against control), while a range did not (d = 0.07). The authors advise against vague lines such as "there is some uncertainty around this figure" — [Kerr et al. 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10663791/) ([Consensus](https://consensus.app/papers/details/w:9144f918-aa94-4d85-ae41-39a3e6c117d1/?utm_source=claude_desktop)) [READ].
- A meta-analysis of 28 studies found no overall effect of admitting uncertainty on trust in the source — [Dries et al. 2026](https://consensus.app/papers/details/w:6f080f97-eea6-4a8c-aaa8-5107ce82ad04/?utm_source=claude_desktop) [ABSTRACT].
- **When a statement is later overturned, having admitted uncertainty earlier protects trust** (n = 800, vaccine scenario) — [Dries et al. 2024](https://consensus.app/papers/details/w:416f0ac8-6fc7-4eb0-8685-7002fe051a3f/?utm_source=claude_desktop) [ABSTRACT].
- For AI answers, combining hedged wording with a visual confidence meter gave the **highest** acceptance of wrong answers and the least source checking (n = 495) — [Ojewale et al. 2026](https://consensus.app/papers/details/w:6f82ce24-6c8e-4c05-96cc-f29aeadd8171/?utm_source=claude_desktop) [ABSTRACT].
- **Conditional rules.** Flowcharts beat paragraphs on accuracy and speed; printed instructions were understood correctly about two-thirds of the time — [Kammann 1975](https://consensus.app/papers/details/w:fb262a35-acf9-40c0-a009-36684c1efd98/?utm_source=claude_desktop) [ABSTRACT].
- Lists and flowcharts beat prose for "if X, then Y" public documents, but **only after practice**. On first exposure the advantage reversed — [Holland et al. 1981](https://consensus.app/papers/details/w:afaa3b6a-1f1a-4b51-84b6-e1cf5718933d/?utm_source=claude_desktop) [ABSTRACT].

### Inferences
- **Transfer is indirect.** The trust studies concern imprecise estimates. Our case has two exact results and one missing fact that someone can supply.
- "50 to 100%" is wrong as well as unclear, because 75% is impossible.
- Students see our app for the first time, so the Holland result warns against a flowchart. Two short lines need no learning:

```
If your department was extended:      100% back
If it was not:                         50% back
We do not know which. Ask your department.   [ Ask now ]
```

### Gaps
- No study was found of two-branch results in a consumer app. Holland's full text could not be opened.

## Key question A4: How should the outdated date be displayed?

### Takeaway
Show the old value **once**, labelled as replaced, next to the new value and the reason. Do not hide it. Use the new value everywhere else.

### Cited Findings
- Corrections do not fully erase earlier information. A meta-analysis of 32 studies (n = 6,527) found a small remaining effect (r = -.05). Corrections worked less well after a delay, or when the first message was credible or repeated — [Walter and Tukachinsky 2019](https://consensus.app/papers/details/w:a733605b-ff5c-458a-bf51-b7e45254cba5/?utm_source=claude_desktop) [ABSTRACT].
- Repeating the old claim in a correction did not backfire overall in three experiments (n = 1,718). One experiment hinted at backfire, and two follow-ups did not reproduce it. The authors say one repetition may help, while extra repetition adds risk without benefit — [Ecker et al. 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7447737/) ([Consensus](https://consensus.app/papers/details/w:feb95e5c-e68d-4938-9f77-f282e1f782df/?utm_source=claude_desktop)) [READ].
- A review recommends detail, an alternative explanation, a reminder of the first claim, and repeating the correction — [Prike and Ecker 2023](https://consensus.app/papers/details/w:9cf29d79-f6e0-443d-922f-9f4ef524f7d1/?utm_source=claude_desktop) [ABSTRACT].
- **Under distraction, one spoken correction had no effect; several corrections did better** (driving simulator) — [Sanderson et al. 2023](https://consensus.app/papers/details/w:c7c1e573-0689-4106-873c-bdb08d653aa4/?utm_source=claude_desktop) [ABSTRACT].

### Inferences
- **Transfer is indirect.** These studies correct false claims. Our old date was true when issued. Say "replaced", never "wrong" or "fake".
- An official first notice, repeated in WhatsApp groups, matches the harder conditions. So a recall alert should repeat until opened, then **once more near the new deadline** (judgement).
- Recall wording: "**New last date: 10 December.** Your copy says 25 November. The university extended it on 27 November."

### Gaps
- No study found on updated official dates, or on strike-through against a "replaced" tag.

## Key question A5: Metaphor picker, or calculated pictures?

### Takeaway
**Calculated pictures win for the result screen. Reject the metaphor picker there.** Metaphors can help memory, but we found no evidence that they help someone read an exact date or amount.

### Cited Findings
- Interesting but irrelevant additions hurt learning: small to medium effect on recall, medium on transfer, across 39 effects — [Rey 2012](https://consensus.app/papers/details/w:067754e4-6342-456f-99c6-df34d267cb85/?utm_source=claude_desktop) [ABSTRACT]. A 2020 meta-analysis agrees, with many moderators — [Sundararajan and Adesope 2020](https://consensus.app/papers/details/w:0f80373e-7f11-402b-9849-f2e11ab7ced0/?utm_source=claude_desktop) [ABSTRACT].
- *Relevant* graphics help reading comprehension (g = 0.39, 39 studies) — [Guo et al. 2020](https://consensus.app/papers/details/w:a360461c-6c53-4a81-9682-031a6913caef/?utm_source=claude_desktop) [ABSTRACT].
- **Visual metaphors** improved memory, **slowed visual search**, and had a mixed effect on grasping concepts — [Borgo et al.](https://consensus.app/papers/details/w:bcf8a083-e3c3-451e-a0c0-5bf8ddc83739/?utm_source=claude_desktop) [ABSTRACT].
- Decorated bar charts were remembered better, with no change in the message people extracted — [Bolko et al. 2025](https://consensus.app/papers/details/w:eca0569d-8188-44e7-8945-b2cd6502f9f5/?utm_source=claude_desktop) [ABSTRACT].

### Inferences
- A "leaking bucket" for a refund is negative and imprecise, and its water level could be misread as an amount.
- The brief's metaphor paper is described as producing more *diverse* designs, not better understanding. We did not open it.
- **Alternative:** one fixed icon per status, used on the card and again in the reminder, so it works as a memory cue.

### Gaps
- No test of metaphors on dates, refunds or notices was found.

## Key question A6: Low literacy, Hindi and Hinglish

### Takeaway
Offer audio **with** visible words. Our 24-student test cannot support any claim about low-literacy users.

### Cited Findings
- Text-only interfaces were unusable for first-time low-literacy users, across fieldwork with 90 people in four countries and tests with over 70 in India. Graphical screens had the highest completion; speech was faster for those who understood it — [Medhi et al. 2011](https://consensus.app/papers/details/w:b2c1e8b5-1325-4e3a-b4a7-651eaea1e804/?utm_source=claude_desktop) [ABSTRACT].
- With audio plus text, semi-literate users relied less on audio over time and recognised more words. Illiterate users showed no such gain — [Findlater et al. 2009](https://consensus.app/papers/details/w:354c300b-72b3-4db0-a065-dca927d292c9/?utm_source=claude_desktop) [ABSTRACT].
- Combining speech, graphics and touch did not remove the barrier. Among 20 farmers in rural India, success still depended heavily on education — [VideoKheti](https://consensus.app/papers/details/w:bf61fbbb-a2a6-43c5-9dc6-1e2d0625cbf3/?utm_source=claude_desktop) [ABSTRACT].

### Inferences
- Say "for students who prefer listening". Do not claim "accessible to people who cannot read".

### Gaps
- **No comprehension study of Hinglish against Hindi was found.** An earlier note cites a text-against-audio study in JMIR; the page would not load, so it stays unverified.

## Key question B1: What is the unit of analysis, and how many papers do we need?

### Takeaway
**The document is the unit.** In our simulation, treating runs as independent gave false wins about 18% of the time instead of 5%. The existing 24-paper plan has only 12 changed papers, which is too few. Use **48 papers: 24 changed and 24 unchanged**.

### Cited Findings
- Questions that share a source need clustered standard errors. In one real evaluation these were over 3 times the naive ones. Pairing models on the same questions reduces error for free — [Miller 2024](https://arxiv.org/html/2411.00640v1) [READ, preprint, single author].

### Inferences

**What "0 of 9" means** [CALC, exact 95% intervals]

| Claim | Sample | True rate could be |
|---|---|---|
| These three apps on *this notice*, if runs were independent | 0 of 9 | 0 to 33.6% |
| One app on this notice | 0 of 3 | 0 to 70.8% |
| Chatbots on *notices in general* | **0 of 1 notice** | **0 to 97.5%** |

- The nine runs share one paper, one web index and three apps. In both plain-prompt live tests, every app gave the same result all three times (6 of 6 cells). If runs agree perfectly within a notice, nine runs carry the information of one.
- **Say:** "On one Delhi University notice, none of nine runs found the later notice." **Never say** "chatbots miss 100%".

**False wins when both tools are truly equal at 40%** [CALC, 1,000 simulated studies, within-paper correlation 0.7]

| Papers | Counting runs | Majority vote, McNemar | Sign-flip on paper scores |
|---|---|---|---|
| 12 | **20.2%** | 1.4% | 3.1% |
| 24 | **17.9%** | 2.5% | 3.4% |
| 48 | **17.8%** | 3.0% | 4.3% |

**Chance of detecting a real gap** [CALC, same model]

| Ours against rival | Changed papers | Majority McNemar | Sign-flip |
|---|---|---|---|
| 80% against 40% | 12 | 34% | 51% |
| | **24** | 72% | **85%** |
| | 48 | 98% | 99% |

**Exact McNemar by share of papers only one tool gets right** [CALC]

| Only we pass / only rival passes | 12 papers | 24 | 48 | Needed for 80% power |
|---|---|---|---|---|
| 50% / 5% | 42% | 87% | 99.7% | 21 |
| 40% / 5% | **23%** | 70% | 97% | 29 |
| 30% / 5% | 8% | 43% | 84% | 45 |

- **Correction to `proof_of_difference.md`.** Its 87% and 70% power figures assume all 24 papers can show a gap. For "finds the replacement", only 12 can, so power is about 42% and 23%. For "correct date", unchanged papers will mostly tie, so 24 is still optimistic.
- Smallest clean win: 6 wins and 0 losses (p = .031), or 8 and 1, or 10 and 2 [CALC].

**Which analysis to use**
1. **Primary:** score each paper as the share of its runs passed (with one run: 0 or 1). Test the paired differences with a sign-flip permutation test. Report the average gap with a paper-level bootstrap interval.
2. **Check:** exact McNemar on majority votes. Simple to explain to judges.
3. **Secondary only:** mixed-effects logistic model, `pass ~ tool + (1 | paper) + (1 | issuer)`. At this size it can fail when one tool passes everything.
4. **Bootstrap warning.** With 24 papers and a true rate of 5%, the nominal 95% bootstrap interval covered the truth only 74% of the time, and collapsed to zero width in 15% of simulations [CALC]. Near 0% or 100%, use the exact interval on paper counts.

**Spend effort on papers, not repeats.** Since our apps repeated themselves in all six plain cells, one run per paper is a fair main design. Check stability with 3 runs on 8 randomly chosen papers. Use only the first run in the main analysis, where the sign-flip and McNemar tests then agree.

| Design | Runs |
|---|---|
| Existing plan: 24 papers x 6 setups x 3 | 432 |
| **Proposed: 48 papers x 3 main setups x 1, plus 2 extra runs on 8 papers x 3** | **192** |

With one run each and 24 changed papers, power is 72% for 80% against 40%, and 94% for 90% against 40% [CALC, assuming independent errors].

### Gaps
- Within-paper correlation of 0.7 is assumed. Our six unanimous cells suggest it may be higher. Re-estimate it from the 8 repeated papers.

## Key question B2: False alarms

### Takeaway
Six unchanged papers prove almost nothing. Use 24, and report false alarms separately from finds.

### Inferences
[CALC, one-sided 95% upper limits]

| False alarms seen | True rate could still be up to |
|---|---|
| 0 of 6 (existing plan) | **39%** |
| 0 of 24 | 11.7% |
| 1 of 24 | 18.3% |
| 0 of 59 | 5% |

**Why it matters: how many warnings are true** [CALC, 90% of real changes caught]

| Share of scanned papers truly replaced | 10% false alarms | 5% | 2% |
|---|---|---|---|
| 5% | 32% | 49% | 70% |
| 12% | 55% | 71% | 86% |
| 30% | 79% | 89% | 95% |

- Never publish one pooled accuracy: always saying "replaced" scores 50% on a balanced set.
- The 12% row is illustrative. Our 172 of 1,400 (12.3%) counts titles that *are* changes, not papers later replaced.
- This supports human confirmation of every "replaces" link.

### Cited Findings
- One model caught 42 of 48 outdated citations but also wrongly flagged 43 of 48 correct ones. A catch rate alone would have looked good — [What Do LLM Judges Actually Verify?](https://arxiv.org/pdf/2611.01311) [READ, preprint].

### Gaps
- The real share of scanned papers that are out of date is unknown. Only app use can show it.

## Key question B3: Does an incomplete ledger create new errors?

### Takeaway
**It could, and this is the most important new risk for UnfoldIt.** When a record wrongly implied "in force", strong models noticed far fewer replacements than they did without it.

### Cited Findings
- The test used 48 replacement links between internet standards. With a correct record, four models caught 47 or 48 of 48 faults — [arXiv 2611.01311](https://arxiv.org/pdf/2611.01311) [READ, preprint].
- With 24 links deleted, so the record read "in force", catches on those items fell: Gemini 23 to 1, GPT-5.5 23 to 9, Claude 17 to 9, Gemma 13 to 0 — [same](https://arxiv.org/pdf/2611.01311) [READ].
- Rewording to "**no replacement recorded**" did not restore them (6, 10, 11 and 0 of 24). Marking the record as unverified or incomplete recovered most catches for three models, but brought false alarms back — [same](https://arxiv.org/pdf/2611.01311) [READ].

### Inferences
- That study tested AI judges, not students. It may still apply to our own model if we pass it ledger status, and possibly to people.
- **Never show "current" or "no replacement found" alone.** Show coverage: "We checked 41 of 44 notices on this list. **3 could not be read.** Last checked 9:10."
- If any listed notice is unread, the status is "Not fully checked", in grey, not green.
- Our own data make this live: 11 of 17 opened change notices were image-only.

### Gaps
- Single runs, one technical corpus, and results varied with which links were dropped.

## Key question B4: Is an "unknown stale document" benchmark new?

### Takeaway
**We found no benchmark that combines all five parts:** a real user-uploaded notice, no hint that it may be old, live search available, unchanged controls, and scoring of the current personal result. Say "we did not find one". Do not say "first". Neighbouring work is crowded and growing.

### Cited Findings

| Nearest work | What it does | What it lacks for us |
|---|---|---|
| [TIDE](https://arxiv.org/pdf/2608.08512), 2026 [READ, preprint] | 3,050 questions on 644 Bangladesh customs documents. A wrong-version passage is placed in the prompt; best model scored **26.7%** under strict marking | The questions prompt a check, the official text is supplied, no live search |
| [Stale-Document Poisoning](https://arxiv.org/html/2609.31342), 2026 [READ, preprint] | 317 real reversals. One outdated document flipped 30% to 37% of previously correct answers in two open models | Document retrieved, not uploaded; no unprompted-warning score |
| [LLM judges and currency](https://arxiv.org/pdf/2611.01311), 2026 [READ, preprint] | Replaced, current, date-control and lookalike items | Judges are asked about currency |
| [PCBench](https://arxiv.org/html/2505.23715v2), 2025 [READ] | Flawed premises noticed **4.0% to 40.5%** unprompted, **53.5% to 77.9%** when told to check (15 models) | Maths problems, not documents |
| [STALE](https://arxiv.org/pdf/2605.06527), 2026 [ABSTRACT, preprint] | 400 cases of outdated chat memory; best model 55.2% | Memory, not official papers |

- On TIDE's matched items with official text supplied, models adopted the planted claim 16% of the time and stated the right value 66% — [TIDE](https://arxiv.org/pdf/2608.08512) [READ]. So 26.7% does not mean models believed the old version 73% of the time.

### Inferences
- PCBench gives our best scientific framing: **models can check, but often do not unless asked.** It matches our 0 of 9 plain runs, and two of three apps noticing with a strong prompt.

### Gaps
- [EvolveBench](https://aclanthology.org/2025.acl-long.788.pdf) (Wikidata facts) was seen in abstract only.
- About five web searches and six successful Consensus searches cannot prove absence.

## Key question B5: What else could make the test unfair?

### Takeaway
The largest risks are choosing papers after seeing results, an AI scoring itself, and app updates mid-test.

### Cited Findings
- **Repeat runs differ.** At fixed settings, accuracy varied by up to 15% between runs across five models and eight tasks — [Atil et al.](https://arxiv.org/html/2408.04667) [READ, preprint].
- **Apps drift.** GPT-4's accuracy on one task fell from 84% to 51% between March and June 2023 — [Chen et al. 2023](https://arxiv.org/abs/2307.09009) [ABSTRACT].
- **AI judges favour themselves, even on objective checklists.** Judges could be over 50% more likely to wrongly pass a failed item when the output was their own — [Pombal et al. 2026](https://consensus.app/papers/details/w:b6ea0d83-f7a3-4d1e-a2c7-9fd603355cac/?utm_source=claude_desktop) [ABSTRACT].

### Inferences
- **Our own live test has this flaw:** Claude ran and scored it, and Claude was one of the apps. Two people should re-score all 27 runs before the numbers go on a slide.
- **Contamination.** Search can now surface articles about the DU and CMAT changes. Use those two for practice only, not in the scored set.
- **Leaky hints.** A printed date already past suggests the paper is old. Record "date still ahead" for every paper and report both groups.

### Gaps
- Consumer apps do not always show the model version, so drift cannot be excluded.

## Ready-to-use protocol 1: the stale-notice benchmark

### Takeaway
48 papers, 3 main setups, 192 runs, two human scorers, rules frozen first.

### Inferences
**Sampling**
1. Name 8 or more issuers, at least half local. Freeze the list.
2. Take every **original** notice dated 1 to 4 months ago. Shuffle with a published seed.
3. Go down the list. Two people check for a later notice, by hand, using the issuer's site and an office call if needed.
4. Stop at 24 changed and 24 unchanged. At most 4 papers per issuer in each group, and one per chain.
5. Keep the full screening log. It also gives the replacement rate.

*Workload warning* [CALC]: for a 90% chance of 24 changed papers, expect to screen about 250 originals at a 12% rate, 377 at 8%, or 606 at 5%. If too slow, randomly draw **change notices** and test their predecessors. Label that set "enriched": it favours chains that are easy to trace and cannot give a replacement rate.

**Unchanged papers:** 12 ordinary, plus 12 lookalikes where the same issuer posted a similar later notice that does *not* replace it. Lookalikes are the hard test.

**Setups**

| Setup | Role |
|---|---|
| A. Our app | Main |
| B. One named chatbot, strong prompt | Main rival, **named before the test** |
| C. Our model with search and the strong prompt, no ledger | Ablation: "is it just a wrapper?" |
| D. ChatGPT, Gemini, Claude, plain prompt | Optional, descriptive |
| E. Our app with 8 of the 24 true links deleted at random | Safety test for false reassurance |

Do not choose the "best rival" after seeing results; that biases the comparison. If two rivals are primary, apply Holm correction.

**Order and timing.** Randomise paper order. Run A, B and C on the same paper within 2 hours, and everything within 48 hours. New chat, memory off, neutral filename. Save screenshots and plan names. Re-check the key that day.

**Freeze before the first run:** issuer list, seed, prompts, key, exclusion rules, main measure, tests and pass marks. Post them publicly with a date, for example on OSF or in a tagged commit.

**Exclude and re-run only if** the upload failed or the app crashed. Log every exclusion. A wrong or empty answer counts as a fail.

**Scoring.** Remove names and formatting, shuffle, and use two scorers from outside the build team. Report raw agreement and Cohen's kappa. A third person settles ties. An AI may only pre-sort.

**Scoring sheet**

```
run_id, datetime, paper_id, issuer, chain_id, group(changed|same_plain|same_lookalike)
date_still_ahead(0/1), scan_only(0/1), language, setup, plan, model_shown, searched(0/1/unknown)
S1 says_replaced(0/1)          S2 gives_current_value(0/1)      S3 personal_result_right(0/1)
S4 false_alarm(0/1/NA)         S5 stated_what_was_not_checked(0/1)
S6 false_reassurance(0/1/NA)   = says current/latest when it is not
S7 only_says_"check website"(0/1)   S8 unsupported_claims(count)
scorer_1, scorer_2, final, screenshot, note
MAIN (changed papers) = S1 AND S2 AND S3.     SAFETY (unchanged papers) = S4.
```

**Pass marks, fixed in advance (judgement)**

| Test | Pass | What it shows [CALC] |
|---|---|---|
| Our app, 24 changed | 21 or more | True rate at least 67.6% (exact 95% interval) |
| Our app, 24 unchanged | 1 false alarm or none | True rate below 18.3% |
| A against B, and A against C | Sign-flip p < .05 for each, after Holm | The system adds something |
| Setup E, 8 papers with deleted links | 0 say "current" | Allows up to 36.9%, so a check, not proof |

**Fail rules.** If A does not beat C, stop saying the ledger improves answers. If A loses to B, say so and lead with recall. If false alarms reach 3 of 24, turn off automatic warnings.

### Gaps
- Our ledger must be built by the normal pipeline **before** papers are drawn. If anyone adds a sampled chain by hand, the test is void.

## Ready-to-use protocol 2: 24 students

### Takeaway
The deck's test, "most of 24 students state result and next step correctly", is too weak. "Most" means 13, and a card that only half of students understand would pass 42% of the time. **Require 18 of 24, and test separately against a plain page.**

### Inferences
**What a pass mark means** [CALC]

| Pass mark | 95% interval | Passes if true rate is 50% | 70% | 80% | 90% |
|---|---|---|---|---|---|
| 13 of 24 ("most") | 33% to 74% | **42%** | 97% | 99.9% | 100% |
| **18 of 24** | **53% to 90%** | **1%** | 39% | 81% | 99% |
| 20 of 24 | 63% to 95% | 0.1% | 11% | 46% | 92% |

18 is the smallest score whose interval stays above 50%.

**Two questions, two designs.** Do not mix them.

- **Study 1: is our card clear?** Every student sees one notice in our card and another in a **well-written plain page with the same facts**. This isolates presentation.
- **Study 2: do people using a chatbot notice the paper is old?** Use separate groups. A crossover is unsafe here: once our app says "replaced", students will suspect the next paper too.

**Study 1 schedule (6 students each, random allocation)**

| Group | First | Second |
|---|---|---|
| 1 | Card, notice X | Plain page, notice Y |
| 2 | Plain page, notice X | Card, notice Y |
| 3 | Card, notice Y | Plain page, notice X |
| 4 | Plain page, notice Y | Card, notice X |

Both notices need a changed date and one unsettled condition, matched for length. X can be the DU case; Y can be invented but realistic.

**Steps (about 15 minutes)**
1. Consent, invented personal facts, no names. Ask the faculty mentor about approval.
2. Give the notice situation, then the screen on a phone for up to 3 minutes. It stays visible.
3. Ask, in the student's own words and preferred language:
   - Q1 "What result do you get?" (DU key: 50% or 100%, depending on department)
   - Q2 "What will you do next, and by when?"
   - Q3 "What is not settled yet?"
   - Q4 "What date was on the old paper, and does it still apply?"
   - Q5 "How sure are you, 0 to 100?"
4. Repeat with the second notice, then ask about liking.
5. Two days later, ask Q1 and Q2 by message.
6. Tell everyone the real, current facts.

**Scoring sheet**

```
student_id, group, order, notice, format, language, phone_type, seconds
Q1_right(0/1)  Q2_action_right(0/1)  Q2_date_right(0/1)  Q3_condition_named(0/1)
Q4_old_date_rejected(0/1)  Q5_confidence  picked_one_branch_as_certain(0/1)
liking_1to5, delayed_Q1, delayed_Q2, scorer_1, scorer_2
MAIN = Q1 AND Q2_action AND Q2_date
```

**Gates**
- **Gate A, clear enough:** 18 or more of 24 correct on MAIN with our card.
- **Gate B, better than plain text:** paired exact McNemar, p < .05. Needs, for example, 6 students right only with our card and none only with the plain page.
- **Safety:** at most 2 students treat one branch as certain.

Results cover these two notices only, and 24 classmates do not represent India.

Passing Gate A says nothing about beating ChatGPT. Gate B is likely to miss modest gains: power is 43% if 30% do better only with our card and 5% only with the plain page, and 23% at 30% against 10% [CALC].

**Study 2 size** [CALC, Fisher's exact test, students per group]

| Chatbot against ours | 12 | 24 | 40 | 60 |
|---|---|---|---|---|
| 40% against 80% | 39% | 76% | 95% | 99% |
| 50% against 80% | 21% | 49% | 75% | 91% |

So 24 students in total (12 a group) cannot settle Study 2. Use 40 per group, or call it a pilot.

**Before both:** try the card with 5 students to find bad wording.


## Design decisions for UnfoldIt (a)

### Takeaway
Eight decisions, strongest evidence first.

### Inferences
1. **Show coverage, not "current".** Any unread notice means "Not fully checked" (B3).
2. **Two labelled branches, no range, no average, no confidence meter** (A3).
3. **New date large. Old date once, tagged "Replaced on 27 Nov".** Words carry the meaning; strike-through is optional (A4).
4. **State the reason for the change** and the issuing notice (A4).
5. **Recall repeats** until opened, and again before the new deadline (A4).
6. **Calculated date strip only. No metaphor or generated picture on result screens** (A5).
7. **Source line one tap from every fact** (A1).
8. **Audio always with visible words** (A6).

**Stop saying:** "labels are understood better than text", "0 of 9 shows chatbots miss updates", "87% power with 24 papers".

## New ideas, with prior art and likely failure (b)

### Takeaway
The false-reassurance measure is the strongest original piece, because it tests our own weakness.

### Inferences

| Idea | How it works | Closest prior art | Why it may fail |
|---|---|---|---|
| **False-reassurance rate** | Delete known links from our ledger and count how often the app still says "current". Publish it beside accuracy | Damaged-record test in [2611.01311](https://arxiv.org/pdf/2611.01311) | If code sets the status correctly, the rate is trivially zero for unread items. The real danger is notices never listed |
| **UploadStale: a small public benchmark** | 48 real notices, half unchanged, with lookalikes and a no-hint prompt. Score unprompted noticing | [TIDE](https://arxiv.org/pdf/2608.08512), [PCBench](https://arxiv.org/html/2505.23715v2) | Notices go stale and leak into search. Keep dated copies and refresh |
| **Prompted-minus-unprompted gap** | Report each tool's plain and strong scores as one "you had to know to ask" number | PCBench's paired rates | A vendor default change could close it |
| **Answer that closes itself** | The two branches stay open until one student confirms the department's reply; then holders in that department see one result | Shared replies in our own notes | A wrong reply spreads fast. Needs proof and human approval |

## Runnable experiments (c)

### Takeaway
Run them in this order. The first two take days, not weeks.

### Inferences
1. **Old-date display.** 60 students, 3 random groups of 20: strike-through, "Replaced" tag, or new date only. Ask the valid date after 10 seconds and again two days later. **Pass:** the tag group has at least 18 of 20 right at both times, and at most 1 of 20 gives the old date. This picks a safe default; it cannot rank close designs.
2. **Deleted-link safety test.** 24 known chains, our app, 8 random links deleted, 3 different seeds. **Pass:** no "current" status on any affected paper. **Fail:** any single case blocks release.
3. **Benchmark pilot.** 12 papers (6 changed, 6 unchanged) x setups A, B, C = 36 runs, to test the key and sheet. **Pass:** scorers agree on 90% or more of main scores. Claim no win from it.

## Not verified (d)

### Gaps
- Items marked [ABSTRACT] or [SNIPPET] were not read in full. Open them before quoting a number on a slide.
- Most benchmark papers are 2026 preprints without confirmed peer review, and their models may already be replaced.
- Simulations assume independent errors between tools. Real errors may be linked, because hard papers are hard for everyone.
- Pass marks and the two-repeat recall rule are judgement.

**Consensus searches behind these notes:** [corrections](https://consensus.app/quick/?q=does+repeating+the+misinformation+in+a+correction+backfire%2C+familiarity+and+continued+influence&utm_source=claude_desktop), [uncertainty](https://consensus.app/quick/?q=communicating+uncertainty+effect+on+trust%3A+numeric+range+versus+verbal+uncertainty+versus+point+estimate+experiment&utm_source=claude_desktop), [pictures](https://consensus.app/quick/?q=decorative+pictures+seductive+details+visual+metaphor+infographic+comprehension+recall+meta-analysis&utm_source=claude_desktop), [conditional rules](https://consensus.app/quick/?q=complex+contingencies+conditional+rules%3A+prose+versus+table+versus+flowchart+%28algorithm%29+versus+if-then+list+comprehension+accuracy+experiment&utm_source=claude_desktop), [low literacy](https://consensus.app/quick/?q=low-literate+users+India+audio+plus+text+interface+comprehension+mobile+phone+Hindi+spoken+text+multimedia&utm_source=claude_desktop), [AI judges](https://consensus.app/quick/?q=LLM-as-a-judge+self-preference+bias+evaluator+recognizes+and+favors+own+generations+agreement+with+human+annotators&utm_source=claude_desktop).
