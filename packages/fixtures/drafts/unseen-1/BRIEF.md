# What to write

Eight short drafts, `drafts/draft-1.txt` to `drafts/draft-8.txt`. Each is 120 to 220 words of plain English text, the kind of thing a student, journalist, analyst or council officer might write.

- Each draft uses one pair of sources from SOURCES.md. Use every pair for two drafts.
- Write as eight different people would. Vary the tone, the sentence shapes, the way sources are mentioned, and the kind of document.
- Everything must read naturally. Do not add notes about what a passage is testing.

Across all eight drafts together, include at least:

- 30 places that clearly rely on one exact figure in the sources. A few of these can be a comparison with the writer's own limit, or a statement such as "a majority".
- 16 numbers that do not come from the two sources of that draft: the writer's own numbers, other places, other groups, other studies.
- 12 places where a careful reader could not be sure which figure is meant. In at least 7 of them the reason is that the text does not say which group the number is about.

Spread them over the drafts. Some of the numbers that do not come from the sources should happen to equal a number in the sources.

# Highlights

Beside each draft, write `drafts/draft-N.highlights.json`:

```json
{ "pair": ["first-source-id", "second-source-id"], "highlights": [{ "text": "62%", "occurrence": 1 }, { "text": "62%", "occurrence": 2 }] }
```

- Highlight every place of the three kinds above, in reading order. Do not highlight years, dates, ages, reference numbers or sample sizes.
- `text` is copied exactly from the draft and holds at most one number. For a number, highlight just the number with its unit, such as "62%", "31 minutes" or "£142". For a comparison or a statement without a number, highlight its few words.
- `occurrence` counts how many times exactly these characters have appeared in the draft up to and including this place, starting at 1.
- Give no answers and no hints about which kind a highlight is.
