# What the AI costs

**Only one figure on this page was measured with money: ₹0.153 a question** (₹12.23 for 80 questions on 20 short made-up papers, Tarun's live run of 31 December 2026, before the changes below). Everything else is an estimate from the requests that the real app code and the real gateway make. A stand-in took the place of Sarvam, so nothing was spent. The tokens are estimated from the characters.

The estimate for the code of that live run is ₹0.078 a question, about **half** of what was booked. So double the estimates to be careful. The comparison between before and after does not depend on it.

Prices with 18% GST. "December" is Sarvam's page of 31 December 2026. It calls those prices introductory "through the end of 2026" and names no later ones. "January" is the last published list, of 10 October 2026, and the gateway counts with it from 1 January until `AGENT_PRICES` says otherwise.

## Before and after

Estimates in paise.

| | Before, December | After, December | Before, January | After, January |
|---|---:|---:|---:|---:|
| Reading a receipt of 40 lines | again for each question | 10.4 | again for each question | 18.7 |
| Reading a notice of 120 long lines | again for each question | 19.0 | again for each question | 34.1 |
| One question on that receipt | 15.1 | 2.4 | 26.6 | 4.0 |
| One question on that notice | 20.2 | 1.7 | 36.0 | 3.0 |
| Receipt with four questions | 60.3 | 20.1 | 106.3 | 34.9 |
| Notice with four questions | 80.6 | 25.9 | 144.1 | 45.9 |

**One user in a month**, estimates in rupees, for 7 receipts and 3 notices with two questions each (20 questions), and no searches:

| | December | January |
|---|---:|---:|
| Before | 3.32 | 5.88 |
| After | 1.74 | 3.07 |
| After, with the shorter reading (`AGENT_READER=compact`, not scored live yet) | 1.15 | 1.99 |

Somebody with 4 papers and one question for each saves little: 0.65 before and 0.59 after. The saving comes from every further question. With 30 papers and 90 questions it is 15.10 before and 5.95 after.

Sarvam also names a far lower price for a beginning of a request that it has just seen, and no rule for when it applies. The requests are now laid out for it. If it applied each time, the month above would cost 1.23 in December and 2.16 in January. Count on it only after the usage page shows it.

## When more people come

The regular user from above, at the January prices, in rupees a month:

| Users | Before | After | After, doubled to be careful | After, shorter reading |
|---:|---:|---:|---:|---:|
| 100 | 588 | 307 | 614 | 199 |
| 1,000 | 5,880 | 3,070 | 6,140 | 1,990 |
| 10,000 | 58,800 | 30,700 | 61,400 | 19,900 |

Other limits come before the money does:

- **The first ceilings.** ₹300 in total and ₹100 a day, for all users together. By the doubled estimate the ₹300 are gone after about 50 users for one month. The gateway then says that AI is used up, and the basic reading goes on. Raise `AGENT_TOTAL_PAISE` and `AGENT_DAILY_PAISE` on purpose.
- **Requests a minute.** Sarvam allows 50 for DeepSeek and 120 for the Checker on pay-as-you-go. If the busiest hour takes a tenth of a day, that is enough for roughly 39,000 regular users. A crowd in one minute, as in a hall, meets the limit much sooner. The gateway waits and tries again twice, and then says that the service is busy.
- **Web searches.** Tavily gives 1,000 a month for nothing, then $0.008 each, which is several times the price of a question. The gateway stops at 1,000 a month and 100 a day until `AGENT_SEARCHES_PER_MONTH` and `AGENT_SEARCHES_PER_DAY` are raised.
- **Hosting.** Vercel and Upstash are not in any figure here.

## What makes it cheaper

| Change | Effect |
|---|---|
| A paper is read once, and every question starts from that reading | The largest saving. Before, each question read the whole paper again |
| A question that one printed value can answer goes to the Checker alone, which costs ₹4 for a million tokens and writes nothing | Was there before. It now looks at the 12 likeliest values |
| The answer and whether it fits the question are checked in one call | One call less for each answer |
| What stays the same comes first in every request, down to the frame around the paper | Lets the provider's lower price apply |
| Each call is booked at its exact price, to a thousandth of a paisa | A small call no longer uses up a whole paisa of a user's daily allowance |
| A call that surely cost nothing is given back, and one with an unclear end is not sent again | No paying twice |
| The same public search or page within a day is not bought twice, for everybody together | Only for papers that the user called public. Nothing of a private paper is kept |
| A changed public notice is read once, only its changed lines, and once for everybody | By estimate a few paise for each new version, whatever the number of phones |
| A yes that is taken back, a closed app or a full ceiling ends a run at once | No calls that nobody waits for |

None of them weakens a check: values still have to stand on the paper, numbers still come from code, each private paper still needs its own yes, and the ceilings still stop every call before it is made.

## Run it again

```
uv run --project services/api python scripts/agent-cost.py --papers receipt
uv run --project services/api python scripts/agent-cost.py --papers notice
uv run --project services/api python scripts/agent-cost.py --check
```

`--repo` points at an older checkout for the comparison, `--compact` shows the shorter reading. Receipts have 24 items and one sum. With a key, `scripts/score-agent.ts --live` gives `paisePerQuestion` as it was really booked, and Sarvam's usage page has the last word.

Prices and limits: [Sarvam prices](https://www.sarvam.ai/token-factory/pricing), [the list of 10 October](https://docs.sarvam.ai/changelog/2026/10/10), [Sarvam limits](https://docs.sarvam.ai/api/getting-started/rate-limits), [Tavily credits](https://docs.tavily.com/documentation/api-credits.md). Read on 31 December 2026.
