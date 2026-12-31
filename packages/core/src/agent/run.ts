import contract from './contract.json' with { type: 'json' };
import { checkAnswer, checkDraft, rowsOf, sayFact } from './answer.ts';
import { calculate } from './calculate.ts';
import { Meter } from './meter.ts';
import { noteFromUser } from './note.ts';
import type { AgentPaper } from './paper.ts';
import { safeQuery } from './query.ts';
import { CONFIRMED, readPaper, type PaperReading } from './read-paper.ts';
import { runResearch } from './research.ts';
import type { AgentHands, AgentTransport } from './transport.ts';
import { asksForSecret, checkWords } from './words.ts';
import { daysBetween, type CivilDate } from '../values.ts';
import type { AgentDraft, AgentToolResult, AgentTurn, Fact, FactView, FieldKind, RunResult, StopReason, Suggestion, TraceRow, UserQuestion, WebSource } from './types.ts';

export type { AgentTransport } from './transport.ts';

export interface AgentRunInput {
  paper: AgentPaper;
  goal: string;
  today: CivilDate;
  language: 'en' | 'hi';
  signal: AbortSignal;
  /** Left out: private. Then every search of the web needs a yes to its exact words. */
  private?: boolean;
}

const LONG_PAPER = 60, FACTS = 150, COMPARED = 12;
const unverified = (language: 'en' | 'hi') => language === 'hi' ? 'जिन पन्नों को पढ़ सका, उनमें इसकी पुष्टि नहीं हुई।'
  : "I couldn't verify this in the pages I could read.";
/** The only sentences about something missing. The model says that something is missing, and never in its own words. */
const notThere = (language: 'en' | 'hi') => language === 'hi' ? 'मुझे यह इस कागज़ पर नहीं मिला।' : "I didn't find this on the paper.";
/** Every part of this answer names no proof at all. */
const withoutProof = (proposal: unknown): boolean => {
  const parts = (proposal as { parts?: unknown } | null)?.parts;
  return Array.isArray(parts) && parts.length > 0 && parts.every((part) => Array.isArray(part?.proof) && part.proof.length === 0);
};
const notAll = (language: 'en' | 'hi') => language === 'hi' ? 'सवाल के एक हिस्से का जवाब मुझे नहीं मिला।' : "I didn't find an answer to a part of the question.";

/**
 * What a question can be answered with by one printed value alone. Null: anything. It only ever sends a question on to the Conductor,
 * which reads the whole paper. It never gives an answer, so a wording it does not know costs a little money and nothing else.
 */
export function kindsAskedFor(goal: string): readonly FieldKind[] | null {
  const text = goal.trim().toLowerCase();
  if (/^(?:who|whose|whom|where|why|which)\b|^(?:is|are|was|were|did|does|do|can|could|may|must|should|has|have|had|will|would|if)\b|\bhow (?:was|were|is|are|did|do|does|can|could|should)\b|\b(?:method|name|address|phone|e-?mail|instead|compare|difference|remind|write|draft|calculate|add up)\b/.test(text)
    || /कौन|किसने|किसका|किसकी|किसके|किससे|कहाँ|कहां|क्यों|कैसे|किस |नाम|पता|फ़ोन|फोन|याद दिला|लिखो|लिखें|^क्या /.test(text)) return [];
  if (/^when\b|\b(?:what|which) (?:date|day)\b|\bdeadline\b|\blast (?:date|day)\b|\bdue date\b/.test(text) || /कब|तारीख|तिथि|किस दिन/.test(text)) return ['date'];
  if (/\bhow long\b|\bhow many (?:days|weeks|months|years|hours|minutes)\b/.test(text) || /कितने (?:दिन|सप्ताह|हफ़्ते|हफ्ते|महीने|माह|साल|वर्ष|घंटे|मिनट)|कितनी देर/.test(text)) return ['duration'];
  if (/\bwhat time\b/.test(text)) return ['time'];
  if (/\bperiod\b|अवधि/.test(text)) return ['duration', 'date'];
  if (/\bhow many\b/.test(text)) return ['number'];
  if (/\bhow much\b|\b(?:cost|price|fee|fees|charge|charges|charged|amount|total|deposit|rent)\b/.test(text) || /कितन[ाीे] (?:रुपय|रुपए|शुल्क|फीस|फ़ीस|पैसा|पैसे)|कीमत|शुल्क|राशि|फीस|फ़ीस/.test(text)) return ['money', 'number', 'percent'];
  return null;
}

/** The facts most likely to answer come first. Questions and labels often share no word, so none is dropped for that. */
function nearest(facts: readonly Fact[], goal: string, lineText: ReadonlyMap<string, string>): Fact[] {
  const words = goal.toLowerCase().split(/[^\p{L}\p{M}\p{N}]+/u).filter((word) => word.length > 2);
  const score = (fact: Fact) => {
    const text = (fact.label + ' ' + fact.at.map((alias) => lineText.get(alias) ?? '').join(' ')).toLowerCase();
    return words.filter((word) => text.includes(word)).length;
  };
  return facts.map((fact, index) => ({ fact, index, score: score(fact) }))
    .sort((a, b) => b.score - a.score || a.index - b.index).slice(0, COMPARED).map(({ fact }) => fact);
}

const viewOf = ({ id, label, kind, raw, at, standing, doubts }: Fact): FactView => ({ id, label, kind, raw, at, standing, doubts });

/** One question about a paper that has been read. Checked evidence goes in, and only what code can prove comes out. */
export async function askAgent(input: AgentRunInput & { reading: PaperReading }, transport: AgentTransport, hands: AgentHands = {}, meter = new Meter(input.signal)): Promise<RunResult> {
  const { paper, goal, today, language, reading } = input;
  const { record, unread } = reading;
  const isPrivate = input.private ?? true;
  const trace: TraceRow[] = [];
  const note = (row: TraceRow) => { trace.push(row); hands.onTrace?.([...trace]); };
  note({ kind: 'read', key: 'records', params: { lines: String(paper.words.size) } });

  const facts = new Map(record.facts.map((fact) => [fact.id, fact]));
  facts.set('today', { id: 'today', label: 'today', kind: 'date', value: { type: 'date', value: today }, raw: today, at: [], standing: 'checked', doubts: [], from: 'clock' });
  const noAnswer = unverified(language);
  // A printed total in the column of its items must not be added to them.
  const totals = new Set(record.sums.map(({ equals }) => equals));
  const suggestions: Suggestion[] = [];
  let draft: AgentDraft | null = null;
  const result = (why: StopReason | null, answer: RunResult['answer'] = [], open: string[] = []): RunResult => ({
    status: why ? why === 'cancelled' ? 'stopped' : why === 'offline' || why === 'busy' ? 'deferred' : 'partial' : 'done',
    why, answer, open: answer.length || open.length || (!why && (suggestions.length || draft)) ? open : [noAnswer],
    suggestions, draft, facts: [...facts.values()], reading: { sumResults: record.sumResults, invented: record.invented }, trace, usage: meter.usage,
  });

  const cells = paper.rows.flatMap((row) => row.cells);
  const lineText = rowsOf(paper);
  const lined = (fact: Fact) => [...new Set(fact.at.map((alias) => lineText.get(alias) ?? ''))].join('\n');
  const readable = new Set(cells.filter((cell) => cell.mark === '').map((cell) => cell.alias));

  // First the cheap way. Most questions ask for one printed value, and a decision model that writes nothing can say which one it is.
  const kinds = kindsAskedFor(goal);
  const certain = (fact: Fact) => fact.standing === 'checked' && (fact.value?.type === 'date' || fact.value?.type === 'number');
  // An uncertain value cannot be the answer, but it can be what was meant. So it is compared too, and then the Conductor looks at the paper.
  const single = kinds?.length === 0 ? [] : nearest(record.facts.filter((fact) =>
    (kinds === null ? fact.kind !== 'text' && fact.kind !== 'name' && fact.kind !== 'identifier' : kinds.includes(fact.kind))
    && fact.at.length > 0 && fact.at.every((alias) => readable.has(alias))), goal, lineText);
  if (single.some(certain)) {
    const before = meter.stop();
    if (before) return result(before);
    const matched = await transport.decide('answers-goal', single.map((fact) => ({
      sentence: goal, evidence: 'Source fact: ' + fact.label + ': ' + fact.raw + '\n' + lined(fact),
    })));
    if (!('failed' in matched)) {
      meter.add(matched.usage);
      const candidates = single.map((fact, index) => ({ fact, score: matched.values[index] ?? 0 })).sort((a, b) => b.score - a.score);
      const best = candidates[0]!;
      const displayed = sayFact(best.fact, language);
      const alternate = candidates.find(({ fact }) => sayFact(fact, language) !== displayed);
      if (certain(best.fact) && best.score >= 0.9 && (!alternate || best.score - alternate.score >= 0.08)) {
        const text = (language === 'hi' ? 'दस्तावेज़ में दिया गया मान ' : 'The paper gives ') + displayed + '.';
        // The label and its value are what gets checked. The frame around them is ours, and the Checker scored the same true value anywhere from 0.13 to 0.81 because of it.
        const checked = await confirm([{ text: (best.fact.label ? best.fact.label + ': ' : '') + displayed + '.', evidence: best.fact.label + ': ' + best.fact.raw + '\n' + lined(best.fact) }]);
        if (input.signal.aborted) return result('cancelled');
        if (!('failed' in checked) && checked.accepted.length) {
          note({ kind: 'read', key: 'direct-source-answer', params: {} });
          return result(null, [{ text, sign: 'paper', proof: best.fact.at }], unread ? [noAnswer] : []);
        }
      }
    }
  }

  /** Two questions in one call: does the evidence carry each sentence, and is the whole the thing that was asked for? */
  async function confirm<T extends { text: string; evidence: string }>(parts: readonly T[]): Promise<{ accepted: T[] } | { failed: StopReason }> {
    const verdict = await transport.decide('answer-check', [...parts.map(({ text, evidence }) => ({ sentence: text, evidence })),
      { sentence: goal, evidence: parts.map(({ text }) => text).join(' ') }]);
    if ('failed' in verdict) return verdict;
    meter.add(verdict.usage);
    if ((verdict.values[parts.length] ?? 0) < CONFIRMED) return { accepted: [] };
    return { accepted: parts.filter((_, index) => (verdict.values[index] ?? 0) >= CONFIRMED) };
  }

  const { conductor } = contract.limits;
  const history: AgentTurn[] = [];
  const seen = new Map<string, number>();
  const said = [goal];
  const canSearch = Boolean(transport.search && transport.page && (!isPrivate || hands.allowSearch));
  let repair: string | null = null, errors = 0, researched = 0, asked = 0, found = 0, webUsed = false, unproven = false;

  const askUser = async (given: unknown): Promise<{ output: unknown } | { refused: string }> => {
    const { text, answers, why } = (given ?? {}) as Partial<UserQuestion>;
    if (!hands.ask) return { refused: 'nobody-there' };
    if (asked >= conductor.questions) return { refused: 'limit' };
    if (typeof text !== 'string' || !text.trim() || text.length > 300 || typeof why !== 'string' || why.length > 300 || !Array.isArray(answers) || answers.length > 4
      || !answers.every((answer) => typeof answer === 'string' && answer.trim() && answer.length <= 80)) return { refused: 'shape' };
    if ([text, why, ...answers].some(asksForSecret)) return { refused: 'secret' };
    // A paper must not be able to put its own words into the app's mouth, so a question may name values only through slots.
    if ([text, why, ...answers].some((words) => checkWords(words, facts))) return { refused: 'unverified-value' };
    const fill = (words: string) => words.replace(/\{([a-z][a-z0-9.]*)\}/gi, (_slot, id: string) => sayFact(facts.get(id)!, language));
    asked += 1;
    note({ kind: 'ask', key: 'asked', params: {} });
    const answer = await meter.waiting(hands.ask({ text: fill(text), answers: answers.map(fill), why: fill(why) }));
    if (answer === null || !answer.trim()) return { refused: 'not-answered' };
    said.push(answer.slice(0, 500));
    return { output: { answer: answer.slice(0, 500) } };
  };

  const suggestStep = async (given: unknown): Promise<{ output: unknown } | { refused: string }> => {
    const { words, date, daysBefore } = (given ?? {}) as { words?: unknown; date?: unknown; daysBefore?: unknown };
    const fact = typeof date === 'string' ? facts.get(date) : undefined;
    if (typeof words !== 'string' || !words.trim() || words.length > 160 || typeof daysBefore !== 'number' || !Number.isInteger(daysBefore)
      || daysBefore < 0 || daysBefore > 60) return { refused: 'shape' };
    if (checkWords(words, new Map())) return { refused: 'unverified-value' };
    if (suggestions.length >= 3) return { refused: 'limit' };
    if (fact?.value?.type !== 'date' || fact.standing !== 'checked') return { refused: 'date-not-certain' };
    if (fact.value.value < today) return { refused: 'date-passed' };
    // "Office reopens on 15 January" must not become "Last day to appeal, 15 January". A day that the person named needs no proof.
    if (fact.from !== 'user') {
      const verdict = await transport.decide('supports', [{ sentence: `${words.trim()}: ${sayFact(fact, 'en')}`, evidence: [`${fact.label}: ${fact.raw}`, lined(fact), ...(fact.steps ?? [])].filter(Boolean).join('\n') }]);
      if ('failed' in verdict) return { refused: 'unavailable' };
      meter.add(verdict.usage);
      if ((verdict.values[0] ?? 0) < CONFIRMED) return { refused: 'unverified-proof' };
    }
    // A reminder in the past would never ring, so then it is for today.
    suggestions.push({ kind: 'step', words: words.trim(), date: fact.id, daysBefore: Math.min(daysBefore, daysBetween(today, fact.value.value)), at: fact.at });
    note({ kind: 'write', key: 'step', params: {} });
    return { output: { shown: true } };
  };

  const write = async (given: unknown): Promise<{ output: unknown } | { refused: string }> => {
    const { purpose, facts: ids } = (given ?? {}) as { purpose?: unknown; facts?: unknown };
    if (typeof purpose !== 'string' || !purpose.trim() || purpose.length > 500 || !Array.isArray(ids) || ids.length > 40) return { refused: 'shape' };
    if (draft) return { refused: 'limit' };
    const chosen = new Map<string, Fact>();
    for (const id of ids) {
      const fact = typeof id === 'string' ? facts.get(id) : undefined;
      if (fact?.standing !== 'checked') return { refused: 'unverified-proof' };
      chosen.set(fact.id, fact);
    }
    for (let attempt = 0; attempt <= contract.limits.writer.repairs; attempt += 1) {
      const response = await transport.turn({ role: 'writer', purpose, language, facts: [...chosen.values()].map(viewOf), repair: attempt ? 'unverified-value' : null }, []);
      if ('failed' in response) return { refused: 'unavailable' };
      meter.add(response.usage);
      const checked = response.reply.kind === 'record' ? checkDraft(response.reply.record, chosen, language) : null;
      if (checked?.ok) {
        draft = checked.draft;
        note({ kind: 'write', key: 'drafted', params: {} });
        return { output: { shown: true } };
      }
      if (meter.stop()) break;
    }
    return { refused: 'no-draft' };
  };

  const research = async (given: unknown): Promise<{ output: unknown } | { refused: string }> => {
    const { question } = (given ?? {}) as { question?: unknown };
    if (!canSearch) return { refused: 'tool-unavailable' };
    if (researched >= conductor.research) return { refused: 'limit' };
    if (typeof question !== 'string' || !question.trim() || question.length > 300) return { refused: 'shape' };
    const words = question.split(/\s+/).join(' ').trim(), issuer = record.issuer?.raw ?? null, known = [...facts.values()];
    // Asked on a private paper, and on every paper once words from the web are in the run: those could have written the question.
    const needsYes = isPrivate || webUsed;
    const why = safeQuery(words, known, issuer, needsYes);
    if (why) return { refused: why };
    if (needsYes) {
      if (!hands.allowSearch) return { refused: 'no-permission' };
      if (!await meter.waiting(hands.allowSearch(words))) { note({ kind: 'refused', key: 'search-not-allowed', params: {} }); return { refused: 'not-allowed' }; }
    }
    researched += 1;
    const { turn, search, page } = transport;
    const answer = await runResearch({ question: words, today, facts: known, issuer, issuerAllowed: needsYes },
      { turn: turn.bind(transport), search: search!.bind(transport), page: page!.bind(transport) }, meter, note);
    if (!answer.findings.length) return { refused: answer.why === 'nothing-found' || answer.why === null ? 'nothing-found' : 'unavailable' };
    webUsed = true;
    return { output: answer.findings.map(({ says, quote, source }) => {
      const id = `s${found += 1}`;
      facts.set(id, { id, label: says || 'finding', kind: 'text', value: { type: 'text', value: quote }, raw: quote, at: [], standing: 'checked', doubts: [], from: 'web', source });
      return { id, says, quote, host: source.host, trust: source.trust };
    }) };
  };

  const lines = (tool: string, given: unknown): { output: unknown } | { refused: string } => {
    const request = given as { page?: unknown; from?: unknown; to?: unknown; words?: unknown } | null;
    let hits: typeof cells = [];
    if (tool === 'get_lines' && typeof request?.page === 'number' && typeof request.from === 'number' && typeof request.to === 'number') {
      const { page, from, to } = request;
      hits = cells.filter(({ alias }) => {
        const [pageNo, lineNo] = alias.slice(1).split('.').map(Number);
        return pageNo === page && lineNo !== undefined && lineNo >= from && lineNo <= to;
      });
    } else if (tool === 'find_lines' && Array.isArray(request?.words) && request.words.length > 0 && request.words.length <= 5
        && request.words.every((word: unknown) => typeof word === 'string' && word.trim().length > 0 && word.length <= 80)) {
      const words = request.words.map((word: string) => word.toLowerCase());
      hits = cells.filter(({ text }) => words.every((word) => text.toLowerCase().includes(word)));
    }
    return hits.length ? { output: hits.slice(0, 24) } : { refused: 'no-lines' };
  };

  const shownFacts = record.facts.slice(0, FACTS).map(viewOf);
  for (let turn = 0; turn < conductor.turns; turn += 1) {
    const before = meter.stop();
    if (before) return result(before);
    const response = await transport.turn({
      role: 'conductor', goal, language, today, kind: record.kind, facts: shownFacts, duties: record.duties.slice(0, 40), sums: record.sumResults,
      rows: paper.rows.length <= LONG_PAPER ? paper.rows : null, unread, canSearch,
      left: { turns: conductor.turns - turn, research: conductor.research - researched, questions: conductor.questions - asked }, repair,
    }, history);
    if ('failed' in response) return result(response.failed);
    meter.add(response.usage);
    const after = meter.stop();
    if (after) return result(after);
    if (response.reply.kind !== 'call') {
      repair = 'Return one allowed tool call.';
      note({ kind: 'refused', key: response.reply.kind, params: {} });
      if (++errors >= 2) return result('bad-output');
      continue;
    }
    const { call } = response.reply;
    if (typeof call.id !== 'string' || call.id.length > 100 || typeof call.tool !== 'string') return result('bad-output');
    const stamp = JSON.stringify([call.tool, call.input]);
    const repeats = (seen.get(stamp) ?? 0) + 1;
    if (repeats >= 3) return result('same-call');
    seen.set(stamp, repeats);
    if (call.tool === 'finish') {
      const answer = checkAnswer(call.input, facts, paper, language);
      if (!answer.ok) {
        repair = answer.why;
        note({ kind: 'refused', key: answer.why, params: {} });
        // "The paper does not say who opens the fair", with no proof: a model that found nothing. Its words are not shown, and it is asked once more.
        unproven ||= withoutProof(call.input);
        if (++errors >= 2) return result(unproven ? null : 'bad-output');
        continue;
      }
      if (!answer.parts.length) return result(null, [], suggestions.length || draft ? [] : [unread || webUsed ? noAnswer : notThere(language)]);
      // A reminder or a draft is itself what was asked for. Then only the evidence of each sentence is looked at.
      const verdict = suggestions.length || draft
        ? await transport.decide('supports', answer.parts.map(({ text, evidence }) => ({ sentence: text, evidence }))).then((checked) => {
          if ('failed' in checked) return checked;
          meter.add(checked.usage);
          return { accepted: answer.parts.filter((_, index) => (checked.values[index] ?? 0) >= CONFIRMED) };
        })
        : await confirm(answer.parts);
      if ('failed' in verdict) return result(verdict.failed);
      // Time and money end further work. An answer that is there and checked is given.
      if (input.signal.aborted) return result('cancelled');
      const accepted = verdict.accepted.map(({ text, sign, proof, sources }) => ({ text, sign, proof, ...(sources ? { sources: unique(sources) } : {}) }));
      return result(null, accepted, accepted.length < answer.parts.length || unread ? [noAnswer] : answer.missing ? [notAll(language)] : []);
    }
    let done: { output: unknown } | { refused: string };
    switch (call.tool) {
      case 'calculate': {
        const calculated = calculate(call.input, facts, `c${turn + 1}`, totals);
        if (calculated.ok) {
          facts.set(calculated.fact.id, calculated.fact);
          note({ kind: 'calculate', key: 'calculated', params: {} });
        }
        done = calculated.ok ? { output: calculated.fact } : { refused: calculated.why };
        break;
      }
      case 'note_from_user': {
        const noted = noteFromUser(call.input, said, today, `u${turn + 1}`);
        if (noted.ok) facts.set(noted.fact.id, noted.fact);
        done = noted.ok ? { output: noted.fact } : { refused: noted.why };
        break;
      }
      case 'get_lines': case 'find_lines': done = lines(call.tool, call.input); break;
      case 'ask_user': done = await askUser(call.input); break;
      case 'suggest_step': done = await suggestStep(call.input); break;
      case 'write': done = await write(call.input); break;
      case 'research': done = await research(call.input); break;
      default: done = { refused: 'tool-unavailable' };
    }
    if ('refused' in done) note({ kind: 'refused', key: done.refused, params: {} });
    const effect: AgentToolResult = 'refused' in done ? { id: call.id, ok: false, refused: done.refused } : { id: call.id, ok: true, output: done.output };
    errors = 0;
    repair = repeats === 2 ? 'same-call' : null;
    history.push({ call, result: effect });
  }
  return result('turns');
}

const unique = (sources: readonly WebSource[]): WebSource[] => [...new Map(sources.map((source) => [source.url, source])).values()];

/** Reads approved, redacted rows and then answers one question. For a second question, keep the reading and call `askAgent`. */
export async function runPaperAgent(input: AgentRunInput, transport: AgentTransport, hands: AgentHands = {}): Promise<RunResult> {
  const meter = new Meter(input.signal);
  const read = await readPaper(input, transport, meter);
  if (read.ok) return askAgent({ ...input, reading: read.reading }, transport, hands, meter);
  const { why } = read;
  return {
    status: why === 'cancelled' ? 'stopped' : why === 'offline' || why === 'busy' ? 'deferred' : 'partial', why, answer: [], open: [unverified(input.language)],
    suggestions: [], draft: null, facts: [], trace: [], usage: meter.usage,
  };
}
