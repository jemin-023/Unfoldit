# Protocol: does a deadline extension disturb other rules? (28 December 2026)

Written before any original in this set was opened by me. **Known beforehand** from sibling notes: SSC CGL 2026 and UPSC Civil Services 2026 have such rules; NTA tables for UGC NET, CMAT and CUET PG are silent on eligibility. So this is not blind. Changes after this point go in "Amendments" only.

## Population
All 29 rows of `../../Nine research directions reconsidered/notice_changes_table.csv` with deadline_extended=yes or reopened_after_closing=yes. No row is added or dropped. Groups: recruitment (2), admission/entrance (23), scholarship (4). Two recruitment rows cannot give a rate; the headline is given with and without them.

## What counts as read
- `original_read=yes`: I opened the full bulletin, prospectus, advertisement or guideline containing the eligibility and document rules, right edition. A short public notice that points to a bulletin is not enough: `partial`. A bulletin printing the new date is read but marked "revised copy". Otherwise UNREAD. Never inferred from another year.
- `extension_read=yes`: issuer's own extension document or page opened. News does not count.
- "Has a rule" uses original_read=yes. "Extension addresses it" uses both=yes.

## Dependent rule
A rule in the original, other than the application, fee payment and correction deadlines themselves, whose test date is the closing date or was printed as the same date. Types: age, qualification, category certificate (including creamy layer and EWS), experience, attempts, document validity, late fee, refund, other. **Eligibility rules** (all but late fee and refund) are subtotalled apart from **money rules**.
Not counted: "no applications after the last date"; the fee deadline; correction window.

## Anchor classes (per rule)
- LITERAL: a printed date only.
- EVENT: "closing date", "last date of application" or equivalent, no date.
- BOTH: event and printed date in the same rule.
- NONE: a rule of these types with no stated date.
- OTHER EVENT (recorded, never counted as EVENT): admission, counselling, exam date, "at the time of application".
A cycle's LITERAL rules are recorded even when unrelated to the closing date, since they show what stays.

## Effect after the extension (per rule)
- moves (stated); stays (stated or literal); silent but event-anchored; contradicts itself (BOTH, unresolved); not stated.
- "Addresses it" = the extension names the rule, its type, or the crucial date. "Other terms unchanged" is coded `generic`, not as addressing.
- Several extensions: code the first; note if a later one addresses the rule.

## Headline
X of N read cycles have at least one EVENT or BOTH rule; how many extensions address it; how many BOTH. Threshold set earlier: below 1 in 5, ripple stays a demo.

## Quotes
From extracted text or page images, not from a fetch tool's summary. One coder.

## Amendments
Made during coding, before counting:
1. "Standing" flag: scholarship guidelines are not reissued each year, so the version the portal links today counts as the original. "Revised copy" flag: GATE, AP EAPCET and MHT CET documents were reissued after or during the extension. "Third-party copy" flag: JEE Advanced, AISSEE and CUET PG bulletins were read from another site's copy, as the issuer's was gone or not found.
2. Sending papers to an office by the last date is a submission step, not a test of the candidate, so it is not counted. This covers the WBJEE fee concession request and the KEAM NCC line. WBJEE was counted in a first tally (8 of 27); a review found that inconsistent with KEAM, and it was removed (7 of 27).
3. BHU's "applied before the last date" sports line is the application deadline itself, so not counted.
4. Late fee windows printed as dates are LITERAL and never enter the headline.
5. Large bulletins were searched by term list, not read line by line. Text inside images can be missed.
6. CLAT: the issuer puts its eligibility and document rules on web pages, so those count as the original. Each law university's brochure was not read.
7. Three pages that refuse the fetch tool (PIB, UPSC) were read in a normal browser. The UPSC notice came from a copy saved earlier in this project.
