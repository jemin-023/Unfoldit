import type { ClaimValue } from '../reading/claims.ts';
import type { CivilDate } from '../values.ts';

export type Alias = string;
export type FactId = string;
export type FieldKind = 'money' | 'number' | 'percent' | 'date' | 'time' | 'duration' | 'identifier' | 'name' | 'text';
export type AgentRole = 'reader' | 'conductor' | 'researcher' | 'writer';
export type Proposed = { raw: string; at: Alias[] };

export interface PaperRecord {
  schema: 'paper-1';
  kind: string;
  language: string;
  title: Proposed | null;
  issuer: Proposed | null;
  fields: (Proposed & { id: string; label: string; kind: FieldKind })[];
  tables: { id: string; columns: { name: string; kind: FieldKind }[]; rows: { cells: Proposed[] }[] }[];
  duties: {
    id: string;
    move: 'must' | 'must-not' | 'may';
    who: string;
    what: string;
    by: FactId | null;
    unless: string | null;
    at: Alias[];
  }[];
  sums: { says: string; plus: FactId[]; minus: FactId[]; equals: FactId }[];
  unclear: { at: Alias[]; why: string }[];
}

export interface Fact {
  id: FactId;
  label: string;
  kind: FieldKind;
  value: ClaimValue | null;
  raw: string;
  at: Alias[];
  standing: 'checked' | 'doubtful';
  doubts: string[];
  from: 'paper' | 'calculated' | 'web' | 'user' | 'clock';
  steps?: string[];
  source?: WebSource;
}

export type SumResult = 'holds' | 'differs' | 'maybe-differs' | 'unknown';
export interface CheckedRecord extends PaperRecord {
  facts: Fact[];
  sumResults: { says: string; result: SumResult; found: string; printed: string }[];
  invented: number;
}

export interface AgentCell { alias: Alias; text: string; mark: '' | '?' | '▨' }
export interface AgentRow { page: number; block: string; cells: AgentCell[] }
export interface AgentToolCall { id: string; tool: string; input: unknown }
export type AgentToolResult = { id: string; ok: true; output: unknown } | { id: string; ok: false; refused: string };
export interface AgentTurn { call: AgentToolCall; result: AgentToolResult }
export type FactView = Pick<Fact, 'id' | 'label' | 'kind' | 'raw' | 'at' | 'standing' | 'doubts'>;
export type AgentView =
  | { role: 'reader'; rows: AgentRow[]; part: number; parts: number; repair: string | null }
  | {
      role: 'conductor';
      goal: string;
      language: 'en' | 'hi';
      today: CivilDate;
      kind: string;
      facts: FactView[];
      duties: PaperRecord['duties'];
      sums: CheckedRecord['sumResults'];
      rows: AgentRow[] | null;
      unread: number;
      canSearch: boolean;
      left: { turns: number; research: number; questions: number };
      repair: string | null;
    }
  | { role: 'researcher'; question: string; today: CivilDate; left: { searches: number; pages: number }; repair: string | null }
  | { role: 'writer'; purpose: string; language: 'en' | 'hi'; facts: FactView[]; repair: string | null };

export type ModelReply =
  | { kind: 'record'; record: unknown }
  | { kind: 'call'; call: AgentToolCall }
  | { kind: 'invalid' }
  | { kind: 'too-long' };
/** `code`: this gateway is open only to people who were given an access code. */
export type ModelFailure = 'offline' | 'busy' | 'used-up' | 'off' | 'public-only' | 'code' | 'update' | 'unclear';
/** `paise` is rounded up for each call. `milli`, thousandths of a paisa, is what was really booked. `cached` of `in` were charged at the low price. */
export interface Usage { in: number; out: number; paise: number; cached?: number; milli?: number }
export interface WebSource {
  title: string;
  host: string;
  url: string;
  published: string | null;
  readAt: string;
  trust: 'official' | 'institution' | 'other';
}
export interface AgentFinding { says: string; quote: string; source: WebSource }
export interface UserQuestion { text: string; answers: string[]; why: string }
export type Suggestion =
  | { kind: 'step'; words: string; date: FactId; daysBefore: number; at: Alias[] }
  | { kind: 'correction'; line: Alias; from: string; to: string; why: string };
export interface AgentDraft { subject: string; text: string }
export interface AnswerPart {
  text: string;
  proof: FactId[];
  sign: 'paper' | 'worked-out' | 'official' | 'institution' | 'website';
  /** The web pages it rests on, if any. */
  sources?: WebSource[];
}
export type StopReason = 'turns' | 'time' | 'money' | 'same-call' | 'bad-output' | 'cancelled' | 'edited' | 'permission' | ModelFailure;
export interface TraceRow {
  kind: 'read' | 'sum' | 'calculate' | 'search' | 'page' | 'ask' | 'write' | 'refused';
  key: string;
  params: Record<string, string>;
}
export interface RunLimits { turns: number; research: number; questions: number; seconds: number; paise: number }
export interface RunResult {
  status: 'done' | 'partial' | 'deferred' | 'stopped';
  why: StopReason | null;
  answer: AnswerPart[];
  open: string[];
  suggestions: Suggestion[];
  draft: AgentDraft | null;
  facts: Fact[];
  reading?: Pick<CheckedRecord, 'sumResults' | 'invented'>;
  trace: TraceRow[];
  usage: Usage;
}
