import contract from './contract.json' with { type: 'json' };
import { boxesOverlap, sameBox } from '../reading/box.ts';
import { wordBoxForSpan } from '../reading/claims.ts';
import { parseValue, toLatinDigits } from '../reading/parse-value.ts';
import { add, cmp, dec, type CivilDate, type Decimal } from '../values.ts';
import type { AgentPaper } from './paper.ts';
import type { AgentCell, Alias, CheckedRecord, Fact, FieldKind, PaperRecord, Proposed, SumResult } from './types.ts';

interface Schema {
  type?: string;
  enum?: readonly string[];
  items?: Schema;
  anyOf?: readonly Schema[];
  properties?: Record<string, Schema>;
  maxItems?: number;
}

function fits(value: unknown, schema: Schema): boolean {
  if (schema.anyOf) return schema.anyOf.some((candidate) => fits(value, candidate));
  if (schema.type === 'object') {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
    const properties = Object.entries(schema.properties ?? {});
    return Object.keys(value).length === properties.length
      && properties.every(([key, field]) => Object.hasOwn(value, key) && fits(Reflect.get(value, key), field));
  }
  if (schema.type === 'array') {
    const item = schema.items;
    return item !== undefined && Array.isArray(value) && value.length <= (schema.maxItems ?? 1_024)
      && value.every((entry: unknown) => fits(entry, item));
  }
  if (schema.type === 'null') return value === null;
  return typeof value === 'string' && value.length <= 4_096 && (schema.enum === undefined || schema.enum.includes(value));
}

const normalizeChar = (character: string): string =>
  toLatinDigits(character).replace(/[\u2010-\u2015\u2212\ufe58\ufe63\uff0d]/g, '-');

/** Keeps original offsets for whitespace-collapsed quotes. */
function searchable(text: string): { text: string; offsets: number[] } {
  let normalized = '';
  const offsets: number[] = [];
  for (let i = 0; i < text.length; i += 1) {
    const character = text[i]!;
    if (/\s/u.test(character)) {
      if (normalized === '' || normalized.endsWith(' ')) continue;
      normalized += ' ';
    } else normalized += normalizeChar(character);
    offsets.push(i);
  }
  return { text: normalized.trimEnd(), offsets };
}

interface Source {
  raw: string;
  before: string;
  after: string;
  at: Alias[];
  doubts: string[];
}

interface PaperLine { cell: AgentCell; position: number }

function exactOccurrence(text: string, raw: string): number {
  const word = /[\p{L}\p{M}\p{N}]/u;
  let match = text.indexOf(raw);
  while (match !== -1) {
    const end = match + raw.length;
    const left = text[match - 1] ?? '', right = text[end] ?? '';
    const splitsWord = (word.test(left) && word.test(raw[0]!)) || (word.test(right) && word.test(raw.at(-1)!));
    const splitsNumber = (/\d$/.test(raw) && /^[,.]\d/.test(text.slice(end, end + 2)))
      || (/^\d/.test(raw) && /\d[,.]$/.test(text.slice(Math.max(0, match - 2), match)));
    if (!splitsWord && !splitsNumber) return match;
    match = text.indexOf(raw, match + 1);
  }
  return -1;
}

function quote(proposed: Proposed, paper: AgentPaper, lines: ReadonlyMap<Alias, PaperLine>): Source | null {
  const wanted = searchable(proposed.raw).text;
  if (!wanted || !proposed.at.length || new Set(proposed.at).size !== proposed.at.length) return null;
  const cited: { cell: AgentCell; start: number; end: number }[] = [];
  let source = '';
  let previous: number | null = null;
  for (const alias of proposed.at) {
    const line = lines.get(alias);
    if (line === undefined || line.cell.mark === '▨' || (previous !== null && line.position !== previous + 1)) return null;
    const { cell, position } = line;
    previous = position;
    if (source) source += ' ';
    const start = source.length;
    source += cell.text;
    cited.push({ cell, start, end: source.length });
  }
  const normalized = searchable(source);
  const match = exactOccurrence(normalized.text, wanted);
  if (match === -1) return null;
  const start = normalized.offsets[match]!;
  const end = normalized.offsets[match + wanted.length - 1]! + 1;
  const at: Alias[] = [], doubts = new Set<string>();
  for (const { cell, start: lineStart, end: lineEnd } of cited) {
    if (start >= lineEnd || end <= lineStart) continue;
    at.push(cell.alias);
    const line = paper.words.get(cell.alias);
    if (!line || cell.mark === '?' && line.doubts.length === 0) {
      if (cell.mark === '?') doubts.add('uncertain-reading');
      continue;
    }
    const box = wordBoxForSpan(line, Math.max(0, start - lineStart), Math.min(lineEnd, end) - lineStart);
    for (const doubt of line.doubts) {
      const overWholeLine = doubt.kind === 'cut-off' && line.words.length > 0 && sameBox(doubt.at, line.box);
      if (!overWholeLine && (doubt.at === null || boxesOverlap(box, doubt.at))) doubts.add(doubt.kind);
    }
  }
  return { raw: source.slice(start, end), before: source.slice(0, start), after: source.slice(end), at, doubts: [...doubts] };
}

const emptyCell = (): Proposed => ({ raw: '', at: [] });
const emptySum = (says: string) => ({ says, result: 'unknown' as const, found: '', printed: '' });

export function sumsOf(record: PaperRecord, allFacts: readonly Fact[]): CheckedRecord['sumResults'] {
  const facts = new Map(allFacts.map((fact) => [fact.id, fact]));
  const columns = new Map<string, string[]>();
  for (const table of record.tables) {
    for (const index of table.columns.keys()) {
      const suffix = `.c${index + 1}`;
      columns.set(table.id + suffix, table.rows.map((_, i) => `${table.id}.r${i + 1}${suffix}`));
    }
  }
  return record.sums.map(({ says, plus, minus, equals }) => {
    const printed = facts.get(equals);
    if (printed?.value?.type !== 'number' || plus.length === 0) return emptySum(says);
    const seen = new Set([equals]);
    let found = dec('0'), doubtful = printed.standing === 'doubtful';
    const groups = [{ inputs: plus, negative: false }, { inputs: minus, negative: true }];
    for (const { inputs, negative } of groups) {
      for (const input of inputs) {
        const terms = columns.get(input) ?? [input];
        if (terms.length === 0) return emptySum(says);
        for (const term of terms) {
          const fact = facts.get(term);
          if (seen.has(term) || fact?.value?.type !== 'number' || fact.value.unit !== printed.value.unit) return emptySum(says);
          seen.add(term);
          doubtful ||= fact.standing === 'doubtful';
          const amount = fact.value.value;
          const signed = negative ? (amount.startsWith('-') ? amount.slice(1) : '-' + amount) as Decimal : amount;
          found = add(found, signed);
        }
      }
    }
    const agrees = cmp(found, printed.value.value) === 0;
    const result: SumResult = doubtful ? (agrees ? 'unknown' : 'maybe-differs') : (agrees ? 'holds' : 'differs');
    return result === 'unknown' ? emptySum(says) : { says, result, found, printed: printed.value.value };
  });
}

/** Only locally observed text and locally parsed values can become facts. */
export function checkRecord(proposal: unknown, paper: AgentPaper, today: CivilDate):
  { ok: true; record: CheckedRecord } | { ok: false; why: 'shape' } {
  if (!fits(proposal, contract.records.paper)) return { ok: false, why: 'shape' };
  const proposed = proposal as PaperRecord;
  const lines = new Map(paper.rows.flatMap((row) => row.cells)
    .map((cell) => [cell.alias, { cell, position: paper.positions.get(cell.alias)! }]));
  const facts: Fact[] = [];
  let invented = 0;
  const check = (item: Proposed): Source | null => {
    const source = quote(item, paper, lines);
    if (!source) invented += 1;
    return source;
  };
  const addFact = (id: string, label: string, kind: FieldKind, item: Proposed): Proposed | null => {
    const source = check(item);
    if (!source) return null;
    const { raw, at, before, after, doubts } = source;
    const parsed = parseValue(kind, raw, { order: paper.dateOrder, before, after, today });
    const value = parsed.state === 'known' ? parsed.value : null;
    const issues = [...doubts];
    if (parsed.state === 'known') issues.push(...parsed.doubts);
    if (parsed.state === 'two-readings') issues.push(...parsed.values.map((date) => `date-reading:${date}`));
    if (parsed.state === 'text') issues.push('value-unconfirmed');
    facts.push({ id, label, kind, value, raw, at, from: 'paper', standing: issues.length ? 'doubtful' : 'checked', doubts: issues });
    return { raw, at };
  };
  const title = proposed.title === null ? null : check(proposed.title);
  const issuer = proposed.issuer === null ? null : check(proposed.issuer);

  const counts = new Map<string, number>();
  for (const { id } of [...proposed.fields, ...proposed.tables]) counts.set(id, (counts.get(id) ?? 0) + 1);
  const ids = new Map<string, string>();
  const fieldIds = new Set(proposed.fields.map(({ id }) => id).filter((id) => /^f[1-9]\d*$/.test(id)));
  const tableIds = new Set(proposed.tables.map(({ id }) => id).filter((id) => /^t[1-9]\d*$/.test(id)));
  let fieldNumber = 1, tableNumber = 1;
  const unique = (id: string) => counts.get(id) === 1 && /^[\p{L}\p{M}\p{N}_-]{1,64}$/u.test(id);
  const remap = (id: string) => ids.get(id) ?? '';

  const fields = proposed.fields.flatMap((field) => {
    if (!unique(field.id)) { invented += 1; return []; }
    let id = field.id;
    if (!fieldIds.has(id)) {
      do { id = `f${fieldNumber++}`; } while (fieldIds.has(id));
      fieldIds.add(id);
    }
    const proof = addFact(id, field.label, field.kind, field);
    if (!proof) return [];
    ids.set(field.id, id);
    return [{ ...field, ...proof, id }];
  });
  const tables = proposed.tables.flatMap((table) => {
    if (!unique(table.id) || table.columns.length === 0
        || table.rows.some(({ cells }) => cells.length !== table.columns.length)) { invented += 1; return []; }
    let tableId = table.id;
    if (!tableIds.has(tableId)) {
      do { tableId = `t${tableNumber++}`; } while (tableIds.has(tableId));
      tableIds.add(tableId);
    }
    for (const index of table.columns.keys()) ids.set(`${table.id}.c${index + 1}`, `${tableId}.c${index + 1}`);
    const rows = table.rows.map(({ cells }, row) => ({
      cells: cells.map((cell, index) => {
        const column = table.columns[index]!;
        const suffix = `.r${row + 1}.c${index + 1}`;
        const id = tableId + suffix;
        ids.set(table.id + suffix, id);
        const proof = addFact(id, column.name, column.kind, cell);
        if (proof) return proof;
        facts.push({ id, label: column.name, kind: column.kind, value: null, raw: '', at: [],
          from: 'paper', standing: 'doubtful', doubts: ['unread-cell'] });
        return emptyCell();
      }),
    }));
    return [{ ...table, id: tableId, rows }];
  });

  const record: PaperRecord = {
    ...proposed, fields, tables,
    title: title && { raw: title.raw, at: title.at },
    issuer: issuer && { raw: issuer.raw, at: issuer.at },
    duties: proposed.duties.filter(({ at }) => at.length > 0 && at.every((alias) => {
      const mark = lines.get(alias)?.cell.mark;
      return mark === '' || mark === '?';
    })).map((duty) => ({ ...duty, by: duty.by === null ? null : ids.get(duty.by) ?? null })),
    sums: proposed.sums.map((sum) => ({
      ...sum, plus: sum.plus.map(remap), minus: sum.minus.map(remap), equals: remap(sum.equals),
    })),
    unclear: proposed.unclear.map((item) => ({ ...item, at: item.at.filter((alias) => lines.has(alias)) })),
  };
  return { ok: true, record: { ...record, facts, sumResults: sumsOf(record, facts), invented } };
}

/** Joins independently checked responses and remaps each part's IDs to the combined record. */
export function joinRecords(parts: readonly CheckedRecord[]): CheckedRecord {
  const first = parts[0];
  const record: PaperRecord = {
    schema: 'paper-1', kind: first?.kind ?? '', language: first?.language ?? '',
    title: first?.title ?? null, issuer: first?.issuer ?? null,
    fields: [], tables: [], duties: [], sums: [], unclear: [],
  };
  const facts = new Map<string, Fact>();
  const fieldIds = new Map<string, string>();
  let invented = 0;
  let previousTable: PaperRecord['tables'][number] | undefined;

  for (const part of parts) {
    invented += part.invented;
    const ids = new Map<string, string>();
    for (const field of part.fields) {
      const key = JSON.stringify([field.kind, field.label.trim().toLowerCase(), field.at, searchable(field.raw).text]);
      let id = fieldIds.get(key);
      if (!id) {
        id = `f${record.fields.length + 1}`;
        fieldIds.set(key, id);
        record.fields.push({ ...field, id });
      }
      ids.set(field.id, id);
    }

    let last: PaperRecord['tables'][number] | undefined;
    for (const [index, table] of part.tables.entries()) {
      const continuation = index === 0 && previousTable
        && JSON.stringify(table.columns) === JSON.stringify(previousTable.columns) ? previousTable : undefined;
      const target = continuation ?? { id: `t${record.tables.length + 1}`, columns: table.columns, rows: [] };
      if (!continuation) record.tables.push(target);
      const offset = target.rows.length;
      for (const column of table.columns.keys()) {
        const suffix = `.c${column + 1}`;
        ids.set(table.id + suffix, target.id + suffix);
        for (const row of table.rows.keys()) {
          ids.set(`${table.id}.r${row + 1}${suffix}`, `${target.id}.r${offset + row + 1}${suffix}`);
        }
      }
      target.rows.push(...table.rows);
      last = target;
    }
    previousTable = last;

    for (const fact of part.facts) {
      const id = ids.get(fact.id);
      if (id && !facts.has(id)) facts.set(id, { ...fact, id });
    }
    for (const duty of part.duties) {
      record.duties.push({ ...duty, id: `d${record.duties.length + 1}`, by: duty.by === null ? null : ids.get(duty.by) ?? null });
    }
    for (const sum of part.sums) {
      const remap = (id: string) => ids.get(id) ?? '';
      record.sums.push({ ...sum, plus: sum.plus.map(remap), minus: sum.minus.map(remap), equals: remap(sum.equals) });
    }
    record.unclear.push(...part.unclear);
  }

  const allFacts = [...facts.values()];
  return { ...record, facts: allFacts, sumResults: sumsOf(record, allFacts), invented };
}
