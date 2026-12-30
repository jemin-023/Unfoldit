// A made-up site on this PC that we may break. node scripts/test-source.mjs serve, and in another window: replace | break | down | restore
// For the Two Year Test: later-changed | later-same, where the survey's file and the saved ONS page are replaced at the same addresses.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { join } from 'node:path';

const folder = process.env.UNFOLDIT_API_DATA || join(import.meta.dirname, '../services/api/data'), file = join(folder, 'test-source.txt');
const state = () => { try { return readFileSync(file, 'utf8').trim(); } catch { return 'restore'; } };

/** A small real PDF with a few lines of text. */
function pdf(lines) {
  const text = `BT /F1 14 Tf 60 760 Td 20 TL ${lines.map((l) => `(${l.replace(/[()\\]/g, '\\$&')}) Tj T*`).join(' ')} ET`;
  const parts = ['<</Type/Catalog/Pages 2 0 R>>', '<</Type/Pages/Kids[3 0 R]/Count 1>>', '<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>', `<</Length ${text.length}>>stream\n${text}\nendstream`, '<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>'];
  let out = '%PDF-1.4\n'; const at = parts.map((p, i) => { const n = out.length; out += `${i + 1} 0 obj${p}endobj\n`; return n; });
  const start = out.length;
  return Buffer.from(`${out}xref\n0 6\n0000000000 65535 f \n${at.map((n) => `${String(n).padStart(10, '0')} 00000 n \n`).join('')}trailer<</Size 6/Root 1 0 R>>\nstartxref\n${start}\n%%EOF\n`, 'latin1');
}
const notice = (day) => pdf(['MADE UP FOR THE UNFOLDIT DEMO. NOT A REAL NOTICE.', '', 'Extension of last date of admission', '', 'The last date for few departments is moved to', `${day}.`]);
const PAGE = '<!doctype html><title>Made up</title><main><h1>Made-up admissions</h1><ul><li><a href="/files/notice.pdf">Extension notice</a></li><li><a href="/files/fees.pdf">Fees</a></li></ul></main>';

const survey = (now) => pdf(['MADE UP FOR THE UNFOLDIT TEST. NOT A REAL SURVEY.', '', ...(now.startsWith('later')
  ? ['India Digital Access Survey 2026', '', 'Table 2. In 2026, 65% of all people aged 15 and over in India', 'used the internet in the last three months.', ...(now === 'later-changed' ? ['Method: by phone, and people aged 12 and over were counted.', 'Do not compare with 2024.'] : ['Method: face-to-face interviews, as in 2024.'])]
  : ['India Digital Access Survey 2024', '', 'Table 2. In 2024, 62% of all people aged 15 and over in India', 'used the internet in the last three months.', 'Method: face-to-face interviews.'])]);
const ONS = '/economy/economicoutputandproductivity/publicservicesproductivity/bulletins/timeuseinthepublicsectorgreatbritain/furtheranalysisfebruary2024', raw = (name) => readFileSync(join(import.meta.dirname, '../packages/fixtures/raw/ons', `furtheranalysisfebruary2024${name}`));
const [command = ''] = process.argv.slice(2);
if (command === 'serve') {
  createServer((q, a) => {
    const now = state(), send = (type, body) => a.writeHead(200, { 'Content-Type': type, 'Content-Length': Buffer.byteLength(body) }).end(body);
    if (now === 'down') return a.writeHead(503).end();
    if (q.url === '/') return send('text/html; charset=utf-8', now === 'break' ? '<!doctype html><main><h1>Made-up admissions</h1></main>' : PAGE);
    if (q.url === '/files/notice.pdf') return send('application/pdf', notice(now === 'replace' ? 'Wednesday, December 23, 2026' : 'Monday, December 21, 2026'));
    if (q.url === '/idas') return send('text/html; charset=utf-8', '<!doctype html><title>Made up</title><main><h1>Made-up survey</h1><a href="/idas/report.pdf">India Digital Access Survey, report</a></main>');
    if (q.url === '/idas/report.pdf') return send('application/pdf', survey(now));
    if (q.url === ONS) return send('text/html; charset=utf-8', raw(now.startsWith('later') ? '.html' : '-v1.html'));
    if (q.url === `${ONS}/previous/v1`) return send('text/html; charset=utf-8', raw('-v1.html'));
    if (q.url === `${ONS}/pdf`) return send('application/pdf', raw('.pdf'));
    if (q.url === '/files/fees.pdf') return send('application/pdf', pdf(['MADE UP. Fees are unchanged.']));
    a.writeHead(404).end();
  }).listen(8770, '127.0.0.1', () => console.log('Made-up site: http://127.0.0.1:8770 (Ctrl+C stops it)'));
} else if (['replace', 'break', 'down', 'restore', 'later-changed', 'later-same'].includes(command)) { mkdirSync(folder, { recursive: true }); writeFileSync(file, command); console.log(command); } else { console.error('serve | replace | break | down | restore'); process.exit(1); }
