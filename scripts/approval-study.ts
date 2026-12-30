/** The approvals study, the only one that needs no people. node scripts/approval-study.ts [--write]   Nothing is sent: the mail app is a stand-in. */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runApprovalCases } from '../apps/mobile/test/approval-cases.ts';
import { lockId, lockProblems, readRecords, score, write, type Lock } from '../packages/evaluation/src/index.ts';
import { keep, lockedFiles, repo } from './evaluate.ts';

const lock = JSON.parse(readFileSync(join(repo, 'packages/evaluation/lock.json'), 'utf8')) as Lock, bad = lockProblems(lock, lockedFiles(), (p) => (existsSync(join(repo, p)) ? readFileSync(join(repo, p), 'utf8') : null));
if (bad.length) { console.error(`Stopped: the rules do not hold: ${bad.join(', ')}`); process.exit(1); }
const text = (await runApprovalCases()).map((r) => JSON.stringify(r)).join('\n'), { records, problems } = readRecords('approvals', [{ name: 'approvals', text }]);
if (problems.length) { console.error(`Stopped: ${problems.join(', ')}`); process.exit(1); }
const outcome = score('approvals', records), on = new Date().toISOString().slice(0, 10), id = lockId(lock.files);
console.log(write(outcome, { madeUp: false, lock: id, on }));
if (process.argv.includes('--write')) console.log(keep({ study: 'approvals', on, lock: id, data: { approvals: createHash('sha256').update(text).digest('hex') }, outcome }));
