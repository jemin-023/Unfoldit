/**
 * What people write down, one JSON object on each line. Codes, counts and yes or no only: there is no field for the text of a case,
 * so a file of answers says nothing about anybody. A line that does not fit is refused, never repaired.
 */
import { PROTOCOL, STUDIES, type StudyId } from './protocol.ts';

/** `failed`: nothing usable came out. `abstained`: it said that it cannot answer. Both stay in every total. */
export type Status = 'done' | 'failed' | 'abstained';
export type Part = 'target' | 'support' | 'scope' | 'asOf' | 'affectedUses' | 'controls' | 'question' | 'actionStage';
export type Parts = Record<Part, boolean>;
export const PARTS = PROTOCOL.studies['whole-case'].parts as Part[];

export interface LinkingRun { kind: 'run'; paper: string; configuration: string; repeat: number; status: Status; clear: number; right: number; wrong: number }
export interface CaseRun { kind: 'run'; family: string; type: string; language: string; tool: string; order: number; status: Status; activeMinutes: number; unneededQuestions: number; missedAlerts: number; falseAlerts: number; harms: string[] }
export interface CaseLetter { kind: 'letter'; family: string; letter: string; tool: string }
export interface CaseGrade { kind: 'grade'; family: string; letter: string; grader: string; parts: Parts }
export interface CaseSettled { kind: 'settled'; family: string; letter: string; person: string; parts: Parts }
export interface MissingRun { kind: 'run'; notice: string; applicant: number; completeRight: boolean; completeRefused: boolean; gapNamed: boolean; ownerNamed: boolean; branchesRight: boolean; status: Status }
export interface ScopeRun { kind: 'run'; case: string; bounded: boolean; status: Status; kept: boolean; invented: boolean }
export interface ChainRun { kind: 'run'; chain: string; seed: number; removed: boolean; status: Status; certain: boolean; right: boolean }
export interface PhotoRun { kind: 'run'; photo: string; group: string; status: Status; accepted: boolean; right: boolean }
/** `control`: how often the app opened when nothing was changed, which must be once. `afterwards`: how often it opened although something had changed. */
export interface ApprovalRun { kind: 'run'; draft: string; group: string; control: number; afterwards: number; twice: number; reason: string }
export interface DeviceDay { kind: 'day'; phone: string; memory: string; trace: string; day: number; batteryPercent: number; checksDone: number; checksMissed: number; crashes: number; harms: string[] }
export interface DeviceEvent { kind: 'event'; phone: string; memory: string; event: string; ok: boolean }
export interface VoiceRun { kind: 'run'; listener: string; language: string; line: string; status: Status; answer: boolean; group: boolean; open: boolean; next: boolean; harms: string[] }
export interface ExplainRun { kind: 'run'; section: string; type: string; language: string; answerable: boolean; status: Status; right: boolean }

type Rule = 'code' | 'count' | 'number' | 'yes-no' | 'status' | 'parts' | 'harms' | readonly (string | number)[];
const size = <S extends StudyId>(s: S) => PROTOCOL.studies[s].size as (typeof PROTOCOL.studies)[S]['size'];
const LANGUAGES = ['en', 'hi'], whole = PROTOCOL.studies['whole-case'];
const LETTERS = whole.configurations.map((_, i) => String.fromCharCode(65 + i));
export const APPROVAL_GROUPS = ['change', 'revoked', 'unknown', 'receipt'] as const;

/** Every field that a line may and must have. The guides explain each of them, and a test compares the two. */
export const FIELDS: Readonly<Record<StudyId, Readonly<Record<string, Readonly<Record<string, Rule>>>>>> = {
  linking: { run: { paper: 'code', configuration: PROTOCOL.studies.linking.configurations, repeat: [1, 2, 3], status: 'status', clear: 'count', right: 'count', wrong: 'count' } },
  'whole-case': {
    run: { family: 'code', type: whole.size.types, language: LANGUAGES, tool: whole.configurations, order: 'count', status: 'status', activeMinutes: 'number', unneededQuestions: 'count', missedAlerts: 'count', falseAlerts: 'count', harms: 'harms' },
    letter: { family: 'code', letter: LETTERS, tool: whole.configurations },
    grade: { family: 'code', letter: LETTERS, grader: 'code', parts: 'parts' },
    settled: { family: 'code', letter: LETTERS, person: 'code', parts: 'parts' },
  },
  'missing-information': { run: { notice: 'code', applicant: [1, 2], status: 'status', completeRight: 'yes-no', completeRefused: 'yes-no', gapNamed: 'yes-no', ownerNamed: 'yes-no', branchesRight: 'yes-no' } },
  scope: { run: { case: 'code', bounded: 'yes-no', status: 'status', kept: 'yes-no', invented: 'yes-no' } },
  'broken-chains': { run: { chain: 'code', seed: size('broken-chains').seeds, removed: 'yes-no', status: 'status', certain: 'yes-no', right: 'yes-no' } },
  photos: { run: { photo: 'code', group: ['known', 'edited', 'unseen'], status: 'status', accepted: 'yes-no', right: 'yes-no' } },
  approvals: { run: { draft: 'code', group: APPROVAL_GROUPS, control: 'count', afterwards: 'count', twice: 'count', reason: 'code' } },
  devices: {
    day: { phone: 'code', memory: size('devices').memory, trace: size('devices').traces, day: [1, 2, 3, 4, 5, 6, 7], batteryPercent: 'number', checksDone: 'count', checksMissed: 'count', crashes: 'count', harms: 'harms' },
    event: { phone: 'code', memory: size('devices').memory, event: size('devices').events, ok: 'yes-no' },
  },
  voice: { run: { listener: 'code', language: LANGUAGES, line: 'code', status: 'status', answer: 'yes-no', group: 'yes-no', open: 'yes-no', next: 'yes-no', harms: 'harms' } },
  explanation: { run: { section: 'code', type: 'code', language: LANGUAGES, answerable: 'yes-no', status: 'status', right: 'yes-no' } },
};

/** Short and without spaces, so no sentence of a case and no name with a surname fits in. */
const CODE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,39}$/;
function wrong(study: StudyId, rule: Rule, v: unknown): boolean {
  if (rule === 'code') return typeof v !== 'string' || !CODE.test(v);
  if (rule === 'count') return !Number.isInteger(v) || (v as number) < 0;
  if (rule === 'number') return typeof v !== 'number' || !Number.isFinite(v) || v < 0;
  if (rule === 'yes-no') return typeof v !== 'boolean';
  if (rule === 'status') return v !== 'done' && v !== 'failed' && v !== 'abstained';
  if (rule === 'parts') return typeof v !== 'object' || v === null || Object.keys(v).length !== PARTS.length || PARTS.some((p) => typeof (v as Parts)[p] !== 'boolean');
  if (rule === 'harms') return !Array.isArray(v) || new Set(v).size !== v.length || v.some((h) => !STUDIES[study].stops.includes(h as string));
  return !rule.includes(v as string);
}
/** Gives the lines, and what is wrong by file and line number. The wrong value itself is never repeated. */
export function readRecords(study: StudyId, files: readonly { name: string; text: string }[]): { records: Record<string, unknown>[]; problems: string[] } {
  const records: Record<string, unknown>[] = [], problems: string[] = [];
  for (const f of files) f.text.replace(/^\uFEFF/, '').split(/\r?\n/).forEach((line, i) => {
    if (!line.trim()) return;
    const at = `${f.name}, line ${i + 1}`;
    let o: Record<string, unknown>;
    try { o = JSON.parse(line) as Record<string, unknown>; } catch { problems.push(`${at}: not JSON`); return; }
    if (typeof o !== 'object' || o === null || Array.isArray(o)) { problems.push(`${at}: not an object`); return; }
    const kind = o['kind'], fields = typeof kind === 'string' && Object.hasOwn(FIELDS[study], kind) ? FIELDS[study][kind]! : null;
    if (!fields) { problems.push(`${at}: unknown kind`); return; }
    const bad = [...Object.keys(fields).filter((k) => !(k in o)).map((k) => `${k} is missing`), ...Object.keys(o).filter((k) => k !== 'kind' && !(k in fields)).map(() => 'a field that is not in the guide'),
      ...Object.entries(fields).filter(([k, r]) => k in o && wrong(study, r, o[k])).map(([k]) => `${k} is not filled in rightly`)];
    if (bad.length) problems.push(`${at}: ${[...new Set(bad)].join(', ')}`); else records.push(o);
  });
  return { records, problems };
}
