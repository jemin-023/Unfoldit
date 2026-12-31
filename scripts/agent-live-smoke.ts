/** Runs the three synthetic cases over loopback or verifies the same cases offline. */
import { createHash } from 'node:crypto';
import contract from '../packages/core/src/agent/contract.json' with { type: 'json' };
import { parseDate, pastedPaper, runPaperAgent } from '../packages/core/src/index.ts';
import { connectAgent } from '../apps/mobile/src/agent/gateway.ts';
import type { AgentTransport } from '../packages/core/src/index.ts';
import { scoreEvidence } from './agent-evidence.ts';

const target = process.argv[2];
const offline = target === '--offline';
if (!target || (!offline && !/^http:\/\/127\.0\.0\.1:\d{1,5}$/.test(target))) {
  throw new Error('Use --offline or the address of a local probe gateway');
}
const language = ['en', 'hi'] as const;
const examples = [
  { id: 'receipt', name: 'receipt', rows: contract.examples.reader.request.view.rows,
    record: contract.examples.reader.answer.record, goal: 'What is the printed total?',
    expected: '₹140.00', lines: ['p1.4'], language: language[0] },
  { id: 'warranty', name: 'warranty', rows: contract.readerExamples.warranty.view.rows,
    record: contract.readerExamples.warranty.record, goal: 'How long is coverage?',
    expected: '18 months', lines: ['p1.2'], language: language[0] },
  { id: 'notice', name: 'Hindi notice', rows: contract.readerExamples.notice.view.rows,
    record: contract.readerExamples.notice.record, goal: 'छात्रावास का शुल्क कितना है?',
    expected: '₹500.00', lines: ['p1.2'], language: language[1] },
];
const selector = process.argv[3] ?? 'all';
const selected = selector === 'all' ? examples : examples.filter((example) => example.id === selector);
if (!selected.length) throw new Error('No synthetic document matches the selection');
const trace = process.argv.includes('--trace-synthetic');
const today = parseDate(new Date().toISOString().slice(0, 10))!;
const zero = { in: 0, out: 0, paise: 0 };
let passed = 0;
for (const example of selected) {
  const started = Date.now();
  const signal = AbortSignal.timeout(120_000);
  const paper = await pastedPaper(example.rows.flatMap(({ cells }) => cells.map(({ text }) => text)).join('\n'),
    async (text) => createHash('sha256').update(text).digest('hex'));
  const answerLines = example.lines.map((line) => paper.words.get(line)?.text ?? '');
  const standIn: AgentTransport = {
    async turn(view) {
      if (view.role !== 'reader') return { reply: { kind: 'invalid' }, usage: zero };
      return { reply: { kind: 'record', record: example.record }, usage: zero };
    },
    async decide(question, items) {
      return { values: items.map(({ evidence }) => question !== 'answers-goal'
        || answerLines.every((line) => line && evidence.split('\n').includes(line)) ? 1 : 0), usage: zero };
    },
  };
  const connected = offline ? { transport: standIn } : await connectAgent(target, signal, fetch, { private: false });
  if ('failed' in connected) {
    console.log(JSON.stringify({ document: example.name, status: connected.failed }));
    continue;
  }
  const transport: AgentTransport = {
    ...connected.transport,
    async turn(view, history) {
      const next = await connected.transport.turn(view, history);
      if (trace) console.log(JSON.stringify({ synthetic: example.id, modelTurn: next,
        ...(view.role === 'conductor' ? { checkedFacts: view.facts.map(({ id, raw, standing }) => ({ id, raw, standing })) } : {}) }));
      return next;
    },
  };
  const result = await runPaperAgent({ paper, goal: example.goal, language: example.language, today, signal }, transport);
  const verdict = scoreEvidence(result, { kind: 'answer', value: example.expected, lines: example.lines });
  const correct = verdict === 'verified';
  if (correct) passed += 1;
  console.log(JSON.stringify({ document: example.name, correct, verdict, status: result.status, reason: result.why,
    checkedParts: result.answer.length, evidence: [...new Set(result.answer.flatMap(({ proof }) => proof))],
    inputTokens: result.usage.in, outputTokens: result.usage.out, paise: result.usage.paise,
    observations: result.trace.map(({ key }) => key), seconds: (Date.now() - started) / 1_000 }));
}
console.log(JSON.stringify({ mode: offline ? 'offline-fixtures' : 'gateway', gatewayVerified: passed, examples: selected.length }));
process.exitCode = passed === selected.length ? 0 : 1;
