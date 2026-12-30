/**
 * The signed text over the whole list of updates. It says how many there are, gives a digest over all of them in order, and runs out.
 * So an update that was changed, left out, moved or taken back is noticed, and so is an old list that is sent again.
 */
import type { FeedEvent } from './feed.ts';

/** True only when this key is one the app trusts and the signature belongs to exactly this text. */
export type Verify = (key: string, text: string, signature: string) => Promise<boolean>;
export type Hash = (text: string) => Promise<string>;
export type ManifestProblem = 'signature' | 'schema' | 'other-bundle' | 'expired' | 'rollback' | 'chain';
/** `first`: the oldest update that is still offered. `base`: the digest over everything before it. In a list of schema 1 nothing was ever taken away. */
export interface Manifest { bundle: string; seq: number; first: number; base: string; chain: string; directory: string; made: string; expires: string; revokedKeys: string[] }

export const CHAIN_START = '0'.repeat(64);
const FIELDS = ['id', 'seq', 'bundle', 'type', 'source', 'release', 'revision', 'scope', 'retrieved', 'simulated', 'bytes', 'digest'] as const;
export const eventLine = (e: FeedEvent): string => FIELDS.map((f) => String(e[f])).join('\t');
export async function chainOf(events: readonly FeedEvent[], hash: Hash, from: string = CHAIN_START): Promise<string> {
  let at = from;
  for (const e of events) at = await hash(`${at}\n${eventLine(e)}`);
  return at;
}

const HEX = /^[0-9a-f]{64}$/, TIME = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/, KEY = /^k\d{1,4}$/;
export const isTime = (x: unknown): x is string => typeof x === 'string' && TIME.test(x) && !Number.isNaN(Date.parse(x));
export function record(text: unknown, names: readonly string[]): Record<string, unknown> | null {
  let x: unknown = text;
  if (typeof text === 'string') try { x = JSON.parse(text) as unknown; } catch { return null; }
  return typeof x === 'object' && x !== null && !Array.isArray(x) && Object.keys(x).length === names.length && names.every((n) => Object.hasOwn(x, n)) ? (x as Record<string, unknown>) : null;
}
function readManifest(text: string): Manifest | null {
  const names = ['schema', 'bundle', 'seq', 'chain', 'directory', 'made', 'expires', 'revokedKeys'], old = record(text, names), m = old ?? record(text, [...names, 'first', 'base']);
  const { first, base } = old ? { first: 1, base: CHAIN_START } : (m ?? {});
  return m && m['schema'] === (old ? 1 : 2) && typeof m['bundle'] === 'string' && typeof m['seq'] === 'number' && Number.isSafeInteger(m['seq']) && m['seq'] >= 0 && typeof first === 'number' && Number.isSafeInteger(first) && first >= 1 && first <= m['seq'] + 1 && (first > 1 || base === CHAIN_START) && [m['chain'], m['directory'], base].every((h) => typeof h === 'string' && HEX.test(h))
    && isTime(m['made']) && isTime(m['expires']) && Array.isArray(m['revokedKeys']) && m['revokedKeys'].every((k) => typeof k === 'string' && KEY.test(k)) ? ({ ...m, first, base } as unknown as Manifest) : null;
}

/** `at` is the number of the last update this phone holds. `revoked` holds every key that an earlier, trusted manifest withdrew. */
export async function checkManifest(i: { body: string; bundle: string; at: number; now: string; revoked: readonly string[]; verify: Verify }): Promise<{ ok: true; manifest: Manifest } | { ok: false; problem: ManifestProblem }> {
  const no = (problem: ManifestProblem) => ({ ok: false as const, problem }), b = record(i.body, ['text', 'signature', 'key']);
  if (!b || typeof b['text'] !== 'string' || typeof b['signature'] !== 'string' || typeof b['key'] !== 'string') return no('schema');
  // The text is looked at only after the signature was found right.
  if (!KEY.test(b['key']) || i.revoked.includes(b['key']) || !(await i.verify(b['key'], b['text'], b['signature']))) return no('signature');
  const m = readManifest(b['text']);
  if (!m || m.revokedKeys.includes(b['key'])) return no('schema');
  if (m.bundle !== i.bundle) return no('other-bundle');
  if (Date.parse(m.expires) <= Date.parse(i.now)) return no('expired');
  return m.seq < i.at ? no('rollback') : { ok: true, manifest: m };
}
