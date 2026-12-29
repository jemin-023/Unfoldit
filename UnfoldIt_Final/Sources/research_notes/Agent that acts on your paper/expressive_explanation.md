# Expressing the explanation: attractive, liked, and complete

**Checked 25 December 2026.** Builds on `interaction_science.md` and `comprehension_science.md`; their findings are reused, not repeated.

**Source labels.** No label = page opened and the relevant part read. **[tool]** = read in part or through a page-reading tool. **[snippet]** = search result only. **[abstract]**, **[vendor]** as named. **[earlier notes]** = already cited in this repo, not re-checked. **[we ran it]** = tested on our machine today. "Judgement" and "inference" are ours. No user has seen any design below.

## The answer in one minute

**Build a "Result Card" with a "Line Counter".**

1. **The card** shows status, your result, your date and one action. No tap is needed to see any of them.
2. **One calculated picture** sits below it: a date strip, or a told-against-written table.
3. **The Line Counter** says where every line of the paper went: "19 of 19 rules checked. 3 decide your result, 4 could matter, 12 are not about you." Tap any line to see it on the original page.
4. **Voice** reads the same facts in Hindi or Hinglish. **A WhatsApp card** shares them.

**Why this shape.** The best single new study found that a structured label with fixed fields was the only format to beat a scrolling story on understanding, and it was liked about as much. Fancy interactive charts were slowest and scored lowest.

**Why the Line Counter.** AI models are poor at noticing what is missing. So ordinary code must count, not the AI.

**The one hard limit.** Code can prove that every line was *placed*. It cannot prove that every line was *explained correctly*. Say "every line accounted for", never "nothing can be wrong".

## 1. Evidence: what helps, and what is only liked

### New findings

**Fixed-field labels, stories and interactive charts.** 454 people read a real privacy policy in one of five formats ([2026 preprint](https://arxiv.org/html/2603.04367v1)) [tool].

| Format | Correct answers | Average time | Engagement (1-5) | Effort (1-5, lower is better) |
|---|---|---|---|---|
| Plain text | 73.6% | 245 s | 2.25 | 3.47 |
| **Fixed-field label** | **78.1%** | 279 s | 3.08 | 2.79 |
| Scrolling story | 75.5% | 239 s | 2.90 | 2.85 |
| Interactive chart only | 72.7% | 328 s | 2.99 | 2.91 |

Plain text was clearly the least liked. The label-over-story gap was the only reliable difference in understanding. The readers were English speakers on desktops, and the paper's two engagement tables disagree in places. Treat the liking scores as rough.

**Linking each phrase to its source.** 20 people read AI summaries of medical notes. When the summary contained a planted error, correct answers rose **from 12.5% to 70%** with phrase-to-source links. With checked summaries the gain (75% to 90%) was not significant. Confidence did not change ([Traceable Text](https://arxiv.org/html/2409.13099v1)) [tool]. So source links work mainly as a *safety net*.

**Showing what was left out.** PaperTrail showed 26 researchers which claims an AI answer had omitted. Trust fell (3.68 against 4.22), usability fell (4.48 against 5.05), and **their editing behaviour did not change** ([PaperTrail](https://arxiv.org/html/2602.21045v1)) [tool]. So a long omissions panel is not enough. Ours must be one short count, with the risky lines pulled up to the card.

**Chat makes errors harder to see.** In two experiments, people spotted inaccuracies better in static text than in the same content from a text or voice agent ([Anderl et al. 2024](https://doaj.org/article/54a7df76752a4214898ff768fc2c9aa1)) [snippet]. This is a direct reason not to make chat the main display.

**Voice alone is weaker for hard content.** One 2025 study found 76% correct with text against 58% with audio for journal material, and 86% against 66% for patient instructions ([JMIR](https://www.jmir.org/2025/1/e69772)) [snippet]. Pictures with voice do better: slides with voiceover 65.7%, animated video 62.7%, comic 60.7%, text 57.2% ([Kraft et al.](https://pure.psu.edu/en/publications/a-randomized-study-of-multimedia-informational-aids-for-research-/)) [snippet].

**Voice helps readers who struggle with text.** Users with little schooling in Karnataka used audio less as they learned the words. Users who could not read did not show that gain ([Findlater et al. 2009](https://www.dgp.toronto.edu/public_user/ravin/papers/chi2009_literacy.pdf)) [tool]. So play voice *with* visible words that light up.

**Decoration costs learning.** A meta-analysis of 58 studies found that interesting but irrelevant extras lowered learning, most when static or placed beside a relevant diagram ([WSU](https://news.wsu.edu/2020/03/19/seductive-details-inhibit-learning/)) [snippet].

**Useful cues help.** Across 103 studies, cues that point to key content helped retention (g = 0.53) and applying it (g = 0.33). This comes from a secondary summary, so re-check it ([TUM Clearinghouse](https://www.clearinghouse.edu.tum.de/wp-content/uploads/2018/12/CHU_KR-22_-Schneider_2017_Lernmaterial_Hervorhebungen.pdf)) [snippet].

**A pause before agreeing helps a little.** Among 293 parents, 41.7% passed a quiz after timed slides against 17.4% after plain text. Burden rose with forced retakes. In the ungated versions, 97.3% of those who failed still agreed ([2026 preprint](https://arxiv.org/html/2604.09518v3)) [tool].

### Format by format: liking against understanding

| Format | Understanding | Liking | Use in our screen |
|---|---|---|---|
| Action card with fixed fields | **Good** (label study above) | High | **Main display** |
| Timeline or date strip | **Good**: 17% faster, 15% more accurate with diagrams ([Passera](https://acris.aalto.fi/ws/portalfiles/portal/9920876/JBTC_submission.pdf)) [earlier notes] | Not separately found | **Main picture** |
| Decision path | Some support from the same study. Nested menus hurt low-literacy users [earlier notes] | Unknown | We walk the path; the user sees only their branch |
| "What happens if" slider | **None shown**: no effect in a UK test of 2,442 people [earlier notes] | High in demos (judgement) | Optional. Show two or three fixed cases first |
| Old against new | No direct study found in two searches | Unknown | Use for replaced papers. Result first, wording second |
| Original page linked to plain words | **Strong for catching AI errors** | High: all 20 would use it | One tap from every fact |
| Coverage map | Untested. The nearest study lowered trust and usability | Risky if long | **One line, then expand** |
| Voice, Hindi or Hinglish | Weak alone, good with pictures | No Hindi against Hinglish comparison found in one search | Optional, always with text |
| Story, comic or animation | Small gains; voice does more of the work | High | Leave out of the first version |
| Follow-up chat | Mixed; errors are harder to spot | High | Small "ask about this line" box |
| WhatsApp card | No comprehension study found | Unknown | Output only, with status and check time |

**Where liking and understanding split most.** Infographics were preferred with no knowledge gain in three trials. A summary table raised scores on listed terms (+7.3%), lowered them on unlisted ones (-6.9%) and still raised trust [earlier notes]. **That is the exact danger of a pretty card: people stop looking for what it left out.** The Line Counter exists to answer this.

## 2. The recommended screen

### The three layers

| Layer | Time | What it holds | How it is reached |
|---|---|---|---|
| **1. Card** | 10 s | Status, result, date, one action, one warning | Already on screen |
| **2. Why** | 1 min | One picture, conditions, unclear points, safer choice | **Scroll, no tap** |
| **3. Every line** | Full | Line Counter, original page, plain meaning of each line | One tap |

**Layers must not hide key facts.** A click-to-expand policy scored 4.2% lower than control in a UK test, though not significantly. Its authors blamed the clicks [earlier notes]. So anything that changes money, dates, eligibility or duties must be in layers 1 or 2. Code enforces this (section 3).

### Wireframe A: the DU Ph.D. case

Facts from the [16 November](https://www.du.ac.in/uploads/new-web/17112026_Extension-of-lastdate-of-admission-to-PhD-Programme.pdf), [27 November](https://admission.uod.ac.in/userfiles/downloads/2026/26112026_Extension-LastDate.pdf) and [15 December](https://admission.uod.ac.in/userfiles/downloads/15122026_Extension_Notice.pdf) notices and the [refund rules](https://www.drbrambedkarcollege.ac.in/uploads/focus/Rules_for_Refund_of_Fees.pdf). Example reader: Phase I, withdrawing on 18 December.

```
+------------------------------------------+
| [<>] REPLACED TWICE                      |  LAYER 1
| Your paper: 16 Nov.  Newest: 15 Dec      |  10 seconds
| Checked today, 9:00                      |
|------------------------------------------|
|  YOUR REFUND                             |
|  50%  or  100%                           |
|  depends on your department              |
|                                          |
|  [!] Needs your department head's        |
|      approval in either case             |
|                                          |
|  [ ASK MY DEPARTMENT ]                   |
|  (>) Hindi   (>) Hinglish      [ Share ] |
+------------------------------------------+
|  WHY                                     |  LAYER 2
|              10 Dec    20 Dec    4 Jan   |  1 minute
|  General     |          .         .      |
|  ####100%####|==50%==25 Dec| 0%          |
|                      ^ YOU, 18 Dec: 50%  |
|  Extended departments                    |
|  ########100%##########|===50%===| 0%    |
|                      ^ YOU, 18 Dec: 100% |
|                                          |
|  WHAT CHANGED                            |
|  Your paper   25 Nov                     |
|  27 Nov       10 Dec                     |
|  15 Dec       20 Dec, "few departments"  |
|                                          |
|  [?] NOT CLEAR                           |
|  The notice does not name the            |
|  departments. It says to contact yours.  |
|                                          |
|  [i] WE ASSUMED                          |
|  The refund rules follow the extended    |
|  date. The rules do not say so directly. |
+------------------------------------------+
|  EVERY LINE            31 of 31 placed   |  LAYER 3
|  Notice, 15 Dec  12 lines                |  one tap
|   1 for you | 1 unclear | 10 background  |
|  Refund rules    19 rules and notes      |
|   3 decide your result                   |
|   4 could matter            [ See them ] |
|  12 not about you           [ See why  ] |
|  [ Open the original page ]              |
+------------------------------------------+
```

**The coverage map found something useful.** The refund rules end with a note: a student who withdraws must pay the fee again on re-admission. A short summary could easily drop it. It belongs under "could matter".

**The notice names its own contact.** The 15 December notice says "Students may contact their respective departments for further information." So the first question should go to the department, not the Admission Branch. The third report does not mention this line.

How we counted (by hand, our split):

| Refund rules | Count | Class for this reader |
|---|---|---|
| A(f), (g), (h): Ph.D. withdrawal | 3 | Decide the result |
| A(d) false documents, A(e) death, two re-admission notes | 4 | Could matter |
| A(a) to (c) general rows; B; C; D; E(a) to (f) | 12 | Not about you |

Rows A(a) to (c) say "a student", without excluding Ph.D. students. Treating the Ph.D. rows as the ones that apply is our reading. The screen should say so under "See why".

### Wireframe B: about to pay a fee (Said vs Signed)

Uses the **invented** coaching advert and terms from the third report. The payment date is also invented.

```
+------------------------------------------+
| [X] 4 OF 5 PROMISES ARE NOT SAFE         |  LAYER 1
| You are about to pay Rs 60,000           |
| Pay by: 12 Jan 2027                      |
|------------------------------------------|
|  "Full refund in 30 days"                |
|  The paper says something else.          |
|                                          |
|  Leave on day 20:                        |
|  TOLD  Rs 60,000   WRITTEN  Rs 0         |
|                                          |
|  [ HOLD OFF ]    [ ASK TO ADD THIS LINE ]|
|  (>) Hindi   (>) Hinglish      [ Share ] |
+------------------------------------------+
|  TOLD              WRITTEN               |  LAYER 2
|  30-day refund     [X] 7 days, less      |
|                        Rs 8,000 (term 4) |
|  Daily doubts      [~] "when faculty     |
|                        available" (term 5)|
|  20 mock tests     [-] not in the paper  |
|  Free transfer     [-] not in the paper  |
|  40 per batch      [=] written (term 2)  |
|                                          |
|  IF YOU LEAVE, YOU GET BACK              |
|           day 1-7     day 8-30           |
|  Told     60,000      60,000             |
|  Written  52,000*     0                  |
|  * only if you ask in writing            |
|                                          |
|  [!] Term 6: "Only the terms written     |
|      here apply." So a promise that is   |
|      missing here may not count.         |
+------------------------------------------+
|  EVERY LINE   6 of 6 terms, 5 of 5       |  LAYER 3
|  promises placed      [ Open original ]  |
+------------------------------------------+
```

"Hold off" and "Ask" get equal size. Do not write "scam" or "they must honour this". The paper may be wrong by mistake, and this is not legal advice.

### Status system

Every status has a **word, a shape and a colour**. WCAG, the web accessibility standard, says colour must not be the [only way](https://www.w3.org/WAI/WCAG20/Understanding/use-of-color) to convey meaning [snippet]. Contrast is against white text, calculated by us; the usual minimum is 4.5.

| Status | Shape | Colour | Contrast | Means |
|---|---|---|---|---|
| Current / Written | Tick | Green `#0B6B4F` | 6.5 | Checked against a source |
| Replaced / Weaker | Double arrow / wave | Amber-brown `#8A4B00` | 6.8 | Something changed |
| Not clear | Question mark | Purple `#6B21A8` | 8.7 | Two readings, or none |
| Contradicted / Late | Cross | Red `#B42318` | 6.6 | You may lose something |
| Not in the paper / Not about you | Dash | Grey `#4B5563` | 7.6 | Silent or not relevant |
| Your next step | Filled button | Blue `#1D4ED8` | 6.7 | Tap here |

**Colour shows certainty and consequence, never "importance".** Do not show green unless a check was made. "Not checked against later notices" is grey.

### Accessibility, cheap phones and small data

- **Text:** 16 px or larger. Avoid justified text and italics (judgement).
- **Buttons:** 48 px high. The [WCAG minimum](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) is 24 by 24 px [tool].
- **Pictures:** each has a one-sentence text version made from the same data. Screen readers get that sentence.
- **Voice:** never auto-play. Highlight the sentence being spoken.
- **Language:** switch in place. Keep official English terms beside the Hindi, because the office uses them.
- **Data target (ours, not measured):** under 150 KB for the first result, excluding the user's own upload. Send JSON and draw on the phone. Load audio and page images only on tap.
- **Weak phones:** no video, 3D or heavy animation. One short fade when a result changes, off if "reduce motion" is set. In Q3 2026 the largest share of Indian phone shipments, 40.6%, was the US$100-200 band ([IDC report](https://iconnect007.com/article/152471/india-smartphone-shipments-drop-233-in-q3-2026-amid-rising-prices/152468/aep)) [snippet].
- **Offline:** keep the last result saved, with its "checked at" time.

## 3. How to guarantee completeness

**Why not ask the AI "did you miss anything?"** AbsenceBench tested whether models can name lines removed from a text. The best average score was 71.2 out of 100. It got harder when only a few lines were missing. Putting a visible placeholder where a line was missing helped a lot ([AbsenceBench](https://arxiv.org/html/2506.11440v1)) [tool]. These are 2025 models, so newer ones may do better. The lesson holds: **give every line an ID, so a gap becomes visible to code.**

### The pipeline

| Step | Who | What happens |
|---|---|---|
| 1. Read the page | OCR (text reading) | Get text *and* the box where each line sits |
| 2. Split | Code | One rule, table row, note or sentence = one segment, with an ID. Footnotes, stamps and handwriting get IDs too |
| 3. Confirm the reading | Code, then user | Show unclear words as a crop: "Is this 20 or 26?" |
| 4. Place each segment | AI | Class, plain meaning, reason, exact quote |
| 5. Check | Code | The checks below |
| 6. Repair | AI, twice at most | Only the failed segments are sent back |
| 7. Show | Code | Anything still failing appears as "We could not read this. See the original" |

**Step 1 matters more than it looks.** We opened the four real DU files today. The 27 November notice is a scan with **no text layer**: extraction returned nothing useful. The 16 November text layer says "hercby notificd" and "tillWednesday" [we ran it]. A pipeline that trusts PDF text would silently miss a whole notice. Rule: if a page has very few words but is not blank, run OCR.

**Tools for step 1.** [Sarvam Parse](https://docs.sarvam.ai/doc-ai/parse/overview.md) returns blocks with type, reading order and box, and covers Hindi [snippet, vendor]. It costs [₹0.50 a page](https://docs.sarvam.ai/api/pricing.md) before tax [tool, vendor]. Its page limit is given as both 10 and 30, so test it. We have not tested its accuracy.

### The code checks

| Check | Rule | If it fails |
|---|---|---|
| **Count** | Every segment ID appears exactly once; no invented IDs | Block and repair |
| **Quote** | Each quote is found word for word in its segment | Block |
| **Numbers and dates** | Every amount, date and percentage shown is in the source, or is the output of a named formula | Block |
| **Unused values** | Every date and amount in the source is used, or placed with a reason | Move to "could matter" |
| **Duty words** | A segment with *must, shall, may, only, except, unless, not, within, non-refundable* or ₹ cannot be filed as "background" | Send to review |
| **Lost conditions** | If the source has a limiting word (*few, only, subject to, with approval*), the plain version must carry it | Send to review |
| **Upward rule** | Anything about money, deadline, eligibility or duty must appear in layer 1 or 2 | Block |
| **Weekday** | "Sunday, December 20, 2026" must match the calendar | Warn |

**We ran a toy version** on the 15 December notice, split into 12 segments, with text corrected by hand [we ran it]:

| Planted fault | Caught? |
|---|---|
| "Contact your department" line dropped | Yes, by the count check |
| Date changed to 30 December | Yes, by the date check |
| "Contact your department" filed as background | Yes, by the duty-word check |
| "for few departments" changed to "for **all** departments" | **No. It passed** |

**The last row is the most important result here.** Counting and number checks do not catch a lost condition. That is why the "lost conditions" check exists. It still needs a second AI pass that compares each plain sentence with its source, and a person for notices served to many readers. We have not built or tested that part.

### The visible count

- Write: **"31 of 31 lines placed. 1 not clear."**
- Do not write "100% understood" or show a green ring at 100%. It would suggest correctness.
- If a line cannot be read: "30 of 31. One line is unreadable." Show the crop.
- "Not about you" always has a reason: "This row is for revaluation fees."
- If the user's facts change, code re-runs the classes. A line can move from "not about you" to "decides your result".

## 4. How the pictures are made

**Rule: AI fills in data. Code draws.** An image generator can misprint a date, cannot link to a source line, and must be run again for each change. Google warns that its own notebook infographics ["may contain visual or factual inaccuracies"](https://support.google.com/gemininotebook/answer/16758265) [tool, vendor].

### Five templates cover the first version

| Template | Used when | Drawn from |
|---|---|---|
| **Date strip** | Result depends on a date | Rule rows and the user's date |
| **Told / Written** | Promises exist | Promise and clause pairs |
| **Old / New** | Paper was replaced | Notice chain |
| **Money bars** | Two or more outcomes in rupees | Formula outputs |
| **Checklist** | Documents or steps needed | Duty segments |

Code picks the template from the data. If nothing fits, use the checklist. Never force a picture.

### Libraries

| Job | Choice | Why |
|---|---|---|
| Draw on the phone | Hand-written SVG in React | Small, sharp, readable by screen readers |
| Date and money positions | A few lines of code, or `d3-scale` | No full chart library needed |
| Share image | [Satori](https://github.com/vercel/satori), then [resvg-js](https://github.com/thx/resvg-js) | Turns the same card into SVG, then PNG |
| Show the original | [PDF.js](https://mozilla.github.io/pdf.js/) with boxes drawn over it | Tap a fact, see the line |
| Share | [Web Share](https://web.dev/articles/web-share), with download as fallback | Opens the phone's share sheet [snippet] |

**Hindi worked in our test.** Satori 0.67.1 with Noto Sans Devanagari drew conjuncts such as क्षेत्र, प्रक्रिया and विद्यार्थी correctly, matching Chromium by eye. The 1000 × 1000 PNG was **51 KB** [we ran it]. Two warnings: this was a few phrases, not a full test, and the "⟳" symbol came out as an **empty box**. Draw icons as shapes, not as text symbols.

**The WhatsApp card** holds the status, result, date, "checked at" time and a link. It leaves out name, application number and department by default. An old card can itself go out of date, so print: "Correct when checked on 18 Dec, 9:00. Tap for the latest." Whether WhatsApp keeps a caption sent with an image this way was **not verified**.

### The JSON the AI fills

Shortened. `calc` values are written by code, never by the AI.

```json
{
  "doc": {"id": "du-2026-12-15", "issuer": "University of Delhi",
          "date": "2026-12-15", "type": "admission_notice"},
  "segments": [
    {"id": "n7", "class": "unclear", "topic": "deadline",
     "quote": "for few departments has been further extended till Sunday, December 20, 2026",
     "plain_en": "Some departments now have until 20 December. The notice does not name them.",
     "plain_hi": "कुछ विभागों के लिए अंतिम तिथि 20 दिसंबर है। नोटिस में उनके नाम नहीं हैं।",
     "conditions": ["only some departments"],
     "reason": "Your department may or may not be included",
     "layer": 1},
    {"id": "n8", "class": "affects_you", "topic": "contact",
     "quote": "Students may contact their respective departments for further information.",
     "plain_en": "Ask your own department.",
     "plain_hi": "अपने विभाग से पूछें।",
     "conditions": [], "reason": "Tells you whom to ask", "layer": 1}
  ],
  "facts": [
    {"id": "f1", "kind": "date", "value": "2026-12-20",
     "segment": "n7", "raw": "December 20, 2026"}
  ],
  "rules": [
    {"id": "r_g", "segment": "A.g", "if": "withdraw_date <= last_date + 15d",
     "then": {"refund_pct": 50}, "needs": ["head_of_department_approval"]}
  ],
  "open_points": [
    {"segment": "n7", "slot": "department_extended",
     "readings": ["yes", "no"], "ask": "department"}
  ],
  "assumptions": ["Refund rules use the extended last date"],
  "visual": {"template": "date_strip", "lanes": ["general", "extended"]},
  "next_step": {"action": "ask", "target": "department", "segment": "n8"},
  "calc": null
}
```

Classes: `decides_result`, `affects_you`, `could_matter`, `not_you`, `unclear`, `background`, `unreadable`.

**Technical notes for the Claude API** (checked today):
- [Structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs) make the reply follow the schema. They **cannot be combined with the built-in citations feature**; the API returns an error. So carry your own segment IDs and quotes, as above.
- The schema [cannot demand "exactly 31 items"](https://platform.claude.com/docs/en/build-with-claude/structured-outputs/schema-rules), and text length is not enforced. Your code must count.
- A stricter option is one required field per segment ID. This makes skipping a line much harder. But it changes the schema for every document, which adds compile time. Start with a list plus the count check.
- The built-in citations feature can [cite text but not images](https://platform.claude.com/docs/en/build-with-claude/citations), so scans need OCR first in any case.

### Voice

- Write the script from the same JSON. Code inserts the numbers.
- Sarvam advises Hindi words in Devanagari and English words in Latin letters. **Romanised Hindi lowers quality** ([guide](https://docs.sarvam.ai/api/api-guides-tutorials/text-to-speech/best-practices.md)) [tool, vendor]. So Hinglish needs two versions: Latin letters on screen if the user prefers, mixed script for the voice.
- Price: [₹3.00 per 1,000 characters](https://docs.sarvam.ai/api/pricing.md) on Bulbul v3 [tool, vendor]. A 200-character card costs about ₹0.60 and a 900-character minute about ₹2.70, before tax (our arithmetic). Save the audio so shared notices are paid for once.
- Pages disagree on whether v3 reads dates and rupees correctly without help. Spell out dates in words and listen to every demo clip.

## 5. Testing that people understand it and like it

**Measure both, and never average them.** A liked card that misleads is a failure.

| Measure | Question | Our target (judgement) |
|---|---|---|
| **Correct result** | "How much do you get back, and by when?" | 80% or more |
| **Correct next step** | "What will you do now?" in their own words | 80% or more |
| **Doubt noticed** | "Is anything not settled?" | 70% or more |
| **Hidden line** | A question on a "could matter" line, such as re-admission | No worse than with the original |
| **Over-confidence** | Share who are wrong but "very sure" | Lower than the chatbot group |
| **Error caught** | One planted wrong date. Do they notice? | Higher than without source links |
| **10-second test** | Show layer 1 for 10 s, hide it, ask the result | 70% or more |
| **Liking** | "Which would you send to a friend?" plus a 1-5 score | Prefer ours, *after* the scores above pass |

**Small study: 24 students, one day.**

1. Use two papers: the DU set and the coaching terms.
2. Each student sees both papers, one in our card and one in a **strong rival**. Swap the order and the pairing.
3. The rival is a well-written plain page for 12 students, and ChatGPT with the strong prompt for 12.
4. Ask the understanding questions **before** the liking questions.
5. Include 6 or more people who prefer Hindi, and at least 4 on cheap Android phones.
6. Two days later, ask one question again by message, if they agreed to it.

**What 24 people can show.** Only large gaps. With 20 people in each of two separate groups, a rise from 40% needs to reach roughly 80% to be detected reliably (our calculation). Report counts, such as "9 of 12", not percentages with decimals. For the first two days, five students and the 10-second test are enough to find bad wording.

**Kill rule.** If the plain page does as well on result and next step, keep the card for looks but stop claiming better understanding. If the hidden-line score is *worse* than with the original, fix the card before anything else.

## 6. Build plan, limits and the demo

| | Two days | Several weeks |
|---|---|---|
| **Papers** | DU set and invented coaching terms, segmented by hand | Any clear notice, with AI placing and code checking |
| **Screen** | Layers 1 to 3, two templates (date strip, Told / Written) | All five templates, saved offline |
| **Checks** | Count, quote, numbers and dates | Lost conditions, second AI pass, test set of 50 notices |
| **Voice** | Two recorded clips, Hindi and Hinglish | Made on demand and saved |
| **Share** | One PNG card | Card with a live "still current?" link |
| **Leave out** | Animation, comics, free chat, long sliders | Same, unless a test supports them |

### Possible, limited or not possible

| Request | Verdict |
|---|---|
| "Covers the whole information" | **Possible as "every line placed"**. Not possible as a promise that every meaning is right |
| Attractive without losing facts | Possible: pictures are drawn from checked data |
| Works on any scan | **No.** Bad photos and handwriting will fail. Say which lines could not be read |
| Reads aloud in Hinglish | Possible, using mixed script |

### Failure cases

| Failure | Safeguard |
|---|---|
| Card looks certain when the paper is not | "50% or 100%" stays split. Never pick one, never average |
| Wrong class: "not about you" is wrong | Reason shown, one tap to say "this is about me", then recalculate |
| OCR reads 20 as 26 | Weekday check, then show the crop and ask |
| Long document gives 400 lines | Group by section: "Section C, 12 lines, all about hostels". Counts still add up |
| Shared card goes stale | Time stamp and live link |
| Hindi and English versions differ | Both come from the same facts. Code compares numbers, dates and conditions |
| Instructions hidden in the paper ("ignore the above") | Paper text is data only. It can never trigger a send |

### The demo moment: "Pick any line"

1. Hand a judge the printed refund rules. "Put your finger on any line."
2. Search or tap that line in the app. It opens at once: its class, its plain meaning, the reason, and the line lit up on the original.
3. If they pick the re-admission note: "Most summaries could drop this. If you withdraw and come back, you pay again."
4. Then say: "A chat reply gives you a summary. You cannot see what it skipped. Here you can check every line."

Rehearse it with every line of the document. Do not claim that ChatGPT or Gemini *would* miss the line unless you have tested it. A strong prompt can also ask a chatbot for a line-by-line table. Our difference is that code does the count, and the check runs every time without being asked.

## Not verified

- **Real app screens.** The Mobbin library refused access: it needs a paid plan. No existing app's screens were reviewed.
- **Old-against-new displays, WhatsApp cards, and Hinglish against Hindi understanding.** No direct study was found in the one or two searches made for each.
- **Several studies were seen only as search results** and are labelled. Open them before putting numbers on a slide.
- **Our own tests** covered one short notice and one image. OCR accuracy, Sarvam voice quality, a cheap Android phone and WhatsApp sharing were not tested.
- **Evidence from India is thin.** The new format studies used English readers, mostly outside India.
