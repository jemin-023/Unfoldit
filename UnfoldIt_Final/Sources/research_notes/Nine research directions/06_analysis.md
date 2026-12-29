# Direction 6 analysis: structural verification (lead researcher)

- "They read text, they do not verify structure": first half false. OpenAI, Anthropic and Google documents (scout, read 28 Dec 2026) say page images go to the model. Second half: none describes a completeness check.
- LED (2603.17265) [P]: injected errors, classifies faults in a given layout; best detection accuracy 0.636. Not a reading test. Do not use it to say chatbots misread notices.
- MoDora: flattening costs about 15 points in its own ablation. Our notices are one or two pages; hierarchy matters little.
- Full LED style error typing is overkill for a one page notice.

## Our own small test: unread ink [Own]
Script `ink_test/ink_test.py`, output `ink_test/result.txt`. 7 pages from 3 PDFs already in evidence/inputs. OCR: Windows, English. Idea: cover every word the OCR read, then report text-sized ink that is left.
- Deleted lines noticed: 258 of 262 (first version 221; missed ones were in tilted tables, then the frame removal was fixed).
- Untouched pages: 47 leftover regions. On inspection most are real unread marks: Hindi text (English OCR), logos, larger signatures, "Sd/-". Others are false alarms (ruled lines, page corner shadow, scanner badge, and the calendar's white-on-black header, which the OCR HAD read).
- It misses real ink too: the small handwritten initials at the foot of refund pages 1 to 4 were neither read nor flagged. All 4 missed deletions are on the calendar page.
- It exposed a real silent miss: the word "re-checking" in refund table C was skipped by the OCR with no warning.
Limits: tuned on the same 7 pages; deleting a whole line is the easy case; clean scans, not phone photos; it cannot see a WRONG reading, only a missing one; about 7 marks per page is too many to show, so logos, signatures and header/footer must be filtered and Hindi OCR added.

## What this means
- Keep, renamed: "marks most text-sized areas it could not read". Never say "nothing is skipped". A visible mark on unread ink is easy to demo and we found no modern benchmark or chatbot document that describes it.
- Pairs with the two-reader check: ink check catches missing text, second reader catches wrong text.
