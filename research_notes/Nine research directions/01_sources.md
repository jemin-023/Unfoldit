# Direction 1: Attribution faithfulness (citation region correctness)

Scout notes. Tags: [A] abstract or page opened. [P] arXiv only. [PR] peer reviewed, venue given. [SNIPPET] search result only, not opened.

## 1. Claims in the brief, checked

| Claim | Primary source | What it really says | Verdict |
|---|---|---|---|
| (a1) CiteVQA audits 20 MLLMs | https://arxiv.org/abs/2605.12882 [A] and README https://raw.githubusercontent.com/opendatalab/CiteVQA/main/README.md | Abstract: 20 MLLMs audited. README table lists 20 models. | Confirmed |
| (a2) Best system SAA 76.0 | Same. README row: Gemini-3.1-Pro-Preview, Rec 66.0, Rel 83.6, Ans 86.1, SAA 76.0 | Yes. Best system is Gemini-3.1-Pro-Preview. | Confirmed |
| (a3) Best open source SAA 22.5 | Same. README row: Qwen3-VL-235B-A22B, SAA 22.5 | Yes, highest open model in the table. Its answer score is 72.3, recall 11.3. | Confirmed, with condition: it is a snapshot of one leaderboard. Open models in the table are at most 22.5. |
| (a4) SAA definition (not in brief) | Search snippet of the paper [SNIPPET] | SAA = 1(Ans >= 4 and (Rel >= 4 or Rec >= 0.6)), on a 5-point judge scale. Not verified in full text. | Check the paper before quoting. |
| (b) AtomCite: deterministic repair lifts precision from a constructed 34% to 87-90%, keeps over 90% of correct claims | https://arxiv.org/html/2609.05802 [A] (abstract and Section 5.7) | Abstract says "lifts citation precision on the injected mix from its constructed 34% to 87-90%". The 34% is the prevalence of synthetic errors in DocCite-Syn (928 scored instances). It is not a measured baseline on natural errors. Claims retention of 91.8-92.5% is on DocCite-Syn. On the audited natural errors retention is 88.0-94.7%. Repair policy is typed: keep, fix-page, remove, keep-and-flag. It is "deterministic", but the verdicts that feed it come from LLM grounding sub-agents. | Needs condition. The numbers are right for the synthetic mix only. Precision on real errors is not given in the abstract. |
| (c) "A text-only chatbot cannot even represent a citation region mismatch" | Anthropic, Gemini, OpenAI, NotebookLM, Mistral, Azure, LandingAI docs (see section 3) | API products do represent location, but at page or character level, not as a drawn region. Region boxes appear in OCR and parsing products (Mistral, Azure, LandingAI), and in an experimental Gemini box_2d feature. No consumer chatbot found that returns a region box for an answer. | Needs condition. The claim is too strong as written. A text API can return page and character spans, so a page-level mismatch is representable. A box-level mismatch is not shown by any chatbot product I found. Wording should say "consumer chat apps do not show region boxes". |

Additional check: CiteVQA's 20-model table has no Claude model in it. The only Claude-family result I saw is none. So no published SAA number for any Claude model exists in this benchmark snapshot. This is a gap for our Claude comparison.

## 2. Best sources

| Title | URL | Year | Tag | Finding with numbers | Why it matters here |
|---|---|---|---|---|---|
| CiteVQA: Benchmarking Evidence Attribution for Trustworthy Document Intelligence | https://arxiv.org/abs/2605.12882 | 2026 | [A] | 1,897 questions, 711 PDFs, 20 MLLMs. Best SAA 76.0 (Gemini-3.1-Pro). Best open 22.5. Answer right but region wrong is "attribution hallucination". | Closest existing benchmark to our task. Uses element-level bounding boxes. |
| CiteVQA README and leaderboard | https://raw.githubusercontent.com/opendatalab/CiteVQA/main/README.md | 2026 | [A] | GPT-5.4 SAA 59.0 (Rec 31.0, Ans 87.1). GPT-5.2 SAA 33.7. Gemini-2.5-Pro 47.0. Gemini-3-Flash 65.4. MIT code. Data for academic and non-commercial use. PDFs not redistributed. | Shows GPT versus Gemini gap on document region citation. |
| AtomCite: Verification and Correction of Supplied Page-Level Citations in Multi-Page Documents | https://arxiv.org/html/2609.05802 | 2026 | [A] [P] | Baseline 34.3% on synthetic mix, 87-90% after repair. Retention 91.8-92.5% synthetic, 88.0-94.7% natural. 1,909 audit-validated natural errors out of 2,468 candidates. | Directly relevant: page-level verification and deterministic repair of supplied citations. |
| Correctness is not Faithfulness in Retrieval Augmented Generation Attributions (Wallat et al.) | https://arxiv.org/abs/2412.18004 | 2024/25 | [PR] ICTIR 2025 (abstract via Consensus) [SNIPPET] | Up to 57% of citations lack faithfulness (post-rationalisation). One model, adversarial design. | Core point: a citation can be correct but not used. Our app would show a region that matches, which is not the same as the region that drove the answer. |
| Attributable Post-Rationalization in RAG Citations: A Controlled Reproduction and an RLVR Comparison | https://arxiv.org/pdf/2609.23053 | 2026 | [P] [SNIPPET] | About 1 in 7 citations unfaithful on Wikipedia QA. RLVR does not fix it. Kaggle GPUs. | Newer replication. Gives a lower rate than the 57% figure. |
| Evidence Attribution in Visual Document Understanding without Coordinates or Region Labels | https://arxiv.org/abs/2607.24651 | 2026 | [A] [P] | Quoting verbatim plus a retriever to locate the quote beats bounding box coordinates. Attribution hallucination "roughly halves". Open model evidence recall rises from at most 8 points (coordinates) to 26-47 points (language). 8B model SAA 22.4 to 33.8 after training. | Strongest support for a deterministic quote check over box output. |
| DocAttriBench: Benchmarking Answer Grounding in Document Visual Question Answering | https://arxiv.org/abs/2609.20574 | 2026 | [A] | 237k documents, 296k QA pairs, element-level grounding. "Even the strongest models often fail to localize the supporting elements." No numbers in abstract. | Large benchmark for region grounding. Does not mention Indic or scanned subsets. |
| BBox-DocVQA | https://arxiv.org/abs/2511.15090 | 2025 | [A] | 3.6K documents, 32K QA pairs. GPT-5, Qwen2.5-VL and InternVL show "persistent challenges" in spatial grounding. Fine-tuning helps. Release status unclear. | Direct evidence that GPT-5 grounds poorly on documents. |
| VISA: Retrieval Augmented Generation with Visual Source Attribution | https://arxiv.org/abs/2412.14457 | 2024 | [P] | Box-level visual attribution on document screenshots. Assumes answer comes from one localized region. | Shows the box approach and its limit: multi-region evidence. |
| MMDocRAG | https://arxiv.org/abs/2505.16470 | 2025 | [PR] NeurIPS 2025 D&B [SNIPPET] | 4,055 expert QA pairs. Multi-page, cross-modal evidence chains. Bounding boxes not confirmed. | Benchmark for multi-page evidence. Check its evidence format before use. |
| Citations and Trust in LLM Generated Responses (Ding et al.) | https://arxiv.org/pdf/2501.01303 | 2025 | [PR] AAAI 2025 [A] | Trust rises with citations, even random ones. Trust falls when participants check the citations. No effect sizes in abstract. | Main human-factor risk. Checking can lower trust. |
| Fostering Appropriate Reliance on LLMs: The Role of Explanations, Sources, and Inconsistencies (Kim et al.) | https://consensus.app/papers/details/w:f4f16a64-ee69-451f-a16c-aea9acc00a35/ | 2025 | [PR] CHI 2025 [SNIPPET] | N=308 pre-registered. Sources reduce reliance on incorrect answers. Explanations increase reliance on both correct and incorrect ones. | Sources help. Explanations do not. Supports showing evidence. |
| Large Language Models Help Humans Verify Truthfulness, Except When They Are Convincingly Wrong (Si et al.) | https://consensus.app/papers/details/w:944bd09f-0baf-4020-8863-43fb4c56e97e/ | 2024 | [PR] NAACL-HLT [SNIPPET] | 80 crowdworkers. Users over-rely on wrong LLM explanations. Search results gave no complementary benefit. | Users still need to read the source. |
| Enabling LLMs to Generate Text with Citations (ALCE) | https://arxiv.org/abs/2305.14627 | 2023 | [PR] EMNLP 2023 [SNIPPET] | 1,559 citations (Consensus). On ELI5 even best models lack full citation support 50% of the time. Metrics use NLI. | Standard citation-quality metric. Uses NLI, not exact quote match. |
| AttributionBench | https://arxiv.org/abs/2402.15089 | 2024 | [PR] Findings ACL 2024 [SNIPPET] | Fine-tuned GPT-3.5 about 80% macro-F1. Over 66% of errors come from insensitivity to numbers, dates, names. | Warns that attribution checkers miss numeric and date errors. Our app's numbers need code checks. |
| Cited but Not Verified: Deep Research Agent Citations (Onweller et al.) | https://consensus.app/papers/details/w:a9fc782e-e591-4d6f-88e0-a59c132e89b0/ | 2026 | [P] [SNIPPET] | Frontier models: link validity above 94%, relevance above 80%, but factual accuracy only 39-77%. | Link works does not mean the claim is supported. |
| Automatic Evaluation of Attribution by Large Language Models (Yue et al.) | https://consensus.app/papers/details/w:289caa80-6211-49af-95c3-52a7738b1dd9/ (arXiv link not opened) | 2023 | [PR] Findings EMNLP 2023 [SNIPPET] | Prompting and fine-tuned small models both tested on 12 domains from New Bing. | Early attribution-checker baseline. |
| DHRISHTIKON (IIT Bombay) | https://arxiv.org/abs/2506.21316 | 2025 | [P] [SNIPPET] | Grounds answers on scanned official circulars at block, line and word level. | Closest match found for scanned Indic official notices. Needs full read. |
| IndicVisionBench | https://arxiv.org/abs/2511.04727 | 2025 | [P] [SNIPPET] | OCR track uses 876 document images, mostly book pages. VQA is mostly cultural imagery. No citation track. | Indic OCR data exists. No citation data. |
| Devanagari OCR stress test | https://arxiv.org/abs/2606.29213 | 2026 | [P] [SNIPPET] | Ten OCR systems on Hindi. Indic scripts "largely uncharacterised". | Shows OCR failure risk before citation. |
| Gemini bounding box detection (Vertex AI docs) | https://docs.cloud.google.com/vertex-ai/generative-ai/docs/bounding-box-detection | 2025-26 | [SNIPPET] | box_2d as [y_min, x_min, y_max, x_max], normalized 0-1000. Experimental. Examples are natural images, not documents. | Only official Gemini box output found. Not tested on documents. |

## 3. What ChatGPT, Gemini, Claude and other products already ship in this area

- **Anthropic Claude Citations API** (https://platform.claude.com/docs/en/build-with-claude/citations) [A]. Works on all active models listed on the page, including claude-opus-5-6, claude-sonnet-5-6 and claude-haiku-5-5. Plain text gives char_location with 0-indexed start and exclusive end. PDFs give page_location with 1-indexed start and exclusive end. Documents are chunked by sentence. Claude "can cite text but not images". A scanned PDF with no extractable text cannot be cited. A request cannot mix cited and uncited documents. Custom content documents give block indices. **Key point for us: a scanned notice gets no citations from this API unless OCR text is added.**
- **Gemini File Search** (https://aistudio.google.com/docs/file-search, redirected from ai.google.dev) [A]. Citations are in annotations of type file_citation. Fields: file_name, source, document_uri, custom_metadata, page_number (for PDFs), media_id (for image chunks, with gemini-embedding-2). No bounding box or text span field documented on this page. Image files are PNG and JPEG, up to 4K by 4K. Max 100 MB per document. Cannot be combined with Google Search grounding or URL context. Blog on multimodal file search: https://blog.google/innovation-and-ai/technology/developers-tools/expanded-gemini-api-file-search-multimodal-rag/ [SNIPPET]. The snippet says page citations were added in May 2026.
- **OpenAI file search** (https://developers.openai.com/api/docs/guides/tools-file-search) [A]. Annotations of type file_citation with type, index, file_id, filename. No page, chunk or box field shown. The page does not define index. Forum reports disagree on what index means. Search results are returned only with include: ["file_search_call.results"]. Example output repeats identical citations, so dedupe is needed. Community reports say citations resolve to files, not chunks [SNIPPET].
- **NotebookLM** (https://support.google.com/notebooklm/answer/14276569) [SNIPPET]. Inline citations open the source at the passage and can highlight it. Images, charts and diagrams from Slides and Docs can be cited since mid-2024. PDFs are converted to text, so images and tables are lost in some reports. This is the closest consumer product to passage-level click-through. No box-level citation found.
- **Mistral OCR annotations** (https://docs.mistral.ai/capabilities/OCR/annotations) [SNIPPET]. Per-image bbox annotation (bbox_annotation_format). include_blocks adds blocks with label, bounding box and reading order. This is extraction geometry, not answer citation.
- **Azure AI Document Intelligence Read** (https://learn.microsoft.com/azure/ai-services/document-intelligence/concept-read) [SNIPPET]. Word polygons and confidence. Units of polygon values not confirmed.
- **LandingAI ADE** (https://landing.ai/llms/visual-grounding-and-auditability-how-landingai-ade-makes-every-extraction-defensible) [SNIPPET]. Each chunk has page index and relative bounding box. Character-level "atomic citations" in Extract V2. Independent ParseBench result: LandingAI scored 2.3% element pass rate on one annual-report page, with only 6 predictions (https://arxiv.org/pdf/2604.08538) [SNIPPET]. Single page, so treat as a warning, not a rate.
- **Gemini box_2d** (see table). Experimental. Not on documents.

Summary: the API products return page or character spans. Box-level answer citations appear only in OCR or parsing products, and not as answer citations in a chat product.

## 4. Evidence against this direction

- Post-rationalisation: up to 57% of citations unfaithful in one model under adversarial design (Wallat et al.). About 1 in 7 on Wikipedia QA in a 2026 controlled reproduction (arXiv 2609.23053). Correct region is not the same as the region the model used.
- Human trust: Ding et al. (AAAI 2025) find random citations raise trust. Checking citations lowers trust. So a visible citation can mislead. Checking rates are low; a 2026 preprint reports hover or click below 25% on all platforms [SNIPPET, unverified].
- CiteVQA's own result: correct answers with wrong regions are common. Gemini-3.1-Pro has answer score 86.1 but recall 66.0. GPT-5.4 has answer score 87.1 but recall 31.0. So the answer can be good while the evidence is poor.
- Visual grounding is weak in general: BBox-DocVQA and DocAttriBench both say strong models still fail to localize evidence. A 2026 multi-stage study (arXiv 2605.08888) reports region grounding as the weakest stage [SNIPPET].
- Box output may be the wrong interface. arXiv 2607.24651 finds verbatim quotes plus retrieval work better than coordinates for open models.
- Metrics can mislead: ALCE and AttributionBench show NLI checkers miss numbers, dates and partial support. Our app computes numbers in code, so the checker should be exact string match on the quoted span, not NLI.

## 5. Benchmarks, datasets, code

| Name | URL | Licence | Size |
|---|---|---|---|
| CiteVQA | https://github.com/opendatalab/CiteVQA | MIT code. Data for academic and non-commercial use. PDFs on ModelScope with approval. | 1,897 questions, 711 PDFs, 20 models |
| DocAttriBench | https://arxiv.org/abs/2609.20574 | Not checked | 237k documents, 296k QA |
| BBox-DocVQA | https://arxiv.org/abs/2511.15090 (HF: https://huggingface.co/datasets/Yuwh07/BBox_DocVQA_Bench) | Not checked. Release described as "will be released". | 3.6K documents, 32K QA |
| BoundingDocs | https://arxiv.org/abs/2501.03403 | Not checked | Unifies public DocVQA sets with spatial labels |
| ALCE | https://github.com/fallcat/ALCE | Not checked | ASQA, QAMPARI, ELI5 |
| AttributionBench | https://osu-nlp-group.github.io/AttributionBench | Not checked (project says code and data on GitHub) | 7 datasets unified, binary labels |
| MMDocRAG | https://arxiv.org/abs/2505.16470 | Not checked | 4,055 QA pairs |
| IndicVisionBench | https://arxiv.org/abs/2511.04727 | Not checked | 876 OCR images in OCR track |
| AtomCite / DocCite | https://arxiv.org/html/2609.05802 | Not checked | 928 scored synthetic, 1,909 natural audited |

## 6. Research gap

Searches run (WebSearch, standard mode unless noted):
1. CiteVQA Strict Attributed Accuracy
2. AtomCite deterministic repair policy
3. Anthropic Citations API page_location char_location
4. Gemini File Search grounding metadata citations
5. OpenAI file citation annotations Responses API
6. Azure Document Intelligence bounding polygon
7. Gemini grounding box document visual grounding
8. Mistral OCR bounding box annotation
9. NotebookLM citation passage highlight
10. BBox-DocVQA
11. VISA and MMDocRAG
12. ALCE citation precision recall
13. AttributionBench
14. Post-rationalization citations
15. User study citations trust
16. GPT Gemini Claude visual grounding 2026 (no reliable head-to-head found)
17. Hindi Indic document VQA citation grounding (no benchmark combining all three found)
18. LandingAI visual grounding citations
19. DocVQA evidence grounding 2026

Consensus searches: 3 (post-rationalisation, user trust, ALCE). Each returned 3 papers. Free plan cap.

Not found after several searches:
- A head-to-head of GPT, Gemini and Claude on document bounding boxes with a current model. Only CiteVQA (no Claude in table) and BBox-DocVQA (GPT-5 only).
- Any benchmark that combines Hindi or Indic scanned documents with citation grounding. DHRISHTIKON is closest and not read in full.
- A test of deterministic exact-quote verification against OCR text as a citation checker. Closest: 2607.24651 (retriever finds verbatim quote) and AtomCite (rule-based typed policy, LLM verdicts).
- Any Claude SAA score on CiteVQA.
- Measured click or verification rates for document citations in a lab study with a 2026 product.

## 7. Top 5 things the lead researcher must open personally

1. CiteVQA full text (https://arxiv.org/pdf/2605.12882): the SAA thresholds and matching rule for "correct region" (overlap threshold?), and whether any Claude model was tested.
2. AtomCite full text (https://arxiv.org/pdf/2609.05802): the list of deterministic repair rules and whether any LLM call happens after the verdict. Also natural-error precision after repair. The PDF did not render in the tool, so use the HTML.
3. arXiv 2607.24651 (https://arxiv.org/abs/2607.24651): which six open models, and the exact hallucination rates. Strongest case for quote-based attribution.
4. Gemini File Search current docs (https://aistudio.google.com/docs/file-search) and the May 2026 page-citation blog post: confirm page_number on scanned PDFs or images.
5. DHRISHTIKON (https://arxiv.org/abs/2506.21316): whether word-level grounding works on Devanagari scanned circulars. This is our closest Indic case.

Consensus usage message (returned by the tool, repeated as required): Create or connect a free Consensus account to return more than 3 results per search in Claude Code.: https://consensus.app/sign-up/?utm_source=claude_code&auth=claude_code
