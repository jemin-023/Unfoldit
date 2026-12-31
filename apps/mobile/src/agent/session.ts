/**
 * The AI side of one open paper. It lives outside the screens, so a run goes on while the user looks at another tab, and nothing of it is
 * written to disk. When the vault locks, all of it is forgotten.
 */
import {
  askAgent, Hider, readPaper, type AgentPaper, type AgentTransport, type AnswerPart, type CheckedRecord, type CivilDate, type Fact, type ModelFailure, type PaperReading,
  type RunResult, type StopReason, type TraceRow, type UserQuestion,
} from '@unfoldit/core';

/** The setting of the user: ask for every paper, only papers that the user marks as public, or never. */
export type AgentMode = 'ask' | 'public' | 'off';
export const agentMode = (saved: string | undefined): AgentMode => saved === 'public' || saved === 'off' ? saved : 'ask';

export interface AgentDeps {
  connect(signal: AbortSignal, isPrivate: boolean): Promise<{ transport: AgentTransport } | { failed: ModelFailure }>;
  today(): CivilDate | null;
  language(): 'en' | 'hi';
  /** False when the case was changed or deleted since. */
  current(): Promise<boolean>;
}
export interface Step { words: string; date: CivilDate; daysBefore: number; understood: boolean; /** The fact that the day comes from, for the user to compare. */ fact: Fact; at: readonly string[] }
export interface Exchange { id: number; goal: string; language: 'en' | 'hi'; result: RunResult; answer: AnswerPart[]; steps: Step[]; savedSteps: number[] }
export type AgentPhase = 'idle' | 'reading' | 'answering' | 'question' | 'permission';

const plain = (goal: string) => goal.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
const KEPT = 20;
/** After these the question is still open. It stays, and "Go on" asks it again. */
const PAUSES: ReadonlySet<StopReason> = new Set(['offline', 'busy', 'unclear', 'used-up', 'off', 'public-only', 'code', 'update']);
const useful = ({ answer, steps, result }: Exchange) => answer.length > 0 || steps.length > 0 || result.draft !== null;

export class AgentSession {
  phase: AgentPhase = 'idle';
  trace: readonly TraceRow[] = [];
  reading: PaperReading | null = null;
  exchanges: readonly Exchange[] = [];
  question: UserQuestion | null = null;
  /** The exact words that wait for a yes before they go to the search service. */
  permission: string | null = null;
  problem: StopReason | null = null;
  /** The yes of the user for exactly the text that `sent` gives. Null when there is none, or when the text was changed since. */
  approved: { isPrivate: boolean } | null = null;
  version = 0;
  deps: AgentDeps;
  readonly paper: AgentPaper;
  readonly #hider = new Hider();
  readonly #hidden = new Set<string>();
  readonly #listeners = new Set<() => void>();
  #sent: AgentPaper | null = null;
  #parts = new Map<string, CheckedRecord>();
  #active: AbortController | null = null;
  #reply: ((answer: string | null) => void) | null = null;
  #allow: ((yes: boolean) => void) | null = null;
  #waiting: string | null = null;
  #next = 1;

  constructor(paper: AgentPaper, deps: AgentDeps) { this.paper = paper; this.deps = deps; }

  subscribe(listener: () => void) { this.#listeners.add(listener); return () => { this.#listeners.delete(listener); }; }
  #tell() { this.version += 1; for (const listener of [...this.#listeners]) listener(); }
  get busy() { return this.#active !== null; }

  /** Exactly what a yes sends. */
  get sent(): AgentPaper { return (this.#sent ??= this.#hider.hidePaper(this.paper, [...this.#hidden])); }
  sentQuestion(goal: string): string { return this.#hider.hideText(goal.trim()); }
  isHidden(alias: string) { return this.#hidden.has(alias); }
  /** Another text needs another yes, and what was read from the old one no longer counts. */
  toggle(alias: string) {
    if (this.busy) return;
    if (!this.#hidden.delete(alias)) this.#hidden.add(alias);
    this.#sent = null;
    this.approved = null;
    this.reading = null;
    this.#parts = new Map();
    this.exchanges = [];
    this.#tell();
  }
  /** Puts back on this phone what was hidden before sending. */
  shown(text: string) { return this.#hider.back(text); }

  /** The question that was not answered yet, for example because the service was not there. */
  get waiting(): string | null { return this.#waiting; }

  approve(isPrivate: boolean, goal: string | null = null): Promise<void> {
    if (this.busy || !this.sent.rows.length) return Promise.resolve();
    this.approved = { isPrivate };
    return this.#run(goal);
  }
  /** Nothing is asked before the yes. The same question about the same text is answered from what is already here. */
  ask(goal: string): Promise<void> {
    if (this.busy || !this.approved || !goal.trim()) return Promise.resolve();
    const old = this.exchanges.find((entry) => plain(entry.goal) === plain(goal) && entry.language === this.deps.language() && useful(entry));
    if (old && this.#day === this.deps.today()) {
      this.problem = null;
      this.exchanges = [...this.exchanges.filter((entry) => entry !== old), old];
      this.#tell();
      return Promise.resolve();
    }
    return this.#run(goal);
  }
  #day: CivilDate | null = null;
  /** After a pause. What was read before is not read again. */
  goOn(): Promise<void> { return this.busy || !this.approved ? Promise.resolve() : this.#run(this.#waiting); }

  answer(text: string | null) { const reply = this.#reply; this.#reply = null; this.question = null; if (reply) { this.phase = 'answering'; this.#tell(); reply(text === null ? null : this.#hider.hideText(text)); } }
  allow(yes: boolean) { const allow = this.#allow; this.#allow = null; this.permission = null; if (allow) { this.phase = 'answering'; this.#tell(); allow(yes); } }
  /** Ends the work at once. The question is kept, so that the user can go on with it. */
  stop() { if (this.#active) { this.#active.abort(); this.problem = 'cancelled'; } this.answer(null); this.allow(false); }
  /** Also for a screen that still holds this session: the yes, the reading and the answers are gone. */
  forget() {
    this.stop();
    this.approved = null;
    this.reading = null;
    this.problem = null;
    this.#waiting = null;
    this.#parts = new Map();
    this.exchanges = [];
    this.trace = [];
    this.#tell();
  }
  markSaved(exchange: number, step: number) {
    this.exchanges = this.exchanges.map((entry) => entry.id === exchange && !entry.savedSteps.includes(step) ? { ...entry, savedSteps: [...entry.savedSteps, step] } : entry);
    this.#tell();
  }

  async #run(goal: string | null): Promise<void> {
    const controller = new AbortController(), { signal } = controller, { deps } = this, isPrivate = this.approved!.isPrivate, paper = this.sent, language = deps.language();
    this.#active = controller;
    this.#waiting = goal;
    this.problem = null;
    this.trace = [];
    this.phase = this.reading ? 'answering' : 'reading';
    this.#tell();
    const fail = (why: StopReason) => { if (!signal.aborted) this.problem = why; };
    // Looked at before every single request, so nothing more is sent about a paper that was changed or deleted a moment ago.
    const guarded = <A extends unknown[], R>(send: (...given: A) => Promise<R | { failed: ModelFailure }>) => async (...given: A): Promise<R | { failed: ModelFailure }> => {
      if (!await deps.current().catch(() => false)) { fail('edited'); controller.abort(); }
      return signal.aborted ? { failed: 'offline' } : send(...given);
    };
    try {
      const today = deps.today();
      if (today === null || !await deps.current()) { fail('edited'); return; }
      this.#day = today;
      const gateway = await deps.connect(signal, isPrivate);
      if (signal.aborted) return;
      if ('failed' in gateway) { fail(gateway.failed); return; }
      const { transport: open } = gateway;
      const transport: AgentTransport = { turn: guarded(open.turn.bind(open)), decide: guarded(open.decide.bind(open)),
        ...(open.search ? { search: guarded(open.search.bind(open)) } : {}), ...(open.page ? { page: guarded(open.page.bind(open)) } : {}) };
      if (!this.reading) {
        const read = await readPaper({ paper, today, signal, parts: this.#parts }, transport);
        if (signal.aborted) return;
        if (!read.ok) { fail(read.why); return; }
        this.reading = read.reading;
        this.phase = 'answering';
        this.#tell();
      }
      if (goal === null) { this.#waiting = null; return; }
      const result = await askAgent({ paper, goal: this.sentQuestion(goal), today, language, signal, private: isPrivate, reading: this.reading }, transport, {
        ask: (question) => new Promise((resolve) => {
          this.question = { text: this.shown(question.text), answers: question.answers.map((answer) => this.shown(answer)), why: this.shown(question.why) };
          this.#reply = resolve;
          this.phase = 'question';
          this.#tell();
        }),
        allowSearch: (words) => new Promise((resolve) => { this.permission = words; this.#allow = resolve; this.phase = 'permission'; this.#tell(); }),
        onTrace: (trace) => { if (!signal.aborted) { this.trace = trace; this.#tell(); } },
      });
      if (signal.aborted) return;
      // The case may have been edited while the agent worked. Then its answer is about a paper that no longer exists.
      if (!await deps.current()) { fail('edited'); return; }
      if (result.why && PAUSES.has(result.why) && !result.answer.length && !result.suggestions.length && !result.draft) { fail(result.why); return; }
      this.#waiting = null;
      const day = (id: string) => { const fact: Fact | undefined = result.facts.find((entry) => entry.id === id); return fact?.value?.type === 'date' ? { date: fact.value.value, understood: fact.doubts.includes('as-understood'), fact } : null; };
      const entry: Exchange = {
        id: this.#next++, goal, language, savedSteps: [],
        result: { ...result, open: result.open.map((line) => this.shown(line)), draft: result.draft && { subject: this.shown(result.draft.subject), text: this.shown(result.draft.text) } },
        answer: result.answer.map((part) => ({ ...part, text: this.shown(part.text) })),
        steps: result.suggestions.flatMap((suggestion) => { const at = suggestion.kind === 'step' ? day(suggestion.date) : null; return suggestion.kind === 'step' && at ? [{ words: suggestion.words, daysBefore: suggestion.daysBefore, at: suggestion.at, ...at }] : []; }),
      };
      this.exchanges = [...this.exchanges, entry].slice(-KEPT);
    } catch {
      fail('unclear');
    } finally {
      this.#active = null;
      this.#reply = null;
      this.#allow = null;
      this.question = null;
      this.permission = null;
      this.phase = 'idle';
      this.#tell();
    }
  }
}

const sessions = new Map<string, AgentSession>();
/** The same text of the same case keeps its session. A changed text gets a new one, and a run about the old text ends. */
export function agentSession(caseId: string, paper: AgentPaper, deps: AgentDeps): AgentSession {
  const old = sessions.get(caseId);
  if (old?.paper.digest === paper.digest) { old.deps = deps; return old; }
  old?.stop();
  const made = new AgentSession(paper, deps);
  sessions.set(caseId, made);
  return made;
}
/** For a case that is deleted. */
export function forgetAgent(caseId: string): void { sessions.get(caseId)?.forget(); sessions.delete(caseId); }
/** When the vault locks, and when the user changes what AI may read. Every yes is gone with it. */
export function forgetAgents(): void { for (const entry of sessions.values()) entry.forget(); sessions.clear(); }
