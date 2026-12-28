# Direction 5 analysis: memory under interference (lead researcher)

- MINTEval (2605.18565) [P]: 27.9% average in the abstract and Section 1; another section says 27.7% over six systems. Say "about 28%". Best system 33.4%. It already has "History" questions that ask for an earlier value, so recall of superseded facts is an existing test, not a new idea.
- LongMemEval (ICLR 2025): the 30% is a relative drop over all abilities, for long-context models. Commercial chat assistants: 97 questions, 2024 versions. Do not write "including knowledge updates lose 30%".
- "A chatbot has no memory system": false. Claude's help page says outdated lines move under a History heading in the same note (Pro, Max, Ultra). ChatGPT lets users correct or edit memories; its FAQ does not say what happens to old values.
- MERIT (2609.05441) [P]: 73% of stale failures happened while the current value was also in context. Showing the model both is not enough; code must choose.
- MemStrata (2606.26511) [P, single author]: RAG gave the stale value 15 to 40% of the time; a fixed key-based replace rule near 0.
- Bitemporal tables are a standard (SQL:2011). For one deadline with a known key this is ordinary engineering.

## What this means
- Kill as a headline. Keep as plumbing: the existing `notice / chain / assertion` tables already do it.
- The hard part is upstream: deciding that notice B changes field F of notice A for scope S. That is direction 2.
- The useful product line is a dated history: "on 28 November the app showed 10 December, because...". It is a receipt for disputes with an office.
