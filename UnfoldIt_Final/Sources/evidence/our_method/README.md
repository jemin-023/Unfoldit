# Our method, tried on the DU notice

**Run on 25 December 2026.** This is a 120 line script, not the app. It tests one thing: if you open the issuer's own list, open every changed date notice on it, read each page as an image, and refuse to hide what was not read, do you get the answer the chatbots missed?

| Input | Result | Time | Correct |
|---|---|---|---|
| 16 November notice, run 1, 2 and 3 | Replaced twice: 25 Nov, 10 Dec, 20 Dec (some departments). Refund on 18 Dec: 50%, or 100% if extended | 15, 10 and 12 s | 3 of 3 |
| 27 November notice | Replaced once: 20 Dec for some departments | 8 s | Yes |
| 15 December notice (the newest) | No later notice on the pages checked | 13 s | Yes, no false alarm |
| 23 April fee notice, Ph.D. Phase II | Replaced once: fee date 5 May became 15 May | 66 s | Yes |

No AI model was used. Page reading is the free OCR built into Windows. Raw output is in [results](results).

## Limits, say these if asked

- The two DU pages to check and the refund rule rows were **set by hand**. The chatbots were not told which pages to open, except in the strong prompt, which said to start at the admission site.
- The script was written by someone who **already knew the DU chain**, and its date patterns were widened after seeing the April notice. The first version crashed on the 15 December notice, so it was fixed to look back 45 days for the general date, and every run was repeated. It is proof that the method can work, not an accuracy figure.
- One university, two chains. It reads only English notices worded "extended till".
- It listed 4 to 49 other files whose date it could not read. In the app these must be shown to the user, or read by a stronger model.
- "50%" assumes the refund rules follow the extended date.

## Run it

```
python check_notice.py ../inputs/du_phd_notice.pdf 2026-12-18 some_work_folder
```
Needs Windows, Python and PyMuPDF.
