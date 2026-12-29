# Read this first. It overrides every other note in this folder.
Written by the coordinator, 28 December 2026, after all tests. Own tests used Claude models only (Sonnet, Opus). Never write "chatbots" or "ChatGPT/Gemini" for them.

## The conclusion the evidence supports
Three possible advantages were tested in turn and each failed against Claude:
1. Reasoning over two notices: 13 of 13 uncontested questions right in all three runs (blind_test/RESULTS.md). Short excerpts with the deciding clause already picked, so full PDFs are untested.
2. Warning that a notice may be outdated: warned 7 of 7 with only the old notice, no web (same file). These runs carried the coding assistant's own context, so say "in this setup".
3. Finding the later notice with web search: 8 of 8 on known exams, 0 false alarms on 4 unchanged. On six quiet DU rounds, 2 of 6 plain, 5 of 6 when told to check (finding_test/).
Saying WHO a change applies to: 2 of 5, mixed (finding_test/WHOM_RESULTS.md). The only partly open reading gap. Small.
So Direction A as a TECHNICAL advantage is dead on this evidence. Keep it as plumbing.

What stayed broken in every test is the NOTICE, not the reader. That is the reframing:
> Assistants already read notices well. The notices are what is broken. So build the tool that finds the defect and gets it fixed for everyone.
This moves the user's Direction F (which they ranked last) to first, with A to D as the detector. It is our INFERENCE from the evidence, not a proven product. Detection alone is not unique: Claude also said "not settled" when it was not. What a chat does not do by itself is pool the holders of one notice, send ONE question, track whether the issuer published an answer, and carry it to everyone.

## Notice defect counts (raw, from our own pilot; not a random sample; one coder)
- Of 81 change notices, 41 neither quote the old value nor cite the earlier notice. (Use this, not the older "16 of 29" or "12 of 15".)
- Of 64 changes with a known parent, 33 print the same reference string as the notice they change, and only 7 of those carry a real serial number.
- 3 cite only some other notice; both NCHM JEE extensions cite "25 December 2025" where the notice on file is 26 December, and the March one should point to the January extension [checked by eye for March].
- UGC NET, 26 May 2026: moves the correction window from 25-27 to 26-28 May and never says so [checked by eye].
- DU Ph.D., 15 December 2026: extended "for few departments", not named.
- 35 of 38 application extensions say nothing about eligibility. ALWAYS put this beside: only 7 of 27 read cycles (26%) have a closing-date rule at all, 5 of 25 without the two we already knew. Of 6 such cycles whose official extension was read, 5 are silent.
- UPSC Civil Services 2026 printed "closing date ... i.e. 24th February, 2026" for certificates, then extended to 27 February. UPSC settled it in its result notice of 5 November 2026 ("i.e. 27.02.2026"). novelty_attack.md is outdated on this. A 19 June notice could not be opened and may have said so sooner. Never say UPSC never resolved it.
- KEAM 2026: ex-servicemen quota certificate "not earlier than six months from the last date"; extension 31 Jan to 6 Feb is silent. One dated 2 August 2025 passes or fails depending on the date used. Best new example. Narrow group.

## Other corrections
- SSC CGL 2026 re-opening moved only tests tied to the closing date (category status, creamy layer, years of service). Age and degree stayed at 01.08.2026. Checked in the text of both notices. The brief was wrong.
- KCET 2026: checked by eye. 21 Feb: apply by 27 Feb, pay by 3 Mar. 4 Mar: 7 March "only to pay the fees to the candidates who have already registered and submitted the application".
- Matching pilot: the pre-set rule found 30 of 33 but FAILED its own limit (14 of 40 false). 32 of 33 with 1 of 40 false is POST HOC. Forward view (pilot/forward_results.txt): programme + session + event warned on 53 of 57 replaced papers, right newest notice for 45, false on 5 of 63. Never call 30 of 33 a student warning rate.
- Timing: of 55 dated changes, 11 came before the old deadline, 27 on the day, 17 after. So for most changes the correct answer did not exist yet when a student would have asked. This is the one gap no prompt closes, though ChatGPT scheduled tasks already offer checks to those who set them up.
- Papers: CTA = 2607.10487. Closure gap = 2604.25000, conceptual, no experiment, its gaps are semantic, evidentiary, procedural, institutional. "Silent scope omission" (2606.08932) means dropping STATED exceptions. CTE-RAG not found after 3 searches: do not cite. "Asymmetric Evidence Authority" is a small part of CLAIR-Fin. AsOf (github.com/abdurhaq/asof) and heocr are real and small.
- Drop "every unknown has an owner" as a contribution (PROUR 2609.32255 and database work). Internal design only.
- Previous report's lead, "refuses to guess": Claude held back correctly on all 3 uncontested "not settled" items in all three runs. Weak evidence against it. Its 60 pair test is still unrun.

## Prior art for the new lead (coordinator's searches, snippets only)
- ConRAP writes clarification questions for contracts; 70% judged useful (arxiv.org/abs/2403.08053).
- LREC 2026 paper: framework that finds mis-interpretable paragraphs in policy documents and generates interpretation queries (aclanthology.org/2026.lrec-1.651).
- CLASH finds contradictions across policy documents (2611.36774). CLAUSE benchmark: models struggle most with defects caused by missing text (2511.00340).
- GPT-4 tested on regulatory text with planted ambiguities (2412.20602).
- WhatDoTheyKnow publishes every FOI request and answer for all to see: closest model for "one question, answer for everyone". Indian procurement rules send query and answer to all bidders.
- Not found in 4 searches: the combination for student notices (find defect that flips a verdict, one two-option question, public answer, carried to every holder). Say "we did not find", never "first".

## Consensus messages to copy word for word at the end of the report
"Create or connect a free Consensus account to return more than 3 results per search in Claude Code.: https://consensus.app/sign-up/?utm_source=claude_code&auth=claude_code"
"Upgrade to Consensus Pro to include more data like study design and key takeaways for every result.: https://consensus.app/pricing/?utm_source=claude_desktop"

## Correction to the prior art list above (abstract pages opened by a reader, 28 December 2026)
- LREC 2026 (2026.lrec-1.651, "Mitigating Misinterpretation in Policy Documents...") is about documents for POLICYHOLDERS, not government policy. Do not call it public administration work.
- CLASH (2611.36774) is the closest detector: F1 0.840 to 0.921, and it found five real contradictions in public documents, three of them in a university's regulations and two in a US federal agency's personnel policies ("US" is our reading).
- ConRAP (2403.08053): contracts, questions for internal staff, F2 0.87, 70% rated useful.
- CLAUSE (2511.00340): 7,500 altered contracts. The abstract says models miss subtle errors; "missing text is hardest" is snippet only.
- None of the four abstracts describes sending a question to the issuer or publishing an answer. None covers notices.
