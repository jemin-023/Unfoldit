import contract from './contract.json' with { type: 'json' };
import { checkAnswer } from './answer.ts';
import { calculate } from './calculate.ts';
import { partsOfPaper, type AgentPaper } from './paper.ts';
import { checkRecord, joinRecords } from './record.ts';
import type { CivilDate } from '../values.ts';
import type { AgentToolResult, AgentTurn, AgentView, CheckedRecord, Fact, ModelFailure, ModelReply, RunResult, StopReason, Usage } from './types.ts';

export interface AgentTransport {
  turn(view: AgentView, history: readonly AgentTurn[]): Promise<{ reply: ModelReply; usage: Usage } | { failed: ModelFailure }>;
  decide(question: 'supports' | 'label-fits', items: { sentence: string; evidence: string }[]):
    Promise<{ values: number[]; usage: Usage } | { failed: ModelFailure }>;
}

export interface AgentRunInput {
  paper: AgentPaper;
  goal: string;
  today: CivilDate;
  language: 'en' | 'hi';
  signal: AbortSignal;
}

const consumed = (usage: Usage, call: Usage) => {
  usage.in += call.in;
  usage.out += call.out;
  usage.paise += call.paise;
};

/** Reads approved, redacted rows and then answers with checked evidence. */
export async function runPaperAgent(input: AgentRunInput, transport: AgentTransport): Promise<RunResult> {
  const { paper, goal, today, language, signal } = input;
  const usage: Usage = { in: 0, out: 0, paise: 0 };
  const started = Date.now();
  const history: AgentTurn[] = [];
  const facts = new Map<string, Fact>();
  const seen = new Map<string, number>();
  const noAnswer = language === 'hi' ? 'जिन पन्नों को पढ़ सका, उनमें इसकी पुष्टि नहीं हुई।'
    : "I couldn't verify this in the pages I could read.";
  const stop = (): StopReason | null => signal.aborted ? 'cancelled'
    : Date.now() - started >= contract.limits.run.seconds * 1_000 ? 'time'
    : usage.paise >= contract.limits.run.paise ? 'money' : null;
  const result = (why: StopReason | null, answer: RunResult['answer'] = [], open: string[] = []): RunResult => ({
    status: why ? why === 'cancelled' ? 'stopped' : 'partial' : 'done',
    why, answer, open: answer.length ? open : [noAnswer, ...open],
    suggestions: [], draft: null, facts: [...facts.values()], trace: [], usage,
  });

  const batches = partsOfPaper(paper);
  const records: CheckedRecord[] = [];
  let unread = paper.unread;
  for (let i = 0; i < batches.length; i += 1) {
    const part = batches[i]!;
    if (!part.rows.length) continue;
    let read = false;
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const before = stop();
      if (before) return result(before);
      const response = await transport.turn({
        role: 'reader', rows: part.rows, part: i + 1, parts: batches.length,
        repair: attempt ? 'Return a paper record with exact quotes and the supplied line aliases.' : null,
      }, []);
      if ('failed' in response) return result(response.failed);
      consumed(usage, response.usage);
      const after = stop();
      if (after) return result(after);
      if (response.reply.kind === 'too-long' && part.rows.length > 1 && batches.length < 80) {
        batches.splice(i, 1, ...partsOfPaper(part, Math.ceil(part.rows.length / 2)));
        i -= 1;
        read = true;
        break;
      }
      if (response.reply.kind !== 'record') continue;
      const checked = checkRecord(response.reply.record, part, today);
      if (!checked.ok) continue;
      records.push(checked.record);
      read = true;
      break;
    }
    if (!read) unread += part.rows.length;
  }
  if (!records.length) return result('bad-output');
  const record = joinRecords(records);
  const cells = paper.rows.flatMap((row) => row.cells);
  const lineText = new Map(cells.map(({ alias, text }) => [alias, text]));
  const labelled = record.facts.filter((fact) => fact.standing === 'checked' && fact.value !== null);
  for (let offset = 0; offset < labelled.length; offset += 12) {
    const stopped = stop();
    if (stopped) return result(stopped);
    const group = labelled.slice(offset, offset + 12);
    const verdict = await transport.decide('label-fits', group.map((fact) => ({
      sentence: fact.label + ': ' + fact.raw, evidence: fact.at.map((alias) => lineText.get(alias) ?? '').join('\n'),
    })));
    if ('failed' in verdict) return result(verdict.failed);
    consumed(usage, verdict.usage);
    group.forEach((fact, index) => {
      if ((verdict.values[index] ?? 0) < 0.8) {
        fact.standing = 'doubtful';
        fact.doubts.push('label-unconfirmed');
      }
    });
  }
  for (const fact of record.facts) facts.set(fact.id, fact);
  let repair: string | null = null;
  let errors = 0;
  for (let turn = 0; turn < contract.limits.conductor.turns; turn += 1) {
    const before = stop();
    if (before) return result(before);
    const response = await transport.turn({
      role: 'conductor', goal, language, today, kind: record.kind,
      facts: [...facts.values()].map(({ id, label, kind, raw, at, standing, doubts }) => ({ id, label, kind, raw, at, standing, doubts })),
      duties: [], sums: [], rows: paper.rows.length <= 60 ? paper.rows : null,
      unread, canSearch: false, left: { turns: contract.limits.conductor.turns - turn, research: 0, questions: 0 }, repair,
    }, history);
    if ('failed' in response) return result(response.failed);
    consumed(usage, response.usage);
    const after = stop();
    if (after) return result(after);
    if (response.reply.kind !== 'call') {
      repair = 'Return one allowed tool call.';
      if (++errors >= 2) return result('bad-output');
      continue;
    }
    const call = response.reply.call;
    if (typeof call.id !== 'string' || call.id.length > 100 || typeof call.tool !== 'string') return result('bad-output');
    const stamp = JSON.stringify([call.tool, call.input]);
    const repeats = (seen.get(stamp) ?? 0) + 1;
    if (repeats >= 3) return result('same-call');
    seen.set(stamp, repeats);
    if (call.tool === 'finish') {
      const answer = checkAnswer(call.input, facts, paper, language);
      if (!answer.ok) {
        repair = answer.why;
        if (++errors >= 2) return result('bad-output');
        continue;
      }
      if (!answer.parts.length) return result(null, [], answer.open);
      const verdict = await transport.decide('supports', answer.parts.map(({ text, evidence }) => ({ sentence: text, evidence })));
      if ('failed' in verdict) return result(verdict.failed);
      consumed(usage, verdict.usage);
      const finished = stop();
      if (finished) return result(finished);
      const accepted = answer.parts.filter((_, index) => (verdict.values[index] ?? 0) >= 0.8)
        .map(({ text, sign, proof }) => ({ text, sign, proof }));
      const open = accepted.length === answer.parts.length && !unread ? answer.open : [...answer.open, noAnswer];
      return result(null, accepted, [...new Set(open)].filter((text) => accepted.length || text !== noAnswer));
    }
    let effect: AgentToolResult;
    if (call.tool === 'calculate') {
      const calculated = calculate(call.input, facts, `c${turn + 1}`);
      if (calculated.ok) {
        const { fact } = calculated;
        facts.set(fact.id, fact);
        effect = { id: call.id, ok: true, output: fact };
      } else effect = { id: call.id, ok: false, refused: calculated.why };
    } else if (call.tool === 'get_lines' || call.tool === 'find_lines') {
      const request = call.input as { page?: unknown; from?: unknown; to?: unknown; words?: unknown } | null;
      let found: typeof cells | undefined;
      if (call.tool === 'get_lines' && typeof request?.page === 'number' && typeof request.from === 'number' && typeof request.to === 'number') {
        const { page, from, to } = request;
        found = cells.filter(({ alias }) => {
          const [pageNo, lineNo] = alias.slice(1).split('.').map(Number);
          return pageNo === page && lineNo !== undefined && lineNo >= from && lineNo <= to;
        });
      } else if (call.tool === 'find_lines' && Array.isArray(request?.words) && request.words.length <= 5
          && request.words.every((word: unknown) => typeof word === 'string' && word.trim().length > 0 && word.length <= 80)) {
        const words = request.words as string[];
        found = cells.filter(({ text }) => words.every((word) => text.toLowerCase().includes(word.toLowerCase())));
      }
      effect = found?.length ? { id: call.id, ok: true, output: found.slice(0, 24) }
        : { id: call.id, ok: false, refused: 'no-lines' };
    } else effect = { id: call.id, ok: false, refused: 'tool-unavailable' };
    errors = 0;
    repair = null;
    history.push({ call, result: effect });
  }
  return result('turns');
}
