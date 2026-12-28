# What makes people complete the next step, and how to time and order prompts

Checked 28 December 2026. Adds to `automation.md`, `eligibility_and_burden.md` and `who_replies_and_routing.md`; only new, corrected or contradicting points are given in full.

**Labels.** [READ] = relevant full-text parts read. [TOOL] = full text read through an extraction tool. [ABSTRACT] = abstract only, so no check of tables or limits. [NOTE] = read earlier, in `eligibility_and_burden.md`. "C" links are Consensus records. "Inference" and "design" are ours. pp = percentage points.

**Six points that matter most**
1. **"The date moved, so your reminders moved" may make people later.** In Pakistan, tax filers used 88% of each extension, and fewer met even the final date. Move the legal date; keep the user's own planned day.
2. **7/3/1 days is a tested bundle; the individual days are not proven, and "day 0" was not in that trial.** For paperwork, start from the *latest safe start*, not from 7 days.
3. **The one large Indian reminder trial we found was disappointing for texts alone.** Texts were selected only in combination with other measures, chiefly local "information hubs".
4. **Help beats information on average, but light "help" can do nothing.** An online eligibility simulator, the closest thing to our app, did not raise take-up in France.
5. **"Show only one next step" has no direct field proof.** In the nearest large trial, two actions slightly beat one.
6. **For DU, a student who has decided to withdraw should not wait for the department's reply.** Acting on 18 December is at least as good as later in both cases. The question changes the amount, not the action.

---

## 1. Information, help, or automatic completion?

### Takeaway
Removing work raises final receipt more than informing (about 8.3 against 3.4 pp on average). But trials disagree, and applications rise about twice as much as receipt. The app can truthfully offer preparation and tracking, not "help" of the kind that produced the famous results.

### Cited Findings

**Trials the project already quotes** (details in the earlier note)

| Trial | Information only | Human help | Automatic |
|---|---|---|---|
| SNAP, US elderly, about 30,000 [NOTE] ([paper](https://www.ipr.northwestern.edu/documents/working-papers/2018/wp-18-03.pdf)) | 6% to 11% enrolled | 18% | none |
| FAFSA, H&R Block [NOTE] ([review](https://ies.ed.gov/ncee/wwc/Docs/QuickReview/fafsa_060110.pdf)) | No significant effect | About 40% to 55% filed | none |
| Delhi widow pension, 1,257 women [NOTE] ([J-PAL](https://www.povertyactionlab.org/print/pdf/node/2086?lang=en)) | Applications up only for literate women | +6.2 pp; +10.6 pp with accompaniment, from 15% | none |

For Delhi, quote the enrolment result too: J-PAL reports no noticeable difference between information and help at final *enrolment*.

**New: pooled evidence**
- Meta-analysis, 51 field experiments, 187 effects. Cutting compliance work raised actual take-up **8.31 pp**; cutting learning work **3.39 pp**. Effects on *applications* were about twice those on *receipt*. [ABSTRACT, peer-reviewed; full text blocked, so publication-bias handling unchecked] — [Bendtsen 2026, C](https://consensus.app/papers/details/w:a1700c6f-b3b5-48f4-afc0-80a2abe3013e/?utm_source=claude_desktop)
- Another review (35 studies, 93 interventions) refused to pool because results varied so much. Most studies were on US programmes. [ABSTRACT] — [Daigneault 2025, C](https://consensus.app/papers/details/w:d6c0985b-14ba-42f8-bf7b-1045fc77ec9b/?utm_source=claude_desktop)

**New: digital information**
- France, two nationwide experiments with job seekers. A meeting with social services raised new benefit take-up by **29%**. **An online simulator giving personalised eligibility did not raise it.** Those who would gain most were least likely to attend. [ABSTRACT; sample size not seen] — [Castell et al. 2025, AEJ: Policy](https://www.aeaweb.org/doi/10.1257/pol.20220786); [C](https://consensus.app/papers/details/w:2b5ea327-85f3-4e77-b08a-e1811a59962f/?utm_source=claude_desktop)
- 12 randomised experiments in eight countries on informing students at transitions: average about 1 pp, median near zero. [ABSTRACT, single-author repository paper] — [Keller 2026, C](https://consensus.app/papers/details/w:c2330016-516b-4bb6-ab45-a180b6291ad0/?utm_source=claude_desktop)

**New: when help fails**
- California, 542,804 low-income households, four trials. Light messages added 0.14 to 2 pp. In Study 4 (n = 55,838), only **0.62%** replied "yes" to an offered call. Staff spoke to **8.8%** of the 12,171 households phoned. Neither form of offered help significantly raised submissions over a text with a phone number (+0.07 pp, P = 0.64; +0.11 pp, P = 0.37). Cost per extra return: $1,062 against $142. [READ, peer-reviewed] — [Linos et al. 2025, PNAS](https://pmc.ncbi.nlm.nih.gov/articles/PMC12452829/); [C](https://consensus.app/papers/details/w:7a579d55-6717-4b3b-ad60-64a9a8baa868/?utm_source=claude_desktop)
- China, about 23,000 taxpayers: raising awareness added 2.19 pp. Cost-reducing messages had limited or *negative* effects. [ABSTRACT] — [Wei et al. 2026, C](https://consensus.app/papers/details/w:a81f992d-2995-49d7-abb8-aa3e8b3e4970/?utm_source=claude_desktop)
- Spain, 400 neighbourhoods: outreach raised applications but not, substantially, approvals. [ABSTRACT] — [Domenella 2026, C](https://consensus.app/papers/details/w:4805b144-adb5-4d83-b166-43f9c55703d7/?utm_source=claude_desktop)

**New: automatic completion**
- Massachusetts health insurance: ending auto-enrolment, which added one small step, cut enrolment by **33%**. [READ in part, peer-reviewed; natural experiment] — [Shepard and Wagner 2025, AER](https://mshepard32.github.io/website/EconJournals/ShepardWagner_AER2025_DoOrdealsWorkForSelectionMarkets.pdf)

**National-scale nulls**
- US student-aid campaigns, over 800,000 students: no effect on aid or enrolment. Framing, delivery, timing and access to advisers made no difference. [ABSTRACT, upgraded from snippet] — [Bird et al. 2021, C](https://consensus.app/papers/details/w:b082f552-7b2a-4721-a04a-b57db56aaea1/?utm_source=claude_desktop)

### Inferences

| Part of "help" | Who can deliver it |
|---|---|
| Find the live version, date, amount | App |
| List and check documents, pre-fill a draft | App prepares; user checks |
| Put the ready item inside the reminder | App |
| Track replies and missing papers | App |
| Sit with someone who cannot read or type the form | **Human** (Delhi, SNAP) |
| Go to the office, handle a refusal | **Human** (Delhi) |
| Approve, enrol by default, waive a step | **Issuer only** |

- Do not attach "18%" or "+15.7 points" to UnfoldIt. Those came from people, by phone or in person.
- Safe claim: "Reducing the work helps more than telling people. We reduce the work we can."

### Gaps
- No trial was found of an app or LLM that helps complete an administrative step in India.

---

## 2. Reminders: how many, when, and is 7/3/1/0 supported?

### Takeaway
Reminders help a little: expect 1 to 3 pp at scale, not 9. The 7/3/1 bundle has one good trial for *attending an event*. No study shows it is best, and none tests it for multi-step paperwork.

### Cited Findings

**Realistic size and publication bias**
- 126 trials by two US nudge units, 23 million people: **1.4 pp** average. Journal papers: 8.7 pp. Selective publication explains about 70% of the gap. [ABSTRACT, peer-reviewed] — [DellaVigna and Linos 2022, C](https://consensus.app/papers/details/w:5eec9dba-ae8a-4326-ae0b-b2e649b4f0c4/?utm_source=claude_desktop)
- After bias correction, the "decision assistance" class of nudges falls from d = 0.22 to **0.01** (95% interval 0.00 to 0.07). **Careful: in that paper "assistance" means [reminders and commitment devices](https://pmc.ncbi.nlm.nih.gov/articles/PMC8740589/), not human help with a form.** Results vary widely, so some reminders may still work. [READ, short letter] — [Maier et al. 2022, PNAS](https://pmc.ncbi.nlm.nih.gov/articles/PMC9351501/)
- Tax: simple reminders add 2.7 pp to a baseline near 25%. [ABSTRACT, meta-analysis] — [Antinyan and Asatryan 2024, C](https://consensus.app/papers/details/w:469530dd-5eea-4ddf-9465-1e3c0f25b763/?utm_source=claude_desktop)

**India**
- **Haryana child immunisation.** Texts plus voice calls (sent also for parents who cannot read), crossed with incentives and local ambassadors, 75 combinations, 915 villages with all three. The authors say texts, "promoted widely in India", "seem disappointing". **Reminders were not selected on their own, only in combinations.** The most cost-effective policy was information hubs plus texts, without incentives: +9.1% immunisations per dollar. [READ in part, preprint] — [Banerjee et al., arXiv 2104.09645](https://arxiv.org/pdf/2104.09645)
- Nearby, Indonesia: WhatsApp reminder against email, 24,887 taxpayers, **+3.3 pp** on 37.7%. Only 44.2% of those sent a WhatsApp received and read it. [ABSTRACT] — [Widianto 2025, C](https://consensus.app/papers/details/w:84326c38-8e82-48c2-af57-33f66739e45e/?utm_source=claude_desktop)

**Timing and number**

| Study | Design | Result | Bearing on 7/3/1/0 |
|---|---|---|---|
| [Santa Clara courts](https://arxiv.org/pdf/2306.12389), 5,709 people [READ] | Trial. Texts at **7, 3 and 1 days** against none | Warrants 12.1% to **9.7%** (−2.5 pp, CI 0.9 to 4.1) | **Direct support for the bundle.** Authors: optimal timing and frequency "is unclear" |
| [Shasta courts](https://bpb-us-e2.wpmucdn.com/faculty.sites.uci.edu/dist/9/540/files/2022/09/Shasta_County-4.pdf) [READ in part, 2022 draft] | Trial. Courts gave three days' notice | Housed: −5.3 pp, borderline (n = 1,096). Unhoused: none (n = 363, underpowered) | Short notice may still help some |
| [AuTOMATIC, Australia](https://pmc.ncbi.nlm.nih.gov/articles/PMC12958076/), 9,993 parents [READ in part] | Trial. One text 14 days before, on the day, or 7 days after | Pooled odds ratio 1.29; **no clear timing difference** | No magic day |
| [Buenos Aires WhatsApp](https://consensus.app/papers/details/w:482c5d48-5023-44df-8e21-5d6fa92c0439/?utm_source=claude_desktop), 475,214 [ABSTRACT, preprint, observational] | 72 h + 24 h, 72 h, 24 h, none | No-shows: 24 h −8.2 pp; both −7.1; 72 h alone −3.2 | Day before matters most; early one mainly raised cancellations |
| [Robotham review](https://pmc.ncbi.nlm.nih.gov/articles/PMC5093388/), 26 papers [READ] | Compares different studies | Attendance +25% with several (5 studies), +6% with one (8). **No difference for no-shows** | Weak support for several |
| [Overdue property tax, China](https://consensus.app/papers/details/w:1f7bc82a-66e4-4c26-84d5-20086a7c999c/?utm_source=claude_desktop) [ABSTRACT] | Trial | Weekly beat once; **twice weekly was worse than weekly** | More is not better |
| [US student loans](https://pmc.ncbi.nlm.nih.gov/articles/PMC11789030/), 12.8 million [READ] | Trial | One follow-up email: delinquency −0.57 pp | One follow-up helps slightly |

**Paperwork needs slack, not only a last-day buzz**
- San Francisco food aid, 39,360 cases, interview dates assigned at random. **Each day later cut success by 0.38 pp** (CI 0.31 to 0.44): 10.6 pp from first to last slot, a 22% fall. Late slots left less time to fix a missed interview. [READ in part, peer-reviewed later] — [Homonoff and Somerville](https://migration.nyu.edu/files/faculty/publications/Homonoff%20%26%20Somerville%20%282020%29_0.pdf)

**Planning prompts**
- Indonesia, 11.2 million e-filers. The best email let people **choose a filing date** and reminded them **2 days before and on that date**. Against no email: early filing +2.1 pp (from 30.4%), overall filing +1.2 pp (from 57.3%). Adding a guidance message *weakened* it. [READ, published by the trial's own designers] — [BIT and DJP](https://www.bi.team/wp-content/uploads/2018/10/Report_Indonesia_EarlyFiling-3.pdf)
- Dutch census, 28,557 and 19,733 farms: a non-binding earlier target date moved 4 to 5 pp to earlier submission; a self-chosen date 3 pp. **A document checklist did not change timing.** [ABSTRACT] — [Dirkmaat 2023, C](https://consensus.app/papers/details/w:b068de2e-5182-4952-8f15-aad05390a11e/?utm_source=claude_desktop)
- If-then plans: d = 0.27 to 0.66 across 642 tests, larger when motivation is high [ABSTRACT] — [Sheeran 2024, C](https://consensus.app/papers/details/w:57e9dd59-a540-44e6-b1e8-0b8284c6ad06/?utm_source=claude_desktop). Against: a tight zero for gym plans, n = 877 [ABSTRACT] — [Carrera 2018, C](https://consensus.app/papers/details/w:b1d4db76-d289-453b-81c2-72b0ab90b0b2/?utm_source=claude_desktop); a scheduling prompt in an online course, n = 18,043, had no early effect and weak negative later ones [ABSTRACT] — [Baker 2016, C](https://consensus.app/papers/details/w:2e79acec-de71-478f-90f5-c7b1e488b116/?utm_source=claude_desktop)

**Content**
- Speeding fines, 80,000 notices: stressing only the deadline did nothing. Stressing the late penalty worked; both together worked best. [ABSTRACT] — [Dušek 2022, C](https://consensus.app/papers/details/w:fd6ab366-2f89-4eac-81da-8d4226b4ab99/?utm_source=claude_desktop)
- Personalised against plain texts for returning questionnaires: odds ratio 1.22 (0.95 to 1.59), not significant. [ABSTRACT] — [Doherty 2025, C](https://consensus.app/papers/details/w:ba7a36f7-99e2-4f2c-8ea5-6780b59d5fc7/?utm_source=claude_desktop)

### Inferences
**Verdict on the deck's ladder**

| Rung | Verdict |
|---|---|
| 7 days, "papers missing" | Tested only as part of a bundle. Often *too late* if an office must sign |
| 3 days | Same. Weak alone in Buenos Aires |
| 1 day | Best supported single rung |
| Day 0 | Not in Santa Clara. Used in Indonesia on a *self-chosen* date. For office work it may be too late |
| Day after | Late reminders can work where late action is allowed |

- **The ladder breaks on our own case.** The 15 December notice came 5 days before its date. The 7-day rung (13 December) falls before the notice existed.
- Honest line: "7, 3 and 1 day reminders worked as a set in one US court trial. We start earlier when an office must act."

### Gaps
- No Indian trial of student, fee or scholarship deadline reminders was found.
- No study compares 7/3/1 with other ladders for one task.

---

## 3. When the date changes

### Takeaway
Extensions delay action and may lower final compliance. Updating does not by itself destroy trust; being wrong does more damage. No direct study of corrected administrative dates was found.

### Cited Findings
- **Pakistan tax returns, 2007 to 2017.** Extensions averaged 23.09 days. Individuals filed 20.24 days later (**88%**), unincorporated businesses 16.21 (70%). Compliance with the *final* date fell 4.5 and 1.1 pp. Extensions brought no new filers. Filing by the original date fell from about 80% to under 20% as people came to expect extensions. [READ in part; single-author 2020 working paper, not randomised; companies as comparison] — [Chattha, Oxford CSAE](https://ora.ox.ac.uk/objects/uuid:532cac0c-46c2-4020-9265-4c1b267d0b99/files/sx920fx32h)
- New Zealand charity survey, about 1,065 letters per arm: replies 6.59% with one week, **5.53% with one month**, 8.32% with no date. The three arms differ (p = 0.038). Week against month is a 1-point gap, significant in the authors' regression. [READ] — [Knowles et al.](https://mpra.ub.uni-muenchen.de/109501/1/MPRA_paper_109501.pdf)
- That paper reports an earlier study where 2 days against 21 raised completion from 42% to 59%, and **reminders added 31 pp under the long deadline, 15 under the short one**. [Secondary: Taubinsky 2014 not opened]
- **Counter-evidence:** a 2026 replication found evenly spaced deadlines made almost no difference to performance. [ABSTRACT] — [Hyndman, C](https://consensus.app/papers/details/w:dfb22a9c-bd80-4907-964c-7f34f1d8523d/?utm_source=claude_desktop)
- Weather forecasts (experiments on simulated decisions): inconsistency lowered trust, but inaccuracy usually lowered it more [ABSTRACT] — [Burgeno 2020, C](https://consensus.app/papers/details/w:783b7a0c-2e15-4ba5-b941-9e4c939a2fd9/?utm_source=claude_desktop). A later study found inconsistency *raised* trust [ABSTRACT] — [Burgeno 2023, C](https://consensus.app/papers/details/w:35e893f2-6b6b-4bd1-af11-86b62ae274f6/?utm_source=claude_desktop)
- Saying in advance that a finding is uncertain protected trust when it changed (N = 800, convenience sample). [ABSTRACT] — [Dries 2024, C](https://consensus.app/papers/details/w:416f0ac8-6fc7-4eb0-8685-7002fe051a3f/?utm_source=claude_desktop)
- 32 studies, N = 6,527: correction does not fully erase the old information (r = −0.05). It works better when coherent and from the original source; worse after a delay or many repeats of the old version. [ABSTRACT; misinformation, not notices] — [Walter and Tukachinsky 2019, C](https://consensus.app/papers/details/w:a733605b-ff5c-458a-bf51-b7e45254cba5/?utm_source=claude_desktop)

### Inferences
- **Contradiction with the deck.** `notice.replaced -> move reminders` would shift the plan with the date. That copies the behaviour seen in Pakistan. Separate three dates: `hard_deadline`, `latest_safe_start`, `planned_action_date`. An extension moves the first two only.
- Never say "DU usually extends". Expecting extensions is the learned habit that hurt filers.
- Show the issuer's own new notice, old and new date together, quickly, and once per version.
- First-scan wording: "Live as of 18 December. This date has changed twice before."

**Change message (design)**
> **Last date changed: 10 Dec to 20 Dec, for "few departments".** Not confirmed for Physics.
> Your plan stays: ask the department head today.
> **[Keep plan] [Choose another day] [My department is covered]**

### Gaps
- No evidence was found on what students do after a WhatsApp forward contradicts a notice.

---

## 4. Interrupting people

### Takeaway
Reminders have a real cost, and current LLMs interrupt too readily. Code should decide when to notify, from dates and state. The LLM should not hold that decision.

### Cited Findings
- Charity field experiment: reminders raised donations and also substantially raised unsubscribing. Estimated welfare loss for non-givers: $2.35 per reminder. [ABSTRACT] — [Damgaard and Gravert 2017, C](https://consensus.app/papers/details/w:928eaf8a-5d16-47c4-9a54-28e10e841361/?utm_source=claude_desktop)
- Retail app, 17,500 users, five frequencies, seven weeks: more non-personal pushes, more uninstalls and fewer direct opens. [ABSTRACT] — [Wohllebe 2021, C](https://consensus.app/papers/details/w:4748c80b-25e5-4987-b4a7-851009bb5336/?utm_source=claude_desktop)
- **Counter:** a health app's daily notification made opening within an hour 3.5 times as likely, with no difference in time to disengagement. [ABSTRACT; 350 in the main trial] — [Bell 2023, C](https://consensus.app/papers/details/w:577b3a74-2d82-4031-916c-03c792445c48/?utm_source=claude_desktop)
- Clever timing is unproven. Sensor-timed pushes were no better than daily ones (n = 77) [ABSTRACT] — [Morrison 2017, C](https://consensus.app/papers/details/w:5c2b0b44-39c7-4b2d-b1b2-2862840652bb/?utm_source=claude_desktop). In a Chinese quasi-experiment, a push at the moment the screen turned on cut same-day logins about 16%; a 1 to 6 minute delay did best [ABSTRACT, preprint] — [Li 2026, C](https://consensus.app/papers/details/w:bc3ae6d3-f207-4671-82cf-442a432a9c44/?utm_source=claude_desktop)
- Remindees did more reminded actions but fewer *unreminded* ones; that harm persisted after reminders stopped (lab game, n = 1,542). [ABSTRACT] — [Koch 2024, C](https://consensus.app/papers/details/w:dc21cfbc-5b83-446b-9e47-fc2f43e1adb2/?utm_source=claude_desktop)
- In Santa Clara 107 of 2,898 opted out; **57 of them because the number was wrong**. [READ]

**Proactive LLM agents**

| Benchmark | Task | Best general LLM | Note |
|---|---|---|---|
| [ProAgentBench](https://arxiv.org/html/2602.04482v1), 28,528 events, 500+ hours, mostly students [TOOL, preprint] | "Is help needed now?" | 64.4% accuracy; F1 up to 71.3% | GPT-4o-mini: recall 96%, precision 53% |
| [PRISM](https://arxiv.org/html/2602.01532v1), 233 test clips [TOOL; accepted at ICLR 2026 per search listing] | Accept or reject a proactive offer | DeepSeek-R1: precision 72.4%, F1 83.3%. PRISM: 77.1%, 86.6% | Scored by an LLM judge (kappa 0.71 with people) |

- PRISM's "false alarm" column equals 1 minus precision. It is not a rate over quiet moments.
- PRISM's rule: speak if P(accept) ≥ C_FA / (C_FA + P(need) × C_FN), where C_FA is the cost of a false alarm and C_FN of a miss. Its appendix gives a different formula, so do not copy it blindly.

### Inferences
- With balanced classes, always interrupting scores F1 of about 67%. Most ProAgentBench results sit close to that, so these models have barely learned *when*.
- Tiered rule, costs as policy: money or a closing right, notify even if only 10% likely to matter (cost ratio 1 to 9). Convenience items go to a digest. A new version that changes nothing for this user goes to the ledger, silently.

### Gaps
- No measured notification tolerance for Indian students was found. These benchmarks watch computer screens, not deadlines.

---

## 5. Ordering the steps

### Takeaway
No trial supplies a best ordering. Use standard scheduling: dependencies, then a backward pass from the last usable office day, then a dominance test. Use minimax regret only when no option dominates.

### Cited Findings
- **One step or two?** US loans, 12.8 million borrowers. Emails naming two actions, repeated, beat one action per email: +0.40 pp plan applications, −0.05 pp delinquency (P = 0.058), nothing on payments. Authors warn against oversimplifying. The order of the two actions was not randomised. [READ] — [Kuan et al. 2025, PNAS](https://pmc.ncbi.nlm.nih.gov/articles/PMC11789030/); [C](https://consensus.app/papers/details/w:f6fff442-23a5-40c8-870d-37c21fecc808/?utm_source=claude_desktop)
- Delhi migrants told of several schemes tried fewer than those told of one [NOTE] — [CEGA](https://cega.berkeley.edu/collection/government-scheme-overload-take-up-and-targeting-in-a-multi-scheme-context-2/). Those were alternatives to choose from, not steps in one task.
- Choice overload grows with difficulty, complexity and unsure preferences (99 observations, N = 7,202). [ABSTRACT] — [Chernev 2014, C](https://consensus.app/papers/details/w:7dc60da1-d6aa-47bf-9195-013959390c46/?utm_source=claude_desktop)
- Seeing options side by side led to better choices than one at a time (lab). [ABSTRACT] — [Basu 2017, C](https://consensus.app/papers/details/w:048cf08d-e23f-44e5-ac69-5bcef06e2225/?utm_source=claude_desktop)

### Inferences
- **Steps:** highlight one action, keep the short list visible. **Alternatives (50% or 100%):** show both side by side. This is a design choice, not a finding. The loan trial also differs in repetition, so it does not prove lists are better.

**DU refund table.** Assumes the [refund rule](https://www.drbrambedkarcollege.ac.in/uploads/focus/Rules_for_Refund_of_Fees.pdf) follows the extended date, that "15 days after" excludes the last date itself, and that department-head approval is in hand.

| Withdraw on | Department not extended | Extended |
|---|---|---|
| Up to 10 Dec | 100% | 100% |
| 11 to 20 Dec | 50% | 100% |
| 21 to 25 Dec | 50% | 50% |
| 26 Dec to 4 Jan | **0%** | 50% |
| After 4 Jan | 0% | 0% |

- **Decided to withdraw:** earlier is never worse in either column. That is *dominance*; no regret sum is needed. Do not wait for a reply.
- **Not decided:** the possible extra 50% matters only between 11 and 20 December. After that the question can no longer raise the refund to 100%, though between 26 December and 4 January it decides 50% or 0%.
- **Contradiction with slide 5.** "Confirm department, approve question" comes before "get department approval". A decided student should ask for approval *first*, or ask both in one visit. The email's follow-up after 5 working days would come on 22 December, after the 20 December date.

**Algorithm**

```
Step  = {id, action, owner, prereqs[], wait_days, irreversible,
         depends_on_fact, source_line, done_proof}
Dates = {hard_deadline, latest_safe_start, planned_action_date, version}

PLAN(case, today):
  D = last day the office works on or before hard_deadline
  sort steps by prereqs; on a cycle: stop, ask a person
  for step in reverse order:
     finish = min(start of each follower), or D
     latest_start = finish minus wait_days (office days, cautious value)
  slack = office days from today to latest_start
  if slack < 0: status = "may be too late"; show fallback date and result

  ready = steps with all prereqs done
  CHOOSE between alternatives:
     states = unresolved facts, e.g. {extended, not extended}
     drop any act worse or equal in all states, and worse in one
     if one act remains: recommend it
     elif user goal unknown: ask the goal; do not advise
     else show each result; suggest the lowest maximum regret, labelled
          "safer choice", never as a probability
  never start an irreversible step until the user picks that path
  order ready: least slack, then unlocks most steps, then quickest

ASK_ISSUER only if some answer changes the action, OR changes an amount
  the user wants to claim. Recheck daily. Never block a dominant act.
```

**Worked example** (assumes department-head approval takes 3 office days; holidays other than 25 December ignored)

| Notice | Last date | Last office day | Latest safe start | 3-day reminder |
|---|---|---|---|---|
| 27 Nov | Thu 10 Dec | 10 Dec | **Mon 7 Dec** | 7 Dec, no margin |
| 15 Dec | Sun 20 Dec | Fri 18 Dec | **Tue 15 Dec, the day it appeared** | Thu 17 Dec, **2 days late** |
| 50% window | Fri 25 Dec | Thu 24 Dec | **Mon 21 Dec** | Tue 22 Dec, **1 day late** |

**Reminder schedule**

```
on confirm:  "Which day will you do this?" default = halfway between
             today and latest_safe_start; same day if slack is 0
R1 at planned_action_date (morning): the ready item, nothing else
R2 at latest_safe_start: "Last safe day to start" and what is lost
R3 one day before D: amount, consequence, source line
R4 day after: "Done or missed?" plus what still applies
merge rungs under 24 h apart; at most 4 per deadline
stop: done / receipt / stopped / two ignored (try one other channel)
date EARLIER: alert now; recompute all
date LATER, applies: move hard_deadline and latest_safe_start;
             keep planned_action_date; one message
             if planned_action_date passed: propose today or tomorrow
date LATER, scope unclear: change nothing; say so
```

### Gaps
- Office waiting times are guesses. Collect them as a field on each closed step.

---

## 6. Asking the issuer

### Takeaway
New Indian evidence is for complaints, not questions: Mumbai's water office addressed 44%. No Indian study of colleges answering students was found.

### Cited Findings
- **Mumbai water complaints, about 20,000, 2016 to 2018: 44% addressed.** What the complaint was about explained more than who sent it. [ABSTRACT] — [Kumar 2024, C](https://consensus.app/papers/details/w:87d94a81-e120-4278-9b2d-1e6ba2cc0764/?utm_source=claude_desktop)
- Delhi: politicians responded to complaints brought through personal connections, not to rises in online complaints. [ABSTRACT] — [O'Brochta 2022, C](https://consensus.app/papers/details/w:c6abeb91-731d-4537-a6f8-416417015ec5/?utm_source=claude_desktop)
- US cities over 50,000 people: 54% answered email, 38% Twitter; most replies came the same business day. [ABSTRACT] — [Epstein 2021, C](https://consensus.app/papers/details/w:fa901fe8-99eb-461a-a03a-7b1f570245a8/?utm_source=claude_desktop)
- China, 949 provincial agencies: citing legal pressure raised timely, complete replies, more than informal norms did. [ABSTRACT] — [Yang 2025, C](https://consensus.app/papers/details/w:5df680e9-4366-4ae4-b389-a96c2f39801c/?utm_source=claude_desktop). It agrees with the English parish trial in `who_replies_and_routing.md`.
- **Counter:** among Florida's 67 election offices, formal wording barely mattered. [ABSTRACT] — [Baringer 2021, C](https://consensus.app/papers/details/w:fd3ef98b-ddac-4cc1-a062-0a5541bd525d/?utm_source=claude_desktop)

### Inferences
- If an office answers at all, it may answer fast. So a phone call or visit beats waiting when slack is under 3 office days. The fixed 5-day follow-up should become `min(5, half the remaining slack)`.
- One narrow question with an easy yes or no. Cite the rule only where a real duty exists.

### Gaps
- No effect size for follow-ups was found, again.

---

## 7. For the project

### Takeaway
Change the reminder engine from "days before the date" to "days before you can no longer start", and stop moving people's plans when a date moves later.

### Cited Findings
Evidence is in sections 1 to 6. This section adds no new facts.

### Inferences

**(a) Design decisions**

| Now | Change to |
|---|---|
| Fixed 7/3/1/0 | Planned day, latest safe start, 1 day before, day after |
| "Everything moves when a date changes" | "Your deadline is corrected. Your plan stays unless you change it" |
| Ask department, then seek approval | Seek approval first, or both together |
| Follow-up after 5 working days | Depends on remaining slack |
| Push says "Last day. Done?" | Name the loss and attach the ready item |
| LLM might decide to alert | Code alerts from dates and state only |
| Assume delivery | Ask for one tap; if none, try one other channel |

**(b) New ideas, with prior art and why each may fail**
1. **Plan lock.** An extension never moves the user's chosen day. *Prior art:* target dates (Dirkmaat), planning emails (Indonesia). None tested an extension. *May fail:* users may ignore a date they know is soft.
2. **Latest-safe-start engine with an honest "may be too late".** *Prior art:* critical path scheduling; calendar and task apps with lead times. *May fail:* waits are unknown, and cautious guesses create false alarms.
3. **Date-aware question gate.** The project already asks only if the answer matters. New: the answer expires, so the gate reruns daily and separates "changes the action" from "changes the amount". *Prior art:* value-of-information methods. *May fail:* it needs correct rules.
4. **Class representative as information hub.** Recall goes to holders *and* to one named relay, who shares the live link. *Prior art:* Haryana hubs, nominated by villagers; class WhatsApp groups. *May fail:* villages are not campuses, relays may add errors, and the trial does not isolate the hub-plus-text effect for our setting.
5. **Rejected: predict the next extension.** Three DU dates invite it. It would teach waiting, and one wrong prediction costs a student the fee.

**(c) Experiments, thresholds fixed now**

*Realistic reminder gains cannot be tested by this team.* Detecting Indonesia's 57.3% to 58.5% needs about 26,600 people per arm; the Santa Clara gain about 2,650 (our calculation, 80% power). Do not claim a completion effect.

| Test | Method | Pass | Fail means |
|---|---|---|---|
| **1. Replay** | 30 real notices with a last date and an office step. Two people list steps blind to the planner. Set waits first, then collect actual waits from students or offices. Compare the 7/3/1/0 ladder with ours | First "start" prompt early enough, *given actual waits*, in at least 27 of 30, **and** at least 6 more cases than the ladder, **and** no more messages on average | Keep the ladder; ask the user for the wait |
| **2. Changed-date message** | 182 students, 91 per arm (detects 50% against 70%). "Last date is now 20 Dec" against old and new date, scope and plan. Questions: does it cover you, what do you do, by when? | All three correct at least 15 points higher, 95% interval above 0 | Simplify; drop the format |
| **3. Plan lock** | 182 consenting volunteers, one real low-stakes form, date extended by a week. Randomise "reminders move" against "plan stays". Mentor approval; tell participants afterwards | Done by the original date at least 15 points higher, and final completion not more than 5 points lower | Move reminders as now |

Test 1 is partly circular if assumed waits are used for scoring; actual waits are what make it a test. Test 3 can catch only large effects, and its 5-point check is a guard, not proof of no harm.

### Gaps

**(d) Not verified**
- Abstract only: Bendtsen, Castell, Bird, DellaVigna, Dušek, Dirkmaat, Buenos Aires, Kumar, Yang, all notification field studies, all trust-after-change studies. Several publishers blocked access.
- Several US trials are on courts, tax and food aid. Being jailed is a stronger motive than a refund.
- The Pakistan result is one non-randomised working paper. It is the closest evidence, not proof for DU students.
- DU's approval time, office hours and holidays, and whether refunds truly follow the extended date.
- One Consensus query was run per topic (8 in total), so "none found" is weak evidence.
