import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { publicStatus, recordId, statusUrl, type DirectorySource, type PublicStatus, type StatusEvent } from '../src/index.ts';
import { readJson } from '../../fixtures/src/index.ts';

const hash = async (t: string) => createHash('sha256').update(t).digest('hex');
interface Case { name: string; source: Pick<DirectorySource, 'state' | 'lastSuccess' | 'lastFailure'>; version: string; events: StatusEvent[]; expires: string; now: string; complete: boolean; want: Partial<PublicStatus> }
const { ids, cases } = readJson('records/status-cases.json') as { ids: { source: string; version: string; id: string }[]; cases: Case[] };

test('the number of a record is the same here and on the server', async () => { for (const i of ids) assert.equal(await recordId(i.source, i.version, hash), i.id); assert.equal(new Set(ids.map((i) => i.id)).size, ids.length); });
for (const c of cases) test(`status: ${c.name}`, () => {
  const s = publicStatus(c);
  assert.deepEqual({ standing: s.standing, check: s.check, affected: s.affected, changedOn: s.changedOn }, c.want);
  assert.deepEqual([s.version, s.lastSuccess, s.validUntil, s.complete], [c.version, c.source.lastSuccess, c.expires, c.complete]);
});
test('an address is only made for a real https name, and holds nothing else', () => {
  const id = ids[0]!.id;
  assert.equal(statusUrl('https://status.example.org', id), `https://status.example.org/s/${id}`);
  for (const bad of ['', 'http://status.example.org', 'http://127.0.0.1:8765', 'https://127.0.0.1', 'https://localhost', 'https://status.example.org/', 'https://status.example.org/x', 'https://a@b.example', 'https://status.example.org:8443', 'https://status.example.org?x=1', 'javascript:alert(1)']) assert.equal(statusUrl(bad, id), null, bad);
  for (const bad of ['', 'abc', `${id}a`, id.toUpperCase(), '../../etc/passwd/aaaa']) assert.equal(statusUrl('https://status.example.org', bad), null, bad);
});
