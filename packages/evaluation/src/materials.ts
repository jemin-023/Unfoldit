/** Empty sheets for people: what to run, in which order, under which letter. Every answer is left blank, and a blank is not an answer. */
import { PROTOCOL, type StudyId } from './protocol.ts';
import { APPROVAL_GROUPS, FIELDS, PARTS } from './records.ts';
import { random, shuffle } from './stats.ts';
import { removedChains } from './score.ts';

export type Sheet = Record<string, unknown>[];
/** A field without an answer. `readRecords` refuses it, so a sheet that was not filled in cannot be scored. */
export const BLANK = null;
const blank = (study: StudyId, kind: string, known: Record<string, unknown>) => ({ kind, ...Object.fromEntries(Object.keys(FIELDS[study][kind]!).map((k) => [k, k in known ? known[k] : k === 'parts' ? Object.fromEntries(PARTS.map((p) => [p, BLANK])) : BLANK])) });

export interface Item { id: string; type?: string; language?: string; group?: string; bounded?: boolean; answerable?: boolean; memory?: string }
/**
 * `tools`: only for the whole case, which tools take part. The order goes through all places equally often (each family starts one further),
 * and the letters are drawn for each family, so a grader cannot learn them.
 */
export function sheets(study: StudyId, items: readonly Item[], seed: number = PROTOCOL.seed, tools: readonly string[] = PROTOCOL.studies['whole-case'].mustDoAll): Record<string, Sheet> {
  const next = random(seed), ids = items.map((i) => i.id), s = PROTOCOL.studies;
  if (!items.length || new Set(ids).size !== ids.length) throw new Error('each item needs an ID of its own');
  if (study === 'whole-case') {
    const mixed = shuffle(items, next), runs: Sheet = [], letters: Sheet = [], grades: Sheet = [];
    mixed.forEach((f, n) => {
      tools.forEach((_, k) => runs.push(blank(study, 'run', { family: f.id, type: f.type, language: f.language, tool: tools[(n + k) % tools.length], order: k + 1 })));
      const drawn = shuffle(tools, next); drawn.forEach((tool, k) => { const letter = String.fromCharCode(65 + k); letters.push(blank(study, 'letter', { family: f.id, letter, tool })); grades.push(blank(study, 'grade', { family: f.id, letter })); });
    });
    return { runs, letters, grades };
  }
  if (study === 'linking') return { runs: items.flatMap((p) => s.linking.configurations.flatMap((configuration) => [1, 2, 3].map((repeat) => blank(study, 'run', { paper: p.id, configuration, repeat })))) };
  if (study === 'missing-information') return { runs: items.flatMap((n) => [1, 2].map((applicant) => blank(study, 'run', { notice: n.id, applicant }))) };
  if (study === 'broken-chains') return { runs: s['broken-chains'].size.seeds.flatMap((x) => { const gone = removedChains(x, ids); return ids.map((chain) => blank(study, 'run', { chain, seed: x, removed: gone.has(chain) })); }) };
  if (study === 'scope') return { runs: items.map((c) => blank(study, 'run', { case: c.id, bounded: c.bounded ?? BLANK })) };
  if (study === 'photos') return { runs: shuffle(items, next).map((p) => blank(study, 'run', { photo: p.id, group: p.group ?? BLANK })) };
  if (study === 'explanation') return { runs: items.map((x) => blank(study, 'run', { section: x.id, type: x.type ?? BLANK, language: x.language ?? BLANK, answerable: x.answerable ?? BLANK })) };
  if (study === 'voice') return { runs: items.map((x) => blank(study, 'run', { line: x.id, language: x.language ?? BLANK })) };
  if (study === 'devices') { const { traces, days, events } = s.devices.size; return { days: items.flatMap((p) => traces.flatMap((trace) => Array.from({ length: days }, (_, d) => blank(study, 'day', { phone: p.id, memory: p.memory ?? BLANK, trace, day: d + 1 })))), events: items.flatMap((p) => events.map((event) => blank(study, 'event', { phone: p.id, memory: p.memory ?? BLANK, event }))) }; }
  return { runs: items.map((x) => blank(study, 'run', { draft: x.id, group: APPROVAL_GROUPS.includes(x.group as 'change') ? x.group : BLANK })) };
}
