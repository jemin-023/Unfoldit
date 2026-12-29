# Reading, matching and comparing photographed notices

Research date: 28 December 2026. Builds on `scanning_features.md` and `our_method_test.md`; only new, corrected or contradicted points are given.

**Labels.** [READ] relevant full-text parts read, through a page-reading tool. [ABSTRACT]. [SNIPPET]. [OWN TEST] run today on synthetic pages. (P) preprint, (PR) peer reviewed, (V) vendor. Numbers from [READ] sources passed through an extraction model. I re-queried the CHAOS-Bench, MDPBench and FinCriticalED rows a second time and they matched. Re-check any other number before it goes on a slide.

**Three answers first**
1. **Similarity finds the notice family. It cannot tell the version.** In our test, the image hash of two versions that differ in one digit was identical in the median case (distance 0 of 64).
2. **If the ledger already holds both versions, compare the date patch before trying OCR.** Line the photo up with each stored copy and compare that patch. On synthetic pages, with the exact original stored, this picked the right version in 478 of 480 simulated photos where only one digit differed. Rejecting unseen versions needs a strict cut-off, which let through 1 of 120 but sends 25% to 60% of photos to OCR or a retake.
3. **"900 px per page" measures the wrong thing, and was too low for Tesseract in our test.** Gate on the height of the digits on the date line, in pixels.

## 1. How accurate are OCR and vision models on photos and on Hindi?

### Takeaway
Photos cost every system accuracy, and Hindi costs more. The best 2026 systems hold up on both, but classic pipelines collapse on tilted or bent pages unless the page is straightened. No published accuracy figure for ML Kit on Hindi was found.

### Cited Findings

**Photos versus clean files**
- MDPBench: 3,400 images, 17 languages, including Hindi. Pages were printed or shown on a screen, then photographed twice indoors and once outdoors, with bends, tilt, shadow and glare. Average drop: **17.8% on photos, 14.0% on non-Latin scripts** [READ] (P; also listed as a NeurIPS 2026 poster) — [arXiv 2603.28130](https://arxiv.org/html/2603.28130v1)

| MDPBench overall score, 0 to 100 | Digital | Photo | Hindi | Source |
|---|---|---|---|---|
| Gemini 3 Pro preview | 90.4 | 85.1 | 90.4 | original paper |
| Claude Sonnet 4.6 | 85.0 | 69.3 | 71.7 | original paper |
| ChatGPT 5.2 | 85.6 | 63.0 | 63.4 | original paper |
| PP-StructureV3 (classic pipeline) | 56.2 | 41.7 | **7.7** | original paper |
| Claude Opus 5.5 | 92.81 | 86.97 | 92.64 | Baidu report |
| GPT-6 Astra | 92.26 | 84.92 | 91.34 | Baidu report |
| Gemini 4 Argon | 88.84 | 84.44 | 93.20 | Baidu report |
| PaddleOCR-VL-1.8 (0.9B, open) | 93.51 | 90.08 | 94.32 | Baidu report |

- The last four rows come from the PaddleOCR-VL-1.8 report by Baidu, which is scoring its own model [READ] (P, V) — [arXiv 2612.04209](https://arxiv.org/html/2612.04209). The Hindi column mixes digital and photographed pages. The score also covers tables, formulas and reading order, so it is **not** a character accuracy.
- In Hindi, models keep the base letters and drop vowel signs [READ] — [arXiv 2603.28130](https://arxiv.org/html/2603.28130v1)
- Real5-OmniDocBench re-photographed 1,355 pages under five conditions. Normalised text edit distance, lower is better [READ] (P; PaddlePaddle hosts the dataset) — [arXiv 2603.04205](https://arxiv.org/html/2603.04205)

| | Scan | Bent | Screen photo | Lighting | Tilted |
|---|---|---|---|---|---|
| PP-StructureV3 (classic) | 0.094 | 0.376 | 0.204 | 0.158 | **0.557** |
| Gemini 3 Pro | 0.071 | 0.086 | 0.084 | 0.073 | 0.080 |
| PaddleOCR-VL-1.6 | 0.036 | 0.049 | 0.045 | 0.042 | 0.045 |


**Hindi print**
- Book pages, character accuracy: **Tesseract 95.0%, Google Cloud Vision 97.3%**, the authors' own pipeline 98.1% (given correct word boxes) [READ] (P) — [arXiv 2205.06740](https://ar5iv.labs.arxiv.org/html/2205.06740). This is a 2022 test on books, not photos.
- IndicVisionBench Hindi, character error score, lower is better: Gemini 2.5 Flash 5.88, Chitrapathak-2 8.36, Surya 8.38, GPT-4o 35.54 [READ] (P) — [arXiv 2602.16430](https://arxiv.org/html/2602.16430). Chitrapathak is the authors' own model.
- Rendered Hindi sentences, character error: Claude Opus 4.7 0.78%, GPT-5.5 1.22%, Gemini 2.5 Flash 1.25%, EasyOCR 2.82% [READ] (P, single author, N=100) — [arXiv 2606.29213](https://arxiv.org/html/2606.29213), [Consensus](https://consensus.app/papers/details/w:8b49674e-6787-4c62-9933-7e6e998c40ab/?utm_source=claude_desktop). Its "real scans" are Sanskrit phrases, as earlier notes already warn.
- Sarvam: only a handwriting result was found, 13.8% character error on 531 Hindi samples, against 59.4% for the best Tesseract setting [SNIPPET] (P) — [arXiv 2602.18089](https://arxiv.org/pdf/2602.18089)

**Digits and dates**
- **Devanagari numerals:** on 100 clean sentences, classic EasyOCR made 69 numeral errors; the three vision models counted made 3 to 7. EasyOCR often wrote them as Latin digits [READ] — [arXiv 2606.29213](https://arxiv.org/html/2606.29213)
- **FinCriticalED:** 859 pages of English financial and legal documents, scored on whether each fact survived [READ] (P) — [arXiv 2511.14998](https://arxiv.org/html/2511.14998)

| | Numbers correct | Dates correct | ROUGE-1 |
|---|---|---|---|
| PP-OCRv5 (classic, 0.07B) | 95.70 | **90.29** | 97.54 |
| Claude Sonnet 4.6 | 98.59 | 97.99 | 98.84 |
| Gemini 2.5 Pro | 97.24 | 97.82 | 98.81 |
| GPT-5 | 66.83 | 94.48 | 91.81 |

### Inferences
- A general text score hides date errors: PP-OCRv5 has 97.5 ROUGE-1 and still loses about one date in ten. Measure dates directly.
- Compare numbers only after converting ०-९ to 0-9. Otherwise two correct readers will appear to disagree.
- Straighten first for any classic engine, ML Kit included (ML Kit was not in these tests).
- The report's Hindi gain from 70.82 (version 1.6) to 94.32 (version 1.8) shows how fast rankings change. Do not build the pitch on "chatbots cannot read Hindi". **Claude, GPT and Gemini now all score above 91 on this benchmark.** This weakens class C6 in `chatbot_ceiling.md`.

### Gaps
- No independent ML Kit accuracy, in any language. No Sarvam result on photographed print. No benchmark of Indian government notices.

## 2. Do vision models silently "correct" what is printed?

### Takeaway
Yes, and it is measured. The size depends heavily on the model. No study found here isolates dates on degraded notices, so do not state a date hallucination rate.

### Cited Findings
- **CHAOS-Bench:** 500 academic pages with 1,025 subtle character edits. Share copied as printed / replaced with something else: GPT-6.1 Sol **2.83 / 93.76**, GPT-6 Astra 3.61 / 92.88, PaddleOCR-VL-1.8 31.41 / 63.32, Claude Opus 5.5 42.24 / 53.95. Gemini was left out because of failed runs [READ, in the Baidu report] (P, V) — [arXiv 2612.04209](https://arxiv.org/html/2612.04209). Edits include lookalike letters and punctuation, which are extreme cases. Whether digits were edited is not stated. The benchmark came with HunyuanOCR-1.5; that paper was not opened.
- **FaithC4:** 1,455 clean rendered pages with scrambled or substituted letters, 15 systems. Extra word errors on scrambled English: Tesseract +0.17 points, Gemini 3 Flash +0.13, GPT-5.4-mini +1.94, Qwen3-VL-4B +3.31, InternVL3.5-4B +6.90. Rewriting in the scramble test: Tesseract 0%, Gemini 3 Flash 0%, GPT-5.4-mini 24%, olmOCR-2 59%. **Numbers were excluded from the edits**, and pages were not degraded [READ] (PR, Findings of EMNLP) — [arXiv 2607.21617](https://arxiv.org/html/2607.21617), [Consensus](https://consensus.app/papers/details/w:018e3776-2e45-4132-b84e-b8641861fb01/?utm_source=claude_desktop)
  - Telling the model not to fix typos cut the damage by roughly 30% to 50%, but raised errors on clean text.
  - On 150 real documents, copying random product codes: OCR followed by a language model scored a median F1 of 93.5%; sending the image straight to the model scored 68.6%.
- **Different failure shapes:** across 4,554 images, classic OCR mainly fails by missing text, while vision models often produce fluent unsupported text [ABSTRACT] (PR, IEEE Access) — [Consensus](https://consensus.app/papers/details/w:c91bdd67-fff2-4b41-9af9-bd8ed8d5f1e8/?utm_source=claude_desktop)
- **Meaning can change with a good score.** On microfilm archives, vision models had lower error rates but swapped names and meanings [ABSTRACT] (P) — [Consensus](https://consensus.app/papers/details/w:70ee8962-c4ca-43e5-87c9-e9573465c1cb/?utm_source=claude_desktop)
- **Models can be trained to mark doubt:** uncertainty tags reached F1 0.685 on blurred pages [ABSTRACT] (PR, ICLR 2026) — [Consensus](https://consensus.app/papers/details/w:b384efb8-a1ec-4011-b919-bbb972f73d9d/?utm_source=claude_desktop)

**Does agreement between readers help?**
- Consensus Entropy flags bad pages by disagreement between models. F1 was only about 48 to 51, against 36 to 40 for asking a model to judge. The paper does not analyse models sharing the same mistake [READ] (PR, CVPR 2026) — [arXiv 2504.11101](https://arxiv.org/html/2504.11101v3)
- A receipt study stopped when two frames gave the same digit string. Exact totals rose from 64.21% (sharpest single frame) to 71.58%, on 95 receipts with simulated blur [ABSTRACT] (PR) — [Consensus](https://consensus.app/papers/details/w:be3124b0-2858-4ff5-b8c6-db7cf2a52f3e/?utm_source=claude_desktop). The abstract does not give accuracy for the agreed cases alone.

**Checksum** [OWN TEST, section 3 setup]. Tesseract produced 13 wrong dates in 640 photos. Printed weekday against date caught 7. A year window (2026 to 2027) caught 5 more. The last had an unreadable weekday ("Meaday"). I built a three-part rule from these errors: weekday matches, year is plausible, weekday is readable. As a small check on errors not used to build it, a separate 600 px run gave 5 more wrong dates: the rule caught 5 of 5 and rejected 3 of 49 correct dates. These counts are far too small for a rate.

### Inferences
- **Two readers of different kinds** (classic OCR plus a vision model) are safer than two vision models, which share language habits. This follows from the failure shapes; it was not directly tested.
- The weekday test is not independent if one vision model read both parts. It could "repair" the weekday to match. Take the weekday from the classic reader.
- By chance, a random wrong date still matches the weekday about 1 time in 7, and always after a 7-day error. DU's 10 December to 20 December would be caught; 13 to 20 would not.

### Gaps
- No rate of plausible wrong dates by December 2026 models on blurred notices. Experiment 1 would supply it.

## 3. What makes a photo good enough?

### Takeaway
Replace "900 px per page" with digit height on the date line: retake below 16 px, read with checks from 16 to 24 px, aim for 24 px. The ML Kit guide supplies these figures; our test only supports the direction. Never use AI sharpening before reading a date.

### Cited Findings
- Google's ML Kit guide: each character should ideally be **at least 16x16 px**, with generally no gain above 24x24. It also says a letter-size page may need 720x1280 [READ] (V) — [ML Kit](https://developers.google.com/ml-kit/vision/text-recognition/v2/android). The two statements pull apart: 12 pt digits on a 720 px wide letter page are only about 10 px tall. No error rates are given.
- Tesseract works best at 300 dpi or more [READ] (V) — [Tesseract docs](https://tesseract-ocr.github.io/tessdoc/ImproveQuality.html). For A4 that is 2,480 px wide.

**[OWN TEST] A4 notice, Times font, 40 notices per cell.** Simulated tilt, blur, noise, shadow and JPEG. Straightened with the true corners, so this is the best case. Read by Tesseract 5.4. "Right" means the first date found was exactly correct.

| Page width | Digit height in px (12 pt / 10 pt) | 12 pt: right / none / wrong | 10 pt: right / none / wrong |
|---|---|---|---|
| 600 | 8 / 7 | 11 / 25 / 4 | 3 / 35 / 2 |
| 700 | 10 / 8 | 21 / 19 / 0 | 13 / 23 / 4 |
| **900** | **13 / 11** | **28 / 12 / 0** | **15 / 25 / 0** |
| 1,100 | 16 / 13 | 31 / 9 / 0 | 24 / 16 / 0 |
| 1,500 | 21 / 18 | 35 / 5 / 0 | 30 / 10 / 0 |

- Digits are 0.7 of the font size here (measured). **All 13 wrong dates had digits about 8 px tall or less.** Above that, failures were blanks, which is the safe kind. Even at 21 px, 5 of 40 were blank.
- Limits: synthetic English pages, one engine, a strict date pattern that counts a small misspelling as "none", and noise I chose. Use the shape, not the exact percentages.

**Straightening**
- Dewarping helps classic OCR: DewarpNet cut character error by 42% on average [ABSTRACT] (PR, ICCV 2019) — [Consensus](https://consensus.app/papers/details/w:0d25efea-5b06-47a5-9853-da6ea8d70143/?utm_source=claude_desktop).
- For paper folded in half, a purpose-built method had error 0.33 against 0.44 for DocTr, at 0.25 s an image on an iPhone XR [ABSTRACT] (PR) — [Consensus](https://consensus.app/papers/details/w:54c1c589-ad40-48a7-bcea-1d6bcfa814fa/?utm_source=claude_desktop). Folded circulars are likely, and error stayed high.

**Blur**
- Combining cheap focus measures, with no training, predicts OCR accuracy at state-of-the-art level for its time and runs on a phone [ABSTRACT] (PR, 2014) — [Consensus](https://consensus.app/papers/details/w:48c3d1e3-7d1d-46f6-b632-24446a2e5a26/?utm_source=claude_desktop)
- Blur matters relative to character size, so a two-stage system estimates **both blur and text size** first [ABSTRACT] (PR, 2021) — [Consensus](https://consensus.app/papers/details/w:63ddce40-504a-43c8-a8f0-a759d30eaf82/?utm_source=claude_desktop). This supports the text-height gate.

**AI sharpening**
- Diffusion restoration creates text that looks sharp and legible but is wrong [ABSTRACT]. On one test set, precision of read words fell from 54.90 (plain enlargement) to 47.08 and 35.70 with two restoration models, while more words were found [READ] (P) — [arXiv 2612.12446](https://arxiv.org/html/2612.12446), [Consensus](https://consensus.app/papers/details/w:cb49d21a-04bd-48a9-8371-1c1270c0dccd/?utm_source=claude_desktop)

### Inferences
- The earlier own test (900 px, 3 of 3) had only three notices. Today's 40 gave 28 of 40 at 12 pt and 15 of 40 at 10 pt. **The deck rule should change.**
- **Wide board photo:** 12 MP is about 4,000 px across. 16 px digits in 12 pt text need a page about 1,130 px wide, and 24 px needs about 1,700. So **three A4 pages side by side is the bare minimum case and two is comfortable**. Larger boards need close-ups.
- Use a wide shot only to outline and count sheets. Detecting sheets needs far fewer pixels than reading them.

### Gaps
- No paper or usable dataset on segmenting several notices on one board was found (one search). Only community sets turned up, one with 28 images.
- Phone camera blur and low light were not tested with a real device.

## 4. Can we match a photo to its official copy, and to the right version?

### Takeaway
Finding the family is well supported, but was not tested on many notices sharing one template. Telling versions apart needs a separate step on the changed field.

### Cited Findings
- LLAH, which hashes the arrangement of word centres, finds a page among **10,000 with more than 93% accuracy in about 0.3 s**, from a 1.3 MP camera, with tilt and partial pages. Its software is research-only and described as patent pending [READ] (authors' own page) — [LLAH](https://m.cs.osakafu-u.ac.jp/LLAH). An earlier version reported 97.8% [ABSTRACT] (PR, 2006) — [Consensus](https://consensus.app/papers/details/w:1dab7e87-6be6-466b-998f-68f72e3ebe7a/?utm_source=claude_desktop)
- A dataset and comparison of local features for phone photos of text pages exists [ABSTRACT; full text not opened] (PR, 2019) — [Consensus](https://consensus.app/papers/details/w:87acc7ae-910d-4ddb-9745-5fc1a60de6db/?utm_source=claude_desktop)
- None of these abstracts reports results where two stored pages differ only in a date.

**[OWN TEST] A. Whole-date change.** 40 notice families on one shared letterhead. The store holds two versions; the photo shows version 1, version 2, or an unseen third. 80 photos of a stored version per width.

| Right version chosen by | 600 px | 900 px | 1,500 px |
|---|---|---|---|
| Image hash (64-bit pHash, photo not straightened) | 8% | 6% | 8% |
| Shared 3-word phrases (Jaccard) from OCR | 44% | 73% | 83% |
| Count of ORB feature matches after RANSAC | 70% | 98% | 99% |
| **Aligned date patch (correlation)** | **99%** | **100%** | **100%** |

- Ties count as failures. The hash mostly tied.
- Two versions shared 92% of their 3-word phrases. A 900 px photo shared only about 78% with its **own** official text. OCR noise is larger than the version signal.
- A *different* notice on the same letterhead still had 206 feature matches, against 226 for the true family at 900 px. **A fixed match count cannot prove identity.** Rank order worked in 99% of cases at 900 px, with only one rival notice per photo.
- On the same photos, plain OCR read the date right in 49, 85 and 98 of 120.

**[OWN TEST] B. One-digit change** (such as 10.12.2026 to 20.12.2026, no weekday). 80 families, 160 photos of stored versions per width.

| | 600 px | 900 px | 1,500 px |
|---|---|---|---|
| Aligned date patch: right version | 159 of 160 | 159 of 160 | 160 of 160 |
| Straightened pHash: strictly nearer to right version | 33% | 38% | 25% |
| With strict cut-off, held-out half: accepted and right | 60 of 80 | 32 of 80 | 39 of 80 |
| Accepted but wrong | 0 | 0 | 0 |
| **Unseen version wrongly accepted** | 0 of 40 | 0 of 40 | **1 of 40** |

- The cut-off was set on families 1 to 40 and tested on 41 to 80, separately per width (0.982, 0.958, 0.882). One global value was not tested.
- Limits: synthetic pages, same font, flat paper, the exact stored original, one changed line in the same place. Real reissued notices are retyped and shift lines.

### Inferences
- **Choosing between known versions is easy. Noticing a version nobody has stored is hard.** That is also the case that matters most, so a poor patch match must lead to "cannot tell", never "current".
- The method needs no OCR and no language support, so it should also carry over to Hindi (not tested).

### Gaps
- Untested on the real DU scans, where the 15 December notice also changes scope.

## 5. How should two versions be compared?

### Takeaway
Use typed fields for the verdict, and aligned image patches for proof. Always show leftover text that no field explains.

### Cited Findings
- **VisualDiff** aligns two document images with SIFT, then compares dense descriptors, without OCR. It was tested on revisions from Enron emails [ABSTRACT] (PR, ICDAR 2013) — [Consensus](https://consensus.app/papers/details/w:3bf8b037-97ef-408b-9cef-f649eb5312c8/?utm_source=claude_desktop). A follow-up beat the OCR-then-diff baseline [ABSTRACT] (PR, 2015) — [Consensus](https://consensus.app/papers/details/w:e41435cc-8fd3-444e-8cfc-7509c72dcd64/?utm_source=claude_desktop)
- **Text Change Detection (Samsung SDS)** compares word images across languages. Same-or-different pairs: precision 87.5, recall 99.3, against 96.7 and 90.4 for PP-OCRv3. It took 2.82 s a page on a desktop GPU. The set included 8,914 Hindi samples [READ] (PR, WACV 2025) — [arXiv 2412.04137](https://arxiv.org/html/2412.04137)
- **PaperDiff** (HP Labs India) compared word images without OCR for any script: 99.2% accuracy on 135 planted changes in 10 document pairs [ABSTRACT] (PR, 2008) — [Consensus](https://consensus.app/papers/details/w:63f5183f-28aa-4450-a011-c011d07a9a1b/?utm_source=claude_desktop)

### Inferences
- Image comparison misses fewer changes; OCR comparison raises fewer false alarms. Use the image to *flag* and typed fields to *decide*.
- **Prior art exists for the diff.** Do not call it new. What we did not find is applying it to a public ledger and pushing the result to people holding the old copy.
- Date-only comparison fails the real case: the 15 December notice changed *who* is covered. "For few departments" must appear as a scope change even if no field catches it.

## 6. Can we detect a forged notice, or use signatures instead?

### Takeaway
Pixel forgery detection is still not usable for this. Comparison with the official copy is right. Signatures help only where the issuer already uses them.

### Cited Findings
- DocForge-Bench: 14 methods, 8 datasets, no tuning. None reached F1 0.3 on at least six sets. One dropped from 0.914 on its own data to 0.045 on another. Printed-then-photographed forgeries were excluded, and all sets predate generative AI editing [READ] (P) — [arXiv 2603.01433](https://arxiv.org/html/2603.01433v2)
- C2PA says credentials make no judgement on whether provenance data is "true", and answers "No" to distrusting media that lacks them [READ] (older version 1.4) — [C2PA](https://spec.c2pa.org/specifications/specifications/1.4/explainer/Explainer.html)
- DigiLocker's portal checks the QR code on documents issued through it [SNIPPET] — [DigiLocker](https://verify.digilocker.gov.in/). We found nothing extending this to ordinary circulars (one search).

### Inferences
- A photo of paper carries the credentials of the *photo*, not the notice. C2PA cannot authenticate a notice board.
- For PDFs, check for a digital signature on the file. If present, show the signer. If absent, say nothing negative.

### Gaps
- How many Indian university notices are digitally signed was not found.

## 7. Can we check a UPI code against the printed amount?

### Takeaway
Yes when the code contains an amount. A static printed code may leave it out, so the result has three states.

### Cited Findings
From the [UPI Linking Specification 1.6](https://www.labnol.org/files/linking.pdf), November 2017, marked **Draft**, a third-party copy of an NPCI document [READ, table checked by eye]:
- Amount `am` is **optional in static codes and mandatory in dynamic codes**. If `am` is absent, the payer types the amount.
- `mam` is the minimum amount, if different: optional in static, conditional in dynamic.
- `sign` is a Base64 signature made with the merchant's private key (text says "SHA256 with RSA512"). It covers the whole link, amount included.
- Payment apps download merchant public keys daily. If verification fails, the app must decline the payment as tampered. If there is no signature, it must warn and ask for the passcode.

### Inferences
- **We cannot verify the signature ourselves.** The described route gives keys to payment apps, not to third parties. We can say "signed" or "not signed", never "valid".
- States: *amount matches*, *amount differs*, *code has no amount*. Compare with the fee for this user's category, because one notice often lists several.
- A swapped sticker with no amount passes an amount check. The payee ID against the official page is the stronger check.

### Gaps
- No newer official specification was opened. Share of Indian fee codes that carry an amount is unknown.

## 8. Design for UnfoldIt

### (a) Design decisions

**Pipeline**
```
1 Capture    ML Kit document scanner; still photo; keep raw + straightened
2 Gate       median text-line height and focus score, measured on the date line
3 QR         decode first (free, exact)
4 Retrieve   issuer + programme + session + topic from OCR -> top 5 families
5 Confirm    ORB + RANSAC to each stored page -> rank, need margin over 2nd
6 Version    align -> compare date/amount patch with every stored version
7 Read       classic OCR + vision model on the date crop; normalise digits
8 Check      weekday, year window, deadline after issue date
9 Verdict    same | known other version | new version? | cannot tell
10 Diff      typed fields + leftover text + both crops -> person confirms link
```

| Decision | Setting | Basis |
|---|---|---|
| Text gate | Digit height on the date line. Under 16 px: retake. 16 to 24: read with checks. 24 or more: good | ML Kit guide, own test |
| Measuring it | ML Kit's line box is taller than the digits. Calibrate the ratio on 20 pages first | Our judgement |
| Second reader | Classic OCR and a vision model, never two vision models | Section 2 |
| Prompt | "Copy exactly. Do not correct. Write ? if unclear." Useful, not sufficient | FaithC4 |
| Date accepted | Both readers agree **and** checks pass; else show the crop and ask | Section 2 |
| Never do | AI upscaling before reading; image hash as version proof | Sections 3, 4 |
| Image hash | Only to skip an identical file | Section 4 |

**Fields to store per version:** `family_id, version_id, issued_on, page_image, page_features, fields[{type, value, scope, bbox, crop, reader_A, reader_B, checks}], supersedes, link_confirmed_by`. The `bbox` of each date and amount is what makes step 6 possible.

**Superseded advice.** `scanning_features.md` chose a web app with jscanify. The current plan is React Native, so use ML Kit's native scanner.

**False "changed" alarms.** A misread digit looks exactly like a new version. Never send a recall from one phone photo; require the official copy or human review.

### (b) New ideas

| Idea | How | Closest prior art | Why it might fail |
|---|---|---|---|
| **1. "Which version is this?" without reading** | Compare the date patch with every stored version, with "none of these" allowed | VisualDiff, Text Change Detection | Retyped notices shift lines; unseen versions; needs a good box on the stored copy |
| **2. Date-line close-up** | If the date line is under 24 px, draw a box: "move closer to this line". Read only that crop | ML Kit and DIQA advise recapture of the whole page | Users may skip it; crop must stay linked to its page |
| **3. Unread is a state** | Board outlines every sheet. The ledger says "14 seen, 9 read, 5 not read" | Not found, one search | Sheet detection on overlapping paper is unproven |
| **4. Photo as a lead, not a fact** | An unmatched board photo opens a "possible new version" task and alerts nobody until confirmed | Fits the existing human check | Slow if nobody reviews |

Idea 1 is the strongest: technical, demonstrable, and works when OCR fails. **Demo:** blur a photo until OCR gives nothing, then show it still identifies the 16 November version. Say what it cannot do.

**Rejected:** forgery score, C2PA for boards, AI sharpening, reading a whole board from one wide shot.

### (c) Experiments, with pass marks fixed now

**1. Dates from real photos.**
- 60 real notices (30 English, 30 Hindi or bilingual), 5 photos each on two phones under ₹15,000: straight, tilted, folded, dim, far. That is 300 photos.
- Compare ML Kit, a vision model, and both with checks.
- Report **silent wrong** (wrong date shown as sure) and **retake** rates separately.
- *Pass:* silent wrong 0 of 300 and retake under 25%. *Fail:* 3 or more silent wrong. One or two: fix the cause and repeat on new notices.
- Zero in 300 supports "under about 1%" only if photos were independent. Five per notice are not, so claim it per notice: 0 of 60 means under about 5%.

**2. Version identity.**
- 30 real pairs from the ledger differing in a date or amount, plus 30 one-digit edits made by the team, plus 30 photos of versions removed from the store.
- Compare the date patch, OCR date and feature count.
- Set **one** cut-off on 10 separate pairs, then freeze it.
- *Pass, all at that cut-off:* at least 95% right among accepted photos, at most 1 of 30 unseen accepted, and at least 40% of stored versions accepted. *Fail:* any one missed. Then use OCR only.

**3. Text-height gate.**
- 20 notices at five distances, on ML Kit.
- *Pass:* digits of 24 px or more give the right date in at least 90% of photos, and no photo of 16 px or more gives a wrong date without a warning. If not, move the thresholds.

### (d) What could not be verified
- Any ML Kit accuracy figure. It is the project's main engine and has no published evidence here, so **experiment 1 comes first**.
- Whether 2026 models invent plausible *dates* on blurred notices, and how often.
- Real phones, Hindi, handwriting, low light or folded paper in our own tests.
- Full texts of VisualDiff, PaperDiff, the 2019 feature comparison and the blur papers: abstracts only.
- Several 2026 model scores rest on one vendor report.
- Consensus searches used: 5.

**Own-test files** (temporary folder, copy them if wanted): `C:/Users/TARUN/AppData/Local/Temp/claude/s/263831519975/scratchpad/scan_match/` contains `t.py` (tests A and text size), `h.py` (test B), `s.py` (summary), `c.py` (rule check) and `out.json`.
