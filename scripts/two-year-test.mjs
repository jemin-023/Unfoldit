// The Two Year Test on this PC: two drafts are saved and forgotten, two years pass, a page and a PDF change at the same addresses, people review them, the phone's own code finds the right sentences, and the phone is lost.
// node scripts/two-year-test.mjs [changed|same]    Both by default. Needs the ports 8765, 8766 and 8770. Everything is made up or replayed, and every folder and key is thrown away.
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { createPublicKey, verify as check } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { StoreError } from '../packages/store/src/index.ts';
import { acceptChange, declineChange, editText, newTextCase, textOf } from '../apps/mobile/src/case/build.ts';
import { firstKinds, watchView } from '../apps/mobile/src/watch.ts';
import { phoneTools } from '../apps/mobile/test/backup-tools.ts';
import { draft, phoneWith } from '../apps/mobile/test/world.ts';
// A Python step stops this program for seconds, and the server closes an idle connection after five. Without a moment to notice that, the next
// request goes into the closed connection and fails with "other side closed". This was the failure that came and went on a busy computer.
const fetch = async (...given) => { await new Promise((resolve) => { setTimeout(resolve, 20); }); return globalThis.fetch(...given); };

const root = join(import.meta.dirname, '..'), api = join(root, 'services/api'), BUNDLE = 'test-1', TEST = 'replay-two-year', P = 'http://127.0.0.1:8765', S = 'http://127.0.0.1:8766';
const drafts = join(root, 'packages/fixtures/drafts/development'), words = (n) => readFileSync(join(drafts, `${n}.txt`), 'utf8').trim(), A = words('correction'), B = words('later-year'), keys = JSON.parse(readFileSync(join(drafts, 'keys.json'), 'utf8')).drafts;
const edition = JSON.parse(readFileSync(join(root, 'packages/fixtures/records/later-year.json'), 'utf8')), now = new Date(), START = now.toISOString().replace(/\.\d+Z/, 'Z'), LATER = START.replace(/^\d+/, (y) => String(Number(y) + 2));
const free = (port) => new Promise((ok, no) => { const s = createServer().once('error', () => no(new Error(`port ${port} is in use`))).listen(port, '127.0.0.1', () => s.close(ok)); });
const wait = async (url) => { for (let n = 0; n < 200; n++) { try { await fetch(url); return; } catch { await new Promise((r) => setTimeout(r, 50)); } } throw new Error(`no answer from ${url}`); };

async function run(method) {
  const said = (n, text) => console.log(`  ${n}. ${text}`), folder = mkdtempSync(join(tmpdir(), 'unfoldit-two-year-'));
  const env = { ...process.env, UNFOLDIT_API_DATA: folder, UNFOLDIT_TEST_SOURCE: '1', UNFOLDIT_REGISTRY: join(api, 'registry.two-year.json'), UNFOLDIT_BUNDLES: BUNDLE, UNFOLDIT_FEED_KEY: join(folder, 'feed-k1.pem'), UNFOLDIT_PUBLISHER_CLOCK: START, UNFOLDIT_PUSH_KEY: join(folder, 'none.json') };
  const py = (...a) => execFileSync('uv', ['run', '--no-sync', 'python', ...a], { cwd: api, env, encoding: 'utf8' }).trim(), site = (c) => execFileSync(process.execPath, [join(root, 'scripts/test-source.mjs'), c], { env });
  const started = [], start = (cmd, args, cwd) => { const p = spawn(cmd, args, { cwd, env: { ...env }, stdio: ['ignore', 'ignore', 'inherit'] }); started.push(p); return p; };
  const stop = (p) => new Promise((r) => { if (p.exitCode !== null || p.signalCode) return r(); p.once('exit', r); p.kill('SIGINT'); });
  const server = async () => { const p = start('uv', ['run', '--no-sync', 'python', 'serve.py', '--quiet'], api); await Promise.all([wait(P), wait(S)]); return p; };
  try {
    for (const port of [8765, 8766, 8770]) await free(port);
    const known = new Map(['k1', 'k2'].map((k) => py(join(root, 'scripts/new-feed-key.py'), k, folder).split(' ')));
    const verify = async (k, t, s) => known.has(k) && check('sha256', Buffer.from(t), createPublicKey({ key: Buffer.from(known.get(k), 'base64'), format: 'der', type: 'spki' }), Buffer.from(s, 'base64'));
    let asked = []; const get = async (path) => { asked.push(path); const r = await fetch(P + path); if (r.status !== 200) throw new Error(`status ${r.status}`); return r.text(); };
    site('restore'); start(process.execPath, [join(root, 'scripts/test-source.mjs'), 'serve'], root); await wait('http://127.0.0.1:8770');
    const look = () => py('-m', 'app.worker', 'once');
    assert.match(look(), /idas-2024: ok, 0 to review/); let web = await server();

    // 1. Import. A vault as Phase 7 left it in one of the two runs, upgraded in between.
    const phone = await phoneWith({ get, verify, at: START, bundle: BUNDLE, ...(method === 'same' ? { steps: 5 } : {}) });
    await phone.vault.createDemo({ id: TEST, bundle: BUNDLE, position: 0 }, [newTextCase('A', 'text', 'check', 'Draft A', 'Draft A', A, undefined, [], TEST), newTextCase('B', 'text', 'check', 'Draft B', 'Draft B', B, undefined, [], TEST), newTextCase('H', 'text', 'check', 'Hostel', 'Hostel', 'Hostel fees of ₹500 are due on 5 January 2027.', undefined, [], TEST)]);
    if (method === 'same') { await phone.upgrade(); phone.restart(); }
    for (const [id, name] of [['A', 'correction'], ['B', 'later-year']]) {
      const c = await phone.get(id), count = {}, text = textOf(c.documents), seen = {};
      for (const l of c.links) count[l.status] = (count[l.status] ?? 0) + 1;
      for (const [quote, nth, label, claim] of keys[name].marks) {
        let at = -1; for (let n = 0; n < nth; n++) at = text.indexOf(quote, at + 1);
        const use = c.uses.find((u) => u.start < at + quote.length && u.end > at), link = c.links.find((l) => l.useId === use?.id), linked = link?.status === 'automatic' ? link.supportSets[0][0].claimId : null;
        assert.ok(linked === null || linked === claim, `${name}: “${quote}” (${nth}) is linked to ${linked}, not ${claim}`);
        seen[linked === claim && claim ? 'right' : label === 'clear' ? 'left to the user' : 'rightly not linked'] = (seen[linked === claim && claim ? 'right' : label === 'clear' ? 'left to the user' : 'rightly not linked'] ?? 0) + 1;
      }
      said(1, `draft ${id}: ${JSON.stringify(count)}, against the answers by hand ${JSON.stringify(seen)}, none wrong`);
    }

    // 2. Watch, found from the paper itself.
    assert.ok((await phone.updates.receive(BUNDLE)).ok);
    for (const [id, source, region] of [['A', 'ons-tus-2024', 'Great Britain'], ['B', 'idas-2024', 'India']]) {
      const c = await phone.get(id), listing = await phone.updates.listing(BUNDLE), item = watchView(c, [], listing, START)[0], s = listing.directory.sources.find((x) => x.id === source);
      assert.deepEqual([item.kind, item.source, item.coverage, s.region], ['offer', source, 'exact', region]); assert.ok(s.series && s.publisher);
      const kinds = firstKinds(c); assert.equal(kinds.releases, id === 'B'); await phone.vault.watch(id, source, 'exact', id === 'A' ? { corrections: true, releases: false } : { corrections: false, releases: true });
    }
    // The backup of step 8 is made now, before anything changes, and by the same server.
    const kept = phoneTools(P, 'Old phone'), code = await kept.backup.prepare(); assert.equal((await kept.backup.turnOn(phone.vault, code, 'originals')).cases, 3);
    // The control: the same drafts, choices swapped.
    const other = await phoneWith({ get, verify, at: START, bundle: BUNDLE });
    await other.vault.createDemo({ id: TEST, bundle: BUNDLE, position: 0 }, [newTextCase('A', 'text', 'check', 'A', 'A', A, undefined, [], TEST), newTextCase('B', 'text', 'check', 'B', 'B', B, undefined, [], TEST)]);
    await other.vault.watch('A', 'ons-tus-2024', 'exact', { corrections: false, releases: true }); await other.vault.watch('B', 'idas-2024', 'exact', { corrections: true, releases: false });
    said(2, 'publisher, series and region found from the drafts; A watches corrections, B new editions');

    // 3. Forget. Two years pass for the server and the phones, and nobody tells them anything.
    await stop(web); env.UNFOLDIT_PUBLISHER_CLOCK = LATER; site(method === 'same' ? 'later-same' : 'later-changed');
    if (method === 'same') { env.UNFOLDIT_FEED_KEY = join(folder, 'feed-k2.pem'); env.UNFOLDIT_REVOKED_KEYS = 'k1'; }
    phone.clock(LATER); other.clock(LATER); said(3, `two years later: ${LATER.slice(0, 10)}, no hint was sent${method === 'same' ? ', and the signing key is another one' : ''}`);

    // 4. Detect, and two people.
    assert.match(look(), /ons-tus-2024: ok, [1-9]/); web = await server();
    const cookie = {}, H = { Origin: S, 'Content-Type': 'application/json' };
    for (const [who, roles] of [['Writer', 'author,publisher'], ['Checker', 'reviewer']]) { const token = py('-m', 'app.staff', 'add', who, roles).split('\n').at(-1), r = await fetch(`${S}/staff/session`, { method: 'POST', headers: H, body: JSON.stringify({ token }) }); cookie[who] = r.headers.get('set-cookie').split(';')[0]; }
    const read = async (path) => (await fetch(S + path, { headers: { Cookie: cookie.Writer } })).json(), found = (await read('/staff/proposals')).proposals;
    const act = async (id, who, action, expected, form) => (await fetch(`${S}/v1/reviews`, { method: 'POST', headers: { ...H, Cookie: cookie[who] }, body: JSON.stringify({ proposal: id, expected, action, reason: 'two year test', ...(form ? { form } : {}) }) })).status;
    const page = found.find((p) => p.source === 'ons-tus-2024' && p.kind === 'page-changed'), file = found.find((p) => p.source === 'idas-2024' && p.kind === 'file-changed'); assert.ok(page && file, JSON.stringify(found.map((p) => [p.source, p.kind])));
    const change = await read(`/staff/proposals/${page.id}`); assert.ok(change.difference.some((d) => d.sign === '-' && d.text.includes('supervisors stated that 62%')) && change.difference.some((d) => d.sign === '+' && d.text.includes('supervisors stated that 65%')));
    const pdfs = await read(`/staff/proposals/${file.id}`); assert.ok(pdfs.old.sha256 !== pdfs.new.sha256); for (const v of [pdfs.old, pdfs.new]) assert.equal((await fetch(`${S}/staff/blobs/${v.sha256}`, { headers: { Cookie: cookie.Writer } })).status, 200, 'both versions are still here');
    assert.equal((await phone.updates.receive(BUNDLE)).added, 0, 'nothing goes out without a person');
    const told = method === 'same' ? edition.sameMethod : edition.changedMethod, day = LATER.slice(0, 10);
    const forms = [[page.id, { type: 'correction', title: 'Correction: time use in the public sector', published: '2024-11-21', claim: 'ons-tus-2024/staff-management/supervisors', value: '65', where: 'Section 5', note: { en: 'The figure for supervisors is 65%, not 62%.', hi: 'सुपरवाइज़र का आँकड़ा 65% है, 62% नहीं।' } }],
      [file.id, { type: 'new-edition', title: 'Made up: India Digital Access Survey 2026', published: day, claim: 'idas-2024/internet-use/overall', value: '65', where: 'Table 2', period: '2026', period_name: '2026', comparable: told.comparable ? 'yes' : 'no', ...(told.difference ? { difference: told.difference } : {}), note: { en: 'Made up: the 2026 edition is out.', hi: 'बनाया गया: 2026 का संस्करण आ गया है।' } }]];
    for (const [id, form] of forms) { assert.equal(await act(id, 'Writer', 'write', 1, form), 200); assert.equal(await act(id, 'Writer', 'approve', 2), 403); assert.equal(await act(id, 'Checker', 'approve', 2), 200); assert.equal(await act(id, 'Writer', 'publish', 3), 200); }
    for (const p of found) if (p !== page && p !== file) assert.equal(await act(p.id, 'Checker', 'close', 1), 200);
    said(4, `${found.length} changes found, 2 of them news, ${found.length - 2} closed by the reviewer; the writer could not approve`);

    // 5. Catch up: locked, cut off in every way, and then once.
    const early = { events: (await phone.get('A')).events.length }; assert.equal(early.events, 0);
    if (method === 'same') { const old = asked.length; assert.ok(old); }
    let left = 3; phone.box.get = async (p) => { if (left-- <= 0) throw new Error('gone'); return get(p); }; assert.equal((await phone.updates.receive(BUNDLE)).ok, false, 'the server went away in the middle');
    phone.box.get = get; asked = []; const vaultAsked = []; phone.vault.openCase = async (id) => { vaultAsked.push(id); throw new Error('locked'); };
    const got = await phone.updates.receive(BUNDLE); assert.deepEqual([got.ok, vaultAsked], [true, []], 'the public part needs no vault'); const phoneAsked = asked; asked = []; other.box.get = get;
    phone.restart(); phone.box.get = async () => { throw new Error('no network'); };
    const real = phone.vault.applyEvent.bind(phone.vault); let n = 0; phone.vault.applyEvent = async (...a) => { if (n++ === 1) throw new StoreError('closed'); return real(...a); }; await phone.updates.review(phone.vault); assert.equal(await phone.vault.evaluated(BUNDLE), null, 'locked in the middle');
    phone.restart(); await phone.updates.review(phone.vault); assert.equal((await phone.vault.evaluated(BUNDLE)).seq, 2);
    const versions = async () => Promise.all(['A', 'B', 'H'].map(async (id) => (await phone.get(id)).revision)), before = await versions(), alerts = (await phone.vault.alerts()).map((g) => [g.caseId, g.events.length]).sort();
    assert.deepEqual([before, alerts], [[2, 2, 1], [['A', 1], ['B', 1]]]); phone.box.get = get; await phone.updates.receive(BUNDLE); await phone.updates.review(phone.vault); assert.deepEqual([await versions(), (await phone.vault.alerts()).length], [before, 2]);
    await other.updates.receive(BUNDLE); await other.updates.review(other.vault);
    assert.ok(asked.filter((p) => p.includes('releases')).every((p) => phoneAsked.includes(p)), 'both phones asked for the same');
    const b = await other.get('B'); assert.deepEqual([(await other.vault.alerts()).length, b.revision, b.events.some((e) => e.event.type === 'new-edition')], [0, 1, false], 'swapped choices: no alert, and the new edition is left alone');
    assert.deepEqual(draft(await other.get('A')).effects, draft(await phone.get('A')).effects, 'the uninterrupted run gives the same result');
    if (method === 'same') { const old = JSON.parse(await get(`/v1/bundles/${BUNDLE}/manifest`)); assert.equal(old.key, 'k2'); assert.deepEqual((await phone.pub.all('SELECT key FROM withdrawn_key')).map((r) => r.key), ['k1']); }
    said(5, 'cut off by the server, by the lock and by a restart: one version and one alert for each affected draft, the third paper untouched');

    // 6. The right sentences.
    const a = await phone.get('A'), rows = (c) => draft(c).effects.map((e) => { const u = c.uses.find((x) => x.id === e.useId); return [textOf(c.documents).slice(u.start, u.end), e.action, e.to]; });
    assert.deepEqual(rows(a), [['62%', 'change', '65%'], ['below our 64%', 'change', 'above'], ['a majority', 'refresh', null], ['62%', 'keep', null], ['62%', 'keep', null], ['62%', 'ask', null], ['62%', 'untouched', null]].map((r, i) => [rows(a)[i]?.[0], r[1], r[2]]));
    const e = draft(await phone.get('B')).effects; assert.deepEqual(e.map((x) => [x.action, x.to]), [['keep', null], ['flag-current', null]]); assert.match(e[1].reason, /A figure for 2026 is out: 65%/); assert[method === 'same' ? 'doesNotMatch' : 'match'](e[1].reason, /Do not call this a rise or a fall/);
    assert.deepEqual([textOf(a.documents), textOf((await phone.get('B')).documents)], [A, B], 'no word was changed');
    said(6, `A: ${rows(a).map((r) => r[1]).join(', ')}. B: ${e.map((x) => x.action).join(', ')}${method === 'same' ? '' : ', and no trend may be claimed'}`);

    // 7. Decide.
    const accept = async (i) => { const c = await phone.get('A'), r = acceptChange(c, draft(c).effects[i]); assert.ok(r.ok, JSON.stringify(r)); assert.ok((await phone.vault.saveText('A', c.revision, r.change)).ok); return phone.get('A'); };
    let c = await accept(0); assert.ok(draft(c).clashes.length, 'only the figure: the conflict with “below” is shown'); c = await accept(1); assert.equal(draft(c).clashes.length, 0);
    const want = A.replace('Supervisors rated 62%', 'Supervisors rated 65%').replace('below our 64%', 'above our 64%'); assert.equal(textOf(c.documents), want, 'everything else is as it was');
    phone.restart(); assert.equal(textOf((await phone.get('A')).documents), want);
    const o = await other.get('A'), no = declineChange(o, draft(o).effects[0]); assert.ok((await other.vault.declineEdit('A', o.revision, no.edit, no.change)).ok); await other.updates.receive(BUNDLE); await other.updates.review(other.vault);
    const again = await other.get('A'); assert.deepEqual([draft(again).effects[0].action, textOf(again.documents)], ['keep', A], 'declined, and it does not come back');
    const moved = await other.get('A'), edited = editText(moved, `A new first line.\n\n${A}`), old = draft(moved).effects[1]; assert.ok(edited.ok); await other.vault.saveText('A', moved.revision, edited.change); assert.equal(acceptChange(await other.get('A'), old).ok, false, 'a draft that was edited is looked at again first');
    said(7, 'one change accepted and reopened, one declined for good, half a change shown as a conflict');

    // 8. Lose the phone. First as it was backed up two years ago, then after the decisions were backed up too.
    const next = async (name) => { const p = await phoneWith({ get, verify, at: LATER, bundle: BUNDLE }), t = phoneTools(P, name), look = await t.backup.look(code); await t.backup.restore(p.vault); return Object.assign(p, t, { look }); };
    const first = await next('Early'); assert.deepEqual(rows(await first.get('A')).filter((r) => r[1] === 'change'), [], 'the backup is from before the correction');
    assert.ok((await first.updates.receive(BUNDLE)).ok); await first.updates.review(first.vault); await first.updates.review(first.vault);
    assert.deepEqual([rows(await first.get('A')), (await first.vault.alerts()).length], [rows(a), 2], 'one review for each affected draft'); assert.deepEqual((await first.get('A')).events.map((x) => x.key), a.events.map((x) => x.key));
    await first.backup.turnOff(first.vault, null);
    await phone.vault.deleteCase('H'); assert.deepEqual((await kept.backup.backUp(phone.vault)).choices, []);
    const late = await next('New phone'); assert.deepEqual([late.look.cases, late.look.phones.filter((x) => !x.ended).map((x) => x.name)], [2, ['Old phone', 'New phone']]);
    await late.updates.receive(BUNDLE); assert.equal(await late.updates.review(late.vault), 0, 'decided before, so nothing is asked again'); assert.equal(textOf((await late.get('A')).documents), want); assert.equal(await late.vault.openCase('H'), null);
    await late.backup.takeOff(late.look.phones.find((x) => x.name === 'Old phone').id, code);
    await phone.vault.pin('A', true); await assert.rejects(kept.backup.backUp(phone.vault), (x) => x.problem === 'revoked'); assert.equal((await late.backup.backUp(late.vault)).cases, 2);
    said(8, 'an old backup gives one new review, a new one gives the decisions back, the deleted paper stays gone, and the old phone is refused');
    await phone.updates.clearTest(phone.vault, TEST); assert.deepEqual([(await phone.vault.listCases()).length, (await phone.updates.state(BUNDLE)).seq], [0, 0]);
    return true;
  } finally { for (const p of started) await stop(p); rmSync(folder, { recursive: true, force: true }); }
}
const wanted = process.argv[2] ? [process.argv[2]] : ['changed', 'same'];
for (const m of wanted) { console.log(m === 'same' ? 'New edition with the same method, an old vault and a new signing key' : 'New edition with another method'); await run(m); }
console.log('Two Year Test passed.');
