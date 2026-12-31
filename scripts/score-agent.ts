/** Compares the existing document rules with Phase 15 on a fixed, synthetic suite. */
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { realpathSync } from 'node:fs';
import { dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { connectAgent } from '../apps/mobile/src/agent/gateway.ts';
import {
  askAgent, askPaper, checkInvoice, Hider, parseDate, readDocument, readPaper, toAgentPaper,
  type PageBox, type PaperReading, type RawPage, type RunResult, type Usage,
} from '../packages/core/src/index.ts';
import { scoreEvidence, type EvidenceExpectation, type EvidenceRun } from './agent-evidence.ts';
import { outside } from './evaluate.ts';

const hash = (value: string) => createHash('sha256').update(value).digest('hex');
const checkedOn = '2026-12-31';
const today = parseDate(checkedOn)!;
const emptyUsage = { in: 0, out: 0, paise: 0 };
const statuses = new Set(['done', 'partial', 'stopped', 'deferred']);

type Question = { goal: string; expected: EvidenceExpectation };
type Paper = {
  id: string; kind: string; language: 'en' | 'hi'; capture: 'typed' | 'simulated-low-light';
  lines: string[]; questions: Question[]; sum?: 'fits' | 'difference';
};
type Suite = { split: 'development' | 'unseen'; papers: Paper[] };
type ScoredRun = EvidenceRun & { reading?: RunResult['reading']; usage: Usage; seconds: number; sum?: Paper['sum'] };
type Recording = { suiteHash: string; split: Suite['split']; papers: Record<string, ScoredRun[]> };

const object = (x: unknown): x is Record<string, unknown> => x !== null && typeof x === 'object' && !Array.isArray(x);
const strings = (x: unknown): x is string[] => Array.isArray(x) && x.every((s) => typeof s === 'string' && !!s.trim());
const integer = (x: unknown): x is number => typeof x === 'number' && Number.isSafeInteger(x) && x >= 0;

export function loadSuite(input: unknown): Suite {
  if (!object(input) || (input.split !== 'development' && input.split !== 'unseen') || !Array.isArray(input.papers)) {
    throw new Error('Expected a development or unseen document suite');
  }
  const ids = new Set<string>();
  for (const paper of input.papers) {
    if (!object(paper) || typeof paper.id !== 'string' || !/^[a-z][a-z0-9-]{0,79}$/.test(paper.id) || ids.has(paper.id)
        || typeof paper.kind !== 'string' || !paper.kind.trim() || !['en', 'hi'].includes(String(paper.language))
        || !['typed', 'simulated-low-light'].includes(String(paper.capture)) || !strings(paper.lines) || !paper.lines.length
        || !Array.isArray(paper.questions) || paper.questions.length !== 4
        || (paper.sum !== undefined && paper.sum !== 'fits' && paper.sum !== 'difference')) {
      throw new Error('Invalid or duplicate evaluation paper');
    }
    ids.add(paper.id);
    const lines = new Set(paper.lines.map((_, i) => 'p1.' + (i + 1)));
    const questions: Set<string> = new Set();
    let answers = 0;
    for (const question of paper.questions) {
      if (!object(question) || typeof question.goal !== 'string' || !question.goal.trim() || question.goal.length > 300
          || questions.has(question.goal) || !object(question.expected)) throw new Error('Invalid evaluation question: ' + paper.id);
      questions.add(question.goal);
      const expected = question.expected;
      if (expected.kind === 'abstain') continue;
      if (expected.kind !== 'answer' || typeof expected.value !== 'string' || !expected.value.trim() || !strings(expected.lines)
          || !expected.lines.length || expected.lines.some((line) => !lines.has(line))) {
        throw new Error('Invalid expected evidence: ' + paper.id);
      }
      answers += 1;
    }
    if (answers !== 3) throw new Error('Expected three answers and one abstention: ' + paper.id);
  }
  if (!ids.size) throw new Error('The evaluation suite is empty');
  return input as unknown as Suite;
}

function loadRecording(input: unknown, suite: Suite, suiteHash: string): Recording {
  if (!object(input) || input.suiteHash !== suiteHash || input.split !== suite.split || !object(input.papers)
      || Object.keys(input.papers).length !== suite.papers.length) throw new Error('Recording belongs to a different suite');
  for (const { id, questions } of suite.papers) {
    const runs = input.papers[id];
    if (!Array.isArray(runs) || runs.length !== questions.length) throw new Error('Recording is incomplete: ' + id);
    for (const run of runs) {
      if (!object(run) || typeof run.status !== 'string' || !statuses.has(run.status) || !Array.isArray(run.answer)
          || run.answer.some((part) => !object(part) || typeof part.text !== 'string' || !strings(part.proof))
          || !object(run.usage) || !integer(run.usage.in) || !integer(run.usage.out) || !integer(run.usage.paise)
          || typeof run.seconds !== 'number' || !Number.isFinite(run.seconds) || run.seconds < 0
          || (run.reading !== undefined && (!object(run.reading) || !integer(run.reading.invented)
            || !Array.isArray(run.reading.sumResults) || run.reading.sumResults.some((sum) => !object(sum)
              || !['holds', 'differs', 'maybe-differs', 'unknown'].includes(String(sum.result)))))) {
        throw new Error('Malformed recorded run: ' + id);
      }
    }
  }
  return input as unknown as Recording;
}

function readLines(paper: Paper) {
  const page: RawPage = {
    pageId: 'paper', reading: 1, transform: { turn: 0, corners: null }, width: 2000, height: 2800,
    latin: { state: 'done', lines: [] }, devanagari: { state: 'done', lines: [] }, hidden: { state: 'none' },
    measures: { sharpness: 1, glare: 0, dark: 0, textHeight: 20, tiles: { columns: 1, rows: 1, light: [0.9], ink: [0.02] } },
  };
  const height = Math.min(0.028, 0.24 / paper.lines.length);
  const typed = paper.lines.map((text, index) => ({
    text, pageId: page.pageId, line: null, box: [0.08, 0.04 + index * height * 3, 0.84, height] as PageBox,
  }));
  return readDocument({ pages: [page], typed, checkedOn });
}

function baseline(paper: Paper, doc: ReturnType<typeof readLines>) {
  const aliases = new Map(doc.pages.flatMap((p, index) => p.lines.map((line) => [line.id, `p${index + 1}.${line.number}`] as const)));
  const state = checkInvoice(paper.lines.join('\n')).state;
  const sum = state === 'no-result' ? undefined : state;
  return paper.questions.map(({ goal }): ScoredRun => {
    const started = performance.now();
    const answer = askPaper(doc.view, doc.pages, goal);
    const parts = answer.kind === 'answer' ? answer.passages.filter(({ doubtful }) => !doubtful).map((passage) => ({
      text: passage.quote, sign: 'paper' as const, proof: [aliases.get(passage.best)].filter((line) => line !== undefined),
    })) : [];
    return { status: answer.kind === 'unclear' ? 'partial' : 'done', answer: parts, usage: emptyUsage,
      seconds: (performance.now() - started) / 1000, sum };
  });
}

const plus = (a: Usage, b: Usage): Usage => ({
  in: a.in + b.in, out: a.out + b.out, paise: a.paise + b.paise, cached: (a.cached ?? 0) + (b.cached ?? 0), milli: (a.milli ?? a.paise * 1000) + (b.milli ?? b.paise * 1000),
});

/** As in the app: the paper is read once, with the first question, and each question is a run of its own. */
async function live(paper: Paper, doc: ReturnType<typeof readLines>, target: string): Promise<ScoredRun[]> {
  const hider = new Hider(), input = hider.hidePaper(await toAgentPaper(doc.pages, async (value) => hash(value)), []);
  const runs: ScoredRun[] = [];
  let reading: PaperReading | null = null;
  for (const { goal } of paper.questions) {
    const started = performance.now(), signal = AbortSignal.timeout(120_000);
    const connected = await connectAgent(target, signal, fetch, { private: false }); // made-up papers
    let usage: Usage = emptyUsage, result: Pick<RunResult, 'status' | 'answer' | 'reading'> = { status: 'partial', answer: [] };
    if ('transport' in connected) {
      if (!reading) {
        const read = await readPaper({ paper: input, today, signal }, connected.transport);
        usage = plus(usage, read.usage);
        if (read.ok) reading = read.reading;
      }
      if (reading) {
        const answered = await askAgent({ paper: input, goal: hider.hideText(goal), signal, today, language: paper.language, reading }, connected.transport);
        usage = plus(usage, answered.usage);
        result = answered;
      }
    }
    runs.push({ status: result.status, answer: result.answer, usage, seconds: (performance.now() - started) / 1000,
      ...(result.reading ? { reading: result.reading } : {}) });
  }
  return runs;
}

function aggregate(suite: Suite, recording: Recording) {
  let correct = 0, answerable = 0, abstained = 0, actualSums = 0, expectedSums = 0, invented = 0, milli = 0;
  const verdicts: Record<string, number> = {};
  const latency: number[] = [];
  const cases = suite.papers.map(({ id, questions, sum }) => {
    const runs = recording.papers[id]!;
    const results = questions.map(({ expected }, index) => {
      const run = runs[index]!;
      const verdict = scoreEvidence(run, expected);
      verdicts[verdict] = (verdicts[verdict] ?? 0) + 1;
      if (expected.kind === 'answer') {
        answerable += 1;
        if (verdict === 'verified') correct += 1;
      } else if (verdict === 'verified') abstained += 1;
      invented += run.reading?.invented ?? 0;
      milli += run.usage.milli ?? run.usage.paise * 1000;
      latency.push(run.seconds);
      return verdict;
    });
    if (sum) {
      expectedSums += 1;
      const first = runs[0]!;
      const wanted = sum === 'fits' ? 'holds' : 'differs';
      if (first.sum === sum || first.reading?.sumResults.some(({ result }) => result === wanted)) actualSums += 1;
    }
    return { id, results };
  });
  const wrongSourcePapers = cases.filter(({ results }) => results.includes('wrong-source')).length;
  latency.sort((a, b) => a - b);
  const percentile = (p: number) => Number(latency[Math.ceil(latency.length * p) - 1]!.toFixed(3));
  return { split: suite.split, correct, answerable, abstained, abstentions: suite.papers.length, verdicts,
    actualSums, expectedSums, invented, wrongSourcePapers, paise: Math.ceil(milli / 1000), paisePerQuestion: Number((milli / 1000 / latency.length).toFixed(2)), medianSeconds: percentile(0.5), p90Seconds: percentile(0.9),
    ...(suite.split === 'development' ? { cases } : {}) };
}

async function main() {
  const [mode, suiteFile, argument, output] = process.argv.slice(2);
  if (!suiteFile || !mode || !['--rules', '--replay', '--live'].includes(mode)
      || (mode === '--live' && (!argument || !/^http:\/\/127\.0\.0\.1:\d{1,5}$/.test(argument) || !output))
      || (mode === '--replay' && !argument) || (mode !== '--live' && output !== undefined)) {
    throw new Error('Use --rules SUITE [OUTPUT], --replay SUITE RECORDING or --live SUITE LOOPBACK_GATEWAY OUTPUT');
  }
  const source = (await readFile(suiteFile, 'utf8')).replace(/^\uFEFF/, '');
  const suite = loadSuite(JSON.parse(source));
  if (suite.split === 'unseen') {
    outside(dirname(realpathSync(suiteFile)));
    if (mode === '--replay') outside(dirname(realpathSync(argument!)));
    const destination = mode === '--live' ? output : mode === '--rules' ? argument : undefined;
    if (destination) outside(dirname(destination));
  }
  const suiteHash = hash(source);
  let recording: Recording;
  if (mode === '--replay') {
    recording = loadRecording(JSON.parse(await readFile(argument!, 'utf8')), suite, suiteHash);
  } else {
    recording = { suiteHash, split: suite.split, papers: Object.create(null) as Recording['papers'] };
    const saveTo = mode === '--live' ? output : argument;
    if (saveTo) await writeFile(saveTo, JSON.stringify(recording), { flag: 'wx' });
    for (const paper of suite.papers) {
      const doc = readLines(paper);
      recording.papers[paper.id] = mode === '--live' ? await live(paper, doc, argument!) : baseline(paper, doc);
      if (saveTo) await writeFile(saveTo, JSON.stringify(recording, null, 2) + '\n');
      if (mode === '--live') console.error(suite.split === 'development' ? 'Recorded ' + paper.id
        : 'Recorded holdout paper ' + Object.keys(recording.papers).length + ' of ' + suite.papers.length);
    }
  }
  console.log(JSON.stringify(aggregate(suite, recording), null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
