// Checks a finished signed APK: identity, permissions, backup rules, contents. Prints its facts as JSON.
// Usage: node scripts/check-apk.mjs <apk> <appId>
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { inflateRawSync } from 'node:zlib';
import { permissionProblems } from './apk-rules.ts';
import { manifestValue } from './release-rules.ts';

const [apkArg, appId] = process.argv.slice(2);
if (!apkArg || !appId) { console.error('usage: node scripts/check-apk.mjs <apk> <appId>'); process.exit(2); }
const apk = resolve(apkArg);
const tools = process.env.UNFOLDIT_TOOLS ?? join(homedir(), 'Android');
const sdk = process.env.ANDROID_HOME ?? join(tools, 'Sdk');
const bt = join(sdk, 'build-tools', process.env.UNFOLDIT_BUILD_TOOLS ?? '37.0.0');
const win = process.platform === 'win32';
// apksigner is a Java program: it wants the JDK 17 that env.sh uses, when JAVA_HOME is not set.
const jdk = join(tools, 'jdk'); const jdk17 = existsSync(jdk) ? readdirSync(jdk).filter((d) => d.startsWith('jdk-17')).sort().at(-1) : undefined;
const env = { ...process.env, ...(process.env.JAVA_HOME || !jdk17 ? {} : { JAVA_HOME: join(jdk, jdk17) }) };
const run = (cmd, args) => execFileSync(join(bt, cmd + (win ? '.exe' : '')), args, { encoding: 'utf8', maxBuffer: 1 << 28, env });
const bad = [];

const badging = run('aapt2', ['dump', 'badging', apk]);
const manifest = run('aapt2', ['dump', 'xmltree', apk, '--file', 'AndroidManifest.xml']);
const pkg = /package: name='([^']+)' versionCode='(\d+)'/.exec(badging);
if (pkg?.[1] !== appId) bad.push(`app ID is ${pkg?.[1]}`);
if (/android:debuggable\([^)]*\)=true/.test(manifest)) bad.push('debuggable');
if (!/android:allowBackup\([^)]*\)=false/.test(manifest)) bad.push('cloud backup is not off');
if (!/android:dataExtractionRules/.test(manifest)) bad.push('no phone transfer rules');
const resources = run('aapt2', ['dump', 'resources', apk]);
// The file behind an XML resource name: on the same line, or on the next one.
const fileOf = (name) => new RegExp(`${name}\\s+\\(\\)?[^\\n]*\\(file\\) (\\S+)`).exec(resources)?.[1] ?? new RegExp(`${name}[^\\n]*\\n[^\\n]*\\(file\\) (\\S+)`).exec(resources)?.[1];
const tree = (name) => { const f = fileOf(name); return f ? run('aapt2', ['dump', 'xmltree', apk, '--file', f]) : ''; };
const rules = tree('xml/unfoldit_data_extraction');
if ((rules.match(/E: exclude/g) ?? []).length !== 18 || !/E: cloud-backup/.test(rules) || !/E: device-transfer/.test(rules)) bad.push('phone transfer rules incomplete');
if (!/android:networkSecurityConfig/.test(manifest)) bad.push('no network limit');
if (/android:usesCleartextTraffic\([^)]*\)=true/.test(manifest)) bad.push('plain HTTP is allowed everywhere');
const net = tree('xml/unfoldit_network');
if ((net.match(/E: domain /g) ?? []).length !== 1 || !/T: '127\.0\.0\.1'/.test(net) || !/E: base-config[^\n]*\n\s*A: cleartextTrafficPermitted="?false/.test(net)) bad.push('the network limit is not the expected one');
const permissions = [...badging.matchAll(/^uses-permission: name='([^']+)'/gm)].map((m) => m[1]);
bad.push(...permissionProblems(permissions, appId));

/** Reads the entries of a zip file without any package: the central directory, then each entry on demand. */
function openZip(path) {
  const buf = readFileSync(path);
  let end = buf.length - 22; while (end >= 0 && buf.readUInt32LE(end) !== 0x06054b50) end--;
  if (end < 0) throw new Error('not a zip file');
  const entries = new Map(); let p = buf.readUInt32LE(end + 16);
  for (let n = buf.readUInt16LE(end + 10); n > 0; n--) {
    const method = buf.readUInt16LE(p + 10), size = buf.readUInt32LE(p + 20), nameLen = buf.readUInt16LE(p + 28), extraLen = buf.readUInt16LE(p + 30), commentLen = buf.readUInt16LE(p + 32), local = buf.readUInt32LE(p + 42);
    entries.set(buf.toString('utf8', p + 46, p + 46 + nameLen), { method, size, local });
    p += 46 + nameLen + extraLen + commentLen;
  }
  const read = (name) => {
    const e = entries.get(name); if (!e) return null;
    const start = e.local + 30 + buf.readUInt16LE(e.local + 26) + buf.readUInt16LE(e.local + 28);
    const data = buf.subarray(start, start + e.size);
    return e.method === 0 ? data : inflateRawSync(data);
  };
  return { names: [...entries.keys()], read };
}
const zip = openZip(apk);
if (!zip.names.includes('assets/index.android.bundle')) bad.push('no JavaScript bundle');
for (const n of ['assets/2026-12-15_extension.pdf', 'assets/2026-11-16_extension.pdf', 'assets/2026-11-27_extension.pdf']) if (!zip.names.includes(n)) bad.push(`missing ${n}`);
const abis = [...new Set(zip.names.filter((n) => /^lib\/[^/]+\//.test(n)).map((n) => n.split('/')[1]))].sort();
if (abis.join(',') !== 'arm64-v8a') bad.push(`ABIs: ${abis.join(', ')}`);
const js = zip.read('assets/index.android.bundle')?.toString('latin1');
if (js) {
  for (const marker of ['api.sarvam.ai', 'api-subscription-key', 'SARVAM_API_KEY', 'TAVILY_API_KEY',
    'UPSTASH_REDIS_REST_TOKEN', 'Read any kind of document using only the supplied lines']) {
    if (js.includes(marker)) bad.push(`private model configuration in the bundle: ${marker}`);
  }
}
const sqlite = zip.read('lib/arm64-v8a/libexpo-sqlite.so');
if (!sqlite) bad.push('no SQLite library'); else if (!sqlite.toString('latin1').includes('cipher_version')) bad.push('SQLCipher is not in the SQLite library');
const hosts = zip.names.filter((n) => /^classes\d*\.dex$/.test(n) && zip.read(n).toString('latin1').includes('http://127.0.0.1:8765'));
if (hosts.length !== 1) bad.push('the fixed publisher address is missing');
const buildId = manifestValue(manifest, 'com.unfoldit.BUILD_ID');
if (js && !js.includes(buildId)) bad.push('the JavaScript is from another build');
const isTest = appId.endsWith('.selftest');
if (js) for (const w of ['phase-02-sample', 'Start the lock trial']) if (js.includes(w) !== isTest) bad.push(isTest ? `the self-test app has no '${w}'` : `self-test content in this app: '${w}'`);
const signer = spawnSync(join(bt, win ? 'apksigner.bat' : 'apksigner'), ['verify', '--print-certs', apk], { encoding: 'utf8', env, shell: win });
const cert = signer.stdout ?? '';
if (signer.status !== 0) bad.push('signature not valid');
if (/Android Debug/.test(cert)) bad.push('signed with the debug key');
const bytes = readFileSync(apk);
console.log(JSON.stringify({
  ok: bad.length === 0, problems: bad, appId: pkg?.[1], versionCode: Number(pkg?.[2]), buildId,
  apkSha256: createHash('sha256').update(bytes).digest('hex'), certSha256: /SHA-256 digest: ([0-9a-f]{64})/.exec(cert)?.[1] ?? '',
  permissions, bytes: bytes.length, feedHost: manifestValue(manifest, 'com.unfoldit.FEED_HOST'), proofScreens: js?.includes('Export proof report') ?? false,
}, null, 2));
process.exit(bad.length ? 1 : 0);
