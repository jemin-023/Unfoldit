# 05 · System architecture

[All chapters](../README.md) · [References](../References.md) · [PDF](../UnfoldIt_Application.pdf#page=15)

## One controller with three trust boundaries

![One controller with three trust boundaries](../Assets/system.png)

### What each component is allowed to do

The controller accepts typed events and enforces a fixed sequence. Workers can propose values, links or wording. They cannot call each other, grant a permission, select an unverified recipient, or convert an uncertain outcome into a completed task.

Public sources are fetched independently by an approved service. Private material stays inside the user’s case by default. Opaque backup storage has no right to read the vault. A separate optional inference service may see selected private content only after informed consent and operational validation.

> This reconciles the original server-side rules, the earlier signed-rule proposal and Jemin’s latest AI design. Public compilation and private evaluation serve different purposes.


## A concrete stack for the first build

| Boundary | Selected starting point | Responsibility |
| --- | --- | --- |
| Client | React Native and TypeScript, Kotlin Android modules, Swift iOS adapters | Case views, system share and camera, native lifecycle jobs, accessibility, file and key protection. Android is first. |
| Case runtime | Pure TypeScript rules and validators, encrypted SQLite using a reviewed integration such as SQLCipher | Deterministic calculations, relationship tables, watches, local outbox and history. Keep protected values out of general app preferences. [V6](<https://reactnative.dev/docs/security>) |
| Public API | FastAPI with managed PostgreSQL, object storage and authenticated service roles | Source registry, version catalogue, rules, public events, review and device authorization. Supabase can supply this infrastructure. |
| Jobs | Durable Postgres job table and workers with leases, event outbox and retry limits | Start with a single queue. Add Celery and Redis only if measured throughput demands it. Avoid two independent job authorities. |
| Models | Versioned adapters for OCR, tagger, evidence linking and constrained generation | Local baseline. Reviewed public endpoints optional. Private remote path disabled at launch. |
| Voice | Offline phone voice, plus a server proxy to Sarvam for approved public scripts | Private content never reaches the public route. The private Sarvam route is proposed and disabled. |
| Delivery | FCM and APNs hints, local reminder APIs, system share sheets | A push means changes may exist. The event log and cursor recover gaps. |

### Operational choice

One evaluator and shared test vectors define semantics. On mobile, background code may fetch public bundles and enqueue work independently of a JavaScript UI. Begin protected evaluation in an authorized runtime. Add a native shared evaluator only after parity tests. No dependency on a constantly running web socket or a large model on every handset.

### Alternatives retained

The first deck used Edge Functions, hosted extraction, Cloud Vision, Resend and business messaging. Earlier research also proposed a Python worker stack and an assistant-facing MCP interface. These are replaceable adapters. A provider cannot gain access to the case merely by being configured.

> Choices are engineering defaults for this specification. No hosting, model purchase, provider configuration or credential setup has been performed.


## Voice component

> Added after edition 1.0. This section is not in the PDF.

Code writes the spoken script from checked state. The voice component only reads it aloud. For public speech the phone sends a release ID and a line ID. The server looks up the current approved script and calls Sarvam itself, so the public route has no input for free text. The provider key stays on the server and never ships in the app.
