/** The synthetic-only gateway probe in probe-agent.py runs this client over loopback. */
import { createHash } from 'node:crypto';
import contract from '../packages/core/src/agent/contract.json' with { type: 'json' };
import { parseDate, pastedPaper, runPaperAgent } from '../packages/core/src/index.ts';
import { connectAgent } from '../apps/mobile/src/agent/gateway.ts';
import type { AgentTransport } from '../packages/core/src/index.ts';

const host = process.argv[2];
if (!host || !/^http:\/\/127\.0\.0\.1:\d{1,5}$/.test(host)) throw new Error('The probe requires a local gateway');
const language = ['en', 'hi'] as const;
const examples = [
  { id: 'receipt', name: 'receipt', rows: contract.examples.reader.request.view.rows, goal: 'What is the printed total?',
    expected: '₹140.00', language: language[0] },
  { id: 'warranty', name: 'warranty', rows: contract.readerExamples.warranty.view.rows, goal: 'How long is coverage?',
    expected: '18 months', language: language[0] },
  { id: 'notice', name: 'Hindi notice', rows: contract.readerExamples.notice.view.rows, goal: 'छात्रावास का शुल्क कितना है?',
    expected: '₹500.00', language: language[1] },
];
const selector = process.argv[3] ?? 'all';
const selected = selector === 'all' ? examples : examples.filter((example) => example.id === selector);
if (!selected.length) throw new Error('No synthetic document matches the selection');
const trace = process.argv.includes('--trace-synthetic');
const today = parseDate(new Date().toISOString().slice(0, 10))!;
let passed = 0;
for (const example of selected) {
  const started = Date.now();
  const signal = AbortSignal.timeout(120_000);
  const paper = await pastedPaper(example.rows.flatMap(({ cells }) => cells.map(({ text }) => text)).join('\n'),
    async (text) => createHash('sha256').update(text).digest('hex'));
  const connected = await connectAgent(host, signal);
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
  const correct = result.answer.some(({ text, proof }) => text.includes(example.expected) && proof.length > 0);
  if (correct) passed += 1;
  console.log(JSON.stringify({ document: example.name, correct, status: result.status, reason: result.why,
    checkedParts: result.answer.length, proofLines: new Set(result.answer.flatMap(({ proof }) => proof)).size,
    inputTokens: result.usage.in, outputTokens: result.usage.out, paise: result.usage.paise,
    observations: result.trace.map(({ key }) => key), seconds: (Date.now() - started) / 1_000 }));
}
console.log(JSON.stringify({ gatewayVerified: passed, examples: selected.length }));
process.exitCode = passed === selected.length ? 0 : 1;
