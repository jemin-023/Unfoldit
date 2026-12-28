# Direction 4: Oversight timing and action-bound approval

Scout notes. Tags: [P] arXiv only, [PR] peer reviewed, [A] abstract read only, [SNIPPET] search snippet only.

## 1. Claims in the brief, checked

| Claim | Primary source | What it really says | Verdict |
|---|---|---|---|
| (a) Plan-based oversight: risky actions reached execution in 58% of sessions vs 85% non-plan-based | https://arxiv.org/abs/2604.04918 (Chen et al., "Comparing Human Oversight Strategies for Computer-Use Agents", submitted 6 Apr 2026, v3 Dec 2026) [A] | Abstract: "Problematic actions reached execution in 58% of sessions with plan-based oversight versus 85% with non-plan-based oversight." The paper says "problematic", not "risky". Sample: 48 participants, 192 live web sessions, four oversight strategies. No AI models named. | Confirmed numbers. Wording fix: "problematic actions". Add condition: human-in-the-loop computer-use study, not coding agents. |
| (a) "control returns too early or too late" | same | Not in the abstract. Closest: "Gates appeared before risks became clear, after risky content entry, or not at all." and "Successful intervention was uncommon once risks surfaced." and "Differences in conditional intervention were statistically inconclusive." | Not found as stated. Use the paraphrase "gates came before risk was clear, after risky input, or not at all". |
| (b) Verifiable Action Card: approval bound to the action re-verified at dispatch; attack success 68-100% to 0% on 24 scenarios | https://arxiv.org/abs/2609.18411 (Irshad et al., "The Verifiable Action Card", submitted 16 Sep 2026, v2 30 Sep 2026) [A] | Abstract: 24-scenario benchmark. Without VAC, attack success across evaluated LLMs is 68% to 100%. With VAC, 0% on every evaluated model. Legitimate-task completion 78%, false-block rate 0%. Baseline is "same setup without VAC", not named products. Number of runs not stated. Peer review not stated. | Confirmed as the authors' own claim. Needs condition: author-run benchmark, no run count, no named baselines, not peer reviewed. Treat as unverified. |
| (c) GPT/Gemini have no formal notion of "this approval authorises exactly this action" | See section 3 | Mostly true for OpenAI Agents SDK and LangGraph (approval tied to call ID or resume value, not to a signed digest of arguments). Partly false for payments: AP2 and Mastercard Verifiable Intent do bind a user authorisation to a finalised checkout or transaction amount. Google's AP2 is a protocol, not a Gemini product feature. | Needs condition. Say "the OpenAI Agents SDK and LangGraph approval primitives do not bind to a signed digest of arguments". Do not say it of Google as a whole. |
| Known: arXiv 2607.10487 (approval survives fact change in 5 of 17 advisories) | https://arxiv.org/abs/2607.10487 (Santos-Grueiro, "Temporary Authority, Permanent Effects: Commit-Time Authorization for LLM Agents", 11 Jul 2026, v2 31 Oct 2026) [A] | "Of 17 fixed advisories from three deployed agent products, 5 involved an approval that survived a change in the facts it depended on." | Confirmed. Note: three products, 17 advisories, not general. |
| Known: 2608.27443 (standing rules) | Not checked. Not fetched by this scout. | - | Not checked |
| Known: Bravo-Lillo SOUPS 2014 | Not fetched. | - | Not checked |
| Known: ClawsBench 2604.05172 | Not fetched. | - | Not checked |

## 2. Best sources

| Title | URL | Year | Tag | Finding with numbers | Why it matters here |
|---|---|---|---|---|---|
| Comparing Human Oversight Strategies for Computer-Use Agents (Chen et al.) | https://arxiv.org/abs/2604.04918 | 2026 | [A] | 58% vs 85% problematic actions reached execution (plan-based vs non-plan-based); 192 sessions, 48 people | Direct evidence that the timing of a gate matters more than its existence |
| The Verifiable Action Card (Irshad et al.) | https://arxiv.org/abs/2609.18411 | 2026 | [A] | 68-100% attack success without VAC, 0% with; 78% legit completion; 0% false block | Closest design to our "approve exact action, re-check at dispatch" idea. Self-reported |
| Approve the Effect, Not the Tool Call: Preventing Stale Consent in Tool-Using Agents (Qi Zhang) | https://icml.cc/virtual/2026/67824 | 2026 | ICML 2026 workshop poster [A] | 1,377 real LLM tool proposals in four stateful domains. Tool-, session- and argument-level approval committed unsafe broadened effects in 7.8%. EffectGuard 0.0% unsafe, 0.0% overblock. Resolved-argument approval applicable in 49.0% of cases | Strongest support for "approval binds to the effect, not the call". Workshop-level, one author |
| What You Approve Is What Executes: Consent Integrity for Black-Box LLM Agents (Xiaoqi Weng) | https://arxiv.org/abs/2606.02668 | 2026 | [P] [A] | Prototype passes 10.0% of 1,330 GTFOBins trusted-tool abuses; 87.0% of 28,798 normal tldr commands marked uninspectable. No user study | Adapts WYSIWYS to agent approvals. Shows the over-prompting trade-off |
| Temporary Authority, Permanent Effects: Commit-Time Authorization for LLM Agents (Santos-Grueiro) | https://arxiv.org/abs/2607.10487 | 2026 | [P] [A] | 5 of 17 advisories from three deployed products: approval survived a change in its facts | Evidence for "expires when the underlying fact changes" |
| Mind the Gap: Time-of-Check to Time-of-Use Vulnerabilities in LLM-Enabled Agents (Lilienthal, Hong) | https://neurips.cc/virtual/2025/loc/san-diego/129110 (OpenReview RtwZmyXJS8) | 2025 | NeurIPS 2025 ML for Systems workshop poster [A] | TOCTOU-Bench, 66 tasks. Combined mitigations cut trajectories with TOCTOU from 12% to 8%. Up to 25% detection accuracy. No arXiv link found | TOCTOU exists for agent plans. Small effect size in this paper. Models not named |
| What I Sign Is Not What I See (Qin et al.) | Consensus record w:89a954a6... (arXiv) [SNIPPET] | 2026 | [SNIPPET] | Formative studies; prototype Signature Semantic Decoder; N=128 between-subjects; higher accuracy at spotting risky wallet signatures | Shows users misread signing parameters. Crypto wallets, not agents |
| Where to Look for What You See Is What You Sign? (Haupert et al.) | Consensus record w:969f9011... [SNIPPET] | 2019 | LNCS [SNIPPET] | 100 bank customers; beneficiary account swapped on confirmation page; "a majority did not verify their transactions at all" | Real-world WYSIWYS failure in PSD2-style banking. Strong for "one-time code does not show what is approved" |
| WYSIWYS Consent Binding for Agent UIs (Bezerra) | Consensus record w:ad0c75c0... (Zenodo) [SNIPPET] | 2026 | draft RFC [SNIPPET] | Proposes consent binding: signed digest of the displayed surface plus resolved action target | Protocol-neutral design close to ours. Not peer reviewed |
| Tuning Out Security Warnings (Vance et al.), MIS Quarterly | https://consensus.app/papers/details/w:1c7349a4-ded0-4d76-9877-daa54e6392bd (Consensus) [A] | 2018 | [PR] MIS Quarterly, from abstract | fMRI and eye tracking over five workdays; field study of three weeks. Adherence to permission warnings fell over three weeks. Polymorphic warnings held adherence high | Habituation is measured, not guessed. Supports rotating or changing approval cards |
| From Warning to Wallpaper (Anderson et al.), JMIS | Consensus record w:4ca73766... [SNIPPET] | 2016 | [PR] JMIS | fMRI n=25; second study n=80; polymorphic warnings reduce habituation | Same point, with n and venue |
| Habituation effects in computer security warning (Amran et al.) | Consensus record w:e15f6558... [SNIPPET] | 2018 | Information Security Journal, SLR | Systematic review of habituation to security warnings | Review source |
| Oversight Has a Capacity: Calibrating Agent Guards to a Subjective, Fatiguing Human | https://arxiv.org/pdf/2606.08919 | 2026 | [SNIPPET] | Model: review is a limited attention budget; a guard escalating 500 actions a day does worse than one escalating 5 | Supports the approval-fatigue argument. Not checked in full |
| Waypoint: Collaborative Planning and Authorising with Coding Agents | https://arxiv.org/pdf/2611.36197 | 2026 | [SNIPPET] | Plan as a checkpoint a developer authorises before autonomous action | Pre-execution gate, relevant to timing |
| Human oversight of agentic systems in practice (developers) | https://arxiv.org/pdf/2606.05391 | 2026 | [SNIPPET] | Field study of developer oversight work and heuristics | Qualitative, adds practice evidence |
| CaMeL (Debenedetti et al., Google DeepMind) | https://arxiv.org/abs/2503.18813 | 2025 | [P] [A] | v2 (24 Jun 2025): solves 77% of AgentDojo tasks with provable security vs 84% undefended. "untrusted data retrieved by the LLM can never impact the program flow" | Capability-style control. Shows the utility cost. The 67% in v1 and in press coverage is an older figure, and InfoQ conflates it with attacks blocked |
| Claude Code auto mode (Anthropic) | https://www.anthropic.com/research/claude-code-auto-mode (25 Mar 2026) [A] | Users "accept 93% of them anyway" for manual prompts. Calls auto mode "not a drop-in replacement for careful human review on high-stakes infrastructure". 17% false-negative rate on real overeager actions | Primary vendor source for approval habituation. The 97% figure is third-party, not from this page |
| AP2 Agent Payments Protocol (Google) | https://ap2-protocol.org/ (announced 16 Sep 2025) [A] | Checkout Mandate and Payment Mandate are "tamper-evident, cryptographically signed digital objects". Payment Mandate "authorizes a payment against a specific payment instrument" and captures authorization "for a specific transaction amount bound to a finalized checkout" | Strongest shipped example of binding a user approval to a payment. Signature scheme not named on the page |
| Verifiable Intent (Mastercard, with Google) | https://www.mastercard.com/hk/en/news-and-trends/stories/2026/verifiable-intent.html | 2026 | [SNIPPET] | Tamper-resistant record of what the user authorised; aligned with AP2. Open-source spec promised | Page returned 403 on fetch. Claim from search snippet only |
| EBA RTS on SCA, Delegated Regulation (EU) 2018/389, Art. 5 | https://eur-lex.europa.eu/eli/reg_del/2018/389/oj/eng | 2017 | Legal text [SNIPPET] | Per EBA Q&A summary: authentication code must be specific to the amount and payee agreed; any change to amount or payee invalidates the code. PSD2 Art. 97(2) requires dynamic linking | Legal basis for "approval bound to amount and payee". Fetch returned empty; quotes not verified against the text |
| RFC 9396 OAuth 2.0 Rich Authorization Requests | https://rfc-editor.org/rfc/rfc9396 | 2023 | Standard | Defines authorization_details as typed JSON objects per resource; server must reject unknown types with invalid_authorization_details | Typed, structured consent for an action. Not transaction binding by itself. Transaction-specific use not confirmed on search |
| OpenAI Agents SDK, human-in-the-loop | https://openai.github.io/openai-agents-python/human_in_the_loop/ [A] | current | Vendor docs | Approvals tied to call ID; sticky approvals by tool identity. "Approval permits a tool call to execute; it does not guarantee exactly-once execution." RunState "do not authenticate the snapshot or the person submitting it" | Key evidence for claim (c). No cryptographic binding to arguments |
| LangGraph interrupts | https://docs.langchain.com/oss/python/langgraph/interrupts [A] | current | Vendor docs | On resume the node "restarts from the beginning", so code before interrupt() runs again. Resume payload can override arguments such as "to", "subject", "body" | Shows the executed call can differ from the one reviewed |
| MCP elicitation spec (2025-06-18) | https://modelcontextprotocol.io/specification/2025-06-18/client/elicitation [A] | 2025 | Spec | Accept / decline / cancel responses. Servers MUST NOT request sensitive information via elicitation. No argument hash or binding | Protocol gives UI prompts, not an action binding |
| Claude Code hooks, PreToolUse | https://code.claude.com/docs/en/hooks [A, partial] | current | Vendor docs | PreToolUse "Can block it". Hook gets tool_name, tool_input, tool_use_id. permissionDecision "deny" documented. Exit 0 with no decision: normal permission flow applies. Timeout does not block unless onFailure "block" | A deterministic check before dispatch. Can deny, but not sign. Full allow/ask/updatedInput semantics not read (page truncated) |
| Gmail API scopes | https://developers.google.com/workspace/gmail/api/auth/scopes [A] | current | Vendor docs | gmail.send "Send email on your behalf" (sensitive). gmail.compose "Manage drafts and send emails" (restricted). Compose can send a draft | Scope is per account, not per message. Draft plus send scope cannot tell apart a reviewed draft from a later edited one |
| ChatGPT apps / connectors help | https://help.openai.com/en/articles/11487775-connectors-in-chatgpt [SNIPPET] | 2025-26 | Consumer help | Write actions ask before running; approval card shows the app and proposed action. Developer mode guide: write actions require confirmation by default; developers must review the tool input | Shipped approval card. No cryptographic binding in the public text found |
| RBI E-mandate framework 2026 | https://www.rbi.org.in/Scripts/FS_Notification.aspx?Id=13374 (issued 21 Apr 2026) [SNIPPET] | 2026 | Regulation | Mandate registration, changes and withdrawal each need AFA. First debit needs AFA. Pre-debit alert at least 24 hours before charge. Authentication directions 25 Sep 2025, compliance by 1 Apr 2026 | Indian binding of approval to a recurring payment. Exemptions not checked |
| WhatsApp Business messaging policy | https://developers.facebook.com/documentation/business-messaging/whatsapp/getting-opt-in [SNIPPET] | 2026 | Policy | Opt-in needed before messaging. Outside the 24-hour window only approved templates. General opt-in accepted since Nov 2024 | Official text not read in full |

## 3. What ChatGPT, Gemini, Claude and others already ship here

- **OpenAI (ChatGPT apps and connectors).** Write actions ask first. Approval card shows app and proposed action. Developer docs: write actions need confirmation by default. Source: https://help.openai.com/en/articles/11487775-connectors-in-chatgpt. The Apps SDK annotation details were not read.
- **OpenAI Agents SDK.** needs_approval flag; pause and resume with approve or reject per call ID. Sticky approvals by tool identity. Docs say approval does not guarantee exactly-once execution. Source: https://openai.github.io/openai-agents-python/human_in_the_loop/
- **LangGraph (LangChain).** interrupt() and Command(resume=...). Node restarts from the beginning on resume. Source: https://docs.langchain.com/oss/python/langgraph/interrupts
- **Anthropic Claude Code.** Permission modes; auto mode (classifier-based) from March 2026; PreToolUse hooks that can deny. Sources: https://www.anthropic.com/research/claude-code-auto-mode, https://code.claude.com/docs/en/hooks
- **Google AP2.** Signed checkout and payment mandates, 16 Sep 2025. Source: https://ap2-protocol.org/
- **Mastercard Verifiable Intent (with Google).** Signed record of user authorisation, aligned with AP2. Page not fetched (403).
- **Visa Trusted Agent Protocol.** Signs the agent, not the user's approval. Uses HTTP Message Signatures (RFC 9421 family) to tell merchants a legitimate agent is calling. Source: https://developer.visa.com/capabilities/trusted-agent-protocol/overview (search snippet only).
- **MCP elicitation.** Accept/decline/cancel UI for server requests. No binding. Source: https://modelcontextprotocol.io/specification/2025-06-18/client/elicitation
- **Gmail.** Scopes gmail.send and gmail.compose. Consent is per scope, not per message.

## 4. Evidence against this direction

- The VAC 0% result is from its authors, with no run count, no named baselines, and no peer review. Treat as a hypothesis.
- The EffectGuard and Consent Integrity results come from a workshop poster and a proof-of-concept preprint. The Consent Integrity prototype passes 10% of trusted-tool abuses and marks 87% of normal commands as uninspectable. Over-prompting is the cost.
- Habituation is real but its size depends on the study. Vance et al. show decline over three weeks; the Anthropic 93% figure is a vendor statement, not a controlled study.
- CaMeL shows the utility cost of provable control: 77% vs 84% task success.
- Anthropic's own article says auto mode is "not a drop-in replacement" for human review, and reports a 17% false-negative rate. Automated gating is not free either.
- The oversight study (58% vs 85%) is for computer-use agents with web sessions, not coding or messaging. Its effect on our app is an extrapolation.
- Plan-based oversight may not be worse in all cases; the statistical note says conditional intervention differences were inconclusive.

## 5. Benchmarks, datasets, code

- 2604.04918 study: 192 sessions, 48 participants. Data and code not checked.
- VAC: 24-scenario benchmark. Licence and code not checked. Paper says "open-source reference implementation" only for Bezerra's RFC, not VAC.
- TOCTOU-Bench: 66 tasks. Project page linked from OpenReview. Licence not checked.
- AgentDojo: used by CaMeL. Licence not checked.
- GTFOBins and tldr: used by 2606.02668. Public data sets.
- AP2: open spec at ap2-protocol.org. Licence not checked.
- Verifiable Intent: Mastercard says it will open-source the spec and a reference implementation on GitHub. Not checked.

## 6. Research gap

Searches tried (all returned partial answers):
- "plan-based oversight coding agents ... too early or too late" (3 phrasings): the "too early or too late" wording was not found in any source. Closest is the gate-timing sentence in 2604.04918.
- "Verifiable Action Card approval binds exact action re-verified at dispatch": found 2609.18411.
- "EBA RTS Article 5 dynamic linking": EBA Q&A pages; legal text not fetched (legislation.gov.uk and EUR-Lex returned empty).
- "RFC 9396 transaction-specific": RFC found; transaction-specific use not confirmed.
- "approval fatigue habituation ... percent users approve": no peer-reviewed number for agent approvals. Only vendor and blog numbers (93%, 97%).
- "TOCTOU LLM agent approval modified after consent": found 2025 NeurIPS paper and ICML 2026 workshop paper.
- "DPDP Act section 6 consent": the official text (dpdpa.in, meity.gov.in PDF) was not readable. Only law-firm summaries: consent must be free, specific, informed, unconditional and unambiguous (s. 6(1)); withdrawal must be as easy as giving consent. Section numbers beyond 6(1) and 6(4) not verified.
- "WhatsApp Business opt-in": developer docs found; full 2026 policy text not read.
- "Gmail draft send scope": scopes found; no statement on whether gmail.compose can send an edited draft after approval.
- "CaMeL AgentDojo": found; v2 figures confirmed.
- Not found: any shipped product that binds approval to a signed hash of the exact arguments in a general agent (outside payments). Not found: UPI AutoPay exemptions from AFA for subsequent debits.
- Not searched: Bravo-Lillo 2014 SOUPS, 2608.27443, ClawsBench 2604.05172 (already known to us, not in scope for this scout).

## 7. Top 5 things the lead researcher must open personally

1. https://arxiv.org/abs/2604.04918 (full PDF): confirm the "problematic" wording, the four strategy definitions, and find any "too early / too late" phrasing in the body, not the abstract.
2. https://arxiv.org/abs/2609.18411 (full PDF): number of runs, baselines, which LLMs, and whether the 0% is per-scenario or aggregate. Treat as unverified until then.
3. https://ap2-protocol.org/ (mandate spec pages) and the Mastercard Verifiable Intent GitHub spec: which signature scheme and which fields are bound. This decides whether claim (c) holds for payments.
4. https://www.rbi.org.in/Scripts/FS_Notification.aspx?Id=13374 and the DPDP Act section 6 text on indiacode.gov.in: for India-specific approval rules. Our fetches could not read them.
5. https://icml.cc/virtual/2026/67824 and the full paper for "Approve the Effect, Not the Tool Call": check the 1,377 proposals and 7.8% figure against the paper body.
