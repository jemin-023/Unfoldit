# Direction 1 analysis: attribution faithfulness (lead researcher, full texts read)

- CiteVQA (2605.12882) [P]: 76.0 and 22.5 confirmed. SAA = answer >= 4 AND (relevance >= 4 OR recall >= 0.6). Two conditions the brief leaves out:
  1. The relevance path is scored by a model judge, so SAA is not a pure box match.
  2. Among SAA failures only 1.0 to 5.0% are imprecise boxes. 34.8 to 51.7% cite the wrong page or element. The problem is wrong evidence, not bad drawing.
  - GPT-5.4: answers 87.1, SAA 59.0. No Claude model in the table. General long PDFs, not notices.
  - Halving pixels cut SAA from 22.5 to 11.8 for one open model. Photo resolution matters.
- AtomCite (2609.05802) [P]: 34.3 to 87.0/87.7/89.9 is on injected errors. The checker is an LLM that sees the page IMAGE. Only the final keep/fix/remove rule is deterministic. OCR text alone falsely rejected nearly half of truly supported claims on natural errors, and image removal costs 2 to 9 points. So a text-only quote check will over-reject on scans.
- 2607.24651 [P]: asking the model to quote text and mapping the quote to a block, rather than asking for coordinates, roughly halved hallucinated evidence in six open models. This is our design (line ID + quote), so it is supported but NOT new.
- Wallat (2412.18004) [PR ICTIR 2025]: 57% applies to planted documents that were relevant but uncited; random planted ones 12% (116/936). One model. Not a general rate.
- DrishtiKon (2506.21316) [P]: 70 Indian government circulars, 509 QA. Best line-level F1 about 69 to 70%, even when GIVEN the correct answer. Closest prior art and a hard warning.
- Humans: Ding (AAAI 2025, n=303): any citation raised trust, random less than valid; checking lowered it. representative panel of 900 US adults: cited sources clicked in about 1% of AI Overview visits (Chapekis 2026).
- Anthropic docs: "can't cite a PDF that is a scan ... and has no extractable text" (read 28 Dec 2026). This is the developer API, not a statement about the Claude app.

## What this means
- "Structurally incapable" is false. CiteVQA itself prompts Gemini and GPT to return boxes, and Gemini gets 76.
- "Impossible by design" is false. A correct quote can still be the wrong line (wrong phase, wrong programme).
- Defensible: evidence shown inline by default, and the result withheld when the evidence check fails.
- Design change: do NOT hide the source line behind a tap. Show the date crop next to the date.
