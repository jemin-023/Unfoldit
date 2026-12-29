import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

export type Origin = 'downloaded' | 'archived' | 'seeded';
export interface SourceRecord {
  id: string; title: string; url: string; origin: Origin; fetchedAt: string; file: string; bytes: number; sha256: string;
}
export interface NationalComparison {
  applicability: 'unresolved';
  selectedAmount: null;
  withdrawalDate: string;
  conditionalAlternatives: { percent: number; status: 'conditional' }[];
  basis: string;
}

const root = new URL('../', import.meta.url);
export const readJson = (path: string): unknown => JSON.parse(readFileSync(new URL(path, root), 'utf8'));

export function checkSource(r: SourceRecord): string[] {
  const errors: string[] = [];
  if (!['downloaded', 'archived', 'seeded'].includes(r.origin)) errors.push(`${r.id}: unknown origin`);
  if (!/^https:\/\//.test(r.url)) errors.push(`${r.id}: address missing`);
  if (Number.isNaN(Date.parse(r.fetchedAt))) errors.push(`${r.id}: fetch date missing`);
  const body = readFileSync(new URL(r.file, root));
  if (body.length !== r.bytes) errors.push(`${r.id}: size changed`);
  if (createHash('sha256').update(body).digest('hex') !== r.sha256) errors.push(`${r.id}: contents changed`);
  return errors;
}

/** The historical 80% and 90% may be kept as alternatives. Nobody may turn one into an entitlement. */
export function checkNationalComparison(value: unknown): string[] {
  const n = value as Record<string, unknown>;
  const errors: string[] = [];
  const allowed = ['applicability', 'selectedAmount', 'withdrawalDate', 'conditionalAlternatives', 'basis'];
  for (const key of Object.keys(n)) if (!allowed.includes(key)) errors.push(`field ${key} is not allowed`);
  if (n['applicability'] !== 'unresolved') errors.push('applicability must stay unresolved');
  if (n['selectedAmount'] !== null) errors.push('no amount may be selected');
  const alternatives = n['conditionalAlternatives'] as NationalComparison['conditionalAlternatives'];
  if (!Array.isArray(alternatives) || alternatives.some((a) => a.status !== 'conditional')) errors.push('alternatives must be marked conditional');
  return errors;
}
