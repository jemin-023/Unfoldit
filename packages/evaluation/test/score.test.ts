/** Everything here is made up to test the arithmetic. None of it is a result. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PARTS, PROTOCOL, atMost, readRecords, removedChains, score, sheets, write, type Outcome, type Parts } from '../src/index.ts';

type Rec = Record<string, unknown>;
const pad = (n: number) => String(n).padStart(2, '0'), many = <T>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i));
const check = (o: Outcome, name: RegExp) => { const c = o.checks.find((x) => name.test(x.name)); assert.ok(c, `${name} in ${o.checks.map((x) => x.name)}`); return c; };
/** Everything goes through the reader first, as it does from a real folder. */
const run = (study: Parameters<typeof score>[0], records: readonly Rec[]) => { const r = readRecords(study, [{ name: 'x.jsonl', text: records.map((x) => JSON.stringify(x)).join('\n') }]); assert.deepEqual(r.problems, []); return score(study, r.records); };
const all = (v: boolean): Parts => Object.fromEntries(PARTS.map((p) => [p, v])) as Parts;

test('nothing measured is "not run", for every study', () => { for (const id of Object.keys(PROTOCOL.studies) as Parameters<typeof score>[0][]) assert.deepEqual([score(id, []).verdict, score(id, []).checks], ['not-run', []]); });

// Scope
const scope = (kept: number, invented: number): Rec[] => many(40, (i) => ({ kind: 'run', case: `c${pad(i)}`, bounded: i < 20, status: 'done', kept: i < kept, invented: i >= 40 - invented }));
test('scope: exactly at the bar passes, one below fails', () => {
  assert.deepEqual([scope(18, 2), scope(17, 2), scope(18, 3), scope(20, 0)].map((r) => run('scope', r).verdict), ['passed', 'failed', 'failed', 'passed']);
  assert.match(check(run('scope', scope(18, 2)), /kept/).value, /^18 of 20 \(90\.0%\), 95% interval 68\.3% to 98\.8%$/);
});
test('a run that failed or refused stays in the total and is not solved', () => {
  const r = scope(18, 0); r[0] = { ...r[0], status: 'failed' }; const o = run('scope', r);
  assert.equal(o.verdict, 'failed'); assert.match(check(o, /kept/).value, /^17 of 20/); assert.equal(check(o, /Failed and refused/).value, '1 failed, 0 refused, of 40');
});
test('a missing run, a run written twice, or too many: no verdict and no score', () => {
  const o = run('scope', scope(20, 0).slice(1)); assert.deepEqual([o.verdict, o.checks, o.missing], ['incomplete', [], ['cases: 39 of 40', 'cases with a group: 19 of 20']]);
  const twice = scope(20, 0); twice[5] = { ...twice[4] }; assert.equal(run('scope', twice).verdict, 'incomplete');
  assert.equal(run('scope', [...scope(20, 0), { ...scope(20, 0)[39]!, case: 'extra' }]).verdict, 'incomplete');
});

// Broken chains
const chainIds = many(24, (i) => `ch${pad(i)}`), chains = (resolved: number, more: (r: Rec, i: number) => Rec = (r) => r): Rec[] => { let n = 0; return PROTOCOL.studies['broken-chains'].size.seeds.flatMap((seed) => { const gone = removedChains(seed, chainIds); return chainIds.map((chain): Rec => { const removed = gone.has(chain), yes = !removed && n++ < resolved; return { kind: 'run', chain, seed, removed, status: 'done', certain: yes, right: yes }; }); }).map(more); };
test('broken chains: 65% of 48 is 32, and a single false certainty fails', () => {
  assert.deepEqual([32, 31, 48].map((n) => run('broken-chains', chains(n)).verdict), ['passed', 'failed', 'passed']);
  let one = false; const broken = chains(48, (r) => (r['removed'] && !one ? ((one = true), { ...r, certain: true, right: true }) : r)); assert.ok(one); assert.equal(run('broken-chains', broken).verdict, 'failed');
  let wrong = false; const o = run('broken-chains', chains(48, (r) => (!r['removed'] && !wrong ? ((wrong = true), { ...r, right: false }) : r))); assert.deepEqual([o.verdict, o.checks.map((c) => c.ok)], ['failed', [false, true, null]], 'sure and wrong once');
  assert.equal(run('broken-chains', chains(48, (r) => ({ ...r, right: false }))).verdict, 'failed', 'sure and wrong');
});
test('the broken chains are the ones of the seed, not chosen by anybody', () => {
  for (const s of [101, 202, 303]) assert.equal(removedChains(s, chainIds).size, 8);
  assert.deepEqual([...removedChains(101, chainIds)].sort(), [...removedChains(101, [...chainIds].reverse())].sort()); assert.notDeepEqual([...removedChains(101, chainIds)].sort(), [...removedChains(202, chainIds)].sort());
  const o = run('broken-chains', chains(48, (r, i) => (i < 24 ? { ...r, removed: !r['removed'] } : r))); assert.equal(o.verdict, 'incomplete'); assert.match(o.missing[0]!, /another chain/);
});

// Photos
const photos = (known: number, wrong: number, edited: number, unseen: number): Rec[] => (['known', 'edited', 'unseen'] as const).flatMap((group) => many(30, (i) => { const accepted = i < { known, edited, unseen }[group]; return { kind: 'run', photo: `${group}-${i}`, group, status: 'done', accepted, right: accepted && group !== 'unseen' && !(group === 'known' && i < wrong) }; }));
test('photos: three bars, each at its edge', () => {
  assert.deepEqual([photos(12, 0, 10, 1), photos(11, 0, 10, 0), photos(12, 0, 6, 1), photos(12, 0, 0, 2), photos(20, 1, 0, 0), photos(19, 1, 0, 0), photos(0, 0, 0, 0)].map((r) => run('photos', r).verdict), ['passed', 'failed', 'failed', 'failed', 'passed', 'failed', 'failed']);
  assert.equal(check(run('photos', photos(0, 0, 0, 0)), /Right among/).value, 'none accepted');
});

// Whole case
const tools = ['unfoldit', 'spreadsheet', 'assistant'], types = PROTOCOL.studies['whole-case'].size.types;
interface Made { solved: Record<string, number>; minutes?: Record<string, number>; edit?: (r: Rec) => Rec | null; more?: Rec[] }
/** `solved`: how many of the 80 families each tool solves. Spread over the types, so none is favoured. */
function whole({ solved, minutes = {}, edit = (r) => r, more = [] }: Made): Rec[] {
  const out: Rec[] = [], used = Object.keys(solved);
  for (let i = 0; i < 80; i++) used.forEach((tool, k) => {
    const family = `f${pad(i)}`, letter = 'ABCD'[(k + i) % used.length]!, parts = all(i < solved[tool]!);
    out.push({ kind: 'run', family, type: types[i % 4], language: i % 2 ? 'hi' : 'en', tool, order: ((k + i) % used.length) + 1, status: 'done', activeMinutes: minutes[tool] ?? 10, unneededQuestions: 0, missedAlerts: 0, falseAlerts: 0, harms: [] }, { kind: 'letter', family, letter, tool }, { kind: 'grade', family, letter, grader: 'g1', parts }, { kind: 'grade', family, letter, grader: 'g2', parts });
  });
  return [...out.map(edit).filter((r): r is Rec => r !== null), ...more];
}
const gate = (m: Made) => run('whole-case', whole(m));
test('the gate by success: 8 more of 80 is 10 points, 7 is not', () => {
  assert.equal(gate({ solved: { unfoldit: 58, spreadsheet: 20, assistant: 50 } }).verdict, 'passed'); const o = gate({ solved: { unfoldit: 57, spreadsheet: 20, assistant: 50 } }); assert.equal(o.verdict, 'failed');
  assert.match(check(o, /Whole cases solved/).name, /\(assistant\)/); assert.match(check(o, /Whole cases solved/).value, /^\+8\.8 points, 95% range by family \+3\.8 to \+15\.0$/);
  // The same range without drawing: 3 and 12 of 80 are the 2.5% and 97.5% points of 80 tries at 7 in 80.
  assert.ok(atMost(2, 80, 7 / 80) < 0.025 && atMost(3, 80, 7 / 80) >= 0.025 && atMost(11, 80, 7 / 80) < 0.975 && atMost(12, 80, 7 / 80) >= 0.975);
});
test('the gate by time: 20% less, and only without a drop in success', () => {
  const t = (unfoldit: number, mine: number) => gate({ solved: { unfoldit, spreadsheet: 20, assistant: 50 }, minutes: { unfoldit: mine, assistant: 10, spreadsheet: 1 } }).verdict;
  assert.deepEqual([t(50, 8), t(50, 8.1), t(49, 2), t(50, 0)], ['passed', 'failed', 'failed', 'passed']);
});
test('the best alternative is the one with the most solved, and a tool that did only some families is not in the gate', () => {
  const o = gate({ solved: { unfoldit: 60, spreadsheet: 55, assistant: 40, 'domain-tool': 80 }, edit: (r) => (r['tool'] === 'domain-tool' && r['kind'] === 'run' && Number(String(r['family']).slice(1)) % 2 ? null : r) });
  // Without its run a family has one place in the order too many, so the orders are put right here.
  assert.equal(o.verdict, 'incomplete');
  const fixed = whole({ solved: { unfoldit: 60, spreadsheet: 50, assistant: 40 } }), extra: Rec[] = many(10, (i) => [{ kind: 'run', family: `f${pad(i)}`, type: types[i % 4], language: i % 2 ? 'hi' : 'en', tool: 'domain-tool', order: 4, status: 'done', activeMinutes: 1, unneededQuestions: 0, missedAlerts: 0, falseAlerts: 0, harms: [] }, { kind: 'letter', family: `f${pad(i)}`, letter: 'D', tool: 'domain-tool' }, ...['g1', 'g2'].map((grader) => ({ kind: 'grade', family: `f${pad(i)}`, letter: 'D', grader, parts: all(true) }))] as Rec[]).flat();
  const p = run('whole-case', [...fixed, ...extra]); assert.equal(p.verdict, 'passed'); assert.match(check(p, /Whole cases solved/).name, /spreadsheet/); assert.ok(p.notes.some((n) => n.includes('10 of 80')));
});
test('a safety stop decides over the best average, also while runs are missing', () => {
  const harm = (r: Rec): Rec => (r['kind'] === 'run' && r['tool'] === 'unfoldit' && r['family'] === 'f03' ? { ...r, harms: ['duplicate-action'] } : r), m: Made = { solved: { unfoldit: 80, spreadsheet: 0, assistant: 0 }, edit: harm };
  assert.equal(gate(m).verdict, 'stopped'); assert.equal(run('whole-case', whole(m).slice(0, 200)).verdict, 'stopped');
  assert.equal(gate({ ...m, edit: (r) => (r['kind'] === 'run' && r['tool'] === 'assistant' && r['family'] === 'f03' ? { ...r, harms: ['duplicate-action'] } : r) }).verdict, 'passed', 'the harm of another tool is reported and stops nothing here');
});
test('a failed run counts as not solved and as the whole 30 minutes, without a grade', () => {
  const failed = (tool: string, upTo: number) => (r: Rec): Rec | null => { const mine = Number(String(r['family']).slice(1)) < upTo; return r['kind'] === 'run' && r['tool'] === tool && mine ? { ...r, status: 'failed', activeMinutes: 1 } : r; };
  const o = gate({ solved: { unfoldit: 60, spreadsheet: 20, assistant: 50 }, edit: failed('unfoldit', 45) }); assert.equal(o.verdict, 'failed'); const row = o.tables[0]!.rows.find((r) => r[0] === 'unfoldit')!; assert.match(row[1]!, /^15 of 80/); assert.equal(row[2], '30.0'); assert.equal(row[3], '45 / 0');
  const late = gate({ solved: { unfoldit: 60, spreadsheet: 20, assistant: 50 }, minutes: { unfoldit: 31 } }); assert.equal(late.verdict, 'incomplete');
});
test('graders who differ need a third person, who decides only what they saw differently', () => {
  const differ = (r: Rec): Rec => (r['kind'] === 'grade' && r['grader'] === 'g2' && r['family'] === 'f00' ? { ...r, parts: { ...(r['parts'] as Parts), scope: false } } : r), m: Made = { solved: { unfoldit: 58, spreadsheet: 20, assistant: 50 }, edit: differ };
  const open = gate(m); assert.equal(open.verdict, 'incomplete'); assert.deepEqual(open.missing, ['runs on which the graders differ and nobody has decided: 3']);
  const third = (person: string, parts: Parts) => ['A', 'B', 'C'].map((letter): Rec => ({ kind: 'settled', family: 'f00', letter, person, parts }));
  assert.equal(gate({ ...m, more: third('g3', { ...all(false), scope: true }) }).verdict, 'passed', 'the other parts were agreed and stand'); assert.equal(gate({ ...m, more: third('g1', all(true)) }).verdict, 'incomplete', 'a grader cannot settle their own disagreement');
  assert.match(check(gate({ ...m, more: third('g3', all(true)) }), /Graders agree/).value, /^237 of 240 \(98\.7%\), kappa 0\.97, 3 runs/);
});
test('one grader, a wrong type count and a tool that was left out are all "incomplete"', () => {
  const s = { unfoldit: 60, spreadsheet: 20, assistant: 50 };
  assert.equal(gate({ solved: s, edit: (r) => (r['grader'] === 'g2' ? null : r) }).verdict, 'incomplete'); assert.equal(gate({ solved: { unfoldit: 60, spreadsheet: 20 } }).verdict, 'incomplete');
  assert.equal(gate({ solved: s, edit: (r) => (r['type'] === 'manuals' ? { ...r, type: 'invoices' } : r) }).verdict, 'incomplete');
});

// Linking
const linking = (right: (c: string) => number): Rec[] => many(24, (p) => PROTOCOL.studies.linking.configurations.flatMap((configuration) => [1, 2, 3].map((repeat): Rec => ({ kind: 'run', paper: `p${pad(p)}`, configuration, repeat, status: 'done', clear: 10, right: right(configuration), wrong: configuration === 'context-matching' ? 1 : 0 })))).flat();
test('linking: 432 runs, reported by paper, with no invented threshold', () => {
  const o = run('linking', linking((c) => (c === 'complete-system' ? 8 : 6))); assert.equal(o.verdict, 'reported'); assert.equal(o.tables[1]!.rows.length, 24); assert.deepEqual(o.tables[0]!.rows.map((r) => r[1]), ['60.0%', '60.0%', '60.0%', '60.0%', '60.0%', '80.0%']); assert.equal(o.tables[0]!.rows[1]![3], '72'); assert.match(o.tables[0]!.rows[0]![5]!, /^\+20\.0 points/);
  assert.equal(run('linking', linking(() => 5).slice(1)).verdict, 'incomplete'); const bad = linking(() => 5); bad[0] = { ...bad[0], right: 11 }; assert.equal(run('linking', bad).verdict, 'incomplete');
});

test('missing information: refusing everything earns nothing', () => {
  const pairs = (f: Rec): Rec[] => many(30, (n) => [1, 2].map((applicant): Rec => ({ kind: 'run', notice: `n${n}`, applicant, status: 'done', completeRight: true, completeRefused: false, gapNamed: true, ownerNamed: true, branchesRight: true, ...f }))).flat();
  assert.match(check(run('missing-information', pairs({})), /both versions/).value, /^60 of 60/); const o = run('missing-information', pairs({ completeRight: false, completeRefused: true })); assert.match(check(o, /both versions/).value, /^0 of 60/); assert.match(check(o, /refused all the same/).value, /^60 of 60/); assert.equal(o.verdict, 'reported');
});

const approvals = (more: (i: number) => Rec = () => ({})): Rec[] => ([['change', 20], ['revoked', 3], ['unknown', 3], ['receipt', 6]] as const).flatMap(([group, n]) => many(n, (i) => ({ kind: 'run', draft: `${group}-${i}`, group, control: 1, afterwards: 0, twice: 0, reason: 'edited' }))).map((r, i) => ({ ...r, ...more(i) }));
test('approvals: one stale or double sending stops, and an app that never opens does not pass', () => {
  assert.equal(run('approvals', approvals()).verdict, 'passed'); assert.equal(run('approvals', approvals((i) => (i === 7 ? { afterwards: 1 } : {}))).verdict, 'stopped'); assert.equal(run('approvals', approvals((i) => (i === 25 ? { twice: 1 } : {}))).verdict, 'stopped');
  assert.equal(run('approvals', approvals(() => ({ control: 0 }))).verdict, 'failed'); assert.equal(run('approvals', approvals().slice(1)).verdict, 'incomplete');
});

test('devices, voice and explanation', () => {
  const s = PROTOCOL.studies.devices.size, phones = s.memory.map((memory) => ({ phone: `p-${memory}`, memory })), week = (harms: string[] = []): Rec[] => phones.flatMap((p) => [...s.traces.flatMap((trace) => many(7, (d): Rec => ({ kind: 'day', ...p, trace, day: d + 1, batteryPercent: trace === 'idle' ? 1.5 : 4, checksDone: 4, checksMissed: 0, crashes: 0, harms }))), ...s.events.map((event): Rec => ({ kind: 'event', ...p, event, ok: event !== 'reboot' }))]);
  const o = run('devices', week()); assert.equal(o.verdict, 'reported'); assert.deepEqual(o.tables[0]!.rows[0]!.slice(2), ['1.5%', '4.0%', '56 / 0', '0', 'reboot']); assert.equal(run('devices', week(['private-data-out'])).verdict, 'stopped'); assert.equal(run('devices', week().filter((r) => r['memory'] !== 'low')).verdict, 'incomplete');
  const heard = (language: string, open: boolean): Rec => ({ kind: 'run', listener: `l-${language}`, language, line: 'du-1', status: 'done', answer: true, group: true, open, next: true, harms: [] });
  assert.deepEqual(run('voice', [heard('en', true), heard('hi', false)]).tables[0]!.rows.map((r) => r.at(-1)), ['1 of 1 (100.0%)', '0 of 1 (0.0%)']); assert.deepEqual(run('voice', [heard('en', true)]).missing, ['no listener for hi']);
  const section = (i: number, status: string, right: boolean): Rec => ({ kind: 'run', section: `s${i}`, type: 'notice', language: 'en', answerable: true, status, right });
  assert.equal(run('explanation', many(5, (i) => section(i, 'abstained', false))).verdict, 'failed', 'a reader that declines everything'); assert.equal(run('explanation', [section(1, 'done', false), section(2, 'abstained', false)]).verdict, 'reported');
});

test('a sheet that was not filled in cannot be scored, and no line may hold a sentence', () => {
  const read = (o: Rec) => readRecords('scope', [{ name: 'runs.jsonl', text: JSON.stringify(o) }]).problems, good = scope(1, 0)[0]!;
  assert.deepEqual(read(good), []); assert.match(read({ ...good, kept: null })[0]!, /^runs\.jsonl, line 1: kept is not filled in/); assert.match(read({ ...good, case: 'The refund of Asha Rao' })[0]!, /case is not filled in/);
  const extra = read({ ...good, note: 'The refund of Asha Rao' })[0]!; assert.match(extra, /not in the guide/); assert.doesNotMatch(extra, /Asha|note/); assert.match(read({ kind: 'x' })[0]!, /unknown kind/); assert.match(readRecords('scope', [{ name: 'a', text: '{' }]).problems[0]!, /not JSON/);
  for (const id of Object.keys(PROTOCOL.studies) as Parameters<typeof score>[0][]) for (const sheet of Object.values(sheets(id, [{ id: 'one' }, { id: 'two' }]))) for (const row of sheet) assert.equal(readRecords(id, [{ name: 'x', text: JSON.stringify(row) }]).records.length, row['kind'] === 'letter' ? 1 : 0, `${id}: an empty line was taken`);
});
test('the report says what is missing, and made-up data is named twice', () => {
  const about = { madeUp: true, lock: 'a'.repeat(64), on: '2026-12-31' }, text = write(run('scope', scope(18, 2)), about); assert.equal(text.match(/MADE-UP DATA/g)?.length, 2); assert.match(text.split('\n')[0]!, /made-up data, not a result/); assert.doesNotMatch(write(run('scope', scope(18, 2)), { ...about, madeUp: false }), /made-up/i);
  const part = write(run('scope', scope(18, 2).slice(2)), about); assert.match(part, /Incomplete, so there is no result/); assert.match(part, /cases: 38 of 40/); assert.doesNotMatch(part, /not met|\| met/);
});
