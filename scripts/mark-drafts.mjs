// The page where a person marks the unseen drafts. It runs on this PC only and never calls the linker.
//   node scripts/mark-drafts.mjs <round or folder> [--check]
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { join } from 'node:path';
import { openMarks, readSet, readText, repo, setFolder } from './unseen.ts';

const which = process.argv[2] ?? '1', folder = /^\d+$/.test(which) ? setFolder(which) : which, port = 4873;
const records = ['ons-claims', 'source-pool'].map((f) => JSON.parse(readFileSync(join(repo, `packages/fixtures/records/${f}.json`), 'utf8')));
const { drafts, problems } = readSet(folder, records[1].pairs);
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
// Counts only. The drafts themselves are never printed.
console.log(`${drafts.length} drafts, ${drafts.reduce((n, d) => n + d.highlights.length, 0)} highlights. Per draft: ${drafts.map((d) => d.highlights.length).join(', ')}. Pairs: ${new Set(drafts.map((d) => [...d.pair].sort().join())).size}.`);
if (process.argv.includes('--check')) process.exit(0);

const unit = { percent: (v) => `${v}%`, minutes: (v) => `${v} minutes`, pounds: (v) => `£${v}`, rupees: (v) => `₹${v}` };
const sources = records.flatMap((r) => r.sources).map((s) => ({
  id: s.id, title: s.title, publisher: s.publisher, period: s.period.label, geography: s.geography, method: s.method, synthetic: s.synthetic, excerpt: s.excerpt,
  claims: s.claims.map((c) => ({ id: `${s.id}/${c.metric}/${c.group}`, metric: s.metrics[c.metric].label, group: s.groups[c.group].label, value: unit[s.metrics[c.metric].unit](c.value) })),
}));
const file = join(folder, 'marks.json');
const load = () => (existsSync(file) ? JSON.parse(readText(file)) : { finished: false, drafts: Object.fromEntries(drafts.map((d) => [d.name, d.highlights.map((h) => ({ ...h, choice: null }))])) });
const store = (marks) => {
  const clean = { finished: marks.finished === true, drafts: Object.fromEntries(drafts.map((d) => [d.name, marks.drafts[d.name].map(({ start, end, text, choice, added }) => ({ start, end, text, choice, ...(added ? { added } : {}) }))])) };
  writeFileSync(`${file}.tmp`, `${JSON.stringify(clean, null, 2)}\n`); renameSync(`${file}.tmp`, file);
};
createServer(async (q, r) => {
  const send = (status, type, body) => { r.writeHead(status, { 'content-type': type, 'cache-control': 'no-store' }); r.end(body); };
  // Another website open in the same browser must not be able to read or change the marks.
  if (q.headers.host !== `127.0.0.1:${port}` || (q.headers.origin && q.headers.origin !== `http://127.0.0.1:${port}`)) return send(403, 'text/plain', 'no');
  if (q.method === 'GET' && q.url === '/') return send(200, 'text/html; charset=utf-8', readFileSync(join(import.meta.dirname, 'mark-drafts.html')));
  if (q.method === 'GET' && q.url === '/data') return send(200, 'application/json', JSON.stringify({ drafts: drafts.map(({ name, text, pair }) => ({ name, text, pair })), sources, marks: load() }));
  if (q.method === 'POST' && (q.url === '/save' || q.url === '/finish')) {
    try {
      let body = ''; for await (const part of q) { body += part; if (body.length > 1e6) throw new Error('too long'); }
      const marks = JSON.parse(body), open = q.url === '/finish' ? openMarks(marks, drafts) : [];
      if (q.url === '/finish') marks.finished = open.length === 0;
      store(marks); return send(200, 'application/json', JSON.stringify({ open }));
    } catch { return send(400, 'text/plain', 'bad data'); }
  }
  return send(404, 'text/plain', 'not here');
}).listen(port, '127.0.0.1', () => console.log(`Open http://127.0.0.1:${port}`));
