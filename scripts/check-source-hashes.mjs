// Checks every archived original against UnfoldIt_Final/Source_hashes.csv, and that no file was added.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

const base = join(import.meta.dirname, '..', 'UnfoldIt_Final');
const rows = readFileSync(join(base, 'Source_hashes.csv'), 'utf8').replace(/^\uFEFF/, '').trim().split(/\r?\n/).slice(1);
const errors = [], listed = new Set();
for (const row of rows) {
  const m = row.match(/^(?:"((?:[^"]|"")*)"|([^,]*)),(\d+),([0-9a-fA-F]{64})$/);
  if (!m) { errors.push(`unreadable row: ${row}`); continue; }
  const path = (m[1]?.replaceAll('""', '"') ?? m[2]).replaceAll('\\', '/');
  listed.add(path);
  try {
    const body = readFileSync(join(base, path));
    if (body.length !== Number(m[3]) || createHash('sha256').update(body).digest('hex') !== m[4].toLowerCase()) errors.push(`changed: ${path}`);
  } catch { errors.push(`missing: ${path}`); }
}
const actual = readdirSync(join(base, 'Sources'), { recursive: true, withFileTypes: true })
  .filter((d) => d.isFile()).map((d) => relative(base, join(d.parentPath, d.name)).replaceAll('\\', '/'));
for (const path of actual) if (!listed.has(path)) errors.push(`not in the list: ${path}`);
if (listed.size !== 336) errors.push(`expected 336 rows, found ${listed.size}`);
console.log(errors.length ? errors.join('\n') : `All ${listed.size} archived files match.`);
process.exitCode = errors.length ? 1 : 0;
