# Direction 6: Structural and layout verification

Scope: split or merged tables, omitted regions, misplaced stamps. Checked 28 Dec 2026. Tags: [P] arXiv only, [PR] peer reviewed, [A] abstract read, [SNIPPET] search snippet only, not opened.

## 1. Claims in the brief, checked

| Claim | Primary source | What it really says | Verdict |
|---|---|---|---|
| (a) LED has eight structural error types | arXiv 2603.17265 (LED, Mar 2026) | Missing, Hallucination, Size Error, Split, Merge, Overlap, Duplicate, Misclassification. Confirmed. The 2025 version (arXiv 2507.23295) is the earlier DLA paper. | Confirmed |
| (a) SOTA multimodal models are weak at it | arXiv 2603.17265, Table II | The abstract says only "clear weaknesses across modalities and architectures". Best scores are low: document-level detection accuracy 0.636 (Gemini 2.5 Pro, prompt P1). Document-level error-type F1 0.598 (same model). Element-level error-type F1 0.443 (same model). GPT-4o element-level F1 is 0.066 (P1) and 0.012 (P2). | Needs condition. Weak, yes. But the task is classifying errors in a given layout prediction, not reading a page. Data is synthetic (4,996 DocLayNet test images, about 70,000 elements, errors injected). The paper does not say whether models saw the image or only the boxes. Check this before quoting. |
| (b) MoDora: flat chunks lose hierarchy | arXiv 2602.23061 (SIGMOD 2026) [PR once published] | Abstract says OCR-extracted elements are "often fragmented" and lose context. Accuracy gain is "5.97%-61.07%" over baselines. Per benchmark, gain over best baseline: DUDE 9.00%, M3DocVQA 8.46%, MP-DocVQA 5.97%, MMDA 16.24% (Sec 8.2). | Needs condition. Hierarchy loss is supported by an ablation: removing the tree (flattening components) drops AIC-Acc by 15.33 on DUDE and 15.49 on MMDA (Table 6). Flat text RAG (TextRAG) scores 20.75 on hierarchy questions vs MoDora 76.73 (Table 2). But TextRAG is a different system, not a pure flat version of MoDora, so the gap mixes several effects. |
| (c) "ChatGPT/Gemini read text; they do not verify document structure" | OpenAI PDF docs; Anthropic PDF docs; Gemini docs (see section 3) | All three current products send page images to the model with extracted text. So "read text only" is wrong. No source says they run a structure check. The evidence supports a narrower claim: they see the page but omit or rewrite silently, and nothing flags it. | Wrong as stated. Reword to: they see page images, but there is no built-in check of structure or completeness. |

## 2. Best sources

| Title | URL | Year | Tag | Finding with numbers | Why it matters here |
|---|---|---|---|---|---|
| LED: A Benchmark for Evaluating Layout Error Detection in Document Analysis | https://arxiv.org/abs/2603.17265 | 2026 | [P] [A] | 8 error types; Table II: best model Gemini 2.5 Pro, detection acc 0.636, element F1 0.443 | Closest match to split/merge/missing checks |
| LED Benchmark: Diagnosing Structural Layout Errors (v1) | https://arxiv.org/abs/2507.23295 | 2025 | [P] [SNIPPET] | Says IoU and mAP miss split/merge errors | Shows why box-overlap metrics are not enough |
| MoDora: Tree-Based Semi-Structured Document Analysis System | https://arxiv.org/abs/2602.23061 | 2026 | [P] [A] | +5.97% to +61.07% accuracy; flattened components -15.3 to -15.5 AIC-Acc (Table 6) | Evidence that flattening loses structure |
| OmniDocBench (CVPR 2025) | https://arxiv.org/abs/2412.07626 | 2024 | [P] [SNIPPET] | Benchmark of PDF parsing; table TEDS used | Standard parsing benchmark |
| OCRBench v2 | https://arxiv.org/abs/2501.00321 | 2024 (NeurIPS 2025 D&B) | [PR] [A] | EN public overall: GPT-4o 46.5, Gemini-Pro 51.9, Claude 3.5 Sonnet 45.2. Element parsing EN: GPT-4o 36.3, Gemini-Pro 39.2, Claude 3.5 Sonnet 37.8 | Table scores for GPT/Gemini/Claude, but the models are 2024 |
| olmOCR-Bench / olmOCR paper | https://arxiv.org/abs/2502.18443 | 2025 | [P] [A] | 1,400 PDFs, 7,010 unit tests (1,020 table tests). Table 4, Tables (TA) column, no-anchor / anchored: GPT-4o 69.1 / 70.0; Gemini Flash 2 61.4 / 72.1; olmOCR 71.4 / 71.0 | Binary unit tests for omissions; table test checks neighbour cells |
| ParseBench: A Document Parsing Benchmark for AI Agents | https://arxiv.org/abs/2604.08538 | 2026 | [P] [A] + HTML | Tables column (Table 5): LlamaParse Agentic 90.74, Gemini 3 Flash 89.9, Haiku 4.5 77.2, OpenAI GPT-5 Mini 69.8, Google Cloud Doc AI 55.1 | Newest table scores for named frontier models |
| Do VLMs Read or Rewrite? (FaithC4) | https://arxiv.org/abs/2607.21617 | 2026 | [P] [A] | 15 systems tested. General VLMs lose up to 6.9 WER points under perturbation; OCR-specialised 0.1 to 3.4; traditional OCR under 0.8. Short words rewritten up to 10%, 0% above 8 characters. Model names not in abstract. | Silent rewriting: the model outputs a plausible word, not the one on the page |
| Can OCR-VLMs Read Devanagari? | https://arxiv.org/abs/2606.29213 | 2026 | [P] [A] | Real scans: EasyOCR drops 93.6 to 58.3 chrF++. GPT-5.5 58.5. Gemini (2.5 Flash) 86.3, Claude (Opus 4.7) 82.2. Synthetic renders "badly overstate" quality | Hindi, real scans, frontier models named |
| Aligning Benchmark Datasets for Table Structure Recognition | https://arxiv.org/abs/2303.00716 | 2023 | [P] [A] | TATR on ICDAR-2013 exact match: baseline 65 (PubTables), 42 (FinTabNet), 69 (both). After label cleaning: 75, 65, 81 | Label noise in the test sets themselves. The brief's numbers are the post-cleaning ones; the baseline is different |
| GriTS: Grid Table Similarity Metric | https://arxiv.org/abs/2203.12555 | 2022/23 | [PR] (LNCS) [SNIPPET] | Matrix-based metric; covers topology, content, location | Better than TEDS for grid structure |
| PubTables-1M | https://arxiv.org/abs/2110.00061 | 2021 | [P] [SNIPPET] | About 948k tables; row, column and cell boxes including blank cells | Training and eval data with cell boxes |
| PubTabNet and TEDS (Image-based table recognition) | Zhong et al., ECCV 2020 (Consensus record) | 2020 | [PR] [A] | TEDS "captures multi-hop cell misalignment"; EDD model +9.7 TEDS | Origin of TEDS |
| PubTables-v2 | https://arxiv.org/abs/2512.10888 | 2025 | [P] [A] | First multi-page table benchmark. Frontier models beat small ones by +0.354 GriTS_Con on full-document extraction; the gap closes or reverses on cropped tables (-0.056) | Only public table-continues-across-pages benchmark found |
| OCRBench (v1) | Liu et al., Science China Information Sciences (Consensus record; arXiv ID not checked) | 2024 | [PR] [A] (Consensus) | GPT-4V and Gemini tested; weak on handwritten text and multilingual text | Older, but names handwriting as a weakness |
| CC-OCR | ICCV 2025 (Consensus record) | 2025 | [PR] [A] | 7,058 images, 14 LMMs; reports "hallucination of repetition" | Names repetition failure mode |
| KIE-HVQA (Seeing is Believing) | NeurIPS 2025 (Consensus record) | 2025 | [PR] [A] | Degraded IDs and invoices. Their 7B model beats GPT-4o by 22% absolute in hallucination-free accuracy | Refusal under degraded input |
| IndicDLP | https://arxiv.org/abs/2512.20236 | 2025 (ICDAR 2025) | [P] [A] | 119,806 images (arXiv abstract); PDF says 121,198. 12 domains, 11 Indic languages + English, 42 region labels. Includes notices, forms | Indic layout data with notices. Gated on Hugging Face (ai4bharat/IndicDLP) |
| Chitrapathak / Designing Production-Scale OCR for India | https://arxiv.org/abs/2602.16430 | 2026 | [P] [SNIPPET] | Chitrapathak-1 (CLIP-336 + Krutrim-1 7B). Chitrapathak-2 fine-tunes Nanonets-OCR2-3B, 3-6x speedup | Indic OCR, not a layout benchmark |
| Table continuation / OmniDocBench audit | https://arxiv.org/pdf/2604.08538 (ParseBench) | 2026 | [SNIPPET] | Notes that OmniDocBench and olmOCR-Bench do not test cross-page continuation | Gap in public benchmarks |
| DKDS: degraded Kuzushiji with seals | https://arxiv.org/pdf/2511.09117 | 2025 | [P] [SNIPPET] | Seal detection plus binarisation; seals overlaid on scans | Seal detection benchmark, not Indic |
| SignverOD | https://huggingface.co/datasets/ondrs/signverod | n/a | [SNIPPET] | 2,576 scanned document images, 7,103 boxes; signature, initials, redaction, date. Apache-2.0 (per snippet) | Stamp and signature labels; check licence on page |

## 3. What ChatGPT, Gemini, Claude already ship here

- **OpenAI** (https://developers.openai.com/api/docs/guides/pdf-files, read 28 Dec 2026): "For PDF files, the API extracts both text and page images." Page images go only to models that accept image inputs. Optional `detail` setting (auto, low, high) on page images. Limit stated as 50 MB per file and per request; no page count stated. Scanned PDFs, handwriting and tables are not mentioned. The docs do not describe any structure check.
- **Anthropic** (https://platform.claude.com/docs/en/build-with-claude/pdf-support, read 28 Dec 2026): "You can ask Claude about any text, pictures, charts, and tables in PDFs you provide." Supported on all listed active models (includes claude-opus-5-6, claude-sonnet-5-6, claude-haiku-5-5). Claude apps: visual analysis for files up to 100 pages (help-center snippet, not opened; verify). No structure check described.
- **Google Gemini** (https://aistudio.google.com/docs/document-processing, redirect from ai.google.dev, read 28 Dec 2026): "Gemini renders PDF and Office pages to 2-megapixel images"; pages rendered at 288 DPI. Up to 1,000 pages per PDF, 50 MB per file. Docs say Gemini can analyse "text, images, diagrams, charts, and tables". Handwriting not mentioned. Advice: avoid blurry scans, rotate pages.

Result: all three read page images. None of the docs describe row counts, cross-checks, ink-coverage checks or a stamp detector. Those are the gaps for our app.

## 4. Evidence against this direction

- Frontier models score well on some table tasks. ParseBench: Gemini 3 Flash 89.9 on Tables. OmniDocBench v1.5 (Nanonets summary, not checked against official leaderboard): Gemini 3 Flash 87.7 TEDS, Claude Sonnet 4.6 87.1, GPT-5.2 84.9. Another source gives GPT-5.2 only 77.7, so protocol matters.
- The OmniDocBench figures conflict across sources and I did not verify the v1.6 numbers (for example "Claude Opus 5.5 92.93") [SNIPPET, do not quote].
- Old GPT and Gemini scores are much lower: OCRVerse reports GPT-4o 67.07 and Gemini-2.5 Pro 85.71 TEDS [SNIPPET].
- Metric critique: TEDS and GriTS may over-weight structure and under-weight headers (ParseBench, [A]). So a benchmark score may not show whether the output is usable.
- Layout and structure errors may be rare in real use. LED tests injected synthetic errors, not real app failures.
- Deterministic checks may be cheaper than a second model. Arithmetic checks on line items are standard practice (vendor blogs and patents only, [SNIPPET]).

## 5. Benchmarks, datasets, code

| Name | URL | Licence / size |
|---|---|---|
| LED benchmark + LED-Dataset | https://arxiv.org/abs/2603.17265 | Code and licence not checked. 4,996 images, about 70k elements, built on DocLayNet test |
| olmOCR-Bench | https://huggingface.co/datasets/allenai/olmOCR-bench | 1,403 PDFs, 7,010 unit tests (CC BY 4.0 per arXiv HTML, not checked on the dataset card) |
| OCRBench v2 | https://github.com/Yuliang-Liu/MultimodalOCR | 10,000 QA pairs + 1,500 private; licence not checked |
| OmniDocBench | https://arxiv.org/abs/2412.07626 | Licence not checked |
| ParseBench | https://arxiv.org/abs/2604.08538 | About 2,000 enterprise pages |
| PubTables-1M | https://arxiv.org/abs/2110.00061 | About 948k tables; licence not checked |
| PubTables-v2 | https://arxiv.org/abs/2512.10888 | 9,492 multi-page tables |
| FaithC4 | https://arxiv.org/abs/2607.21617 | 1,455 single-page docs (EN, ZH, KO) |
| Devanagari OCR-VLM benchmark | https://github.com/aditya-ps-05/devanagari-ocr-benchmark [SNIPPET] | Released with paper |
| IndicDLP | https://huggingface.co/datasets/ai4bharat/IndicDLP | 119k+ images; gated (accept terms) |
| DFKI-1 warped documents | CBDAR 2007 contest (https://www.m.cs.osakafu-u.ac.jp/cbdar2007/proceedings/papers/Contest.pdf) [SNIPPET] | 102 camera pages, public download |
| ArbDoc (MataDoc) | arXiv 2307.12571 [SNIPPET] | 188 real images with OCR labels |
| Doc3D | DewarpNet [SNIPPET] | Large synthetic dewarping set |
| DKDS (seals) | https://arxiv.org/pdf/2511.09117 [SNIPPET] | Degraded Kuzushiji; not Indic |
| SignverOD | https://huggingface.co/datasets/ondrs/signverod [SNIPPET] | 2,576 images; Apache-2.0 (snippet) |
| Ultralytics signature set | https://huggingface.co/datasets/Ultralytics/Signature [SNIPPET] | 581 images, one class |
| TEDS / GriTS code | https://github.com/microsoft/table-transformer (per GriTS abstract) | MIT per repo (not checked) |

## 6. Research gap

Searches with no direct hit:

- **Human error rates on tables.** No annotator-agreement study for PubTables or FinTabNet found. Searched "human annotator error rate table structure annotation inconsistency benchmark label noise". Closest: one sample audit gives about 9% obvious annotation errors in 10,000 FinTabNet tables [SNIPPET, arXiv 2404.11100, not opened].
- **Stamps and seals with OCR completeness.** No benchmark joins stamp detection and OCR of text under the stamp. Searched "seal stamp detection document images dataset handwritten signature detection benchmark" and a Consensus query on stamps and seals with OCR robustness. Only CHULA-OCR (Thai land deeds, 2026, handwriting plus stamps, 0 citations [A]) is close.
- **Cross-page table continuation with GPT, Gemini, Claude.** Only PubTables-v2 and OvisOCR3's CrossTabBench (Relation F1 97.07, own benchmark, [SNIPPET]) found.
- **Two-engine disagreement as an error detector on handwriting or tables.** Only ConfBERT (arXiv 2409.04117) and an RVL-CDIP audit (arXiv 2610.32126) found; neither covers tables. Searched "disagreement between two OCR engines as error detection confidence document quality estimation".
- **Ink-coverage completeness.** Only a 2013 method (missed-text detection, 84.15% recall, [SNIPPET]) and a Google patent (US12014559). No modern benchmark found. Searched "OCR evaluation unrecognized ink coverage completeness check missed text regions page".
- **Deterministic table checks (row counts, sums, ruling lines, weekday/date).** Only vendor blogs and patents found. Searched "LLM document extraction arithmetic consistency check line items sum total validation". No peer-reviewed evaluation.
- **Handwritten Indic layout or table benchmarks with GPT/Gemini/Claude.** Only CHIPS and PLATTER (Feb 2025), IndicPage-OCR, HW-MLVQA, and a Marathi legal handwriting study (about 60 documents) found. No VLM-vs-layout score.
- **Nayana and Chitrapathak linked to IndicDLP.** No link found.
- **Camera-captured documents with OCR completeness.** Only older dewarping sets (DFKI-1, ArbDoc, FDRNet, DRCCBI). No recent benchmark found with frontier model scores.

Searches used (web): 11 standard queries listed in the body and the 2 final ones (about 18 in total). Consensus: 6 searches (3 results each, free plan).

## 7. Top 5 things the lead researcher must open personally

1. LED Table II and the document/element setup in https://arxiv.org/html/2603.17265v1: confirm whether the models saw the image, and whether chance level is given for each task. The LED scores are the key claim (a).
2. MoDora Table 2 and Table 6 in https://arxiv.org/html/2602.23061: confirm TextRAG is a true flat baseline and check Figure 8 values. Claim (b) depends on this.
3. Anthropic and OpenAI PDF pages (URLs above): confirm the current page-image wording and the page limits before writing (c).
4. Devanagari paper https://arxiv.org/abs/2606.29213 (full text, not abstract): the table of errors by type, including structural errors (conjuncts, matras). Most useful Indic source.
5. ParseBench Table 5 and the TEDS/GriTS discussion in https://arxiv.org/html/2604.08538v3: confirm the frontier model scores on tables and whether header content is weighted.

## Notes on verdicts

- (a) LED: the eight error types are confirmed. "Weak" is confirmed only in relative terms: the best score is about 0.64 accuracy on a binary-style task. Give the condition.
- (b) MoDora: flattening hurts in the authors' ablation (about -15 AIC-Acc). The 5.97-61.07% headline is over several baselines and mixes causes.
- (c) "ChatGPT/Gemini/Claude do not verify structure": wrong as stated, since all three receive page images. Narrower and defensible: no product reports a structure or completeness check, and models rewrite or drop text silently (FaithC4; CC-OCR repetition; Devanagari).
- Older 2024 numbers (OCRBench v2 with GPT-4o and Claude 3.5 Sonnet) are not current. Use ParseBench (2026) or the Devanagari paper for 2026 comparisons.
