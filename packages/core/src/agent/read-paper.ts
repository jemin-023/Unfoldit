import contract from './contract.json' with { type: 'json' };
import { rowsOf } from './answer.ts';
import { Meter } from './meter.ts';
import { partsOfPaper, type AgentPaper } from './paper.ts';
import { checkRecord, joinRecords, sumsOf } from './record.ts';
import type { AgentTransport } from './transport.ts';
import type { CivilDate } from '../values.ts';
import type { CheckedRecord, StopReason, Usage } from './types.ts';

/** One paper, read once. Every later question starts from it, so the paper is not read and not paid again. */
export interface PaperReading { digest: string; record: CheckedRecord; unread: number }
export type ReadResult = { ok: true; reading: PaperReading; usage: Usage } | { ok: false; why: StopReason; usage: Usage };

export interface ReadInput {
  paper: AgentPaper;
  today: CivilDate;
  signal: AbortSignal;
  /** Parts that were read before the network dropped. They are not read again. Kept by the caller, for this paper only. */
  parts?: Map<string, CheckedRecord>;
}

const REPAIR = 'Return a paper record with exact quotes and the supplied line aliases.';
const LABELS_AT_ONCE = 12;
export const CONFIRMED = 0.8;

export async function readPaper({ paper, today, signal, parts = new Map() }: ReadInput, transport: AgentTransport, meter = new Meter(signal)): Promise<ReadResult> {
  const no = (why: StopReason): ReadResult => ({ ok: false, why, usage: meter.usage });
  const batches = partsOfPaper(paper);
  const records: CheckedRecord[] = [];
  let unread = paper.unread;
  for (let i = 0; i < batches.length; i += 1) {
    const part = batches[i]!;
    const first = part.rows[0]?.cells[0]?.alias;
    if (first === undefined) continue;
    const key = `${paper.digest}:${first}:${part.rows.length}`;
    const before = parts.get(key);
    if (before) { records.push(before); continue; }
    let read = false;
    for (let attempt = 0; attempt <= contract.limits.reader.repairs; attempt += 1) {
      const stopped = meter.stop();
      if (stopped) return no(stopped);
      const response = await transport.turn({ role: 'reader', rows: part.rows, part: i + 1, parts: batches.length, repair: attempt ? REPAIR : null }, []);
      if ('failed' in response) return no(response.failed);
      meter.add(response.usage);
      const after = meter.stop();
      if (after) return no(after);
      if (response.reply.kind === 'too-long' && part.rows.length > 1 && batches.length < 80) {
        batches.splice(i, 1, ...partsOfPaper(part, Math.ceil(part.rows.length / 2)));
        i -= 1;
        read = true;
        break;
      }
      if (response.reply.kind !== 'record') continue;
      const checked = checkRecord(response.reply.record, part, today);
      if (!checked.ok) continue;
      parts.set(key, checked.record);
      records.push(checked.record);
      read = true;
      break;
    }
    if (!read) unread += part.rows.length;
  }
  if (!records.length) return no('bad-output');

  const record = joinRecords(records);
  const rows = rowsOf(paper);
  // Code has proved that the value stands on its line. Whether the label fits it is a question of meaning, so another model is asked.
  const labelled = record.facts.filter((fact) => fact.standing === 'checked' && fact.value !== null);
  for (let offset = 0; offset < labelled.length; offset += LABELS_AT_ONCE) {
    const stopped = meter.stop();
    if (stopped) return no(stopped);
    const group = labelled.slice(offset, offset + LABELS_AT_ONCE);
    const verdict = await transport.decide('label-fits', group.map((fact) => ({
      sentence: fact.label + ': ' + fact.raw, evidence: [...new Set(fact.at.map((alias) => rows.get(alias) ?? ''))].join('\n'),
    })));
    if ('failed' in verdict) return no(verdict.failed);
    meter.add(verdict.usage);
    group.forEach((fact, index) => {
      if ((verdict.values[index] ?? 0) < CONFIRMED) {
        fact.standing = 'doubtful';
        fact.doubts.push('label-unconfirmed');
      }
    });
  }
  // With a hidden or unread line a missing part is as likely as a wrong total, and a paper must not be blamed for that.
  record.sumResults = sumsOf(record, record.facts).map((sum) => sum.result === 'differs' && (unread > 0 || record.invented > 0) ? { ...sum, result: 'maybe-differs' as const } : sum);
  return { ok: true, reading: { digest: paper.digest, record, unread }, usage: meter.usage };
}
