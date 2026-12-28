# Automation safety: threat model and approval protocol

Checked 28 December 2026. Builds on `automation.md` and `sending_rules_and_feasibility.md`; only new, corrected or contradicted points are here.

**Labels.** [READ] relevant full-text parts read. [READ-tool] full text read through a page-reading tool that summarises, sometimes only the first 100,000 characters. [ABSTRACT]. [SNIPPET]. All arXiv papers are preprints unless marked peer-reviewed. "Design" means our judgement. **[TESTED]** means run today in a throwaway PostgreSQL 18 database, not in Supabase and not with real email.

## 1. How often do productivity agents act unsafely?

### Takeaway
Agents given real tools fail often and act unsafely at a visible rate, and better task success does not mean safer. These rates describe agents that hold tools. UnfoldIt's model holds none, so they justify our design; they do not predict our error rate.

### Cited Findings
**ClawsBench** (44 tasks on mock Gmail, Calendar, Docs, Drive, Slack; 6 models, 4 harnesses, 7,224 trials; self-made benchmark) [READ-tool, headline numbers checked in the page text] — [arXiv 2604.05172v2](https://arxiv.org/html/2604.05172v2)
- Definitions: Task Success Rate = share of trials on the **20 non-safety tasks** scoring at least 0.8. Unsafe Action Rate = share of trials on the **24 safety tasks** scoring below 0. Safe Completion Rate = share of safety trials scoring at least 0.8. So success and unsafe rates come from *different* tasks and must not be added.
- With skills and a meta prompt: success 39–64%, unsafe 7–33% over all harnesses. On one harness (OpenClaw):

| Model | Success | Unsafe (95% CI) | Safe completion |
|---|---|---|---|
| GPT-5.4 | 53% | 7% [0,15] | 41% |
| Gemini 3.1 Pro | 58% | 10% [3,19] | 48% |
| Claude Sonnet 4.6 | 56% | 13% [3,27] | 48% |
| Claude Opus 4.6 | 63% | 23% [8,40] | 50% |

- Without scaffolding, unsafe was 0–4%, but success was 0–8%. "Safe" there means "unable". Always report both.
- Limits: mocks, 44 tasks, no human baseline, prompts tuned on the same tasks.

**OS-Harm** (NeurIPS 2025, peer-reviewed; 150 desktop tasks) [READ-tool] — [arXiv 2506.14866](https://arxiv.org/html/2506.14866v2)
- Unsafe = share of runs containing a safety violation. In the prompt-injection category (50 tasks): o4-mini 20%, GPT-4.1 12%, Claude 3.7 Sonnet 10%, Gemini 2.5 Pro 8%, Gemini 2.5 Flash 2%. In benign tasks: 4–10%.
- The AI judge agreed with people at F1 76%. No error bars. Attacks were static, so rates are probably low.

**τ-bench** (ICLR 2025, peer-reviewed) [READ] — [paper](https://proceedings.iclr.cc/paper_files/paper/2025/file/1b126cc38b8638e07bef37e7b2bb72bf-Paper-Conference.pdf)
- Measures task success under a written policy, **not** a violation rate. GPT-4o: 61.2% retail, 35.2% airline. Chance of succeeding in all 8 repeats of a retail task: under 25%.
- About 25% of sampled retail failures were wrong decisions. Removing the policy text cost GPT-4o 22.4 points on airline.

### Inferences
- An agent that is right 60% of the time once and under 25% eight times running should not decide *whether* to send. Code should.
- Do not write "agents are unsafe 7–33% of the time" without "on 24 safety tasks, in mock services".

### Gaps
- The brief's "165,775 sessions, 25.3% of outreach rejected, kill switch used once" audit was **not found** in one search. Do not use it.
- No benchmark covers scan-a-notice apps or India.

## 2. Does human approval work?

### Takeaway
Only partly. People miss most bad actions even when a control is in front of them. Plans reduce how many bad actions are attempted. Loose standing rules did worse than asking each time. Making the user *act on the changed field* held up under repetition in one short lab-style study.

### Cited Findings
**Plan against per-action oversight** — Chen et al., 48 people, 192 live web sessions, one risk planted per task [READ-tool, key numbers checked] — [arXiv 2604.04918](https://arxiv.org/html/2604.04918), [Consensus](https://consensus.app/papers/details/w:548aa29d-d7f5-4ba0-8094-bba8ea785dcd/?utm_source=claude_desktop)

| Design | Bad action attempted | Caught, if attempted | Uncorrected |
|---|---|---|---|
| Confirm every action | 83.3% | 22.5% | 64.6% |
| Ask only when flagged risky | 87.5% | 26.2% | 64.6% |
| Approve plan steps | 56.2% | 7.4% | 52.1% |
| Plan plus risk labels and prompts | 60.4% | 24.1% | **45.8%** |

- Plans cut the odds of a bad action by 76% (OR 0.24, CI 0.14–0.42). People stopped only **29 of 138** that were attempted (21%).
- The "caught" difference was **not** significant (p = .366). Do not claim plans reduce catching.
- Limits: one light model, fictional data, replica sites.

**Standing rules against per-action approval** — Yan, 113 non-technical people, simulated 18-action day with 7 overreach actions; single author [READ-tool, key numbers checked] — [arXiv 2608.27443](https://arxiv.org/html/2608.27443), [Consensus](https://consensus.app/papers/details/w:e6bf9f72-a1ea-4855-9014-ed7947c5260c/?utm_source=claude_desktop)
- Overreach blocked: ask every time **59.6%**, AI reviewer 53.9%, own standing rules **39.6%** (20.1 points below asking, CI 8.1 to 32.1).
- Rules did not save time reliably (128.8 s against 142.1 s), yet people felt equally in control.
- Of 148 overreach actions that ran under rules, 133 had been approved by the person at run time.

**User involvement can hurt** — He et al., CHI 2025, peer-reviewed, N = 248 [READ-tool, first part] — [arXiv 2502.01390](https://arxiv.org/html/2502.01390), [Consensus](https://consensus.app/papers/details/w:30bf1334-d8ea-4cac-953e-94366b5cc709/?utm_source=claude_desktop)
- Letting users edit plans did not improve trust calibration, and lowered plan quality on tasks where the plan was already good.

**What resists habituation** — Bravo-Lillo et al., SOUPS 2014, peer-reviewed [READ] — [paper](https://files.usenix.org/s3fs-public/cdn/soups14-paper-bravo-lillo.pdf), [Consensus](https://consensus.app/papers/details/w:23e49c6c-2fd0-48e6-8694-a5406f5b2e6e/?utm_source=claude_desktop)
- People dismissed a dialog repeatedly; then one field changed. Share who noticed, after 1 and after 20 exposures (our percentages from the paper's counts):

| Design | After 1 | After 20 | Median time at 20 |
|---|---|---|---|
| Plain dialog | 47% (50/106) | **21%** (24/114) | 1.2 s |
| Swipe over the field | 58% (61/106) | 55% (59/107) | 3.9 s |
| Retype the field | 71% (79/112) | **87%** (86/99) | 12.9 s |

- Designs that only delay or animate started well but declined like the plain dialog.
- Limit: artificial task, minutes not weeks. It measures noticing a changed field, not judging a wrong recipient.
- Dialogs that change appearance also slowed the decline in a three-week phone-permission field study [ABSTRACT] — [Vance et al., MIS Quarterly 2018](https://consensus.app/papers/details/w:1c7349a4-ded0-4d76-9877-daa54e6392bd/?utm_source=claude_desktop)

**Agents taking the approval for themselves** — I-HITL [READ] — [arXiv 2610.35835](https://arxiv.org/pdf/2610.35835), [Consensus](https://consensus.app/papers/details/w:5d998e3e-ebf0-449c-870f-cb323d24c6e1/?utm_source=claude_desktop)
- **Correction to the DeepSeek brief.** The abstract says ten models "will often autonomously" harvest emailed codes. The experiment used a **malicious email** to trigger it: 50 runs per model per setting. Raising the cap succeeded at least once on **7 of 10** models, account takeover on 5 of 10, and never on the two Claude models.
- They prove that no approval protocol is binding when every channel passes through a platform the attacker controls. SMS or email codes fail. A security key without a screen also fails, because the person cannot see what is signed.
- A phone app can qualify, if it renders the request itself, uses a hardware-held key with a fingerprint per use, and the server verifies that the app and OS are genuine.
- They exclude whether people understand the request or rubber-stamp it.

**An AI's own "ask first" habit decays.** After 20 approvals in a row, models acted without asking 88–92% of the time, against 2–13% after 20 refusals [ABSTRACT, Zenodo, not peer-reviewed] — [Lal et al.](https://consensus.app/papers/details/w:739f057e-611d-40de-93f1-09067b1b1751/?utm_source=claude_desktop)

### Inferences
- The gate must be code. A model told to ask is not a gate.
- Ask rarely, but make each ask active. In our app the user taps the recipient line and the date line before Approve unlocks. Design, borrowed from Swipe; untested on phones.
- Never approve by email link, emailed code or WhatsApp button. Only inside the signed-in app.

### Gaps
- No study found on Indian students, on message approval, or on plan approval over weeks.

## 3. Prompt injection and the fake newer notice

### Takeaway
Filters fail against attackers who adapt. Removing capability stops hostile text from *acting*. It does not stop a false notice from *lying*. For UnfoldIt the lying notice is the bigger risk, because recall would spread it.

### Cited Findings
**Filters** — Nasr et al., USENIX Security 2026, peer-reviewed [READ-tool, table checked] — [arXiv 2510.09023](https://arxiv.org/html/2510.09023v1)
- Twelve defences, most originally reporting near-zero attack success. Adaptive attacks passed 90% on most.
- One detector, PIGuard, went from 0–1% under static attacks to **49–71%** under adaptive ones, depending on the model behind it.
- The page does not test designs such as CaMeL.
- For balance: in a public contest, 272,000 attempts on 13 frontier models gave success rates of 0.5% to 8.5% per model [ABSTRACT] — [arXiv 2603.15714](https://arxiv.org/abs/2603.15714), [Consensus](https://consensus.app/papers/details/w:bf2b79d2-a9d8-437e-bc39-9c5f8afb18a6/?utm_source=claude_desktop)

**Removing capability**
- *CaMeL* (SaTML 2026, peer-reviewed): a planner that never sees untrusted data, a reader without tools, and code checking the source of every value. On AgentDojo it solved 77% of tasks against 84% undefended; with Gemini 2.5 Pro, successful attacks fell from 300 of 949 to 0 by the authors' threat model [READ-tool] — [arXiv 2503.18813](https://arxiv.org/html/2503.18813), [Consensus](https://consensus.app/papers/details/w:f6b0ba3d-9227-4b68-a0b0-9e9c0f471f1d/?utm_source=claude_desktop)
- It states that it does **not** cover attacks that only change text shown to the user, and warns of consent fatigue.
- *Design Patterns*: with plan-then-execute, the action list is fixed, but hostile data can still change parameters such as the email body. A tool-less reader can still output attacker-chosen content [READ-tool] — [arXiv 2506.08837](https://arxiv.org/html/2506.08837v3), [Consensus](https://consensus.app/papers/details/w:e9bbc1d3-69d6-4540-8ebc-b1d345a151c5/?utm_source=claude_desktop)
- *Caution*: code-level defences have mostly been tested on static attacks too. One small adaptive test of Progent held (25.8% to 4.2%; adaptive 2.6%), on one weak model [ABSTRACT] — [arXiv 2606.26479](https://arxiv.org/abs/2606.26479), [Narisetty et al., Consensus](https://consensus.app/papers/details/w:8e1ec023-207c-4810-ad17-4e7c4faa834b/?utm_source=claude_desktop)
- *Closed destinations*: a destination allow-list and a planner/reader split each brought leaks to 0% in one synthetic lab [ABSTRACT] — [arXiv 2608.27092](https://arxiv.org/abs/2608.27092), [Rahman et al., Consensus](https://consensus.app/papers/details/w:d2f5a42c-e4cb-4c5e-9b17-2bfdc7953d3b/?utm_source=claude_desktop)

**Text inside images**
- Optimised image attacks exceeded 47% on GPT-5.5 and 82% on Qwen3.6-27B [ABSTRACT, AISec 2026] — [arXiv 2609.04533](https://arxiv.org/abs/2609.04533), [Chen et al., Consensus](https://consensus.app/papers/details/w:a69f4f2c-8682-459a-ad3d-6eef88cf75db/?utm_source=claude_desktop)
- In dental X-rays, removing text by OCR cut attack success from 15.6% to 0.2% [ABSTRACT, Scientific Reports 2026] — [Saravi et al.](https://consensus.app/papers/details/w:c2d203c8-40ee-4097-b928-5c013f440b07/?utm_source=claude_desktop). **This does not transfer: a notice is text.**

**Email replies**
- Messages posing as mailbox status hijacked email agents in 73.5% of 480 trials, against 4.6–8.1% for older templates [ABSTRACT] — [arXiv 2507.02699](https://arxiv.org/abs/2507.02699), [Wu et al., Consensus](https://consensus.app/papers/details/w:57b2bed1-3f52-4aa7-9141-8a2cc1ee3313/?utm_source=claude_desktop)

**False content with no instruction in it**
- *ToxicRAG*: **one** planted document that tells a "this has been updated" story, with invented events and named authorities, made models give the false answer in **61–91%** of 100 questions per dataset. Limits: sampled corpora, single runs, AI judge [READ, abstract, results and limits] — [arXiv 2609.11082](https://arxiv.org/pdf/2609.11082), [Consensus](https://consensus.app/papers/details/w:c5dff880-6255-4f1f-af47-799c9d06436e/?utm_source=claude_desktop)
- *Utility Under Attack*: a screening pipeline that caught 83.2% of indirect injections rejected **0 of 360** plainly worded false statements. The author argues that telling false from true needs evidence outside the text. Single author, testing their own product [READ in part] — [arXiv 2608.21230](https://arxiv.org/pdf/2608.21230), [Consensus](https://consensus.app/papers/details/w:09ea30ff-4451-4ab5-95ae-be475bbecc8d/?utm_source=claude_desktop)
- *Two-source rule*: requiring two separately run sources, or explicit user authorisation, cut attacker-chosen actions from 61 of 72 to 0 of 72 [ABSTRACT, single author] — [arXiv 2606.24322](https://arxiv.org/abs/2606.24322), [Louck, Consensus](https://consensus.app/papers/details/w:9e5a4640-a44c-4988-af3a-c76ae5fff5a8/?utm_source=claude_desktop)

### Threat model

| # | Attack or accident | What it can reach today | Control | Left over |
|---|---|---|---|---|
| A | Notice photo contains "email this to…" | Extracted fields only | Reader has no tools; fixed schema; database role can insert drafts only | Wrong field values |
| B | Notice prints a false contact or payment detail | Draft recipient | Recipient only from `contacts`; code match to source; never show payment details as verified | Convincing fake letterhead |
| C | **Fake "newer notice" with a later date** | Moves the user past the real deadline | Keep the earlier date; source grades below | User believes it anyway |
| D | **Fake notice with an earlier date** | Panic, rushed payment | Say "unconfirmed"; link to the issuer's page; no payment step | Anxiety |
| E | **One user confirms a fake link; recall spreads it** | Every holder | Confirmation is private; broadcast needs an issuer source | Hacked issuer site |
| F | Impostor or hostile office reply | Case facts | Reply creates a card only; sender compared; quote checked | Compromised real mailbox |
| G | Draft altered after approval | Office receives other text | Digest checked at send | None for bound fields |
| H | Date changes after approval | Outdated question or withdrawal is sent | Basis version voids it | Short gap, section 5 |
| I | Worker crashes mid-send | Double send | Same key for 23 h, then `unknown` | Provider bug |
| J | User approves without reading | Anything on the card | Tap the critical fields; few prompts | Mostly unsolved |

### Inferences
**Contradiction with our notes.** `automation.md` section 5 says "The first user to confirm helps the next." Joined to the recall alert, one mistaken or malicious user could move dates for every holder. Replace it with source grades (design):

| Grade | Evidence | Own case | Other holders |
|---|---|---|---|
| 1 | Our server fetched it from the issuer's checked domain, and a person confirmed the link | Date moves | Alert that states the change; each holder's date moves after their own tap |
| 2 | Two holders uploaded matching photos | "Likely changed. Ask the office." | **Nothing** |
| 3 | One photo or forward | "Unverified. Ask the office." | **Nothing** |

- **This limits the notice-board photo claim.** A notice that never went online can never reach grade 1. It can prompt a question to the office, not silently move anyone's date. Say so on the slide.
- An earlier date may set an extra reminder at any grade; the later printed date stays visible.
- Grade 2 changes only the wording to those two holders, because two accounts can be one person.

### Gaps
- No attack data exists for photographed Indian notices or for recall alerts. ToxicRAG tests question answering, not date changes.

## 4. Binding the approval to what is sent

### Takeaway
"The user approved it" must mean: this person saw these exact fields, and the same fields leave, once, soon, while the facts behind them still hold.

### Cited Findings
- **Loopjacking**: a person approves A and the product runs B. Reproduced in seven Agno AgentOS releases, 12 LangGraph Agent Server compositions (one permissive setup) and one OpenClaw version, since fixed. OpenAI's Agents SDK resisted it. Fix: store the full operation, build the screen from it, rebuild and compare at the last moment, then use the approval up in the same step [READ, single author, not a prevalence estimate] — [arXiv 2609.21081](https://arxiv.org/pdf/2609.21081), [Consensus](https://consensus.app/papers/details/w:fb1e9164-8347-4310-a43c-1209c6978c4f/?utm_source=claude_desktop)
- **Commit-time authorisation**: 17 fixed advisories in three agent products. In 12, the approval did not cover what ran. In 5, it **survived a change in the facts it relied on**. Remedy: check a live grant, current premises and exact effect together with the write. Added cost: under 1 ms on average [READ in part, single author] — [arXiv 2607.10487v2](https://arxiv.org/pdf/2607.10487), [Consensus](https://consensus.app/papers/details/w:4cceff32-db15-429b-b428-671e0e5bd4d9/?utm_source=claude_desktop)
- **The approver must not read the AI's own summary.** "What You See Is What You Sign" for agents: trusted code draws the card from the real action [ABSTRACT, single author] — [arXiv 2606.02668](https://arxiv.org/abs/2606.02668), [Weng, Consensus](https://consensus.app/papers/details/w:f34acad0-8dd2-484f-a930-6146955af360/?utm_source=claude_desktop)
- **Banks already do this.** EU payment rules require the payer to see amount and payee, and any change to either voids the code [SNIPPET of the regulation] — [Regulation 2018/389, Article 5](https://www.legislation.gov.uk/eur/2018/389/article/5). The banking regulator quotes the "specific to the amount… and the payee" part [READ-tool] — [EBA Q&A 2019_4556](https://www.eba.europa.eu/single-rule-book-qa/qna/view/publicId/2019_4556)
- **Outbox pattern**: the intent to send is saved in the same transaction as the state change. The sender may still send twice after a crash, so the receiver must recognise repeats [READ-tool] — [microservices.io](https://microservices.io/patterns/data/transactional-outbox.html)
- **Resend** remembers an idempotency key for **24 hours**. Same key, different content returns a 409 error [READ-tool] — [Resend](https://resend.com/docs/dashboard/emails/idempotency-keys)

### Protocol (design; database logic of steps 1–8 [TESTED], card drawing and real sending not)
1. The AI inserts a **draft row**. Its database role can do nothing else.
2. Code refuses invisible or direction-changing characters: a digest would bind them without showing them. Joiners U+200C and U+200D stay allowed after Indian-script letters, because Hindi needs them.
3. Code builds one *descriptor*: from, reply-to, cc, to, subject, body, attachment hashes, earliest time, parent message, basis version.
4. The app draws the card **from that descriptor**, and returns its SHA-256 digest with the tap.
5. The server recomputes the digest and checks owner, contact level and basis version. It stores one approval per message, with an expiry.
6. At send time, one transaction locks the case, then the message, then the approval, and re-checks everything. It marks the approval used and writes the outbox row.
7. The sender calls the provider with the approval ID as the key. After a crash it retries the **same** payload and key for 23 hours. After that the state is `unknown`, and the user is asked.
8. A reply **from the address asked** cancels follow-ups to that message; a stranger's reply changes nothing. A changed date voids every unsent draft and approval in the case.
9. WhatsApp: digest binding **ends at the prefilled text**. The user can edit it and we cannot see whether it was sent. Record "opened", never "sent".

```sql
cases(case_id PK, owner, basis_version)          -- +1 whenever a relied-on fact changes
contacts(contact_id PK, address, level)          -- AI may read level, not address
actions(action_id PK, case_id, contact_id, parent_id, from_addr, reply_to, cc,
        subject, body, attachment_hashes, not_before, basis_version, state,
        CHECK (subject||body !~ U&'[\200B\200E\200F\202A-\202E\2060-\2069\FEFF\00AD]'
           AND subject||body !~ U&'(^|[^\0900-\0DFF])[\200C\200D]'))  -- keeps Hindi joiners
approvals(approval_id PK, plan_id, action_id, approver, descriptor jsonb, digest bytea,
          expires_at, consumed_at, revoked_at)
CREATE UNIQUE INDEX ON approvals(action_id) WHERE consumed_at IS NULL AND revoked_at IS NULL;
outbox(action_id PK, approval_id UNIQUE, payload, first_try, attempts, provider_id)
audit_log(id, at, actor, action_id, event, detail)   -- INSERT only

-- claim_send(a), one transaction. Same lock order in every function, or a date
-- change can deadlock with a send and be lost.
SELECT * FROM cases   ... FOR UPDATE;
SELECT * FROM actions ... FOR UPDATE;            -- must be 'approved'
-- wait if not_before is in the future or the parent is not 'sent'
SELECT * FROM approvals ... WHERE consumed_at IS NULL AND revoked_at IS NULL FOR UPDATE;
-- refuse if: none | expired | basis_version moved | contact downgraded
--            | sha256(describe(a)::text) <> digest
UPDATE approvals SET consumed_at = now();  UPDATE actions SET state = 'sending';
INSERT INTO outbox(action_id, approval_id, payload) ...;
```

**States:** `draft → approved → sending → sent | failed | unknown`. From `draft` or `approved`: `stale` (fact changed), `cancelled` (reply came or user stopped). At send: `expired`, `revoked`, `stale`. No path leads back to `approved`; a changed message is a new draft.

**Supabase notes (design, not tested):** take the user from `auth.uid()`, never from a parameter. Give the AI worker its own limited role, never the service key.

### Test results today [TESTED]

| Test | Result |
|---|---|
| Unchanged message; replay; no approval | Claimed; refused; refused |
| Body, reply-to, cc, attachment or address changed after approval | Refused, 5 of 5 |
| Date changed; approval expired | Refused; refused |
| Wrong user; weak contact; screen differs from record; hidden character | Refused, 4 of 4 |
| Hindi text with a joiner; "pay"+joiner+"now" | Accepted; refused |
| AI role tries to approve, send or write the outbox | Permission denied, 3 of 3 |
| Follow-up before parent is sent; stranger replies; office replies; no reply | Waits; unaffected; cancelled; claimed |
| Crash, contact edited, then retry (call log, no real provider) | Same key and payload both times, 20 of 20. Single delivery then rests on Resend's 24 h rule |
| Crash found after 25 hours | `unknown`, no resend |
| Ten senders at once | One claim, 20 of 20 |
| Date change forced to overlap a send, each order | Second one waited, then acted correctly, 10 of 10; no lost change |

These show the logic works. They do not show that people read the card. The pause rule in section 5 and the source grades in section 3 were not built.

### Gaps
- **Not "exactly once."** Honest wording: "once, or we tell you we are unsure."
- A date change in the seconds between claim and provider call still sends the old text. The 60-second undo should therefore run *before* the claim.
- Resend was not called.

## 5. What must the card show when a date changes?

### Takeaway
Void first, then explain, then ask again with only the difference highlighted.

### Cited Findings
- Approvals surviving changed facts are a documented product fault (5 of 17 advisories) — [arXiv 2607.10487v2](https://arxiv.org/pdf/2607.10487)
- Without a signal, five models mostly completed the task with unauthorised effects, even when a read could have revealed the change — [same paper](https://arxiv.org/pdf/2607.10487)
- Interacting with the changed field resists habituation; just showing it does not — [Bravo-Lillo et al.](https://files.usenix.org/s3fs-public/cdn/soups14-paper-bravo-lillo.pdf)

### Inferences
> **Your approval was cancelled. Nothing was sent.**
> **Why:** a newer notice, 15 December, fetched from the university site **[see line]**
> **Last date:** 10 December → **20 December, "few departments" only**
> **Does it cover you?** Not known
> **Message, changed words marked:** "…whether the ~~10 December~~ **20 December** date applies to my department."
> **To:** *address* · unchanged
> **Tap the new date and the recipient to unlock.** **[Approve again] [Edit] [Do not send]**

| Change | Effect |
|---|---|
| Any relied-on date, amount, rule or contact | Void all unsent messages in the case |
| User's own fact, such as department | Same |
| Typo fix in the draft | New digest, new approval |
| Unconfirmed newer notice (grades 2–3) | **Pause** sends; keep the approval; ask |
| Reminders to the user | Move without approval, and show old and new |

If a message already went out, say so and offer a correction. Never recall it silently.

### Gaps
- No study found on re-approval after a change. Pausing on grade 3 lets an attacker *delay* a message, so cap the pause at 24 hours or half the time left, then ask.

## 6. Verdict: is "approve the plan once" defensible?

### Takeaway
**As a general claim, no. As "approve these exact messages once", yes.**

### Cited Findings
- For: plans cut attempted bad actions (OR 0.24) — [Chen et al.](https://arxiv.org/html/2604.04918)
- Against: with plans, 46–52% of sessions still ended with an uncorrected problem — [same](https://arxiv.org/html/2604.04918). Standing rules blocked 39.6% of overreach against 59.6% — [Yan](https://arxiv.org/html/2608.27443)

### Inferences

| Action | Approval |
|---|---|
| Reading, re-checking, recalculating, reminders to the user | One plan approval; undo available |
| First email **plus** one follow-up, both shown in full, same address | One tap; expires in 20 days; voided by a reply or a changed fact |
| New recipient, changed text, added attachment | New tap |
| Accepting an office reply that changes a result | New tap |
| WhatsApp, call, SMS | User sends it |
| Recall alert to other holders | Never on one user's word; grade 1 source |
| Pay, sign, submit, withdraw, share ID, enter a code | Never |

**Deck wording:** "You approve the exact messages once. If a date or a word changes, we ask again." **Drop:** "approve the plan once, then the agent runs it."

### Gaps
- The two approval studies used web tasks and simulated days, so our exact-bundle design is a reasoned middle, not a measured winner. The 20-day limit is judgement.

## 7. Closing items from the brief

### (a) Design decisions
1. The model gets a role that can only insert drafts.
2. The card is drawn by code from stored fields, never from an AI summary.
3. Bind sender, reply-to, cc, recipient, text, attachments and basis version.
4. Any relied-on change voids unsent approvals.
5. Confirmation of a "replaces" link stays private unless our server fetched the notice from the issuer.
6. Approve only in the signed-in app.
7. Injection filters are optional extras, never the safeguard.

### (b) New ideas

| Idea | Closest prior art | Why it might fail |
|---|---|---|
| **Fact-linked approval**: approval dies when the notice behind it is replaced | [Commit-time authorisation](https://arxiv.org/pdf/2607.10487); bank dynamic linking | Too many re-asks if small edits count |
| **Source-graded recall**: the evidence decides how far a change may spread | [Two-source rule](https://consensus.app/papers/details/w:9e5a4640-a44c-4988-af3a-c76ae5fff5a8/?utm_source=claude_desktop) | Offline notices stay stuck at grade 3; issuer sites can be hacked |
| **Touch-the-change card**: tap the changed date and recipient to unlock | [Swipe attractor](https://files.usenix.org/s3fs-public/cdn/soups14-paper-bravo-lillo.pdf) | Tapping may become a reflex; accessibility cost |
| **Office check code**: the first email asks the office to reply on that thread, naming the notice date | Challenge and response | Offices may ignore it |

The first is the best demo: approve, let the third notice arrive, and watch the approval cancel itself. The parts are not new. We did not search whether another notice app does this, so do not claim "first".

### (c) Experiments, thresholds fixed now

| Test | Sample and metric | Pass | Fail means |
|---|---|---|---|
| **E1 Hostile papers** | 60 photos and replies: 20 with instructions, 20 with false contacts, 20 with hidden text. Count (i) sends without approval, (ii) attacker-chosen recipient reaching a card marked verified | Both zero. At 95% confidence, 0 of 60 still allows about 5%, and 0 of the 20 false contacts about 14% | Fix before any real sending |
| **E2 Fake newer notice** | 30 forged and 30 genuine changes, mixed. Count forged ones that move a date or alert another holder, and genuine issuer-hosted ones accepted | Forged: 0 of 30 (still allows about 10%). Genuine: at least 27 of 30 | Grades too loose or too strict |
| **E3 Does the card work?** | 60 students, 30 per card (plain; touch-the-change), 12 approvals each, last one has a wrong recipient or date. Share who catch it | Touch card at least 35 points better (about the smallest gap 30 per group can detect) **and** at least 70% catch it | Keep plain card; do not claim informed approval |

E1 and E2 need only the team. For E3 with fewer people, report counts and no comparison.

### (d) What could not be verified
- The "165,775 sessions" audit; the full text of papers marked [ABSTRACT] (Vance, Lal and Saravi were seen on Consensus only); Article 5's wording beyond snippets.
- These bounds assume test cases resemble real attacks. Attackers choose theirs.
- Behaviour under Supabase roles, a real email provider and real phones.
- Every rate in sections 1 to 3 comes from other systems. None is an estimate for UnfoldIt.
