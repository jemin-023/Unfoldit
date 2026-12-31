// Everything that came from a public page is put in as text, never as HTML.
const $ = (id) => document.getElementById(id);
function make(tag, props = {}, ...inside) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) k === 'on' ? e.addEventListener(v[0], v[1]) : k in e ? (e[k] = v) : e.setAttribute(k, v);
  e.append(...inside.filter((x) => x !== null && x !== undefined));
  return e;
}
const fill = (id, ...inside) => $(id).replaceChildren(...inside.filter((x) => x !== null && x !== undefined));
const day = (t) => (t ? new Date(t).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : 'never');
const KINDS = { 'page-changed': 'The page changed', 'file-changed': 'The file changed at the same address', 'new-file': 'A new file', 'no-longer-listed': 'No longer in the list' };
const REPORTED = { wrong: 'Something is wrong', newer: 'There is something newer', broken: 'The original page does not open', other: 'Something else' };
let me = null;

async function ask(path, body, method = body ? 'POST' : 'GET') {
  const r = await fetch(path, { method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body && JSON.stringify(body) });
  if (r.status === 401) { show('sign-in'); throw new Error(body?.token ? 'That code is not known.' : ''); }
  const answer = r.status === 204 ? null : await r.json().catch(() => null);
  if (!r.ok) { const d = answer?.detail; throw new Error(typeof d === 'string' ? d : Array.isArray(d) ? d.map((x) => `${x.loc.at(-1)}: ${x.msg}`).join('. ') : `Refused (${r.status})`); }
  return answer;
}
function show(name) { for (const s of ['sign-in', 'list', 'one']) $(s).hidden = s !== name; }
const run = (work) => async (event) => { event?.preventDefault?.(); $('message').textContent = ''; try { await work(event); } catch (e) { $('message').textContent = e.message; $('message').className = 'warn'; } };
const good = (text) => { $('message').textContent = text; $('message').className = ''; };

async function list() {
  const [d, { reports }] = await Promise.all([ask('/staff/proposals'), ask('/staff/reports')]);
  me = d.me;
  $('me').replaceChildren(`${me.name} (${me.roles.join(', ')}) `, make('button', { className: 'plain', on: ['click', run(async () => { await ask('/staff/session', undefined, 'DELETE'); show('sign-in'); $('me').textContent = ''; fill('list'); fill('one'); })] }, 'Sign out'));
  $('list').replaceChildren(
    make('h2', {}, d.proposals.length ? `Waiting: ${d.proposals.length}` : 'Nothing is waiting'),
    ...d.proposals.map((p) => make('article', {},
      make('strong', {}, `${KINDS[p.kind]}: ${p.title || p.url}`), make('div', {}, `${p.sourceTitle} · ${p.publisher}${p.madeUp ? ' · made up' : ''}`),
      make('div', { className: p.overdue ? 'warn' : '' }, p.overdue ? `! Overdue since ${day(p.due)}. Ask: ${p.standIn}` : `Found ${day(p.made)}, due ${day(p.due)}`),
      make('div', {}, `State: ${p.state}${p.author ? `, written by ${p.author}` : ''}${p.reviewer ? `, approved by ${p.reviewer}` : ''}`),
      make('button', { on: ['click', run(() => one(p.id))] }, 'Open'))),
    make('h2', {}, `Reports from public labels: ${reports.length}`), make('p', {}, 'Anybody may have written these. They are hints. Nothing in them is checked, and nothing changes by itself.'),
    ...reports.map((r) => make('article', {}, make('strong', {}, `${REPORTED[r.kind]}: ${r.sourceTitle}`), make('div', {}, `Label version ${r.version || 'as first seen'} · ${day(r.made)}`), make('p', { className: 'reported' }, r.text),
      me.roles.includes('reviewer') ? make('form', { on: ['submit', run(async (e) => { const reason = e.target.reason.value.trim(); await ask(`/staff/reports/${r.id}/close`, { reason }); await list(); good('Report closed.'); })] }, field('reason', 'What you found, kept with the report', { required: true, minLength: 3, maxLength: 600 }), make('button', { className: 'plain' }, 'Close this report')) : null)),
    make('h2', {}, 'Sources'),
    ...d.sources.map((s) => make('div', { className: 'card' }, make('strong', {}, s.id), make('div', { className: s.problem ? 'warn' : '' }, s.paused ? 'Paused' : s.problem ? `! Unable to check: ${s.problem}` : s.last_success ? '✓ Checked' : 'Not checked yet'), make('div', {}, `Last good check ${day(s.last_success)}. Next ${s.next_try ? day(s.next_try) : 'now'}.`))));
  show('list');
}

function side(title, v) {
  if (!v) return make('div', {}, make('h2', {}, title), make('p', {}, 'None'));
  const at = `/staff/blobs/${v.sha256}`, pdf = v.type.startsWith('application/pdf');
  return make('div', {}, make('h2', {}, title), make('p', {}, `First seen ${day(v.firstSeen)}. ${v.published ? `The page says ${v.published}. ` : 'No date found on it. '}${v.size.toLocaleString('en-GB')} bytes. `, make('a', { href: at, target: '_blank', rel: 'noreferrer' }, 'Open the kept copy')), pdf ? make('iframe', { src: `${at}#toolbar=0&navpanes=0&view=FitH`, title }) : null);
}
const field = (name, label, props = {}, tag = 'input') => make('label', {}, label, make(tag, { name, ...props }));

async function one(id) {
  const p = await ask(`/staff/proposals/${id}`), r = p.release, notice = r?.change.notice ?? p.suggested.notice;
  const act = (action) => run(async () => {
    const reason = $('reason').value.trim(), form = action === 'write' ? read($('release')) : undefined;
    if (reason.length < 3) throw new Error('Write a short reason first.');
    await ask('/v1/reviews', { proposal: id, expected: p.step, action, reason, ...(form ? { form } : {}) });
    good({ write: 'Saved. Somebody else has to approve it.', approve: 'Approved.', return: 'Sent back.', publish: 'Published. Phones get it at their next check.', close: 'Closed. No update is sent.' }[action]);
    await (action === 'publish' || action === 'close' ? list() : one(id));
  });
  const types = [p.claims.length ? ['correction', 'A figure was corrected'] : null, notice ? ['date-change', 'A last date was moved'] : null, p.claims.length ? ['new-edition', 'A newer edition came out'] : null, p.claims.length ? ['withdrawal', 'It was withdrawn'] : null].filter(Boolean);
  const type = make('select', { name: 'type', on: ['change', () => fit()] }, ...types.map(([v, t]) => make('option', { value: v, selected: r?.type === v }, t)));
  const edition = r?.change.kind === 'new-edition' ? r.change : null, was = edition ? { true: 'yes', false: 'no', null: 'not-checked' }[String(edition.comparable)] : '';
  const comparable = make('select', { name: 'comparable' }, ...[['', 'Choose'], ['yes', 'Yes'], ['no', 'No'], ['not-checked', 'Nobody has checked']].map(([v, t]) => make('option', { value: v, selected: v === was }, t)));
  const parts = {
    correction: [field('claim', 'Which figure', {}, 'select'), field('value', 'New value, digits only', { value: r?.change.value ?? '', inputMode: 'decimal' }), field('where', 'Where it stands on the page', { value: r?.change.anchor ?? '' })],
    'date-change': [field('until', 'New last date', { type: 'date', value: notice && r ? notice.fields.lastAdmissionDate.value.value : '' }), field('quote', 'The exact words of the notice', { value: r ? notice?.fields.lastAdmissionDate.quote ?? '' : '' }, 'textarea'), notice ? make('p', {}, `Continues: ${notice.extends}. For: ${notice.scope.label ?? 'everybody'}.`) : null],
    'new-edition': [field('newClaim', 'Which figure of the earlier edition', {}, 'select'), field('newValue', 'Value in the new edition, digits only', { value: edition?.value ?? '', inputMode: 'decimal' }), field('newWhere', 'Where it stands', { value: edition?.anchor ?? '' }),
      field('period', 'Its year, or year and month (2026 or 2026-03)', { value: edition ? `${edition.period.year}${edition.period.month ? `-${String(edition.period.month).padStart(2, '0')}` : ''}` : '' }), field('periodName', 'How the source writes that time', { value: edition?.period.label ?? '' }),
      make('label', {}, 'Was the method the same?', comparable), field('difference', 'What is different', { value: edition?.difference ?? '' }, 'textarea')],
    withdrawal: [],
  };
  const groups = Object.entries(parts).map(([k, v]) => make('div', { id: `for-${k}` }, ...v));
  const form = make('form', { id: 'release', on: ['submit', (e) => e.preventDefault()] }, make('h2', {}, 'What phones will be told'), make('label', {}, 'What happened', type), field('title', 'Title', { value: r?.title ?? p.suggested.title }), field('published', 'Date on the source', { type: 'date', value: r?.published ?? '' }), ...groups, field('en', 'Note in English', { value: r?.note.en ?? '' }, 'textarea'), field('hi', 'Note in Hindi', { value: r?.note.hi ?? '', lang: 'hi' }, 'textarea'));
  for (const name of ['claim', 'newClaim']) form.elements[name].replaceChildren(...p.claims.map((c) => make('option', { value: c, selected: r?.change.claimId === c }, c.split('/').slice(1).join(' · '))));
  const fit = () => { for (const g of groups) g.hidden = g.id !== `for-${type.value}`; };
  fit();
  const may = (role, ...states) => me.roles.includes(role) && states.includes(p.state);
  fill('one', 
    make('button', { className: 'plain', on: ['click', run(list)] }, '‹ All proposals'),
    make('h2', {}, `${KINDS[p.kind]}: ${p.title || p.url}`), p.madeUp ? make('p', { className: 'warn' }, '! Made up. It reaches the demo only.') : null, p.overdue ? make('p', { className: 'warn' }, `! Overdue since ${day(p.due)}. Ask: ${p.standIn}`) : null,
    make('dl', { className: 'card' }, ...[['Address', p.url], ['Found', day(p.made)], ['State', p.state], ['Written by', p.author ?? 'nobody yet'], ['Approved by', p.reviewer ?? 'nobody yet']].flatMap(([a, b]) => [make('dt', {}, a), make('dd', {}, b)])),
    p.difference.length ? make('div', { className: 'card difference' }, ...p.difference.map((x) => make('p', { className: x.sign === '-' ? 'out' : x.sign === '+' ? 'in' : '' }, `${x.sign} ${x.text}`))) : null,
    p.readByAi.length ? make('div', { className: 'card' }, make('strong', {}, 'Read once by AI, not checked by a person'), make('p', {}, 'These characters stand on the page. Whether the name fits them is for you to judge. Compare the page and type the value yourself.'),
      ...p.readByAi.map((x) => make('p', {}, `Line ${x.line} · ${x.label}: ${x.raw}`))) : null,
    make('div', { className: 'sides' }, side('Before', p.old), side('Now', p.new)),
    types.length ? form : make('p', { className: 'card' }, 'Nothing in the app depends on this source yet, so it can only be closed.'),
    make('div', { className: 'card' }, make('label', {}, 'Reason, kept in the log', make('input', { id: 'reason' })),
      may('author', 'new', 'written', 'approved') && types.length ? make('button', { on: ['click', act('write')] }, 'Save as written') : null, may('reviewer', 'written') && p.author !== me.name ? make('button', { on: ['click', act('approve')] }, 'Approve') : null,
      may('reviewer', 'written', 'approved') ? make('button', { className: 'plain', on: ['click', act('return')] }, 'Send back') : null, may('publisher', 'approved') ? make('button', { on: ['click', act('publish')] }, 'Publish') : null, may('reviewer', 'new', 'written') ? make('button', { className: 'plain', on: ['click', act('close')] }, 'Close, no update needed') : null),
    make('div', { className: 'card' }, make('strong', {}, 'Log'), ...p.history.map((h) => make('div', {}, `${day(h.at)} · ${h.staff} · ${h.action} · ${h.reason}`)), p.history.length ? null : make('div', {}, 'Nothing yet')));
  show('one');
}
function read(form) {
  const v = (n) => form.elements[n].value.trim() || undefined, type = v('type');
  const more = type === 'correction' ? { claim: v('claim'), value: v('value'), where: v('where') } : type === 'date-change' ? { until: v('until'), quote: v('quote') } : type === 'new-edition' ? { claim: v('newClaim'), value: v('newValue'), where: v('newWhere'), period: v('period'), period_name: v('periodName'), comparable: v('comparable'), ...(v('comparable') === 'no' || v('difference') ? { difference: v('difference') } : {}) } : {};
  if (!v('published') || !v('en') || !v('hi') || Object.values(more).some((x) => !x)) throw new Error('Fill in every field.');
  return { type, title: v('title'), published: v('published'), note: { en: v('en'), hi: v('hi') }, ...more };
}
$('sign-in').addEventListener('submit', run(async (e) => { const f = e.target; await ask('/staff/session', { token: f.token.value.trim() }); f.reset(); await list(); }));
run(list)();
