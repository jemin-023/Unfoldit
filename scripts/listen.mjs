// The page where the user chooses the voices and approves each recording. It runs on this PC only. It plays; it can never make or buy a sound.
//   node scripts/listen.mjs
import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { join } from 'node:path';
import { ListenStore } from './listen-store.ts';

const repo = join(import.meta.dirname, '..'), port = 4874, token = randomBytes(16).toString('hex');
const store = new ListenStore(join(repo, 'services/api/made'), join(repo, 'packages/fixtures/speech'));
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
createServer(async (q, r) => {
  const send = (status, type, body) => { r.writeHead(status, { 'content-type': type, 'cache-control': 'no-store', 'x-frame-options': 'DENY', 'content-length': Buffer.byteLength(body) }); r.end(body); };
  // Another website open in the same browser must not be able to read or change anything here.
  if (q.headers.host !== `127.0.0.1:${port}` || (q.headers.origin && q.headers.origin !== `http://127.0.0.1:${port}`)) return send(403, 'text/plain', 'no');
  if (q.method === 'GET' && q.url === '/') return send(200, 'text/html; charset=utf-8', readFileSync(join(import.meta.dirname, 'listen.html'), 'utf8').replace('__TOKEN__', token));
  if (q.method === 'GET' && q.url === '/data') return send(200, 'application/json', JSON.stringify(store.view()));
  const sound = /^\/sound\/([0-9a-f]{32}\.mp3)$/.exec(q.url ?? '');
  if (q.method === 'GET' && sound) { const m = store.sounds().find((x) => x.file === sound[1]); return m ? send(200, 'audio/mpeg', readFileSync(join(store.made, m.file))) : send(404, 'text/plain', 'not here'); }
  if (q.method === 'POST' && q.headers['x-token'] === token) {
    try {
      let body = ''; for await (const part of q) { body += part; if (body.length > 10000) throw new Error('too long'); }
      const b = JSON.parse(body), ok = q.url === '/voice' ? store.chooseVoice(b.language, b.speaker) : q.url === '/mark' && (b.state === 'approved' || b.state === 'wrong') ? store.mark(b.id, b.scriptDigest, b.soundDigest, b.state, today()) : false;
      return send(ok ? 200 : 409, 'application/json', JSON.stringify(store.view()));
    } catch { return send(400, 'text/plain', 'bad data'); }
  }
  return send(404, 'text/plain', 'not here');
}).listen(port, '127.0.0.1', () => console.log(`Open http://127.0.0.1:${port}`));
