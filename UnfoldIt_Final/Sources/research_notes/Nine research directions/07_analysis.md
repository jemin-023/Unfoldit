# Direction 7 analysis: evidence authority by claim type (lead researcher)

CORRECTION to 07_sources.md: CLAIR-Fin EXISTS. Faria et al., FinNLP workshop 2026, arXiv 2608.13706, ACL Anthology 2026.finnlp-1.41. The scout's NOT FOUND was wrong. Full text read.

- Its own ablation argues against this direction. Removing the claim-type weighting was the smallest loss of any part: faithfulness 0.889 to 0.883, exact correctness 0.592 to 0.585, 500 questions. The authors say so.
- Its Hallucination Risk Index correlates with correctness at r = -0.072. Almost nothing. Do not copy it.
- Weights are "a fixed design prior rather than a learned or human-validated distribution". Bangladesh Bank annual reports, not notices.
- "Assistants quote the prose": Format as a Prior (AAAI 2026) found text preferred over tables (table share 0.398; 0.5 is neutral), 10 models, synthetic text converted to tables. GPT-4o-mini was the only commercial model. Supports the direction of the claim, not the word "often" for today's apps.
- Law: we found no rule that a table beats prose.

## The finding that matters most: newest is not always governing
Delhi High Court, 2023/DHC/000579 (opened, livelaw PDF), citing Varun Kumar Aggarwal and Supreme Court 1983 (Sanjay Gulati): the prospectus binds candidates and the authority. In that case the bulletin beat the admission form. A Supreme Court ruling on Punjab sports quota admissions (SCO.LR summary opened) quashed criteria changed midway. A search summary says corrigenda need a reserved power to amend. We looked in this judgment and did not find that wording, so it stays unverified.
-> "Newest printed date wins" is right for deadline extensions. For ELIGIBILITY, FEES or anything that makes the student worse off, the app must show both texts and say "the change may be open to question, ask the office". Never legal advice.

## What this means
- Kill weighting. Replace with a small fixed rule table: which kinds of field may be changed by which kinds of notice, and in which direction. If two sources disagree, show both.
