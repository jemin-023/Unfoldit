/** node scripts/check-report.ts <manifest.json> <report.json> <used.json> [--self-test] [--run <id>] */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { checkReport, type InstallManifest, type ProofReport } from '../packages/core/src/index.ts';

const [manifestPath, reportPath, usedPath, ...rest] = process.argv.slice(2);
if (!manifestPath || !reportPath || !usedPath) throw new Error('manifest, report and used-list paths are needed');
const load = <T>(path: string) => JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, '')) as T;
const used = existsSync(usedPath) ? load<string[]>(usedPath) : [];
const report = load<ProofReport>(reportPath);
const run = rest.includes('--run') ? rest[rest.indexOf('--run') + 1] : undefined;
const result = checkReport(report, load<InstallManifest>(manifestPath), {
  usedRunIds: used, allowMissingListener: rest.includes('--self-test'), ...(run ? { expectedRunId: run } : {}),
});
console.log(JSON.stringify(result, null, 2));
if (result.accepted) writeFileSync(usedPath, JSON.stringify([...used, report.runId]));
process.exitCode = result.accepted ? 0 : 1;
