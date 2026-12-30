/** The phone's side of a backup on this PC: the same cryptography as Backup.kt, and the real server. A phone here is a vault, a key and a folder of files. */
import { spawn, type ChildProcess } from 'node:child_process';
import { createCipheriv, createDecipheriv, createHash, createHmac, hkdfSync, randomBytes } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Backup, type BackupKeys, type BackupTools, type Kind, type Reply } from '../src/backup-core.ts';

const LETTERS = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', bytes = (b: ArrayBuffer | Buffer) => new Uint8Array(b as ArrayBuffer), sha = (b: Uint8Array | string) => createHash('sha256').update(b).digest('hex');
const derive = (secret: Uint8Array, salt: Uint8Array | string, info: string) => Buffer.from(hkdfSync('sha256', secret, salt, info, 32));
export const show = (b: Uint8Array) => [...b].map((x) => x.toString(2).padStart(8, '0')).join('').match(/.{5}/g)!.map((x) => LETTERS[parseInt(x, 2)]).join('').match(/.{4}/g)!.join('-');
export const read = (s: string): Buffer | null => { const c = s.toUpperCase().replace(/[\s-]/g, '').replaceAll('O', '0').replace(/[IL]/g, '1'); return c.length === 32 && [...c].every((x) => LETTERS.includes(x)) ? Buffer.from([...c].map((x) => LETTERS.indexOf(x).toString(2).padStart(5, '0')).join('').match(/.{8}/g)!.map((x) => parseInt(x, 2))) : null; };
const close = (key: Buffer, iv: Buffer, label: string, plain: Uint8Array) => { const c = createCipheriv('aes-256-gcm', key, iv); c.setAAD(Buffer.from(label)); return Buffer.concat([c.update(plain), c.final(), c.getAuthTag()]); };
const open = (key: Buffer, iv: Buffer, label: string, body: Buffer) => { try { const d = createDecipheriv('aes-256-gcm', key, iv); d.setAAD(Buffer.from(label)); d.setAuthTag(body.subarray(-16)); return Buffer.concat([d.update(body.subarray(0, -16)), d.final()]); } catch { return null; } };

export const signInOf = (code: Buffer) => derive(code, '', 'unfoldit/backup-signin/v1').toString('hex');
export const sealEnvelope = (code: Buffer, backupId: string, key: Buffer, iv = randomBytes(12)) => JSON.stringify({ format: 1, backupId, iv: iv.toString('base64'), key: close(derive(code, backupId, 'unfoldit/backup-recovery/v1'), iv, `unfoldit-backup|1|${backupId}|envelope`, key).toString('base64') });
export const openEnvelope = (code: Buffer, envelope: string) => { const e = JSON.parse(envelope) as { backupId: string; iv: string; key: string }, key = open(derive(code, e.backupId, 'unfoldit/backup-recovery/v1'), Buffer.from(e.iv, 'base64'), `unfoldit-backup|1|${e.backupId}|envelope`, Buffer.from(e.key, 'base64')); return key && { backupId: e.backupId, key }; };
export function sealObject(key: Buffer, backupId: string, kind: Kind, name: string, plain: Uint8Array, salt = randomBytes(16), iv = randomBytes(12)) { return Buffer.concat([Buffer.from('UFB1'), salt, iv, close(derive(key, salt, `object|${kind}|${name}`), iv, `unfoldit-backup|1|${backupId}|${kind}|${name}`, plain)]); }
export function openObject(key: Buffer, backupId: string, kind: Kind, name: string, b: Buffer) { return b.length < 48 || b.subarray(0, 4).toString() !== 'UFB1' ? null : open(derive(key, b.subarray(4, 20), `object|${kind}|${name}`), b.subarray(20, 32), `unfoldit-backup|1|${backupId}|${kind}|${name}`, b.subarray(32)); }
export const tokenOf = (key: Buffer, id: string) => createHmac('sha256', derive(key, '', 'unfoldit/backup-token/v1')).update(id).digest('hex');

export function phoneTools(address: string, name = 'Test phone') {
  type Key = { backupId: string; key: Buffer };
  const p = { kept: null as (Key & { token: string }) | null, disk: new Map<string, Uint8Array>(), calls: [] as string[], fail: null as ((call: string, n: number) => 'before' | 'after' | null) | null, sent: [] as Uint8Array[] };
  let waiting: (Key & { code?: Buffer }) | null = null;
  const now = () => { const k = p.kept ?? waiting; if (!k) throw new Error('no key'); return k; };
  const keys: BackupKeys = {
    on: () => p.kept !== null,
    prepare: async () => { const code = randomBytes(20); waiting = { backupId: randomBytes(16).toString('hex'), key: randomBytes(32), code }; return show(code); },
    confirm: async (c) => { const b = read(c); if (!waiting?.code || !b?.equals(waiting.code)) return null; return { auth: signInOf(b), envelope: sealEnvelope(b, waiting.backupId, waiting.key) }; },
    signIn: async (c) => { const b = read(c); return b && signInOf(b); },
    recover: async (c, e) => { const b = read(c), k = b && openEnvelope(b, e); if (k) waiting = k; return !!k; },
    proves: async (c, e) => { const b = read(c), k = b && openEnvelope(b, e); return !!k && k.key.equals(now().key); },
    keep: async (token) => { p.kept = { backupId: now().backupId, key: now().key, token }; waiting = null; },
    seal: async (kind, n, plain) => { const b = sealObject(now().key, now().backupId, kind, n, plain); return { bytes: bytes(b), sha256: sha(b) }; },
    open: async (kind, n, b) => { const r = openObject(now().key, now().backupId, kind, n, Buffer.from(b)); return r && bytes(r); },
    token: async (id) => tokenOf(now().key, id), forget: async () => { p.kept = null; waiting = null; },
  };
  const tools: BackupTools = {
    keys, digest: async (t) => sha(t), digestBytes: async (b) => sha(b), phoneName: () => name,
    files: { read: async (id) => { const b = p.disk.get(id); if (!b) throw new Error('no file'); return b; }, write: async (id, b) => { p.disk.set(id, b); }, remove: async (list) => { for (const id of list) p.disk.delete(id); } },
    call: async (method, path, body, auth): Promise<Reply> => {
      const call = `${method} ${path.replace(/[0-9a-f]{32,64}/, '*')}`, cut = p.fail?.(call, p.calls.length) ?? null;
      p.calls.push(call); if (typeof body !== 'string' && body) p.sent.push(body); else if (body) p.sent.push(Buffer.from(body));
      if (cut === 'before') throw new Error('cut off');
      const r = await fetch(address + path, { method, ...(body === undefined ? {} : { body: body as BodyInit }), headers: { ...(typeof body === 'string' ? { 'Content-Type': 'application/json' } : {}), ...(p.kept ? { Authorization: `Bearer ${p.kept.token}` } : {}), ...(auth === undefined ? {} : { 'X-Backup-Auth': auth }) } });
      const got = bytes(await r.arrayBuffer());
      if (cut === 'after') throw new Error('cut off after it arrived');
      return { status: r.status, body: got };
    },
  };
  return Object.assign(p, { tools, backup: new Backup(tools) });
}

const freePort = () => new Promise<number>((ok) => { const s = createServer().listen(0, '127.0.0.1', () => { const { port } = s.address() as { port: number }; s.close(() => ok(port)); }); });
/** The real server on a free port, with a folder of its own that is thrown away. */
export async function startServer() {
  const folder = mkdtempSync(join(tmpdir(), 'unfoldit-backup-')), port = await freePort(), address = `http://127.0.0.1:${port}`;
  const child: ChildProcess = spawn('uv', ['run', '--no-sync', 'python', '-m', 'uvicorn', 'app.main:app', '--host', '127.0.0.1', '--port', String(port), '--log-level', 'error', '--no-access-log'], { cwd: join(import.meta.dirname, '../../../services/api'), env: { ...process.env, UNFOLDIT_API_DATA: folder }, stdio: ['ignore', 'ignore', 'inherit'] });
  for (let n = 0; ; n++) { try { await fetch(`${address}/health`); break; } catch { if (n > 200 || child.exitCode !== null) throw new Error('the server did not start'); await new Promise((r) => setTimeout(r, 50)); } }
  return { address, folder, stop: async () => { const over = new Promise((r) => child.once('exit', r)); child.kill('SIGINT'); await over; rmSync(folder, { recursive: true, force: true }); } };
}
