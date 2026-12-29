# Document-scale evidence and layout verification (file sections 3.5 and 3.7)

Research date: 29 December 2026. Adds to `scanning_and_matching.md` and `unread_regions.md`; repeats them only where needed.
Labels: [full text] = I downloaded the paper or package and read the relevant parts directly. [docs] = tool documentation or published package files; nothing was run. [page tool] = read through a page-reading model. [abstract]. [snippet]. (P) preprint, (PR) peer reviewed, (V) vendor scoring its own product.

**Answers first**
1. The survey, Agentic-DocVQA and DocDancer are real and mostly described correctly. **They do not support an evidence ledger as an accuracy gain.** Removing the ledger cost 1.5 to 2.0 points. On the two long-document sets the whole framework added only 0.4 to 1.9 points in five of six cases.
2. pdfvision and tearout-pdf are real, months old and little known. "triage" could not be matched to one tool; many small tools do that job. **None has published accuracy for its warnings.**
3. **The planned test cannot test the planned idea.** Broken font maps and scrambled text layers exist only inside PDFs. A phone photo has no text layer, so 40 photos would trigger almost none of those warnings.
4. Quality signals help most when measured **on the crop that holds the value**. In one test of 60 phone photos, noise on the page showed no significant link with wrong numbers for three small vision models (4B to 14B). A separate pre-registered test found that how complex a page looks does not predict text loss.
5. Build: a small claim table with page and box, and a "not confirmed" state on date, amount and scope crops. Read the rendered page of a PDF by default. Skip the agent controller.
6. **A public benchmark of Indian government documents does exist:** IndicGovBench-Doc, 270 documents in English, Hindi and Marathi. Use it before collecting our own.

## 1. The survey, Agentic-DocVQA and DocDancer: what do they really show?

### Takeaway
All three exist. The ledger is useful for showing sources and for audit. Its measured accuracy benefit is small, and no paper tests it across several documents that conflict.

### Cited Findings

**Survey: CONFIRMED, with one correction**
- "Managing Evidence at Document Scale: A Survey of Multi-Page Visually Rich Document Understanding", Xu and others, EMNLP 2026 main conference, 46 systems [full text] (PR) — [ACL Anthology](https://aclanthology.org/2026.emnlp-main.872.pdf)
- Four families, CONFIRMED: page-to-document encoding, MLLM-centric adaptation, retrieval-augmented pipelines, adaptive-trajectory pipelines (iterative, agent style) — [same](https://aclanthology.org/2026.emnlp-main.872.pdf)
- "Prompt-only agentic control is unreliable on smaller open-weight backbones", CONFIRMED. It introduces a section on *training* agents. It does not say controllers fail on frontier models — [same](https://aclanthology.org/2026.emnlp-main.872.pdf)
- The file's long quote joins two separate abstract passages with an ellipsis. Meaning is kept.
- **Correction:** the survey is about pages of long documents. It is not evidence about a bulletin, amendment and FAQ that disagree. The file makes that step itself.
- The survey also says few systems support abstention or calibrated doubt, that costs are almost never reported, and that its score table should not be used to rank designs — [same](https://aclanthology.org/2026.emnlp-main.872.pdf)

**Agentic-DocVQA: CONFIRMED, weak evidence** [full text] (P, 14 December 2026) — [arXiv 2612.21446](https://arxiv.org/pdf/2612.21446)
- One model, no training. Limits: 6 rounds, 3 parallel calls, 8 pages per inspection. The controller checks tool calls, drops duplicates and enforces the budget. The ledger stores tool, arguments, status, result, time, and page or region "whenever available".

| Direct answer → full framework | Qwen3.5-9B | Kimi K3 | GPT-6 Astra |
|---|---|---|---|
| ChartQA | 78.32 → 88.64 | 81.96 → 91.64 | 74.64 → 88.44 |
| TableVQA-Bench | 87.10 → 89.70 | 93.90 → 94.60 | 91.17 → 92.63 |
| DUDE | 54.29 → 62.27 | 57.56 → 64.61 | 54.44 → 65.41 |
| **LongDocURL (long)** | 56.06 → 56.61 | 60.42 → 61.06 | 60.42 → 60.86 |
| **MMLongBench-Doc (long)** | 57.03 → 58.30 | 63.24 → 65.17 | 55.91 → 61.50 |

| Ablation (see problems below) | ChartQA | MMLongBench-Doc |
|---|---|---|
| Full | 88.64 | 61.50 |
| Without ledger and checking ("Ground") | 87.12 (-1.52) | 59.50 (-2.00) |
| Without controller ("Control") | 87.36 (-1.28) | 59.58 (-1.92) |
| Without page exploration | 61.36 (-27.28) | 53.99 (-7.51) |
| Tools with no framework | 45.32 | 49.40 |

- **Adding tools without structure was worse than no tools** on all five sets for Qwen (for example 78.32 to 45.32 on ChartQA).
- The answer check is word and number overlap with a 0.5 cut-off. The authors call it an auxiliary signal and not a guarantee of correctness.
- Time on long documents: 295 minutes against 234 one at a time, but **269.6 against 66.1 minutes in parallel**, about 4 times slower. No token cost is reported.

**Problems I found in that paper**
- The ablation mixes backbones or runs: 88.64 on ChartQA is Qwen's score, but 61.50 on MMLongBench-Doc is GPT-6 Astra's (Qwen's is 58.30), while the 49.40 tools-only row is Qwen's. The -2.00 may still be a fair within-column drop, but the table is not one clean experiment.
- The same Qwen thinking baseline on TableVQA-Bench is 87.10 in one table and 80.77 in another.
- No confidence intervals, so gains of 0.4 to 2 points may be noise. It is a two-week-old preprint.

**DocDancer: CONFIRMED** [full text] (P, January 2026) — [arXiv 2601.05163](https://arxiv.org/pdf/2601.05163)
- Two tools only, Search and Read, over an outline built by MinerU2.5. Trained on 5,000 synthetic examples.
- MMLongBench-Doc (135 documents, 1,091 questions), accuracy / F1 / judge score: GPT-5.2 57.0 / 56.8 / 67.6; fine-tuned Qwen3-30B 54.4 / 53.9 / 65.3; fine-tuned Qwen3-4B 48.4 / 49.2 / 59.4; human accuracy and F1 65.8 / 66.0. DocBench: 85.5 with GPT-5.2.
- Its two tools beat an earlier system's five tools in its ablation. It has no separate ledger or deterministic controller, so it does not test those parts.

### Inferences
- For us, the ledger is a **receipt**, not an accuracy method. Say "every claim opens its source", not "the ledger makes us more accurate".
- A notice, amendment and annexure are usually a few pages and fit in one prompt. Retrieval and page navigation solve a problem we mostly do not have. Long bulletins are the exception.
- The strongest transferable result is negative: do not hand a model many loose tools.
- "Every document that speaks to this date" is a filter on one table. It needs no graph and no agent. A chatbot can also produce such a list from uploaded files; what it does not keep by default is a fixed list across users and days.

### Gaps
- No ablation found that tests a ledger on several conflicting documents.

## 2. pdfvision, triage and tearout-pdf: real, mature, usable?

### Takeaway
Two of three are confirmed. Both need Node 22, so they run on a small server and not inside a React Native app. Neither publishes how often its warnings are right.

### Cited Findings

| | pdfvision | tearout-pdf | "triage" |
|---|---|---|---|
| Status | **CONFIRMED** | **CONFIRMED on npm; GitHub link returns 404** | **NOT FOUND as one named tool** |
| Licence | MIT | Apache-2.0; default layout weights are AGPL-3.0, an Apache alternative exists | n/a |
| Age and use | npm since 5 May 2026; version 0.19.0; 27 GitHub stars | npm since 27 October 2026; version 0.14.0 | n/a |
| Input | PDF | PDF, JPEG, PNG, WebP, TIFF | n/a |
| Platform | Node 22.13+, optional Tesseract.js | Node 22+ or Bun, local models; tested on a 16 GB M4 Mac mini | n/a |
| Published accuracy | None found for warnings | Parsing scores only, by its author | n/a |
| Source | [npm data](https://registry.npmjs.org/pdfvision), [README](https://unpkg.com/pdfvision@0.19.0/README.md) [docs] | [npm data](https://registry.npmjs.org/tearout-pdf), [README](https://unpkg.com/tearout-pdf@0.14.0/README.md) [docs] | see below |

**pdfvision**
- About 45 warning codes. Useful ones: `raster_image_no_native_text`, `glyph_garbage_text`, `font_mapping_warning`, `invisible_text`, `text_matches_background`, `reading_order_divergence`, `ocr_native_text_mismatch`, `ocr_low_confidence` (below 0.5) [docs] — [package files](https://unpkg.com/pdfvision@0.19.0/dist/topicBodies.generated-BH0S9ZrI.mjs)
- It says warnings are heuristic and that no warning does not prove the page was read correctly [docs] — [README](https://unpkg.com/pdfvision@0.19.0/README.md)

**tearout-pdf**
- "Table-region hints with accepted and rejected counts": **CONFIRMED, but off by default.** The option is `vectorTableHints: false`. It finds ruled tables in PDF drawing data, so it does nothing for a photo [docs] — [README](https://unpkg.com/tearout-pdf@0.14.0/README.md)
- More useful than the file says: page flags `garbageText`, `unreadScan`, `lowCoverage` (regions hold under 50% of the PDF text), `emptyRegions`, `lowConfidence`, plus a `garbledTextLayer` diagnostic. They are in its published type files [docs] — [package](https://unpkg.com/tearout-pdf@0.14.0/)
- Its author's test on 845 PDFs: overall 70.0%, but **23.4% on old scans** (V) [docs] — [README](https://unpkg.com/tearout-pdf@0.14.0/README.md)

**triage: what was tried**
- Exact name and close names on PyPI and npm; GitHub search; arXiv title search ("triage" with PDF, parsing or OCR: 0 results); Consensus, 10 results, none a match. PyPI `triage` is an unrelated social-good machine learning toolkit.
- Closest matches found, any of which could be what the file means:
  - PyMuPDF's `get_bboxlog()`: lists boxes for text, paths, images and shading, and marks undisplayed text such as OCR layers [page tool] — [PyMuPDF docs](https://pymupdf.readthedocs.io/en/latest/functions.html). Closest to the file's wording (inference).
  - Artifex `triage.py` script: four page buckets, no accuracy test [page tool] (V) — [Artifex](https://artifex.com/blog/using-pymupdf-to-triage-your-documents)
  - pagetriage: 0 stars, December 2026, has a `triage(path)` function, counts vector paths, gives a `bad_text_layer` verdict; its README says the sample run is "not an accuracy measurement" [docs] — [GitHub](https://github.com/vaishak96/pagetriage)
  - pdf-triage-mcp: 0 stars, Node 20+, passes on garbled-text warnings from pdf-inspector [docs] — [GitHub](https://github.com/vishalmeena2211/pdf-triage-mcp)
- Opened and rejected as the match: [johnnyvaldezcalderon/pdf-triage](https://github.com/johnnyvaldezcalderon/pdf-triage) (refuses to judge text quality), [brunolichtnowadv-ui/pdf-triage](https://github.com/brunolichtnowadv-ui/pdf-triage), [mainsoft-2024/pdfx](https://github.com/mainsoft-2024/pdfx).

**Better established options** (GitHub API, 29 December 2026)

| Tool | Stars, licence | Warning it gives | Evidence that the warning is right |
|---|---|---|---|
| [Docling](https://docling-project.github.io/docling/concepts/confidence_scores/) | 72,536, MIT | Layout, OCR and parse scores with grades from poor to excellent; table score not implemented [page tool] | None on that page |
| [LiteParse](https://developers.llamaindex.ai/liteparse/guides/complexity/index.md) | 13,809, Apache-2.0 | Reason codes: scanned, no text, sparse, **garbled**, vector text, embedded images; has a browser build [page tool] | None on that page |
| [pdf-inspector](https://github.com/firecrawl/pdf-inspector) | 20,507, MIT | Text or scanned, pages needing OCR [snippet] | Not checked |
| [PyMuPDF](https://github.com/pymupdf/PyMuPDF) | 11,400, **AGPL-3.0** | Raw signals only | n/a |
| [Marker](https://github.com/datalab-to/marker) | 41,365, Apache-2.0 | Not checked for warnings | n/a |

### Inferences
- If one library is used for official PDFs, prefer LiteParse or Docling for maturity. pdfvision's catalogue is the best **checklist** to copy ideas from.
- AGPL parts (PyMuPDF, tearout's default weights) need a licence decision before a closed release.
- ML Kit on the phone plus one small server for PDFs is enough.

### Gaps
- The source repository of tearout-pdf could not be opened, so only the published package was inspected.

## 3. Do quality warnings predict errors that matter?

### Takeaway
At field level, yes, usefully but not completely. At page level the evidence found is weak or negative, though it covers few pages and small models. No study found measures warnings against dates, amounts and scope lines on notices.

### Cited Findings

**For: field-level signals work**
- **ExtractConf**, 55-field invoices with a 26.6% error rate: a trained classifier using only OCR features (confidence around the value and its label) reached AUC 0.896, one using only log-probability features 0.880, everything combined 0.928. Untrained baselines: self-rated confidence 0.692, five repeated samples 0.744. These are not like for like, because the first three were trained on labelled fields. English only, one model [full text] (P; short version at an IJCAI 2026 workshop) — [arXiv 2606.24420](https://arxiv.org/pdf/2606.24420)
  - **Do not quote its "99.1% accuracy at 80% coverage".** With 73.3% of fields right, accepting 80% can give at most 73.3/80 = 91.6%. The abstract of the same version says "top confidence band" instead.
  - The paper is also inconsistent about its fourth-ranked feature: the text calls it a blur score, a figure caption calls it lexical. So do not cite it as proof that local blur matters.
  - Two different prompts on the same page (one by field, one by document) gave the largest single gain: average risk fell from 0.065 to 0.043.
- **Barclays study**, receipts and contracts: lowest token probability per field gave AUROC 0.74 to 0.91; high/medium/low self-rating 0.53 to 0.56. Some misread numbers still had near-perfect probability [full text] (PR, ICAIF 2026 workshop) — [arXiv 2611.30119](https://arxiv.org/pdf/2611.30119)

**Mixed: asking the model how sure it is depends on the model**
- **ConfBench** (Amazon), 75 invoices degraded 20 ways, 1,346 variants, over 70,000 field checks. Self-rated confidence: Claude Opus 4.6 AUROC 0.84, Sonnet 4.5 0.77, Haiku 4.5 0.74, Gemma 3-12B 0.58. Reviewing the least sure 30% of fields caught 2.43 times as many errors as random for Opus 4.6, so about 73%. Giving the model OCR text **and** the image worked best [full text] (P) — [arXiv 2608.01792](https://arxiv.org/pdf/2608.01792)
- **CaRP**, 300 PDFs, 644 pages, word level, December 2026 settings [full text] (P, V: Pulse sells one of the systems) — [arXiv 2612.31361](https://arxiv.org/pdf/2612.31361). Table columns were misaligned in the text copy; I matched rows by checking the arithmetic.

| Flag words under 0.95 confidence | Error AUROC | Words flagged | Errors missed |
|---|---|---|---|
| Pulse Ultra OCR | 0.837 | 36.17% | 16.82% |
| Claude Opus 5.5 | 0.804 | 15.45% | 34.42% |
| GPT-6.2-sol | 0.642 | 0.19% | **96.05%** |
| Datalab Accurate | 0.598 | 0.67% | 94.91% |

  - Average calibration error was 1.8 to 3.9 points for all four. **A score can look well calibrated and still not say which word is wrong.**

**Against: page quality barely predicts wrong numbers in vision models**
- 60 phone photos of ultrasound reports, 8 systems. Share of numbers copied exactly: Qwen2.5-VL 0.950, Phi-4 0.944, InternVL-3.5 0.927, docTR 0.884, Tesseract 0.756, PaddleOCR 0.674. Tesseract's number errors rose with shadow (Spearman 0.58, q < 0.001). **The three vision models showed no significant link between any noise type and number errors.** The authors find quality scores "only partially suitable" [full text] (PR, EACL 2026 industry track) — [ACL Anthology](https://aclanthology.org/2026.eacl-industry.4.pdf)
  - Scope: noise was labelled by people, models were 4B to 14B, and 60 pages could miss a weak link. Frontier models were not tested.
- **Layout complexity:** pre-registered test on 90 digital PDFs. Neither a layout score (rho -0.22) nor human ratings (-0.06) predicted lost text. The author advises a direct check of the extracted text instead [full text, parts] (P, single author) — [arXiv 2612.14284](https://arxiv.org/pdf/2612.14284)
- Older blur-only work reports a median correlation of 0.98 between image quality and OCR accuracy [snippet] (2018) — [arXiv 1807.04047](https://arxiv.org/pdf/1807.04047). That is classic OCR on one kind of damage and should not be carried over.

**Hidden and broken text layers**
- **Split-View PDFs:** 25 ways to make extracted text differ from the visible page. All 7 commercial AI services tested were exposed to at least one, from 12 to 21 of 25 each. A static scanner takes under 0.3 s per PDF, against over 20 s for render plus OCR [full text] (P; carries artifact evaluation badges) — [arXiv 2606.15020](https://arxiv.org/pdf/2606.15020)
- How common in ordinary files, from the same paper:

| Scanner finding | 5,000 web PDFs | 4,722 academic PDFs |
|---|---|---|
| Font decoding | 0.24% | 6.81% |
| Hidden text | 0.48% (0.28% high confidence) | 0.11% (0.04%) |
| Reading order | 1.53% (0% high confidence) | 3.08% (0%) |

  - These count suspicious structures, not proven misreads.
- **Best Indian example, and it hits amounts:** in SEBI enforcement orders the rupee sign extracts as a backtick in about a quarter of the PDFs, and it is the *only* currency mark in 10.4%. Those files matched no amount pattern at all. Over 2,006 documents, 48 (2.4%) had no text layer [docs] (one developer, 0 stars, no gold labels yet) — [indic-reg-bench](https://github.com/siddharthgaur1/indic-reg-bench)
- **Also India-specific:** Kruti Dev stores Devanagari shapes at ASCII positions, so extracted text is Latin-looking nonsense [snippet] — [Wikipedia](https://en.wikipedia.org/wiki/Kruti_Dev). No study with an error rate on government PDFs was found.

**Do models admit damage?**
- MM-AQA (already in our notes): new detail is that models declined 86.4% of the time when evidence was removed but 71.4% when it was present and corrupted, in its long-document set (354 and 196 items). When the page held **contradicting** evidence they declined only 37.6% of the time (85 items). One model, Claude Sonnet 4.5, with a strong abstain prompt [full text] (P) — [arXiv 2604.14799](https://arxiv.org/pdf/2604.14799)
- KIE-HVQA tests made-up text on damaged ID cards, invoices and prescriptions. A trained 7B model beat GPT-4o by 28 points on hallucination-free accuracy [abstract] (PR, NeurIPS 2025) — [arXiv 2506.20168](https://arxiv.org/pdf/2506.20168)

### Inferences
- **The file's rule is half right.** "Broken font map, so do not trust the text layer" is sound. Marking the claim PROVISIONAL is unnecessary when a rendered page read by OCR or a vision model settles it at once. Use PROVISIONAL only if the two still disagree.
- Kruti Dev is the most relevant broken layer for Indian notices. The characters are ordinary ASCII, so checks for odd glyphs may miss it. Test: does a page that looks Hindi yield text with no Devanagari? The rupee case is similar: the text looks fine and only the money is lost.
- "Cross-modal consistency" is not new. pdfvision already ships `ocr_native_text_mismatch`, and the Split-View authors propose a dual-view check.
- Do not rely on one vendor's self-rating. The spread from 0.60 to 0.84 means the signal must be measured on our own model.

### Gaps
- No published precision or recall for any warning code in pdfvision, tearout, Docling or LiteParse.
- No rate for wrong dates, amounts or scope lines given a warning.

## 4. Vision models on photos, stamps, handwriting, tables and Hindi

### Takeaway
Photos and handwriting still cost accuracy. Printed Hindi is now good in the best models. A public benchmark of Indian government documents exists, with older models scored. Nothing found covers phone photos of them, or dates under stamps.

### Cited Findings
- **PureDocBench:** 1,475 pages in clean, digitally damaged and really recaptured versions, 58 models, includes notices and permits, mostly Chinese and English [full text] (P) — [arXiv 2605.07492](https://arxiv.org/pdf/2605.07492). Table labels were shifted one row in the text copy; I realigned them using scores quoted in the paper's prose.

| Overall score | Clean | Real recapture | Change |
|---|---|---|---|
| Gemini 3.6 Flash | 79.97 | 75.73 | -4.24 |
| Claude Opus 5 | 82.99 | 75.27 | -7.72 |
| GPT-5.6 Sol | 74.15 | 61.59 | -12.56 |
| MinerU2.5-Pro | 75.87 | 62.56 | -13.31 |
| PaddleOCR-VL-1.6 | 64.46 | 54.24 | -10.22 |

  - Scores mix text, formulas and tables, so they are not character accuracy.
  - **Human review found 83 of the 1,475 recaptured pages (5.63%) could not be reliably read** even though the clean copies could. That is a published base rate for true "we could not read this".
- **Handwriting:** WildHandBench, 500 documents: best model 71.85%, humans 77.09%. Between 63% and 91% of model errors were guesses from language habit, against 49% for humans [abstract] (P, V) — [arXiv 2608.22959](https://arxiv.org/pdf/2608.22959)
- **Seals:** on a 300-image seal set, error (lower is better) was 0.138 for PaddleOCR-VL-1.5 against 0.382 for Qwen3-VL-235B [snippet] (V, own test set) — [arXiv 2601.21957](https://arxiv.org/pdf/2601.21957). This tests reading the seal, not reading a date under it.
- **IndicGovBench-Doc (Orgpedia, October 2026):** 270 government documents by its README. The public file list shows 300 label files: 100 English, 100 Hindi, 100 Marathi. The difference is not explained there. Resolutions, gazettes, circulars and certificates, each split into "archive" and "current". MIT licence, 14 systems, bootstrap intervals [docs] (1 star, not peer reviewed) — [GitHub](https://github.com/orgpedia/indicGovBench-Doc)

| IndicGovBench-Doc, from its README | Composite (higher better) | Text character error (lower better) |
|---|---|---|
| Gemini 2.5 Pro | 0.8817 | 0.1377 |
| GPT-4o | 0.8709 | 0.1801 |
| Sarvam AI | 0.8190 | 0.2267 |
| Claude 3.5 Sonnet | 0.8183 | 0.2757 |

  - These are older models. The README describes page images made from PDFs at 300 DPI, so it is not a phone photo test. The overall figures are not split by language there, and dates are not scored separately.
- **Indian government fields:** Parichay reads set fields from 9 document types: 89.8% exact match, Gemini 2.5 Flash 86.0% [full text] (P, V; private data) — [arXiv 2602.16430](https://arxiv.org/pdf/2602.16430). **The paper describes these as English government records, so this is not Hindi evidence.** It says its separate multilingual system weakens outside printed books, for example on forms.
- **IndicVisionBench:** 876 document images in 10 Indian languages [full text] (PR, ICLR 2026) — [arXiv 2511.04727](https://arxiv.org/pdf/2511.04727). A search summary describes them as mostly Wikisource book pages [snippet].
- **Handwritten Marathi legal papers** with translation: small models struggled, but the work compares older models [full text, parts] (P) — [arXiv 2512.18004](https://arxiv.org/pdf/2512.18004)
- Hindi printed text and photos are covered in `scanning_and_matching.md` (MDPBench): top models scored above 91 in Hindi.

### Inferences
- Do not pitch "chatbots cannot read Hindi". Pitch, if anything, a check on the one line that decides the answer.
- Most specialist parsers in that table lost 10 to 21 points on real recaptures, more than Gemini 3.6 Flash or Claude Opus 5. A small on-phone reader probably needs the check more than a frontier model does.

### Gaps
- Not found: accuracy on dates under stamps; Indian official notices photographed by phone. Tried 3 web searches, 3 arXiv queries, 1 Consensus search of 40 results and 4 GitHub searches.
- IndicGovBench-Doc was not downloaded; only its README and file list were read. Its count of circulars is unknown.

## 5. Is "40 phone photos of 20 notices" a good test?

### Takeaway
No. It is a fair pilot for tuning, but it is too small to give a rate and it tests the wrong object for most warnings. Split it into a photo test and a PDF test, and score **missed errors**, not only how many marks were relevant.

### Cited Findings
- The file's 47 marks question is already answered in our notes: 0 of 47 could change the verdict in the one case checked, judged by one person — `../Unique research ideas for notice agents/unread_regions.md` [own test]

My calculations (exact 95% intervals):

| Result | 95% interval |
|---|---|
| 0 of 20 notices | 0% to 16.8% |
| 0 of 47 marks | 0% to 7.5%, if marks were independent, which they are not |
| 10 of 20 | 27% to 73% |
| 5 of 6 errors caught | 36% to 99.6% |
| 48 of 60 errors caught | 68% to 89% |

### Inferences

**What it can show:** that warnings appear, which kinds are noise, how long labelling takes, obvious bugs.

**What it cannot show**
- Any rate for Hindi, stamps, folds or low light separately.
- Whether warnings catch errors. With about 3 deciding fields per photo there are 120 fields. If 5% are wrong, that is 6 errors, and even 5 of 6 caught means almost nothing.
- Independence: two photos of one notice are not two notices.
- Whether font and reading-order warnings work, because photos have none.
- "Relevant" as defined (touches a date line) rewards marking every date. It says nothing about whether the date was misread.

**Better design, part A: photos.** Join it to experiment 1 in `scanning_and_matching.md`, so one photo set serves both.
- 60 notices from at least 15 issuers (30 English, 30 Hindi or bilingual), 5 conditions each: flat, tilted, folded, dim, far. 300 photos, about 900 deciding fields (date, amount, who it covers).
- Two people label the true value from the official file and separately mark "can a person read this in the photo?". Report agreement.
- Tune on 15 notices. Freeze. Test on the other 45 (225 photos, about 675 fields).
- Compare at the **same share of fields flagged**:
  1. a plain vision model told "copy exactly, write ? if unclear" (the free chatbot baseline);
  2. a page-level quality score;
  3. our crop check: digit height, blur, OCR confidence on the value;
  4. crop check plus disagreement between a classic OCR and the vision model.
- Main measure: **share of wrong fields caught at the same flag share**. Second: silent wrong fields, meaning wrong and not flagged. Bootstrap by notice, not by photo.
- Size: 675 fields at a 9% error rate give about 60 errors. That is enough to estimate a catch rate (48 of 60 is 68% to 89%) but **not** to prove a 10 point gain over the plain prompt; the interval on such a gain would be about 13 points either way before allowing for clustering. About 150 errors are needed for that. Get them with harder photos, not by repeating easy ones.

| Mark, fixed now | Pass | Kill |
|---|---|---|
| Errors caught by option 4 | 80% or more | under 60% |
| Correct fields flagged | 15% or less | over 30% |
| Silent wrong fields | 2% or less | over 4% |
| Gain over the plain prompt at equal flag share | 15 points or more, interval above 0 | 0 or less |

- Between pass and kill, or with under 60 errors: **inconclusive**. Keep a quiet "check this line" note and make no claim. The marks are my judgement, not from a source.
- **Which marks govern:** experiment 1 in `scanning_and_matching.md` demands 0 silent wrong *dates* in 300 photos. Keep that for claiming the date reader is safe. The marks here only decide whether the *warning* is worth building.
- Cheap first step: run options 1 and 4 on IndicGovBench-Doc pages, then on printed and photographed copies of the same pages. The true text already exists. Check its licence notes and label quality first.

**Better design, part B: PDFs.**
- 100 official PDFs, one per issuer where possible, at least 40 with Hindi, including older files. For each page with a deciding field, compare the text layer with a person's reading of the page.
- Report how many have a missing, broken or mismatched text layer **on a deciding field**. Zero of 100 would still allow up to 3.6%; 5 of 100 means 1.6% to 11.3%.
- *Pass (worth a visible feature):* 5 or more of 100 affected. Then collect at least 30 affected files before stating how many the check catches. *Kill:* 0 or 1 affected. In between: inconclusive, no feature.

### Gaps
- The expected error rate is a guess until the first 15 notices are done.

## 6. What a small student team should build

### Takeaway
One claim table, one check on the deciding line, and one honest state. Render PDFs by default. No graph, no agent controller, no new parser.

### Cited Findings
- Loose tools without structure lowered accuracy, and structure mattered most in choosing pages, not in the ledger — [arXiv 2612.21446](https://arxiv.org/pdf/2612.21446)
- OCR confidence around the value was the strongest single feature group in the ExtractConf study. In the Barclays study token probability alone reached up to 0.91, but many chat interfaces do not show it (inference) — [arXiv 2606.24420](https://arxiv.org/pdf/2606.24420)

### Inferences

| Build | (a) Claim it allows | (b) What would prove it false | (c) Closest prior art |
|---|---|---|---|
| **Claim table**: value, scope, document, version, page, box, crop, reader, status | "Every date, amount and scope line opens its source, and you can list every document that mentions it" | On 20 notice chains, any shown claim whose box does not contain the value, or under 95% of known mentions listed | Agentic-DocVQA ledger; H2G-RAG (other note) |
| **Deciding-line check**: digit height, blur, OCR confidence, two different readers | "We tell you when the line that decides your answer was not confirmed" | Part A kill marks | ExtractConf, FiReIQ ([abstract](https://consensus.app/papers/details/w:926a2f8c-11a8-4189-8272-10204d1fcd3a/?utm_source=claude_code)), ConfBench |
| **Later, only if part B passes. PDF text check**: no Devanagari from a Hindi page, lost rupee signs, hidden text | "This file's hidden text differs from what you see" | Part B kill marks | Split-View scanner, pdfvision, LiteParse |

- States: `confirmed`, `not confirmed: check this line`, `not readable: retake`, `page missing`. Do not show a percentage, since raw scores differ so much between models.
- Order: claim table, then deciding-line check. From day one, render each PDF page and read the image, which avoids most text-layer faults. The cost is speed and a possible misread of a clean digital file, so compare with the text layer when it exists.
- **Why not a chatbot?** A good prompt gets part of this: strong models can rate their own doubt fairly well (Claude Opus 4.6 AUROC 0.84). What we would add is a second, different reader, a fixed check on every deciding field and a kept record. That is a reliability feature, not something a chatbot could never do. Part A tests whether it is worth having.
- Do not say "first", "nothing is skipped", or "verified". Say "confirmed by two readers".

### Gaps
- Whether users act on a "check this line" note was not researched here.

## Verdict on the file's claims

| Claim in 3.5 and 3.7 | Verdict |
|---|---|
| Survey, four families, prompt-only warning | CONFIRMED; the warning is about small models and training |
| Survey supports a multi-**document** ledger | NOT SUPPORTED; it covers multi-page documents |
| Newer benchmarks score page finding too | CONFIRMED; the survey adds that this is not yet standard |
| Agentic-DocVQA has retrieval, extraction, zoom, ledger, deterministic controller | CONFIRMED; ledger and controller add 1.3 to 2.0 points each |
| DocDancer: text-only controller with a vision Read tool | CONFIRMED for the trained versions: text models (Qwen3) act, and a separate multimodal model inside Read looks at tables, images and page screenshots |
| pdfvision per-page warnings and next steps | CONFIRMED; no accuracy data |
| `triage` | NOT FOUND as one identifiable tool; four possible matches listed |
| tearout-pdf table hints with counts | CONFIRMED; off by default, PDF drawings only |
| "The 2026 tooling has moved", implying it can replace the unread-ink test | NOT SUPPORTED; these tools do not measure leftover ink on photos |
| Layout warnings can feed verification rather than a badge | REASONABLE for a direct check of the text; NOT SUPPORTED for page noise or layout complexity |
| 40 photos can test layout warnings | WRONG for font, hidden text and reading-order warnings |

## Consensus messages, word for word
"Create or connect a free Consensus account to return more than 3 results per search in Claude Code.: https://consensus.app/sign-up/?utm_source=claude_code&auth=claude_code"

"Upgrade to Consensus Pro to include more data like study design and key takeaways for every result.: https://consensus.app/pricing/?utm_source=claude_desktop"
