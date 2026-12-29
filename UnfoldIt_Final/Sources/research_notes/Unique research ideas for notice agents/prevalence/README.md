# How often does a deadline extension disturb another rule?

28 December 2026. One coder. Rules in `PROTOCOL.md`; every rule with its quote and link in `table.csv`.

## Headline
**7 of 27 read cycles (26%) have at least one rule tied to the closing date.** All seven have an eligibility rule; one (IGNOU) also has a refund rule.

| Group | In the set | Read | Any closing-date rule | Eligibility rule | Event plus printed date (BOTH) |
|---|---|---|---|---|---|
| Recruitment | 2 | 2 | 2 | 2 | 2 |
| Admission and entrance | 23 | 21 | 5 | 5 | 0 |
| Scholarship | 4 | 4 | 0 | 0 | 0 |
| **All** | **29** | **27** | **7** | **7** | **2** |

- UPSC and SSC were known before the count began. **Without them: 5 of 25 (20%).** That sits right on the 1 in 5 line set earlier for keeping ripple as only a demo.
- Two recruitment cycles are not a rate.
- 15 of the 27 read cycles have at least one eligibility rule with a fixed printed date. Those stay put when a deadline moves. This is the more common design.
- **UNREAD:** GUJCET 2026 (booklet not found, issuer page shows only 2027) and Jamia Millia Islamia (prospectus found, over the fetch tool's 10 MB limit). If both had such a rule the figure would be 9 of 29; if neither, 7 of 29.

## Do the extensions deal with it?
| Cycle | Rule tied to the closing date | Extension |
|---|---|---|
| SSC CGL | Category status, creamy layer, 3 years' service, ex-serviceman service | **Addressed** (para 4) |
| UPSC Civil Services | OBC and EWS certificate dates, OBC status | Extension notice not found; press quote is silent. Certificates settled 8 months later |
| KEAM | Six month certificate freshness, internship, sponsor's visa | Silent |
| OJEE | Nursing registration date, one year of experience | Silent |
| BHU | Four years' service, for children of contract staff | Silent |
| IGNOU | Age 18 for one certificate course; 60 day refund limit | Silent |
| NEET UG | One general line: eligibility is determined on the last date | Silent |

Of the 6 where an official extension was read, **1 addresses the rule and 5 are silent.**

**Size of effect:** outside UPSC, SSC and NEET's general line, these rules cover narrow groups (a quota, a nursing course, one certificate). The share of cycles is not the share of applicants. NEET's line may matter little, because its age rule has its own fixed date.

## UPSC: settled, but late
- The notice wants OBC and EWS certificates issued "not later than the closing date ... i.e. 24th February, 2026" (cl. 9(2), 9(3)).
- UPSC's own extension notice was **not found after 5 searches** and a look at its exam page, which shows 27 February but lists no extension document. The wording quoted by the [Daily Jagran](https://www.thedailyjagran.com/education/upsc-cse-2026-registration-date-upsc-extends-cse-ifs-application-deadline-till-feb-27-apply-now-at-upsconlinenicin-details-10300564) covers only the application form.
- **UPSC's result notice of 5 November 2026 settles the certificates:** they must be "issued by the closing date of the application of the Civil Services (Preliminary) Examination, 2026 i.e. 27.02.2026" ([PIB](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2333275), para 2).
- So do not say "UPSC never resolved it". A fair line: "The notice carried two dates. The first official answer we found came about eight months later." A UPSC notice of 19 June 2026 could not be opened and may have said it sooner.
- `novelty_attack.md` left this open; it needs this update.

## Who could gain or lose, from quoted text only
Which way a silent extension falls is disputed in court (see `scope_validity_ripple.md`), so these are "could".

**Could become eligible**
- UPSC: certificate dated 25 to 27 February. SSC: three years' service completed 23 to 25 June.
- KEAM: internship finished in the first days of February. OJEE: nursing registration or one year of work reached 23 to 29 March.
- BHU: parent's fourth year completed 26 to 27 July. IGNOU: turned 18 by the new last date.

**Could become ineligible, even after applying on time**
- KEAM: a quota certificate "obtained not earlier than six months from the last date". One dated 31 July to 5 August 2025 passes against 31 January and fails against 6 February.
- KEAM: a sponsor's visa that ran out between the two dates.
- SSC and UPSC: OBC candidates who entered the creamy layer between the two dates.

The KEAM certificate rule is the best new example. It looks backwards, so a later deadline makes an old certificate too old.

## Blind test
`blind_questions.json`: 15 questions, 10 cycles, 5 per answer. `answer_key.json`: answers, reasoning, clauses. In 7 the extension changes the verdict or its certainty.
- **Ask each question in a new chat.** The UPSC questions share clauses, and one shows the November notice.
- Two "not settled" items (KEAM, OJEE) rest on silence alone. A careful reader could defend another answer. Report scores with and without them.
- Have a second person answer blind first.
- A script checked excerpts against the extracted text. Exceptions, copied from scans or web pages: the DU, KCET and UGC NET extensions, IGNOU's extension, UPSC's extension wording and result notice, and the MHT CET date table (reset as a sentence). In the UPSC OBC clause a page number falls mid-sentence and was removed. The SSC service row was reset from a table.

## Limits
- The 29 cycles are large, well known ones that were extended. They are not a random sample.
- Bulletins were searched by term list. Rules inside images or in unusual wording can be missed, so counts are a floor.
- Documents pointed to elsewhere (each CUET university, each law university, counselling rules) were not read, and closing-date rules may sit there.
- The WBJEE bulletin did not show its old 5 April deadline in our search.
- GATE, AP EAPCET and MHT CET were read in reissued versions. JEE Advanced, AISSEE and CUET PG were read from another site's copy. Scholarship guidelines are standing texts; AICTE's is from 2020-21.
- Later KEAM, OJEE, BHU and IGNOU notices were not searched for a clarification.
