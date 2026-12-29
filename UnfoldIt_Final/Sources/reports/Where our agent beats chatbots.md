# Chatbots read your paper. UnfoldIt tracks it.

ChatGPT and Gemini answer the person who asks, mostly from the paper in front of them. They can search, but they do not reliably open the issuer's own list and account for every change notice on it. **UnfoldIt should do that job for every paper scanned, show what it could not read, and tell everyone holding an old version when a new one is found.** The difference is where the information comes from and who shares it, not smarter AI. On public web pages this lead is temporary, because a better assistant can close most of it. What lasts is a notice that never reached the web, photographed by one student and passed to everyone holding the older one. So build the notice ledger now, and count how many notices never go online.

*Checked 25 December 2026. The app is not built. We have a chatbot test and a small script.*

## Our main idea survived the test. Three other claims did not

| Claim | Result in our [live test](Live%20chatbot%20test.md) |
|---|---|
| They miss that a local notice was replaced | **Survived.** On the Delhi University (DU) notice, 0 of 9 plain runs found a later one |
| We explain better | **Failed.** All three apps explained the refund rules well |
| We compare promises with terms better | **Failed.** All three got 5 of 5 |
| We catch changes to famous national exams | **Failed as a contrast.** Gemini found the new CMAT date 3 of 3 times |

In the plain DU runs, all nine answers said the date had passed. Some suggested asking the office about an extension. **None said the notice had been replaced.**

A strong prompt helped. ChatGPT and Claude then found the [15 December notice](https://admission.uod.ac.in/userfiles/downloads/15122026_Extension_Notice.pdf). But no app got the new date out of the scanned [27 November notice](https://admission.uod.ac.in/userfiles/downloads/2026/26112026_Extension-LastDate.pdf). Claude found the file and admitted it could not read it.

**No app got the arithmetic wrong.** ChatGPT correctly worked out 0% from the old 25 November date. The general date had moved to 10 December, so the answer for that student was 50%. Our code would say 0% too, given the old date. So "we compute with code" is not the selling point. The notice ledger is.

## Each miss points to one feature

| What went wrong | Why | Our feature | Will a better model remove this gap within a year? (our judgement) |
|---|---|---|---|
| ChatGPT and Gemini showed no search on the DU notice | "What is my last date?" looks answerable from the page | Check every scan for a newer version, unasked | **Yes, mostly** |
| Claude searched 3 times and found nothing later | It probably did not reach the issuer's notice list | Start from the issuer's pages, not a web search | **Partly** |
| Nobody read the 27 November date | The file is a picture with no text inside | Read every page as an image | **Yes, likely** |
| ChatGPT skipped that notice without saying so | [All three notices have the same undated title](https://admission.uod.ac.in/). Whether that caused the miss is unproven | Ledger: listed, opened, read, not read | **Partly** |
| ChatGPT gave 0% instead of 50% | Right sum, old date | One result per possible date | **Partly** |
| Nobody could say which departments were extended | The notice says only "few departments" | Say so, and draft the question | **No, for anyone.** We cannot know it either |

## Our own script found the chain, with help

We ran a [120 line script](../evidence/our_method/README.md) on the same notice. **It was right in 3 of 3 runs, in 10 to 15 seconds:** replaced twice, refund 50%, or 100% if the department was extended. It raised no false alarm on the newest copy. It also found a second DU chain in 66 seconds.

Always add: this is a script, not the app. We set the DU pages and refund rule rows by hand, knew the case in advance, and widened the date patterns after seeing the second chain. The first version crashed on the 15 December notice, so we fixed it and repeated every run. It shows the method can work. It is not an accuracy score.

It also taught us a design rule. The script left 6 files unread on the main case and 49 on the second, so an app that waits for every file would almost never answer. **Show every unread file, but hold back the final result only when that file could belong to the same chain.** The script does not do this yet.

## Changes are common, and the old paper never tells you

We [counted 1,400 notices from 19 official lists](../research_notes/Where%20our%20agent%20beats%20chatbots/how_often_notices_change.md). **172 of them, about 1 in 8, were titled as a change to an earlier notice.** The lists are not a random sample, so never call this a national rate.

For notices that open an application or registration, the numbers are higher:

| Issuer | Opening notices later changed |
|---|---|
| [NTA](https://nta.ac.in/NoticeBoardArchive) | 18 of 23 |
| [BCECE Board, Bihar](https://bceceboard.bihar.gov.in/NoticeBoard.php) | 20 of 40 |
| [JNU](https://www.jnu.ac.in/notices) | 6 of 6 |

Lead with local issuers, because Gemini already did well on an NTA exam.

We then opened 17 change notices. **None had a link to the old notice, though 9 gave its number or date. 11 were image only.** One, called "New Revised", changed nothing important. So the app must compare values, not titles.

## Build these five, in this order

| # | Feature | What the user sees | Why a private chat lacks it | Honest strength | Demo |
|---|---|---|---|---|---|
| 1 | **Notice ledger** | "3 notices found, 3 read. Your paper was replaced twice. 50%, or 100% if your department was extended" | It has no stored, checked list for each issuer. It starts again each time | **Medium, temporary.** A good prompt closes part of it | Scan the DU notice, then tap each date to see its source line |
| 2 | **Recall alert** | "Your exam moved from 17 to 22 January" | It can watch, but you must suspect a change and ask. Here the scan is the request | **Medium, temporary.** Our best demo | One phone scans. Another adds a new version. The first phone alerts |
| 3 | **Notice board capture** | "A newer notice was photographed on the department board. Checked by a person" | It cannot find a paper that is not online, or see another person's photo | **Strong and lasting, but only if such notices are common** | Pin up a test notice and photograph it |
| 4 | **Live link for class groups** | A card under the old forward that changes to "Replaced" | A chat answer does not update in other people's phones | **Medium.** Easy to copy, but it spreads the app | Open the link on a phone without our app |
| 5 | **Status chain with dated copies** | "Changed on 14 December. Change withdrawn on 16 December. Original dates apply" | It keeps no record of what a page said last week | **Copies: lasting. Chain: temporary** | Replay the J.C. Bose case with staged notices |

**Feature 3 needs strict rules.** Until a person confirms the photo, say only "a newer notice may exist, check with the office". Hide names and roll numbers. Allow an alert to be withdrawn, because we will make mistakes.

**Feature 5 has a real case.** J.C. Bose University moved two exam days, then [withdrew that change two days later](https://www.uniindia.com/north-india/education-haryana-university-exams/278999), so the original dates applied again. An app that knows only "old" and "new" gets this wrong. We have only news reports of it.

A status layer has worked elsewhere. In a small journalist test on 21 retracted papers, the research tool Consensus cited 18 of them; [after it added retraction sources such as Retraction Watch, it cited 5](https://www.technologyreview.com/2025/09/23/1123897/ai-models-are-using-material-from-retracted-scientific-papers).

**Keep, but do not sell:** reminders, email and WhatsApp drafts, explanation, and rule code. Rivals have them too.

**Drop:** comparing promises with terms, "we explain better", CMAT as the winning example, judging forgeries, and any line that says chatbots cannot search, read scans, do sums or monitor. Also drop "first", "only" and "100% accurate".

## What to show and say

### 60 second demo

| Time | Do | Say |
|---|---|---|
| 0 to 15 s | Scan the real DU notice. "Replaced twice" | "These dates have passed. Nine plain chatbot runs missed this. We loaded this issuer in advance. That is our service" |
| 15 to 25 s | Scan our test notice. "No later notice found. We will tell you if that changes" | "This one we made for the demo" |
| 25 to 40 s | A teammate pins up a new version, photographs it and a person confirms it | "This is not on any website" |
| 40 to 52 s | The first phone alerts. The reminder moves | "This student did not search or ask" |
| 52 to 60 s | Open the old group link. "Replaced" | "The old forward now corrects itself" |

### "Why not ChatGPT?"

> ChatGPT explains the paper you give it, and does that well.
> We check that paper against the issuer's notices, and show what we could not read.
> When one student finds a newer version, everyone holding the old one hears about it.

This describes the design. Until it runs, say "will".

### "Google AI Mode or a ChatGPT task can watch the page"

> "Yes, for a notice on the web, that can work. You must suspect a change and ask. With us, scanning the paper is enough, and the new version can come from another student's photo."

Google [announced monitoring in AI Mode](https://www.searchenginejournal.com/google-ai-mode-info-monitoring/) in September. [ChatGPT tasks](https://help.openai.com/en/articles/10291617-scheduled-tasks-in-chatgpt) check for changes and can be shared by link. We have tested neither on a scanned notice.

## Run these three tests next

The pass marks are our judgement. Fix them before you start.

**1. Notice board count, one afternoon.** List 50 notices from three department boards and class groups. Look for each on the official site, then ask ChatGPT and Gemini to find it.
- **10 or more not online:** lead the pitch with feature 3.
- **3 to 9:** build it, but keep the ledger as the headline.
- **2 or fewer:** drop it, and accept that our lead is temporary.

**2. Same prompts on new pairs.** Use at least three from [section 5 of the count](../research_notes/Where%20our%20agent%20beats%20chatbots/how_often_notices_change.md). Start with Bangalore University (17, then 21, then 22 January), DDU Gorakhpur (in Hindi) and VTU. Add the GGSIPU pair, where nothing important changed. Run each app three times, with the plain prompt and with "open every change notice and read the scans". Our script reads only English "extended till" notices, so extend it first.
- **Pass:** ours is right on every pair with no false alarm, and plain chatbots find the latest version in at most one third of runs.
- **Fail:** plain chatbots find it in two thirds or more. The ledger is then not a headline.
- **In between:** mixed. Add more pairs.
- **Strong prompt works in two thirds or more:** claim only convenience and repeatability.

**3. Upload against link.** Give each app the scanned 27 November notice as a file, then as a link, three times each.
- **Upload right 3 of 3 and link right 0 or 1 of 3:** the weak point is fetching web files, not reading.
- **Both right 3 of 3:** stop using scans as a reason to choose us.
- **Anything else:** make no claim about scans.

## Limits

- One notice chain, with three plain runs and one strong run per app. These are examples, not rates.
- "50% or 100%" assumes refunds follow the extended date.
- The sharing part, one person's find reaching everyone, is not built or tested, and is empty until people use it.
- One reader coded the 1,400 titles, unchecked.
- Claude ran and scored the chatbot test and was one of the apps tested. Check the [screenshots](../evidence/screenshots).

## Conclusion

Stop competing on reading. Assistants read well and will read better. Compete on keeping the record: what each office published, what replaced it, and who still holds the old copy. That record starts empty, and its value comes from covering a few local issuers well. **Choose three offices, not all of India**, and let the board count decide the headline.
