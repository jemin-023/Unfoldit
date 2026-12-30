import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { FIELDS, PARTS, PROTOCOL, STUDIES, STUDY_IDS, amend, digestOf, lockId, lockProblems, resultProblems, type Lock } from '../src/index.ts';

const root = join(import.meta.dirname, '../../..'), read = (p: string) => readFileSync(join(root, p), 'utf8').replaceAll('\r\n', '\n');
const plan = read('docs/DEVELOPMENT_PLAN.md'), chapter = read('UnfoldIt_Final/Specification/17_Evaluation.md');
test('every size and threshold is the one of the plan or of chapter 17', () => {
  const s = PROTOCOL.studies, has = (text: string, ...words: string[]) => { for (const w of words) assert.ok(text.includes(w), w); };
  has(plan, '24 fresh papers × 6 configurations × 3 repeats = 432 runs'); const l = s.linking.size; assert.deepEqual([l.papers, l.configurations, l.repeats, l.papers * l.configurations * l.repeats], [24, 6, 3, l.runs]); assert.equal(s.linking.configurations.length, 6);
  has(plan, '120 families, 30 in each of four types: 40 for development, 80 unseen', 'two independent graders'); const w = s['whole-case'].size; assert.deepEqual([w.families, w.types.length * w.eachType, w.development + w.unseen, w.unseenEachType * w.types.length, w.graders], [120, 120, 120, 80, 2]);
  has(plan, 'at least 10 points better whole-case success than the best alternative, or 20% less median active time with no drop in success'); assert.deepEqual(STUDIES['whole-case'].bars.map((b) => b.least), [10, 20]);
  has(plan, '30 new notices × 2 applicants = 60 pairs'); const m = s['missing-information'].size; assert.equal(m.notices * m.applicants, m.pairs);
  has(plan, '40 cases, 20 bounded: keep at least 18, invent at most 2'); assert.deepEqual([s.scope.size.cases, s.scope.size.bounded, STUDIES.scope.bars[0]!.least, STUDIES.scope.bars[1]!.most], [40, 20, 18, 2]);
  has(plan, '24 chains, 8 links removed, 3 seeds: zero false certainty, resolve at least 65% of intact chains'); const c = s['broken-chains'].size; assert.deepEqual([c.chains, c.removed, c.seeds.length, c.runs, STUDIES['broken-chains'].bars[0]!.most, STUDIES['broken-chains'].bars[1]!.leastPercent], [24, 8, 3, 72, 0, 65]);
  has(plan, '30 real, 30 edited, 30 unseen: accept at least 40% of known, 95% correct when accepted, at most 1 unseen accepted'); assert.deepEqual([...Object.values(s.photos.size), ...STUDIES.photos.bars.map((b) => b.leastPercent ?? b.most)], [30, 30, 30, 40, 95, 1]);
  has(plan, '20 changes plus revocation and unknown effects: zero stale or duplicate actions'); assert.deepEqual([s.approvals.size.changes, ...STUDIES.approvals.bars.map((b) => b.most)], [20, 0, 0]);
  has(plan, 'One week, matched idle and active, on low, middle and high memory phones'); assert.deepEqual([s.devices.size.days, s.devices.size.memory.length, s.devices.size.traces], [7, 3, ['idle', 'active']]);
  has(plan, 'people repeat the answer, group, open condition and next step, scored per language'); has(chapter, 'A reader that declines everything fails', 'Identifiers alone'.toLowerCase());
  has(plan, 'The community photo study runs only if that feature is pursued'); assert.ok(PROTOCOL.deferred['community-photos']);
});
test('a study without a threshold says so, and none is invented', () => {
  for (const id of STUDY_IDS) { const s = STUDIES[id]; assert.ok(s.bars.length || s.noBar, id); for (const b of s.bars) assert.equal([b.least, b.most, b.leastPercent].filter((x) => x !== undefined).length, 1, `${id} ${b.id}`); }
  assert.deepEqual(STUDY_IDS.filter((id) => !STUDIES[id].bars.length), ['linking', 'missing-information', 'devices', 'voice']);
});
test('the lock holds: these are the rules from before the data', () => {
  const lock = JSON.parse(read('packages/evaluation/lock.json')) as Lock, folder = (p: string) => readdirSync(join(root, p), { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name).slice(root.length + 1).replaceAll('\\', '/'));
  const must = [...folder('packages/evaluation/protocol'), ...folder('packages/evaluation/src')].sort();
  assert.deepEqual(lockProblems(lock, must, (p) => { try { return read(p); } catch { return null; } }), [], 'write an amendment with its reason: node scripts/evaluate.ts amend');
  const results = readdirSync(join(root, 'packages/evaluation/results')).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(read(`packages/evaluation/results/${f}`)) as { study: 'linking'; on: string; lock: string });
  assert.deepEqual(resultProblems(lock, results), []);
});
test('a changed letter breaks a lock, line endings do not, and an amendment needs its reason', () => {
  const files: Record<string, string> = { a: 'at most 2\n', b: 'x' }, digests = (f: Record<string, string>) => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, digestOf(v)]));
  const lock: Lock = { schema: 1, lockedOn: '2026-12-31', files: digests(files), amendments: [] }, look = (f: Record<string, string>) => lockProblems(lock, Object.keys(f), (p) => f[p] ?? null);
  assert.deepEqual(look(files), []); assert.deepEqual(look({ ...files, a: 'at most 2\r\n' }), []);
  assert.deepEqual(look({ ...files, a: 'at most 3\n' }), ['a: changed after the lock']); assert.deepEqual(look({ a: files['a']! }), ['b: gone']); assert.deepEqual(look({ ...files, c: 'new' }), ['c: not in the lock']);
  const next = digests({ ...files, a: 'at most 3\n' }), why = 'The owner set the number of listeners before the first one.';
  assert.throws(() => amend(lock, next, { on: '2027-01-02', why: 'typo', studies: ['voice'] }, []), /reason/); assert.throws(() => amend(lock, next, { on: '2027-01-02', why, studies: [] }, []), /names the studies/); assert.throws(() => amend(lock, lock.files, { on: '2027-01-02', why, studies: ['voice'] }, []), /nothing/);
  assert.throws(() => amend(lock, next, { on: '2027-01-02', why, studies: ['voice', 'scope'] }, [{ study: 'scope', on: '2027-01-01', lock: lockId(lock.files) }]), /already has a result: scope/);
  const amended = amend(lock, next, { on: '2027-01-02', why, studies: ['voice'] }, []);
  assert.deepEqual(resultProblems(amended, [{ study: 'scope', on: '2027-01-01', lock: lockId(lock.files) }]), []);
  assert.deepEqual(resultProblems(amended, [{ study: 'voice', on: '2027-01-01', lock: lockId(lock.files) }]), ['voice: its rules changed after its result']);
  assert.deepEqual(resultProblems(amended, [{ study: 'voice', on: '2027-01-03', lock: lockId(next) }]), []); assert.equal(resultProblems(amended, [{ study: 'voice', on: '', lock: 'x' }]).length, 1);
});
test('the guides explain every study, every field of a sheet and every part of a grade', () => {
  const runner = read('packages/evaluation/protocol/materials/running-a-study.md'), graders = read('packages/evaluation/protocol/materials/graders.md');
  for (const id of STUDY_IDS) { assert.ok(runner.includes(`## ${STUDIES[id].title}\n`), id); for (const [kind, fields] of Object.entries(FIELDS[id])) for (const f of Object.keys(fields)) assert.ok(new RegExp(`\`${f}\``).test(runner), `${id} ${kind} ${f}`); }
  for (const p of PARTS) assert.ok(graders.includes(`\`${p}\``), p); for (const h of STUDIES['whole-case'].stops) assert.ok(runner.includes(`\`${h}\``), h);
});
