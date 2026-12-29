# UnfoldIt AI Architecture

Dec 29, 2026 · @Jemin

UnfoldIt keeps a **case**: it remembers which parts of a user’s work depend on which piece of evidence, and repairs only those parts when the evidence changes.

**Core rule: AI proposes, code decides.** A model can suggest what a page says or how to reword a sentence. It cannot approve, send or mark anything as true.

**Cost rule: the LLM is the last resort.** Phone tools, small models and plain code go first. Only the fields they can’t settle reach an LLM.

This document covers the AI system only, not the rest of the app.

## How data flows

The user’s goal and the document enter separately, so text hidden in a page can’t change the plan.

![Diagram: Public pages are read once and shared; private ones are read and deleted (AI data flow · phone, server, phone)](images/chart-bc859088c39ef668.png)

+ On the phone: intake
  + User goal · Buttons or a small classifier
  + Page · Camera, share or file, then text recognition
  + Public or private? · If private, names, roll numbers and phone numbers become placeholders before anything leaves the phone
+ Our server: public document
  + Shared cache · Already read? Reuse it, no model call
  + Small tagger, then Sarvam · The LLM sees unsure fields only · Global model for English
+ Our server: private document
  + Small tagger · Works on text with placeholders
  + Our own open model · Unsure fields only, never Sarvam · Deleted after processing, no logs
+ On the phone: the case · Links or rewording the phone cannot settle go through the private route. · A new document or an edit starts again at the top.
  + Verify · Quote, type, scope
  + Link · Facts to user work
  + Repair · Affected parts only
  + Approve · User says yes first
+ User goal → Public or private?
+ Page → Public or private?
+ On the phone: intake → Our server: public document: public
+ On the phone: intake → Our server: private document: private
+ Shared cache → Small tagger, then Sarvam
+ Small tagger → Our own open model
+ Our server: public document → On the phone: the case
+ Our server: private document → On the phone: the case
+ Verify → Link
+ Link → Repair
+ Repair → Approve

When a correction arrives, the case looks up what depends on the changed fact and sends only those parts for repair.

## Four AI steps, cheapest tool first

Each step tries the cheap option first and calls an LLM only for what is left.

| Step | Job | Cheap option first | LLM only for |
| --- | --- | --- | --- |
| Goal | Turn the request into a typed goal; never sees document text | Buttons or a small classifier | Nothing |
| Reader | Turn a page into facts: value, group, period, exact location | Text recognition on the phone, then a small tagger | Fields the tagger is unsure about |
| Linker | Tie each fact to the sentence, amount or reminder that uses it | Exact matches on numbers and names, then embeddings on the phone | Ambiguous links |
| Repairer | Make the smallest edit; never overwrite the user’s own edits | Templates for swapped values, rules for flipped comparisons | Rewording a whole sentence |

### What stays as plain code

- **Case controller:** a fixed sequence runs the steps. Agents never call each other.
- **Value parser:** the tagger finds a field; code turns “₹1,200” into 1200 and checks it is valid.
- **Verifier:** checks that each fact matches its quote, type and group.
- **Case graph:** stores what depends on what, on the phone.
- **Evidence picker:** skips fields that can’t change the result, then asks for the cheapest useful photo or fact.
- **Action gate:** nothing is sent without the user’s approval, and receipts are checked afterwards.
- **Source watcher:** checks approved public sources for new versions.

## Keeping LLM cost low

There is no revenue yet, so the design has to stay cheap as users grow. Three choices do most of the work:

1. **Read public notices once.** The server caches the result, and every later user gets it without a model call.
2. **Use a small tagger instead of regex.** Regex breaks on messy scans and mixed Hindi and English. A fine-tuned MuRIL or IndicBERT model finds the dates, amounts and groups.
3. **Train the tagger with the Sarvam credits.** Sarvam labels a few thousand public notices once, and the small model learns from those labels.

How far this cuts LLM calls is not measured yet.

## Models: India first, built to go global

The first users, notices and tests are Indian, so India comes first. Every LLM sits behind one interface, so a model can be swapped without touching the rest of the system.

| Work | Model |
| --- | --- |
| Public documents in Indian languages | Sarvam, using the campus credits |
| Public documents in English, or where Sarvam struggles | A global model |
| Private documents, any language | An open model on our own server |
| Finding fields | Our fine-tuned small tagger |

## Privacy: public is shared, private is deleted

Private means the user’s own material: a report draft, an appeal letter, an email, a bill, marks or reminders.

1. Each request is classified as public or private.
2. If it is private, the phone swaps names, roll numbers and phone numbers for placeholders.
3. Our own server processes it. Private data never goes to Sarvam.
4. The server deletes it after processing, including from logs, error reports and backups. It is never cached.
5. The phone puts the real values back.

Data is encrypted in transit. Anything stored for the user is end-to-end encrypted, with the key only on their phone.

**What we can promise:** private data is deleted once it is processed. **What we can’t promise:** 100% privacy or “unhackable”. An attacker inside the server could still see what is being processed at that moment.

Sending half-processed model data from the phone instead of text (split inference) is not used. Research shows the original text can often be rebuilt from it.

## Hackathon scope and future work

The demo runs a real Delhi University notice first, then the UK statistics correction (62% to 65%) through the same pipeline. That shows it is ready for India and not limited to it.

**Future work, for the roadmap slide:**

- **Confidential computing:** private data is unlocked only inside a sealed part of the server that even our own admins can’t open. A GPU version can’t be built in three days.
- **Protected split inference,** as a research project.
- **A second reader** that challenges disputed fields.
- **A smarter question planner.** It did not beat simple skipping in the team’s own simulation.
- **Submitting forms automatically.**

## Still open

### Suggested, not yet confirmed by the team

- [ ] **Confidence routing:** keep the tagger’s answer when it is confident, and send only unsure fields to an LLM. About 100 hand-checked notices would set the cut-off.
- [ ] **Treat unsure requests as private,** and classify on the phone before anything is sent.
- [ ] **Ask for consent** before the first private upload.
- [ ] **Link facts when the user imports a document,** not when a correction arrives, so finding affected work is quick and works offline.
- [ ] **Prototype the Linker first.** It is the riskiest part, and the six-week plan in the research PDF has no step for it.

### To resolve before building

- [ ] **Gujarati scans need another reader.** Google’s ML Kit covers [Latin and Devanagari but not Gujarati script](https://developers.google.com/ml-kit/vision/text-recognition/v2). Private Gujarati pages can’t use Sarvam, so they need one we host.
- [ ] **The tagger is too big for phones as it is.** MuRIL’s model file is [953 MB](https://huggingface.co/google/muril-base-cased/tree/main). Run it on the server first and shrink it later.
- [ ] **Placeholders need their own small detector.** With the tagger on the server, the phone still has to find names by itself.
- [ ] **Check Sarvam’s licence before training on its labels.** Its [licence agreement](https://www.sarvam.ai/eula) bars using output to train models that compete with its products. Ask whether a notice tagger counts.
- [ ] **Set Sarvam’s data retention.** It is a [workspace setting](https://docs.sarvam.ai/api/platform/data-retention), so choose it on purpose.
- [ ] **Choose the open model and where to host it.** GPU hosting is a running cost.
