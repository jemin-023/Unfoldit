# Direction 3 analysis: proactive intent (lead researcher)

- "The chatbot does not initiate": FALSE. OpenAI help page (opened 28 Dec 2026): ChatGPT runs one-time and recurring tasks and monitors for changes. Active task limits: 3 for Free and Go, 5 Plus, 10 Business/Edu, 15 Pro/Enterprise. Pulse was retired in mid 2026 and replaced by these tasks (Digit, 9to5Mac). Scout 3 listed Pulse as live: outdated. Gemini allows 10 active schedules.
- What the same OpenAI page shows it does NOT do: a task made in a project cannot read files uploaded to that project; a shared task link carries no files and no previous results. So another holder of the notice gets a copied instruction, not an alert.
- KnowU-Bench (2604.08455) [P]: 60% of the best model's proactive failures were unwarranted interventions, 20% wrong silence. Simulated users, 64 proactive tasks. "Fall below 50%" is right for vague instructions.
- PIPA (2612.08826) [P]: 0.891 against 0.819 on 904 logged decisions, 17 users. No live users. Needs a history per person, which a student with one notice does not have.
- Timing: suggestions at a natural break 52% engaged, mid task 62% dismissed (Kuo, IUI 2026 [A], 15 developers).
- False alarms: two-week field study of a warning app, false alarms lowered trust and intention to use (von der Linde 2025, n=265 in app [A]). But US tornado survey (n=4,162) found no such effect of real county false alarm rates [A]. Evidence is mixed; the app study is the closer match.
- Android Doze delays background work, so the alert must be a high priority push (Google docs).
- One search found no Google product that takes a photo of a notice and then alerts when it changes. Weak evidence (one search).

## What this means
- Do not learn a personal timing model. We have no history and a clear trigger already.
- The honest difference is WHO notices: in ChatGPT the person must suspect a change and set up the task. Here, scanning is the request, and one check serves every holder.
- The brief's kill test ("users act on a chatbot's unprompted messages at the same rate") is runnable now against ChatGPT tasks. Run it.
- Interruption precision is a poor headline: with few alerts per user the number is noise. Better: share of real changes that reached the holder before the date, and false alerts per 100 papers.
