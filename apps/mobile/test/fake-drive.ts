/** Stands in for Google Drive and for Google's sign-in window. It answers as the Drive API v3 documents, and only for files that were picked. */
import { createHash } from 'node:crypto';
import { DRIVE_SCOPE, type DriveDoor, type Grant, type Http, type Keep } from '../src/drive-core.ts';

interface Item { id: string; name: string; bytes: Buffer; mimeType: string; trashed: boolean; canDownload: boolean; parents: string[]; modifiedTime: string }
export function fakeDrive() {
  const files = new Map<string, Item>(), picked = new Set<string>(), log: { fileId: string; removed: boolean }[] = [], asked: string[] = [], tokens = new Set<string>(), revoked: string[] = [];
  const s = { scopes: [DRIVE_SCOPE] as string[], choose: [] as string[], cancel: false, quiet: true, forgetPlace: false, break: null as null | ((url: string) => { status: number; body?: object } | 'offline' | undefined), wait: null as null | Promise<void>, wrongBytes: false };
  let made = 0;
  const grant = (list: string[]): Grant => { const token = `secret-token-${++made}`; tokens.add(token); return { token, scopes: [...s.scopes], picked: list }; };
  const door: DriveDoor = {
    pick: async () => { if (s.wait) await s.wait; if (s.cancel) return null; for (const id of s.choose) picked.add(id); return grant([...s.choose]); },
    quiet: async () => (s.quiet ? grant([]) : null),
  };
  const say = (status: number, body: object = {}) => ({ status, body: new Uint8Array(Buffer.from(JSON.stringify(body))) });
  const about = (f: Item) => ({ id: f.id, name: f.name, mimeType: f.mimeType, trashed: f.trashed, modifiedTime: f.modifiedTime, ...(f.mimeType.startsWith('application/vnd.google-apps') ? {} : { md5Checksum: createHash('md5').update(f.bytes).digest('hex'), size: String(f.bytes.length) }), capabilities: { canDownload: f.canDownload } });
  const http: Http = async ({ method, url, token, max }) => {
    asked.push(`${method} ${url}`);
    if (s.wait) await s.wait;
    const u = new URL(url), planned = s.break?.(url);
    if (planned === 'offline') throw new Error('no network');
    if (planned) return say(planned.status, planned.body);
    if (u.host === 'oauth2.googleapis.com' && u.pathname === '/revoke') { const t = u.searchParams.get('token')!; revoked.push(t); tokens.delete(t); picked.clear(); return say(200); }
    if (!token || !tokens.has(token)) return say(401, { error: { code: 401 } });
    if (u.pathname === '/drive/v3/changes/startPageToken') return say(200, { startPageToken: String(log.length) });
    if (u.pathname === '/drive/v3/changes') {
      const at = Number(u.searchParams.get('pageToken'));
      if (s.forgetPlace) { s.forgetPlace = false; return say(410, { error: { code: 410 } }); }
      const part = log.slice(at, at + 2), next = at + part.length;
      return say(200, { changes: part.map((c) => { const f = files.get(c.fileId); return { fileId: c.fileId, removed: c.removed || !f, ...(f && !c.removed ? { file: about(f) } : {}) }; }), ...(next < log.length ? { nextPageToken: String(next) } : { newStartPageToken: String(next) }) });
    }
    const id = /^\/drive\/v3\/files\/([\w-]+)$/.exec(u.pathname)?.[1], f = id && picked.has(id) ? files.get(id) : undefined;
    if (!f) return say(404, { error: { code: 404 } });
    if (u.searchParams.get('alt') !== 'media') return say(200, about(f));
    if (!f.canDownload) return say(403, { error: { errors: [{ reason: 'cannotDownloadFile' }] } });
    if (f.bytes.length > max) throw new Error('too long');
    return { status: 200, body: new Uint8Array(s.wrongBytes ? Buffer.from('something else') : f.bytes) };
  };
  const add = (id: string, name: string, text: string, more: Partial<Item> = {}) => { files.set(id, { id, name, bytes: Buffer.from(text), mimeType: 'application/pdf', trashed: false, canDownload: true, parents: ['a'], modifiedTime: '2026-12-01T00:00:00Z', ...more }); };
  const change = (id: string, over: Partial<Item> | null) => { if (over) Object.assign(files.get(id)!, over); else files.delete(id); log.push({ fileId: id, removed: !over }); };
  const box: { text: string | null; written: string[] } = { text: null, written: [] };
  const keep: Keep = { read: async () => box.text, write: async (t) => { box.written.push(t); box.text = t; }, wipe: async () => { box.text = null; } };
  return { s, door, http, keep, box, add, change, asked, tokens, revoked, endTokens: () => tokens.clear() };
}
